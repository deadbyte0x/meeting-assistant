import { Menu } from 'lucide-react'
import type { RefObject } from 'react'
import type { AnalysisResult, AnalysisStatus, Meeting } from '@/entities/meeting'
import { formatMeetingDate } from '@/entities/meeting'
import { DEFAULT_ANALYSIS_ERROR_MESSAGE, MeetingForm } from '@/features/analyze-meeting'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { Logo } from '@/shared/ui/Logo'
import {
  EmptyState,
  LoadingState,
  SummaryCard,
  TasksList,
} from '@/widgets/analysis-result'
import './MainContent.css'

interface MainContentProps {
  activeMeeting: Meeting | null
  transcript: string
  result: AnalysisResult | null
  status: AnalysisStatus
  validationError: string | null
  analysisError: string | null
  textareaRef: RefObject<HTMLTextAreaElement | null>
  onOpenSidebar: () => void
  onTranscriptChange: (value: string) => void
  onAnalyze: () => void
}

export function MainContent({
  activeMeeting,
  transcript,
  result,
  status,
  validationError,
  analysisError,
  textareaRef,
  onOpenSidebar,
  onTranscriptChange,
  onAnalyze,
}: MainContentProps) {
  const pageTitle = activeMeeting ? activeMeeting.title : 'Анализ встреч'
  const pageDescription = activeMeeting
    ? `Встреча от ${formatMeetingDate(activeMeeting.createdAt)} — расшифровка и результаты анализа.`
    : 'Вставьте расшифровку встречи — Meetly подготовит краткое резюме и список задач с ответственными и сроками.'

  const renderResultContent = () => {
    if (status === 'loading') {
      return <LoadingState />
    }

    if (status === 'error') {
      return (
        <ErrorMessage
          variant="panel"
          title="Не удалось проанализировать встречу"
          message={analysisError ?? DEFAULT_ANALYSIS_ERROR_MESSAGE}
          onRetry={onAnalyze}
        />
      )
    }

    if (result) {
      return (
        <div key={activeMeeting?.id ?? 'draft-result'} className="animate-fade-in">
          <SummaryCard summary={result.summary} />
          <TasksList tasks={result.tasks} />
        </div>
      )
    }

    return <EmptyState />
  }

  return (
    <div className="main-content">
      <header className="main-content__mobile-header">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Открыть меню"
          aria-controls="app-sidebar"
          className="main-content__menu-button"
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        <Logo />
      </header>

      <main className="main-content__body">
        <div className="main-content__heading">
          <h1 className="main-content__title">{pageTitle}</h1>
          <p className="main-content__description">{pageDescription}</p>
        </div>

        <div className="main-content__grid">
          <div className="main-content__form-column">
            <MeetingForm
              transcript={transcript}
              validationError={validationError}
              isLoading={status === 'loading'}
              textareaRef={textareaRef}
              onTranscriptChange={onTranscriptChange}
              onSubmit={onAnalyze}
            />
          </div>

          <section
            aria-label="Результат анализа"
            aria-busy={status === 'loading'}
            className="main-content__result"
          >
            <div className="main-content__result-card">{renderResultContent()}</div>
          </section>
        </div>
      </main>
    </div>
  )
}
