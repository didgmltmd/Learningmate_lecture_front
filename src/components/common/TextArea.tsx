import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
}

function TextArea({ className, error, ...props }: TextAreaProps) {
  return (
    <div className="space-y-2">
      <textarea
        className={cn(
          'min-h-[220px] w-full resize-y rounded-3xl border border-slate-200 bg-white px-5 py-4 text-base leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-500',
          error && 'border-rose-300 focus:border-rose-500 focus:ring-rose-100',
          className,
        )}
        {...props}
      />
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  )
}

export default TextArea
