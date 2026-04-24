import type { PropsWithChildren } from 'react'
import { cn } from '../../lib/utils'

type BadgeTone = 'gray' | 'blue' | 'amber' | 'green' | 'slate' | 'red'

interface BadgeProps extends PropsWithChildren {
  tone?: BadgeTone
  className?: string
}

const toneStyles: Record<BadgeTone, string> = {
  gray: 'bg-slate-100 text-slate-700',
  blue: 'bg-blue-50 text-blue-700',
  amber: 'bg-amber-50 text-amber-700',
  green: 'bg-emerald-50 text-emerald-700',
  slate: 'bg-slate-200 text-slate-700',
  red: 'bg-rose-50 text-rose-700',
}

function Badge({ children, tone = 'gray', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export default Badge
