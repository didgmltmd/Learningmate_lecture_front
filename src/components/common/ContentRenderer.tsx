import { looksLikeCode } from '../../lib/utils'
import CodeBlock from './CodeBlock'

interface ContentRendererProps {
  value: string
  paragraphClassName?: string
  codeVariant?: 'light' | 'dark'
}

function extractCodeFence(value: string) {
  const fencePattern = /```(?:[\w-]+)?\n?([\s\S]*?)```/
  const match = value.match(fencePattern)

  if (!match) {
    return null
  }

  return {
    before: value.slice(0, match.index).trim(),
    code: match[1]?.trim() ?? '',
    after: value.slice((match.index ?? 0) + match[0].length).trim(),
  }
}

function ContentRenderer({
  value,
  paragraphClassName = 'whitespace-pre-line text-base leading-8 text-slate-800',
  codeVariant = 'light',
}: ContentRendererProps) {
  const text = value.trim()

  if (!text) {
    return null
  }

  const codeFence = extractCodeFence(text)

  if (codeFence) {
    return (
      <div className="space-y-4">
        {codeFence.before ? (
          <p className={paragraphClassName}>{codeFence.before}</p>
        ) : null}
        {codeFence.code ? (
          <CodeBlock code={codeFence.code} variant={codeVariant} />
        ) : null}
        {codeFence.after ? (
          <p className={paragraphClassName}>{codeFence.after}</p>
        ) : null}
      </div>
    )
  }

  if (looksLikeCode(text) && text.includes('\n')) {
    return <CodeBlock code={text} variant={codeVariant} />
  }

  return <p className={paragraphClassName}>{text}</p>
}

export default ContentRenderer
