import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

import { apiConfig } from '../config/api.config.js';
import type { ConfigType } from '@nestjs/config';
import OpenAI from 'openai';
import { AnalyzeTranscriptDto } from '../meeting/Dto/AnalyzeDto.js';

export interface AnalyzedTask {
  title: string;
  assignee: string | null;
  dueDate: string | null;
}

export interface AnalyzeMeetingResult {
  title: string;
  analysis: {
    summary: string;
    tasks: AnalyzedTask[];
  };
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})/;
const FALLBACK_TITLE = 'Встреча без названия';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asTrimmedString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function stripCodeFence(content: string): string {
  const trimmed = content.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1].trim() : trimmed;
}

function parseJson(content: string): unknown {
  const candidate = stripCodeFence(content);

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
      }
    }
    throw new Error('AI response is not valid JSON');
  }
}

function normalizeDueDate(value: unknown): string | null {
  const raw = asTrimmedString(value);
  if (!raw) return null;

  const match = ISO_DATE_RE.exec(raw);
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isValid =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  return isValid ? match[0] : null;
}

function normalizeTask(value: unknown): AnalyzedTask | null {
  if (!isRecord(value)) return null;

  const title = asTrimmedString(value.title);
  if (!title) return null;

  return {
    title,
    assignee: asTrimmedString(value.assignee),
    dueDate: normalizeDueDate(value.dueDate),
  };
}

export function parseAnalysisResult(content: string): AnalyzeMeetingResult {
  const parsed = parseJson(content);

  if (!isRecord(parsed)) {
    throw new Error('Invalid AI response: root is not an object');
  }

  const analysis = parsed.analysis;
  if (!isRecord(analysis)) {
    throw new Error('Invalid AI response: missing analysis object');
  }

  if (typeof analysis.summary !== 'string') {
    throw new Error('Invalid AI response: analysis.summary is not a string');
  }

  if (!Array.isArray(analysis.tasks)) {
    throw new Error('Invalid AI response: analysis.tasks is not an array');
  }

  const tasks: AnalyzedTask[] = [];
  for (const rawTask of analysis.tasks) {
    const task = normalizeTask(rawTask);
    if (task) tasks.push(task);
  }

  return {
    title: asTrimmedString(parsed.title) ?? FALLBACK_TITLE,
    analysis: {
      summary: analysis.summary.trim(),
      tasks,
    },
  };
}

@Injectable()
export class AiService {
  private readonly client: OpenAI;
  private readonly logger = new Logger(AiService.name);

  constructor(
    @Inject(apiConfig.KEY)
    private config: ConfigType<typeof apiConfig>,
  ) {
    this.client = new OpenAI({
      baseURL: this.config.baseUrl,
      apiKey: this.config.apiKey,
      timeout: 60000,
      maxRetries: 1,
    });
  }

  async analyzeMeeting(analyzeDto: AnalyzeTranscriptDto) {
    try {
      const completion = await this.client.chat.completions.create({
        model: this.config.model,

        messages: [
          {
            role: 'system',
            content: `
              Ты помощник для анализа рабочих встреч.

              Проанализируй текст встречи и верни результат в JSON.

              Структура:
              {
                "title": "Название встречи",
                "analysis": {
                  "summary": "Краткое резюме встречи",
                  "tasks": [
                    {
                      "title": "Описание задачи",
                      "assignee": "Имя ответственного или null",
                      "dueDate": "YYYY-MM-DD или null"
                    }
                  ]
                }
              }

              Правила:
              1. Кратко перескажи основные договоренности.
              2. Найди согласованные задачи.
              3. Не придумывай ответственных и сроки.
              4. Если ответственный неизвестен, верни null.
              5. Если срок неизвестен, верни null.
              6. Если задач нет, верни пустой массив.
              7. Не превращай обсуждения в задачи.
              8. Верни только JSON.
            `,
          },
          {
            role: 'user',
            content: analyzeDto.transcript,
          },
        ],

        response_format: {
          type: 'json_object',
        },

        temperature: 0.2,
        max_tokens: 10000,
      });

      const content = completion.choices[0]?.message?.content;

      if (!content?.trim()) {
        throw new Error('Empty AI response');
      }

      return parseAnalysisResult(content);
    } catch (error) {
      this.logger.error(
        'Failed to analyze meeting',
        error instanceof Error ? error.stack : String(error),
      );

      throw new InternalServerErrorException(
        'Не удалось обработать встречу. Попробуйте ещё раз.',
      );
    }
  }
}
