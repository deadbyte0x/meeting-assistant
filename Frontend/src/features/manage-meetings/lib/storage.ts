import type { Meeting } from '@/entities/meeting'

const STORAGE_KEY = 'meetly:meetings:v2'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string'
}

function isTask(value: unknown): boolean {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    isOptionalString(value.assignee) &&
    isOptionalString(value.dueDate)
  )
}

function isMeeting(value: unknown): value is Meeting {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string' || typeof value.title !== 'string') return false
  if (typeof value.createdAt !== 'string' || typeof value.transcript !== 'string') return false
  if (Number.isNaN(new Date(value.createdAt).getTime())) return false

  const analysis = value.analysis
  if (!isRecord(analysis)) return false
  if (typeof analysis.summary !== 'string' || !Array.isArray(analysis.tasks)) return false

  return analysis.tasks.every(isTask)
}

export function loadMeetings(): Meeting[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null

    const items: unknown[] = parsed
    return items.filter(isMeeting)
  } catch {
    return null
  }
}

export function saveMeetings(meetings: Meeting[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meetings))
  } catch {
  }
}
