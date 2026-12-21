import { InternalServerErrorException, Logger } from '@nestjs/common';
import { AiService, parseAnalysisResult } from './ai.service.js';
import type { AnalyzeMeetingResult } from './ai.service.js';

const { createCompletion } = vi.hoisted(() => ({ createCompletion: vi.fn() }));

vi.mock('openai', () => ({
  default: class MockOpenAI {
    chat = { completions: { create: createCompletion } };
  },
}));

const validResult: AnalyzeMeetingResult = {
  title: 'Планёрка по миграции',
  analysis: {
    summary: 'Обсудили план на неделю и сроки миграции.',
    tasks: [
      { title: 'Подготовить отчёт', assignee: 'Анна', dueDate: '2026-12-24' },
      { title: 'Проверить резервные копии', assignee: null, dueDate: null },
    ],
  },
};

const SERVER_ERROR_MESSAGE = 'Не удалось обработать встречу. Попробуйте ещё раз.';

function mockCompletion(content: string | null) {
  createCompletion.mockResolvedValue({
    choices: [{ message: { content }, finish_reason: content ? 'stop' : 'length' }],
  });
}

describe('parseAnalysisResult', () => {
  it('разбирает корректный ответ модели', () => {
    expect(parseAnalysisResult(JSON.stringify(validResult))).toEqual(validResult);
  });

  it('снимает markdown-обёртку ```json', () => {
    const content = `\`\`\`json\n${JSON.stringify(validResult)}\n\`\`\``;
    expect(parseAnalysisResult(content)).toEqual(validResult);
  });

  it('вырезает JSON из текста вокруг', () => {
    const content = `Вот результат: ${JSON.stringify(validResult)} — готово`;
    expect(parseAnalysisResult(content)).toEqual(validResult);
  });

  it('отбрасывает некорректные задачи и нормализует поля', () => {
    const content = JSON.stringify({
      title: '  Планёрка  ',
      analysis: {
        summary: '  Обсудили план.  ',
        tasks: [
          {
            title: '  Подготовить отчёт  ',
            assignee: '  Анна  ',
            dueDate: '2026-12-24T10:00:00.000Z',
          },
          { title: 'Без срока', assignee: null, dueDate: 'к четвергу' },
          { description: 'старое поле вместо title' },
          { title: '   ' },
          null,
        ],
      },
    });

    expect(parseAnalysisResult(content)).toEqual({
      title: 'Планёрка',
      analysis: {
        summary: 'Обсудили план.',
        tasks: [
          { title: 'Подготовить отчёт', assignee: 'Анна', dueDate: '2026-12-24' },
          { title: 'Без срока', assignee: null, dueDate: null },
        ],
      },
    });
  });

  it('отбрасывает несуществующую дату', () => {
    const content = JSON.stringify({
      title: 'T',
      analysis: {
        summary: 'S',
        tasks: [{ title: 'Задача', assignee: null, dueDate: '2026-02-29' }],
      },
    });

    expect(parseAnalysisResult(content).analysis.tasks[0].dueDate).toBeNull();
  });

  it('подставляет название по умолчанию, если title пустой', () => {
    const content = JSON.stringify({
      title: '   ',
      analysis: { summary: 'S', tasks: [] },
    });

    expect(parseAnalysisResult(content).title).toBe('Встреча без названия');
  });

  it('отклоняет старую плоскую структуру', () => {
    const content = JSON.stringify({ summary: 'S', tasks: [] });
    expect(() => parseAnalysisResult(content)).toThrow(/missing analysis/);
  });

  it('отклоняет ответ, где tasks не массив', () => {
    const content = JSON.stringify({
      title: 'T',
      analysis: { summary: 'S', tasks: {} },
    });
    expect(() => parseAnalysisResult(content)).toThrow(/tasks is not an array/);
  });

  it('отклоняет не-JSON', () => {
    expect(() => parseAnalysisResult('не json')).toThrow(/not valid JSON/);
  });
});

describe('AiService', () => {
  let service: AiService;

  beforeEach(() => {
    createCompletion.mockReset();
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    service = new AiService({ apiKey: 'test-key', baseUrl: 'test-url', model: 'test-model' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('возвращает нормализованный результат из ответа модели', async () => {
    mockCompletion(JSON.stringify(validResult));

    const result = await service.analyzeMeeting({ transcript: 'Анна: обсудим план.' });

    expect(result).toEqual(validResult);
    expect(createCompletion).toHaveBeenCalledTimes(1);

    const request = createCompletion.mock.calls[0][0];
    expect(request.messages[1]).toEqual({ role: 'user', content: 'Анна: обсудим план.' });
    expect(request.response_format).toEqual({ type: 'json_object' });
  });

  it('возвращает 500, если модель вернула пустой content', async () => {
    mockCompletion(null);

    await expect(service.analyzeMeeting({ transcript: 'текст встречи' })).rejects.toThrow(
      new InternalServerErrorException(SERVER_ERROR_MESSAGE),
    );
  });

  it('возвращает 500, если модель вернула не-JSON', async () => {
    mockCompletion('Извините, не могу помочь');

    await expect(service.analyzeMeeting({ transcript: 'текст встречи' })).rejects.toThrow(
      new InternalServerErrorException(SERVER_ERROR_MESSAGE),
    );
  });

  it('возвращает 500, если структура ответа не соответствует контракту', async () => {
    mockCompletion(JSON.stringify({ summary: 'S', tasks: [] }));

    await expect(service.analyzeMeeting({ transcript: 'текст встречи' })).rejects.toThrow(
      new InternalServerErrorException(SERVER_ERROR_MESSAGE),
    );
  });

  it('возвращает 500, если клиент OpenRouter бросил ошибку', async () => {
    createCompletion.mockRejectedValue(new Error('Request timed out'));

    await expect(service.analyzeMeeting({ transcript: 'текст встречи' })).rejects.toThrow(
      new InternalServerErrorException(SERVER_ERROR_MESSAGE),
    );
  });
});
