import { LoaderCircle, Sparkles } from 'lucide-react'
import type { FormEvent, RefObject } from 'react'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { formatCharCount } from '@/entities/meeting'
import { cn } from '@/shared/lib/cn'
import './MeetingForm.css'

const TRANSCRIPT_PLACEHOLDER = [
  'Вставьте сюда текст расшифровки. Например:',
  '',
  'Анна: Давайте сверим план на неделю. Михаил, как продвигается миграция?',
  'Михаил: Закончу к четвергу, осталось проверить резервные копии.',
  'Анна: Отлично. Тогда Елена до пятницы прогоняет регрессионные тесты.',
].join('\n')

interface MeetingFormProps {
  transcript: string
  validationError: string | null
  isLoading: boolean
  textareaRef: RefObject<HTMLTextAreaElement | null>
  onTranscriptChange: (value: string) => void
  onSubmit: () => void
}

export function MeetingForm({
  transcript,
  validationError,
  isLoading,
  textareaRef,
  onTranscriptChange,
  onSubmit,
}: MeetingFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  const hasError = Boolean(validationError)

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="meeting-form-heading"
      className="meeting-form"
    >
      <div className="meeting-form__intro">
        <h2 id="meeting-form-heading" className="meeting-form__title">
          Анализ встречи
        </h2>
        <p className="meeting-form__subtitle">
          Вставьте расшифровку встречи, чтобы получить краткое резюме и список задач.
        </p>
      </div>

      <label htmlFor="meeting-transcript" className="sr-only">
        Расшифровка встречи
      </label>
      <textarea
        ref={textareaRef}
        id="meeting-transcript"
        value={transcript}
        onChange={(event) => onTranscriptChange(event.target.value)}
        readOnly={isLoading}
        placeholder={TRANSCRIPT_PLACEHOLDER}
        aria-invalid={hasError}
        aria-describedby={hasError ? 'transcript-hint transcript-error' : 'transcript-hint'}
        spellCheck={false}
        className={cn(
          'meeting-form__textarea',
          hasError && 'meeting-form__textarea--invalid',
          isLoading && 'meeting-form__textarea--loading',
        )}
      />

      <div className="meeting-form__meta">
        <p id="transcript-hint" className="meeting-form__hint">
          Можно вставить полную расшифровку встречи — даже если она занимает несколько страниц.
        </p>
        <span className="meeting-form__counter">{formatCharCount(transcript.length)}</span>
      </div>

      {validationError && (
        <div className="meeting-form__error">
          <ErrorMessage id="transcript-error" message={validationError} variant="inline" />
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        aria-busy={isLoading}
        className="meeting-form__submit"
      >
        {isLoading ? (
          <>
            <LoaderCircle size={16} className="spin" aria-hidden="true" />
            Анализируем...
          </>
        ) : (
          <>
            <Sparkles size={16} aria-hidden="true" />
            Проанализировать встречу
          </>
        )}
      </button>
    </form>
  )
}
