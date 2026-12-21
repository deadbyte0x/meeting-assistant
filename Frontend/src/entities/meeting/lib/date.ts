const DAY_MS = 86_400_000

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function parseISODate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

const longDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const shortDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
})

const shortDateWithYearFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function stripTrailingDot(value: string): string {
  return value.replace(/\.$/, '')
}

function stripYearSuffix(value: string): string {
  return value.replace(/\s*г\.$/, '')
}

export function formatMeetingDate(isoDateTime: string): string {
  return stripYearSuffix(longDateFormatter.format(new Date(isoDateTime)))
}

export function formatHistoryDate(isoDateTime: string): string {
  const date = new Date(isoDateTime)
  const today = startOfDay(new Date())
  const target = startOfDay(date)
  const diffDays = Math.round((target.getTime() - today.getTime()) / DAY_MS)

  if (diffDays === 0) return 'Сегодня'
  if (diffDays === -1) return 'Вчера'

  const formatted = target.getFullYear() === today.getFullYear()
    ? shortDateFormatter.format(target)
    : shortDateWithYearFormatter.format(target)

  return stripTrailingDot(formatted)
}

export interface DueDateInfo {
  label: string
  isOverdue: boolean
  isSoon: boolean
}

export function formatDueDate(isoDate: string): DueDateInfo {
  const due = startOfDay(parseISODate(isoDate))
  const today = startOfDay(new Date())
  const diffDays = Math.round((due.getTime() - today.getTime()) / DAY_MS)

  if (diffDays === 0) return { label: 'Сегодня', isOverdue: false, isSoon: true }
  if (diffDays === 1) return { label: 'Завтра', isOverdue: false, isSoon: true }

  const formatted = due.getFullYear() === today.getFullYear()
    ? shortDateFormatter.format(due)
    : shortDateWithYearFormatter.format(due)

  return {
    label: stripTrailingDot(formatted),
    isOverdue: diffDays < 0,
    isSoon: false,
  }
}

export function formatDueDateLong(isoDate: string): string {
  return stripYearSuffix(longDateFormatter.format(parseISODate(isoDate)))
}
