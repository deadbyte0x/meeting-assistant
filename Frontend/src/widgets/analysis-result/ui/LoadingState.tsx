import { Sparkles } from 'lucide-react'
import './LoadingState.css'

const SKELETON_LINES = [
  'loading-state__line--full',
  'loading-state__line--wide',
  'loading-state__line--medium',
]

const SKELETON_TASKS = [
  'loading-state__task-title--wide',
  'loading-state__task-title--narrow',
  'loading-state__task-title--medium',
]

export function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="loading-state">
      <div className="loading-state__spinner" aria-hidden="true">
        <span className="loading-state__spinner-ring" />
        <span className="loading-state__spinner-arc spin" />
        <Sparkles size={17} className="loading-state__spinner-icon" />
      </div>

      <p className="loading-state__title">Анализируем встречу...</p>
      <p className="loading-state__subtitle">
        Выделяем главное и находим задачи с ответственными и сроками
      </p>

      <div className="loading-state__preview" aria-hidden="true">
        <div className="loading-state__heading">
          <span className="skeleton loading-state__icon" />
          <span className="skeleton loading-state__heading-title" />
        </div>
        <div className="loading-state__lines">
          {SKELETON_LINES.map((modifier) => (
            <span key={modifier} className={`skeleton loading-state__line ${modifier}`} />
          ))}
        </div>

        <div className="loading-state__tasks-heading">
          <span className="skeleton loading-state__icon" />
          <span className="skeleton loading-state__tasks-title" />
        </div>
        <div className="loading-state__tasks">
          {SKELETON_TASKS.map((modifier) => (
            <div key={modifier} className="loading-state__task">
              <span className="skeleton loading-state__task-number" />
              <div className="loading-state__task-body">
                <span className={`skeleton loading-state__task-title ${modifier}`} />
                <span className="skeleton loading-state__task-meta" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
