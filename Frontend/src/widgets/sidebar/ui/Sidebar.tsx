import { Plus, X } from 'lucide-react'
import { useEffect } from 'react'
import type { Meeting } from '@/entities/meeting'
import { cn } from '@/shared/lib/cn'
import { Logo } from '@/shared/ui/Logo'
import { MeetingHistory } from './MeetingHistory'
import './Sidebar.css'

const APP_VERSION = '0.1.0'

interface SidebarProps {
  meetings: Meeting[]
  activeMeetingId: string | null
  isOpen: boolean
  onClose: () => void
  onSelectMeeting: (meetingId: string) => void
  onNewMeeting: () => void
  onDeleteMeeting: (meetingId: string) => void
}

interface SidebarContentProps {
  meetings: Meeting[]
  activeMeetingId: string | null
  onSelectMeeting: (meetingId: string) => void
  onNewMeeting: () => void
  onDeleteMeeting: (meetingId: string) => void
  onClose?: () => void
}

function SidebarContent({
  meetings,
  activeMeetingId,
  onSelectMeeting,
  onNewMeeting,
  onDeleteMeeting,
  onClose,
}: SidebarContentProps) {
  return (
    <>
      <div className="sidebar__header">
        <Logo />
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Закрыть меню" className="sidebar__close">
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="sidebar__actions">
        <button type="button" onClick={onNewMeeting} className="sidebar__new-button">
          <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
          Новая встреча
        </button>
      </div>

      <div className="sidebar__history">
        <MeetingHistory
          meetings={meetings}
          activeMeetingId={activeMeetingId}
          onSelect={onSelectMeeting}
          onDelete={onDeleteMeeting}
        />
      </div>

      <footer className="sidebar__footer">
        <p className="sidebar__footer-title">Meetly · AI-анализ встреч</p>
        <p className="sidebar__footer-version">Версия {APP_VERSION}</p>
      </footer>
    </>
  )
}

export function Sidebar({
  meetings,
  activeMeetingId,
  isOpen,
  onClose,
  onSelectMeeting,
  onNewMeeting,
  onDeleteMeeting,
}: SidebarProps) {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const contentProps: SidebarContentProps = {
    meetings,
    activeMeetingId,
    onSelectMeeting,
    onNewMeeting,
    onDeleteMeeting,
  }

  return (
    <>
      <aside aria-label="Боковая панель" className="sidebar">
        <SidebarContent {...contentProps} />
      </aside>

      <div
        className={cn('sidebar-drawer', !isOpen && 'sidebar-drawer--closed')}
        aria-hidden={!isOpen}
      >
        <div
          onClick={onClose}
          className={cn('sidebar-drawer__overlay', isOpen && 'sidebar-drawer__overlay--open')}
        />

        <aside
          id="app-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="Меню приложения"
          inert={!isOpen}
          className={cn('sidebar-drawer__panel', isOpen && 'sidebar-drawer__panel--open')}
        >
          <SidebarContent {...contentProps} onClose={onClose} />
        </aside>
      </div>
    </>
  )
}
