import { Copy, FileText, Sparkles, SquareCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import './EmptyState.css'

interface Feature {
  icon: ReactNode
  title: string
  description: string
}

const FEATURES: Feature[] = [
  {
    icon: <FileText size={15} aria-hidden="true" />,
    title: 'Краткое резюме',
    description: 'Главные мысли и решения без лишних деталей',
  },
  {
    icon: <SquareCheck size={15} aria-hidden="true" />,
    title: 'Задачи и ответственные',
    description: 'Кто за что отвечает и к какому сроку',
  },
  {
    icon: <Copy size={15} aria-hidden="true" />,
    title: 'Копирование в один клик',
    description: 'Резюме и список задач сразу в буфере обмена',
  },
]

export function EmptyState() {
  return (
    <div className="empty-state animate-fade-in">
      <span className="empty-state__badge">
        <Sparkles size={22} aria-hidden="true" />
      </span>

      <h3 className="empty-state__title">Добро пожаловать в Meetly</h3>
      <p className="empty-state__text">
        Вставьте расшифровку встречи в поле слева, и Meetly подготовит краткое резюме, найдёт
        задачи и распределит их по ответственным и срокам.
      </p>

      <ul className="empty-state__features">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="empty-state__feature">
            <span className="empty-state__feature-icon">{feature.icon}</span>
            <span className="empty-state__feature-content">
              <span className="empty-state__feature-title">{feature.title}</span>
              <span className="empty-state__feature-text">{feature.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
