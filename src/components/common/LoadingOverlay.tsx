import Card from './Card'

interface LoadingOverlayProps {
  title: string
  description?: string
}

function LoadingOverlay({ title, description }: LoadingOverlayProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600" />
      <div>
        <p className="text-lg font-semibold text-slate-900">{title}</p>
        {description ? (
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        ) : null}
      </div>
    </Card>
  )
}

export default LoadingOverlay
