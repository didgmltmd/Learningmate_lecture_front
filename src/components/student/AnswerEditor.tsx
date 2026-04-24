import type { KeyboardEventHandler } from 'react'
import Button from '../common/Button'
import Card from '../common/Card'
import SectionHeader from '../common/SectionHeader'
import TextArea from '../common/TextArea'

interface AnswerEditorProps {
  value: string
  disabled: boolean
  isSubmitting: boolean
  isCodeQuestion?: boolean
  onChange: (value: string) => void
  onSubmit: () => void
}

function AnswerEditor({
  value,
  disabled,
  isSubmitting,
  isCodeQuestion = false,
  onChange,
  onSubmit,
}: AnswerEditorProps) {
  const lines = Math.max(10, value.split('\n').length)
  const handleCodeKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (event) => {
    if (event.key !== 'Tab') {
      return
    }

    event.preventDefault()

    const { selectionStart, selectionEnd, value: currentValue } = event.currentTarget
    const nextValue =
      currentValue.slice(0, selectionStart) +
      '  ' +
      currentValue.slice(selectionEnd)

    onChange(nextValue)

    requestAnimationFrame(() => {
      event.currentTarget.selectionStart = selectionStart + 2
      event.currentTarget.selectionEnd = selectionStart + 2
    })
  }

  return (
    <Card>
      <SectionHeader
        title="답안 작성"
        description={
          isCodeQuestion
            ? '코드 문제이므로 에디터 형태로 답안을 작성할 수 있게 구성했습니다.'
            : '강사 화면의 문제를 보고 답안을 정리한 뒤 제출해 주세요.'
        }
      />

      <div className="mt-6">
        {isCodeQuestion ? (
          <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-[#0f172a] shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                editor
              </span>
            </div>

            <div className="grid grid-cols-[56px_minmax(0,1fr)]">
              <div className="select-none border-r border-slate-800 bg-slate-950 px-3 py-4 text-right text-xs leading-7 text-slate-500">
                {Array.from({ length: lines }, (_, index) => (
                  <div key={index}>{index + 1}</div>
                ))}
              </div>

              <TextArea
                className="min-h-[420px] rounded-none !border-0 !bg-[#0f172a] px-4 py-4 font-mono text-[15px] leading-7 !text-slate-100 placeholder:!text-slate-500 focus:!border-0 focus:!ring-0 focus-visible:!border-0 focus-visible:!ring-0 disabled:!bg-[#111827] disabled:!text-slate-400"
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleCodeKeyDown}
                placeholder="// 코드를 입력해 주세요."
                spellCheck={false}
                value={value}
              />
            </div>
          </div>
        ) : (
          <TextArea
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            placeholder="답안을 작성해 주세요."
            value={value}
          />
        )}
      </div>

      <div className="mt-5">
        <Button
          disabled={disabled || !value.trim()}
          fullWidth
          onClick={onSubmit}
        >
          {isSubmitting ? '제출 중...' : '답안 제출'}
        </Button>
      </div>
    </Card>
  )
}

export default AnswerEditor
