import { useState } from 'react'
import type { StudentHistoryItem } from '../../types/lecture'
import Button from '../common/Button'
import StudentHistoryCard from './StudentHistoryCard'

interface StudentHistoryCarouselProps {
  history: StudentHistoryItem[]
}

function StudentHistoryCarousel({ history }: StudentHistoryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (history.length === 0) {
    return null
  }

  const activeItem = history[activeIndex]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-slate-900">
            문제별 상세 리포트
          </h3>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            데스크톱에서는 목록에서 선택하고, 모바일에서는 카드 리스트로
            전체 결과를 확인할 수 있습니다.
          </p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <Button
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
            variant="secondary"
          >
            이전
          </Button>
          <Button
            disabled={activeIndex === history.length - 1}
            onClick={() =>
              setActiveIndex((index) => Math.min(history.length - 1, index + 1))
            }
            variant="secondary"
          >
            다음
          </Button>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1 sm:hidden">
        {history.map((item, index) => (
          <button
            key={item.questionId}
            className={`min-w-[180px] rounded-2xl border px-4 py-3 text-left transition ${
              index === activeIndex
                ? 'border-brand-200 bg-blue-50'
                : 'border-slate-200 bg-white'
            }`}
            onClick={() => setActiveIndex(index)}
            type="button"
          >
            <p className="text-xs font-semibold text-slate-500">
              문제 {index + 1}
            </p>
            <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900">
              {item.questionTitle}
            </p>
          </button>
        ))}
      </div>

      <div className="hidden gap-5 lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="space-y-3">
          {history.map((item, index) => (
            <button
              key={item.questionId}
              className={`w-full rounded-3xl border px-5 py-4 text-left transition ${
                index === activeIndex
                  ? 'border-brand-200 bg-blue-50 shadow-sm'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
              onClick={() => setActiveIndex(index)}
              type="button"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                Question {index + 1}
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-900">
                {item.questionTitle}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {item.score} / {item.maxScore}점
              </p>
            </button>
          ))}
        </div>
        <StudentHistoryCard index={activeIndex} item={activeItem} />
      </div>

      <div className="space-y-5 lg:hidden">
        {history.map((item, index) => (
          <StudentHistoryCard key={item.questionId} index={index} item={item} />
        ))}
      </div>
    </div>
  )
}

export default StudentHistoryCarousel
