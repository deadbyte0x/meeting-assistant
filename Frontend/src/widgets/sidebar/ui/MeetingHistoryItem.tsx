import { Ellipsis, FileText, Trash } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Meeting } from '@/entities/meeting'
import { formatHistoryDate } from '@/entities/meeting'
import { cn } from '@/shared/lib/cn'
import './MeetingHistoryItem.css'

interface MeetingHistoryItemProps {
  meeting: Meeting
  isActive: boolean
  onSelect: (meetingId: string) => void
  onDelete: (meetingId: string) => void
}

interface MenuPosition {
  top: number
  left: number
}

const MENU_WIDTH = 196
const MENU_HEIGHT = 44
const MENU_GAP = 6
const VIEWPORT_MARGIN = 8

export function MeetingHistoryItem({
  meeting,
  isActive,
  onSelect,
  onDelete,
}: MeetingHistoryItemProps) {
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null)
  const itemRef = useRef<HTMLLIElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const isMenuOpen = menuPosition !== null

  useEffect(() => {
    if (!isMenuOpen) return

    const closeMenu = () => setMenuPosition(null)

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node
      const isInsideItem = itemRef.current?.contains(target) ?? false
      const isInsideMenu = menuRef.current?.contains(target) ?? false
      if (!isInsideItem && !isInsideMenu) closeMenu()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu()
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', closeMenu, true)
    window.addEventListener('resize', closeMenu)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', closeMenu, true)
      window.removeEventListener('resize', closeMenu)
    }
  }, [isMenuOpen])

  const handleToggleMenu = () => {
    if (isMenuOpen) {
      setMenuPosition(null)
      return
    }

    const button = menuButtonRef.current
    if (!button) return

    const rect = button.getBoundingClientRect()
    const fitsBelow = rect.bottom + MENU_GAP + MENU_HEIGHT <= window.innerHeight - VIEWPORT_MARGIN
    const top = fitsBelow
      ? rect.bottom + MENU_GAP
      : Math.max(VIEWPORT_MARGIN, rect.top - MENU_GAP - MENU_HEIGHT)
    const left = Math.min(
      Math.max(VIEWPORT_MARGIN, rect.right - MENU_WIDTH),
      window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN,
    )

    setMenuPosition({ top, left })
  }

  const handleDelete = () => {
    setMenuPosition(null)
    onDelete(meeting.id)
  }

  return (
    <li
      ref={itemRef}
      className={cn(
        'history-item',
        isActive ? 'history-item--active' : 'history-item--inactive',
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(meeting.id)}
        aria-current={isActive ? 'true' : undefined}
        title={meeting.title}
        className="history-item__select"
      >
        <span className="history-item__icon">
          <FileText size={15} aria-hidden="true" />
        </span>

        <span className="history-item__content">
          <span className="history-item__title">{meeting.title}</span>
          <time dateTime={meeting.createdAt} className="history-item__date">
            {formatHistoryDate(meeting.createdAt)}
          </time>
        </span>
      </button>

      <button
        ref={menuButtonRef}
        type="button"
        onClick={handleToggleMenu}
        aria-label={`Действия с встречей «${meeting.title}»`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        className={cn(
          'history-item__menu-button',
          isMenuOpen
            ? 'history-item__menu-button--open'
            : 'history-item__menu-button--closed',
        )}
      >
        <Ellipsis size={16} aria-hidden="true" />
      </button>

      {menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Действия с встречей «${meeting.title}»`}
            style={{ top: menuPosition.top, left: menuPosition.left, width: MENU_WIDTH }}
            className="history-menu animate-fade-in"
          >
            <button
              type="button"
              role="menuitem"
              onClick={handleDelete}
              className="history-menu__item"
            >
              <Trash size={15} aria-hidden="true" />
              Удалить встречу
            </button>
          </div>,
          document.body,
        )}
    </li>
  )
}
