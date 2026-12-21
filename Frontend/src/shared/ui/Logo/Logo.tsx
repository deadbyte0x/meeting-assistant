import { AudioLines } from 'lucide-react'
import { cn } from '../../lib/cn'
import './Logo.css'

interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn('logo', className)}>
      <span className="logo__mark">
        <AudioLines size={17} strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="logo__text">Meetly</span>
    </div>
  )
}
