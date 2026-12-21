import { Check, CircleExclamationPoint, Copy } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { useCopyToClipboard } from '../model/useCopyToClipboard'
import './CopyButton.css'

interface CopyButtonProps {
  text: string
  ariaLabel: string
  label?: string
  copiedLabel?: string
  errorLabel?: string
}

export function CopyButton({
  text,
  ariaLabel,
  label = 'Копировать',
  copiedLabel = 'Скопировано',
  errorLabel = 'Не удалось',
}: CopyButtonProps) {
  const { status, copy } = useCopyToClipboard()

  const handleClick = () => {
    void copy(text)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={cn(
        'copy-button',
        status === 'copied' && 'copy-button--copied',
        status === 'error' && 'copy-button--error',
      )}
    >
      {status === 'copied' ? (
        <Check size={14} strokeWidth={2.25} aria-hidden="true" />
      ) : status === 'error' ? (
        <CircleExclamationPoint size={14} aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
      <span className="copy-button__label" aria-live="polite">
        {status === 'copied' ? copiedLabel : status === 'error' ? errorLabel : label}
      </span>
    </button>
  )
}
