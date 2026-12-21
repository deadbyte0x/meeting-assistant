import type { Meeting } from '@/entities/meeting'
import { MeetingHistoryItem } from './MeetingHistoryItem'
import './MeetingHistory.css'

interface MeetingHistoryProps {
  meetings: Meeting[]
  activeMeetingId: string | null
  onSelect: (meetingId: string) => void
  onDelete: (meetingId: string) => void
}

export function MeetingHistory({
  meetings,
  activeMeetingId,
  onSelect,
  onDelete,
}: MeetingHistoryProps) {
  return (
    <nav aria-label="История встреч" className="meeting-history">
      <div className="meeting-history__header">
        <h2 className="meeting-history__title">История</h2>
        {meetings.length > 0 && (
          <span className="meeting-history__count">{meetings.length}</span>
        )}
      </div>

      <div className="meeting-history__scroll scrollbar-subtle">
        {meetings.length === 0 ? (
          <div className="meeting-history__empty">
            <p className="meeting-history__empty-text">
              Здесь появятся проанализированные встречи
            </p>
          </div>
        ) : (
          <ul className="meeting-history__list">
            {meetings.map((meeting) => (
              <MeetingHistoryItem
                key={meeting.id}
                meeting={meeting}
                isActive={meeting.id === activeMeetingId}
                onSelect={onSelect}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
      </div>
    </nav>
  )
}
