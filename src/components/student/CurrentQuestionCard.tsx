import type { Question } from '../../types/lecture'
import Badge from '../common/Badge'
import Card from '../common/Card'

interface CurrentQuestionCardProps {
  question: Question
  questionOrderLabel: string
}

function CurrentQuestionCard({
  question,
  questionOrderLabel,
}: CurrentQuestionCardProps) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge tone="blue">{questionOrderLabel}</Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
            {question.title}
          </h2>
        </div>
        <div className="rounded-2xl bg-blue-50 px-4 py-3 text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
            Score
          </p>
          <p className="mt-1 text-xl font-semibold text-blue-900">
            {question.maxScore}점
          </p>
        </div>
      </div>

      <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-700">
        {question.description}
      </p>

      {question.imageUrl ? (
        <div className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50">
          <img
            alt={`${question.title} 참고 이미지`}
            className="max-h-[420px] w-full object-contain"
            src={question.imageUrl}
          />
        </div>
      ) : null}
    </Card>
  )
}

export default CurrentQuestionCard
