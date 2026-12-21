import { CircleExclamationPoint, RotateCw, TriangleExclamationPoint } from 'lucide-react'
import { cn } from '../../lib/cn'
import './ErrorMessage.css'

interface ErrorMessageProps {
  message: string
  variant?: 'inline' | 'panel'
  title?: string
  retryLabel?: string
  onRetry?: () => void
  id?: string
  className?: string
}

export function ErrorMessage({
  message,
  variant = 'inline',
  title = 'Не удалось проанализировать встречу',
  retryLabel = 'Попробовать ещё раз',
  onRetry,
  id,
  className,
}: ErrorMessageProps) {
  if (variant === 'inline') {
    return (
      <p
        id={id}
        role="alert"
        className={cn('error-message', 'error-message--inline', className)}
      >
        <CircleExclamationPoint
          size={15}
          className="error-message__inline-icon"
          aria-hidden="true"
        />
        <span>{message}</span>
      </p>
    )
  }

  return (
    <div
      id={id}
      role="alert"
      className={cn('error-message', 'error-message--panel', 'animate-fade-in', className)}
    >
      <span className="error-message__icon">
        <TriangleExclamationPoint size={22} aria-hidden="true" />
      </span>
      <h3 className="error-message__title">{title}</h3>
      <p className="error-message__text">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="error-message__retry">
          <RotateCw size={14} aria-hidden="true" />
          {retryLabel}
        </button>
      )}
    </div>
  )
}
