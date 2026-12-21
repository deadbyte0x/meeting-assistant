import { FileText } from 'lucide-react'
import { CopyButton } from '@/features/copy-text'
import './SummaryCard.css'

interface SummaryCardProps {
  summary: string
}

export function SummaryCard({ summary }: SummaryCardProps) {
  return (
    <section aria-labelledby="summary-heading" className="summary-card">
      <div className="summary-card__header">
        <div className="summary-card__title-group">
          <span className="summary-card__icon">
            <FileText size={16} aria-hidden="true" />
          </span>
          <h3 id="summary-heading" className="summary-card__title">
            Краткое резюме
          </h3>
        </div>

        <CopyButton text={summary} ariaLabel="Копировать резюме" label="Копировать" />
      </div>

      <p className="summary-card__text">{summary}</p>
    </section>
  )
}
