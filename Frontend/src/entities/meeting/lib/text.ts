import type { Task } from '../model/types'
import { formatDueDateLong } from './date'

type PluralForms = [one: string, few: string, many: string]

function pluralize(count: number, forms: PluralForms): string {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

export function formatCharCount(count: number): string {
  return `${count.toLocaleString('ru-RU')} ${pluralize(count, ['символ', 'символа', 'символов'])}`
}

export function formatTaskCount(count: number): string {
  return `${count} ${pluralize(count, ['задача', 'задачи', 'задач'])}`
}

export function formatTasksForCopy(tasks: Task[]): string {
  if (tasks.length === 0) return 'Задачи не обнаружены'

  return tasks
    .map((task, index) => {
      const details: string[] = []
      if (task.assignee) details.push(`ответственный: ${task.assignee}`)
      if (task.dueDate) details.push(`срок: ${formatDueDateLong(task.dueDate)}`)

      const suffix = details.length > 0 ? ` (${details.join(', ')})` : ''
      return `${index + 1}. ${task.title}${suffix}`
    })
    .join('\n')
}
