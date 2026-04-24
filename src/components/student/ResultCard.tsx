import type { GradingResult, PdfReference } from '../../types/lecture'
import {
  extractTrailingCodeSnippet,
  formatCodeSnippet,
} from '../../lib/utils'
import Card from '../common/Card'
import CodeBlock from '../common/CodeBlock'
import ContentRenderer from '../common/ContentRenderer'
import SectionHeader from '../common/SectionHeader'
import TextArea from '../common/TextArea'

interface ResultCardProps {
  result: GradingResult
  submittedAnswer: string
  isCodeQuestion?: boolean
  pdfReference?: PdfReference
}

function ResultCard({
  result,
  submittedAnswer,
  isCodeQuestion = false,
  pdfReference,
}: ResultCardProps) {
  return (
    <Card className="p-8 sm:p-10">
      <SectionHeader
        title="채점 결과"
        description="종합 피드백과 감점 항목, 보완 방향을 한눈에 확인할 수 있도록 정리했습니다."
        action={
          <div className="flex flex-col items-end gap-3">
            <div className="rounded-[28px] bg-blue-50 px-6 py-5 text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                Score
              </p>
              <p className="mt-2 text-4xl font-semibold text-blue-900">
                {result.score}
                <span className="ml-2 text-xl text-blue-700">
                  / {result.maxScore}
                </span>
              </p>
            </div>
            <PdfReferenceLink reference={pdfReference} />
          </div>
        }
      />

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_380px]">
        <div className="space-y-6">
          <section className="rounded-[30px] border border-slate-200 bg-white p-7 sm:p-8">
            <p className="text-sm font-semibold text-slate-500">
              내가 제출한 답안
            </p>
            <div className="mt-4">
              <SubmittedAnswerPreview
                isCodeQuestion={isCodeQuestion}
                value={submittedAnswer}
              />
            </div>
          </section>

          <section className="rounded-[30px] bg-slate-50 p-7 sm:p-8">
            <p className="text-sm font-semibold text-slate-500">종합 피드백</p>
            <div className="mt-4">
              <ContentRenderer
                paragraphClassName="whitespace-pre-line text-lg leading-9 text-slate-800"
                value={result.feedback}
              />
            </div>
          </section>

          <section className="rounded-[30px] bg-amber-50 p-7 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="text-lg font-semibold text-amber-900">감점된 항목</p>
              <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-semibold text-amber-800">
                {result.weaknesses.length}건
              </span>
            </div>
            <div className="mt-5 space-y-4">
              {result.weaknesses.length > 0 ? (
                result.weaknesses.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-amber-200/70 bg-white/70 px-5 py-4"
                  >
                    <ContentRenderer
                      paragraphClassName="whitespace-pre-line text-base leading-8 text-amber-950"
                      value={item}
                    />
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-amber-200/70 bg-white/70 px-5 py-4">
                  <p className="text-base leading-8 text-amber-950">
                    감점된 항목이 없습니다.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="rounded-[30px] bg-emerald-50 p-7 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-semibold text-emerald-900">보완 사항</p>
            <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-semibold text-emerald-800">
              {result.improvements.length}건
            </span>
          </div>
          <p className="mt-3 text-sm leading-7 text-emerald-800">
            제출한 답안을 기준으로 어떤 부분을 더 보강해야 정답에 가까워지는지
            바로 반영할 수 있게 정리했습니다.
          </p>
          <div className="mt-5 space-y-4">
            {result.improvements.length > 0 ? (
              result.improvements.map((item) => (
                <ImprovementCard key={item} value={item} />
              ))
            ) : (
              <div className="rounded-2xl border border-emerald-200/70 bg-white/75 px-5 py-4">
                <p className="text-base leading-8 text-emerald-950">
                  추가 보완 사항이 없습니다.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </Card>
  )
}

function SubmittedAnswerPreview({
  value,
  isCodeQuestion = false,
}: {
  value: string
  isCodeQuestion?: boolean
}) {
  const answer = value.trim()

  if (!answer) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-500">
        제출한 답안이 없습니다.
      </div>
    )
  }

  if (isCodeQuestion) {
    const lines = Math.max(10, answer.split('\n').length)

    return (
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

          <textarea
            className="min-h-[420px] w-full resize-none rounded-none border-0 bg-[#0f172a] px-4 py-4 font-mono text-[15px] leading-7 text-slate-100 outline-none focus:border-0 focus:ring-0 focus-visible:border-0 focus-visible:ring-0"
            readOnly
            spellCheck={false}
            value={answer}
          />
        </div>
      </div>
    )
  }

  return (
    <TextArea
      className="min-h-[220px] resize-none"
      disabled
      value={answer}
    />
  )
}

function ImprovementCard({ value }: { value: string }) {
  const split = extractTrailingCodeSnippet(value)

  if (!split) {
    return (
      <div className="rounded-2xl border border-emerald-200/70 bg-white/75 px-5 py-4">
        <ContentRenderer
          codeVariant="dark"
          paragraphClassName="whitespace-pre-line text-base leading-8 text-emerald-950"
          value={value}
        />
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-emerald-200/70 bg-white/75 px-5 py-4">
      {split.narrative ? (
        <p className="whitespace-pre-line text-base leading-8 text-emerald-950">
          {split.narrative}
        </p>
      ) : null}
      <div className={split.narrative ? 'mt-4' : ''}>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
          코드 첨삭
        </p>
        <CodeBlock code={formatCodeSnippet(split.code)} variant="dark" />
      </div>
    </div>
  )
}

function PdfReferenceLink({ reference }: { reference?: PdfReference }) {
  if (!reference) {
    return null
  }

  const href =
    reference.page != null
      ? `${reference.fileUrl}#page=${reference.page}`
      : reference.fileUrl
  const label = reference.page != null ? `PDF 참고하기 p.${reference.page}` : 'PDF 참고하기'

  return (
    <div className="max-w-[280px] text-right">
      <a
        className="inline-flex h-11 items-center justify-center rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700"
        href={href}
        rel="noreferrer"
        target="_blank"
        title={[reference.title, reference.section].filter(Boolean).join(' - ')}
      >
        {label}
      </a>
      {reference.section ? (
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {reference.section}
        </p>
      ) : null}
    </div>
  )
}

export default ResultCard
