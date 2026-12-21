import type { AnalysisResult, Task } from '@/entities/meeting'
import { createId } from '@/shared/lib/id'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, '')
const ANALYZE_ENDPOINT = `${API_BASE_URL}/meetings/analyze`

export const NETWORK_ERROR_MESSAGE =
  'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.'

export const DEFAULT_ANALYSIS_ERROR_MESSAGE =
  'Не удалось проанализировать встречу. Попробуйте ещё раз.'

export const INVALID_RESPONSE_MESSAGE =
  'Сервер вернул некорректный ответ. Попробуйте ещё раз или обратитесь в поддержку.'

export interface AnalyzeMeetingResponse {
  title: string
  analysis: AnalysisResult
}

export class AnalysisApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AnalysisApiError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseNullableString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function parseDueDate(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value)
  return match?.[1]
}

function parseTask(value: unknown): Task | null {
  if (!isRecord(value)) return null

  const title = parseNullableString(value.title)
  if (!title) return null

  const task: Task = {
    id: parseNullableString(value.id) ?? createId('task'),
    title,
  }

  const assignee = parseNullableString(value.assignee)
  if (assignee) task.assignee = assignee

  const dueDate = parseDueDate(value.dueDate)
  if (dueDate) task.dueDate = dueDate

  return task
}

function parseAnalysisResponse(data: unknown): AnalyzeMeetingResponse {
  if (!isRecord(data)) throw new AnalysisApiError(INVALID_RESPONSE_MESSAGE)

  const title = parseNullableString(data.title)
  const analysis = data.analysis

  if (!title || !isRecord(analysis)) {
    throw new AnalysisApiError(INVALID_RESPONSE_MESSAGE)
  }

  const { summary, tasks } = analysis
  if (typeof summary !== 'string' || !Array.isArray(tasks)) {
    throw new AnalysisApiError(INVALID_RESPONSE_MESSAGE)
  }

  const parsedTasks: Task[] = []
  for (const rawTask of tasks) {
    const task = parseTask(rawTask)
    if (!task) throw new AnalysisApiError(INVALID_RESPONSE_MESSAGE)
    parsedTasks.push(task)
  }

  return {
    title,
    analysis: { summary, tasks: parsedTasks },
  }
}

async function readErrorMessage(response: Response): Promise<string | null> {
  try {
    const data: unknown = await response.json()
    if (!isRecord(data)) return null

    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim()
    }

    if (Array.isArray(data.message)) {
      const messages = data.message.filter(
        (item): item is string => typeof item === 'string' && item.trim() !== '',
      )
      if (messages.length > 0) return messages.join('. ')
    }

    return null
  } catch {
    return null
  }
}

export async function analyzeMeetingTranscript(
  transcript: string,
  signal?: AbortSignal,
): Promise<AnalyzeMeetingResponse> {
  let response: Response

  try {
    response = await fetch(ANALYZE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ transcript }),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new AnalysisApiError(NETWORK_ERROR_MESSAGE)
  }

  if (!response.ok) {
    const serverMessage = await readErrorMessage(response)
    throw new AnalysisApiError(serverMessage ?? DEFAULT_ANALYSIS_ERROR_MESSAGE)
  }

  let data: unknown
  try {
    data = await response.json()
  } catch {
    throw new AnalysisApiError(INVALID_RESPONSE_MESSAGE)
  }

  return parseAnalysisResponse(data)
}
