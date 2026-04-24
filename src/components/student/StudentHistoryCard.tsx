import type { PdfReference, StudentHistoryItem } from '../../types/lecture'
import {
  extractTrailingCodeSnippet,
  formatCodeSnippet,
} from '../../lib/utils'
import Badge from '../common/Badge'
import Card from '../common/Card'
import CodeBlock from '../common/CodeBlock'
import ContentRenderer from '../common/ContentRenderer'

interface StudentHistoryCardProps {
  index: number
  item: StudentHistoryItem
}

function StudentHistoryCard({ index, item }: StudentHistoryCardProps) {
  return (
    <Card className="h-full p-8 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge tone="blue">문제 {index + 1}</Badge>
          <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">
            {item.questionTitle}
          </h3>
          <div className="mt-4">
            <PdfReferenceLink reference={item.questionPdfReference} />
          </div>
        </div>
        <div className="rounded-[28px] bg-blue-50 px-6 py-5 text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
            Score
          </p>
          <p className="mt-2 text-4xl font-semibold text-blue-900">
            {item.score}
            <span className="ml-2 text-xl text-blue-700">
              / {item.maxScore}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_380px]">
        <div className="space-y-6">
          <section>
            <p className="text-sm font-semibold text-slate-500">문제 설명</p>
            <div className="mt-3 rounded-[28px] bg-slate-50 p-6">
              <ContentRenderer
                paragraphClassName="whitespace-pre-line text-base leading-8 text-slate-700"
                value={item.questionDescription}
              />
              {item.questionImageUrl ? (
                <div className="mt-5 overflow-hidden rounded-[24px] border border-slate-200 bg-white">
                  <img
                    alt={`${item.questionTitle} 참고 이미지`}
                    className="max-h-[360px] w-full object-contain"
                    src={item.questionImageUrl}
                  />
                </div>
              ) : null}
            </div>
          </section>

          <section>
            <p className="text-sm font-semibold text-slate-500">
              내가 제출한 답안
            </p>
            <div className="mt-3">
              {item.answer.trim() ? (
                <CodeBlock code={item.answer} variant="dark" />
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-500">
                  제출한 답안이 없습니다.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-[30px] bg-slate-50 p-7">
            <p className="text-sm font-semibold text-slate-500">종합 피드백</p>
            <div className="mt-4">
              <ContentRenderer
                paragraphClassName="whitespace-pre-line text-lg leading-9 text-slate-800"
                value={item.feedback || '피드백 정보가 아직 없습니다.'}
              />
            </div>
          </section>

          <section className="rounded-[30px] bg-amber-50 p-7">
            <p className="text-lg font-semibold text-amber-900">
              감점 항목
            </p>
            <div className="mt-5 space-y-4">
              {item.weaknesses.length > 0 ? (
                item.weaknesses.map((point) => (
                  <div
                    key={point}
                    className="rounded-2xl border border-amber-200/70 bg-white/70 px-5 py-4"
                  >
                    <ContentRenderer
                      paragraphClassName="whitespace-pre-line text-base leading-8 text-amber-950"
                      value={point}
                    />
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-amber-200/70 bg-white/70 px-5 py-4">
                  <p className="text-base leading-8 text-amber-950">
                    감점 항목이 없습니다.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-[30px] bg-emerald-50 p-7">
            <p className="text-lg font-semibold text-emerald-900">보완 사항</p>
            <div className="mt-5 space-y-4">
              {item.improvements.length > 0 ? (
                item.improvements.map((point) => (
                  <ImprovementCard key={point} value={point} />
                ))
              ) : (
                <div className="rounded-2xl border border-emerald-200/70 bg-white/75 px-5 py-4">
                  <p className="text-base leading-8 text-emerald-950">
                    보완 사항이 없습니다.
                  </p>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </Card>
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
  const label =
    reference.page != null ? `PDF 참고하기 p.${reference.page}` : 'PDF 참고하기'

  return (
    <div>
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
        <p className="mt-2 max-w-[320px] text-xs leading-5 text-slate-500">
          {reference.section}
        </p>
      ) : null}
    </div>
  )
}

export default StudentHistoryCard
