import { CircleCheck, SquareCheck } from 'lucide-react'
import type { Task } from '@/entities/meeting'
import { formatTaskCount, formatTasksForCopy } from '@/entities/meeting'
import { CopyButton } from '@/features/copy-text'
import { TaskItem } from './TaskItem'
import './TasksList.css'

interface TasksListProps {
  tasks: Task[]
}

export function TasksList({ tasks }: TasksListProps) {
  return (
    <section aria-labelledby="tasks-heading" className="tasks-list">
      <div className="tasks-list__header">
        <div className="tasks-list__title-group">
          <span className="tasks-list__icon">
            <SquareCheck size={16} aria-hidden="true" />
          </span>
          <h3 id="tasks-heading" className="tasks-list__title">
            Задачи
          </h3>
          <span className="tasks-list__count">{formatTaskCount(tasks.length)}</span>
        </div>

        {tasks.length > 0 && (
          <CopyButton
            text={formatTasksForCopy(tasks)}
            ariaLabel="Копировать список задач"
            label="Копировать"
          />
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="tasks-list__empty">
          <span className="tasks-list__empty-icon">
            <CircleCheck size={17} aria-hidden="true" />
          </span>
          <p className="tasks-list__empty-title">На этой встрече задачи не обнаружены</p>
          <p className="tasks-list__empty-text">
            Возможно, участники не зафиксировали конкретных поручений и сроков.
          </p>
        </div>
      ) : (
        <ul className="tasks-list__items">
          {tasks.map((task, index) => (
            <TaskItem key={task.id} task={task} index={index} />
          ))}
        </ul>
      )}
    </section>
  )
}
