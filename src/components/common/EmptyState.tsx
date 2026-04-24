import type { ReactNode } from 'react'
import Card from './Card'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="text-center">
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-8">
        <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
          안내
        </div>
        <h3 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h3>
        <p className="text-sm leading-7 text-slate-500">{description}</p>
        {action}
      </div>
    </Card>
  )
}

export default EmptyState
