import { CalendarDays, User } from 'lucide-react'
import type { Task } from '@/entities/meeting'
import { formatDueDate } from '@/entities/meeting'
import { cn } from '@/shared/lib/cn'
import './TaskItem.css'

interface TaskItemProps {
  task: Task
  index: number
}

export function TaskItem({ task, index }: TaskItemProps) {
  const due = task.dueDate ? formatDueDate(task.dueDate) : null
  const hasMeta = Boolean(task.assignee) || Boolean(due && task.dueDate)

  return (
    <li className="task-item">
      <span className="task-item__number" aria-hidden="true">
        {index + 1}
      </span>

      <div className="task-item__body">
        <p className="task-item__title">{task.title}</p>

        {hasMeta && (
          <div className="task-item__meta">
            {task.assignee && (
              <span className="task-item__assignee">
                <User size={13} className="task-item__meta-icon" aria-hidden="true" />
                <span className="sr-only">Ответственный: </span>
                <span className="task-item__assignee-name">{task.assignee}</span>
              </span>
            )}

            {due && task.dueDate && (
              <span
                className={cn(
                  'task-item__due',
                  due.isOverdue && 'task-item__due--overdue',
                  !due.isOverdue && due.isSoon && 'task-item__due--soon',
                )}
              >
                <CalendarDays
                  size={13}
                  className={cn(
                    'task-item__meta-icon',
                    due.isOverdue && 'task-item__meta-icon--overdue',
                    !due.isOverdue && due.isSoon && 'task-item__meta-icon--soon',
                  )}
                  aria-hidden="true"
                />
                <span className="sr-only">Срок: </span>
                <time dateTime={task.dueDate}>{due.label}</time>
              </span>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
