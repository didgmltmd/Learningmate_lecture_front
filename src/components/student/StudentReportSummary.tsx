import type { StudentHistoryItem } from '../../types/lecture'
import Card from '../common/Card'

interface StudentReportSummaryProps {
  history: StudentHistoryItem[]
}

function StudentReportSummary({ history }: StudentReportSummaryProps) {
  const totalQuestions = history.length
  const submittedCount = history.filter((item) => item.answer.trim()).length
  const averageScore =
    totalQuestions === 0
      ? 0
      : history.reduce((sum, item) => sum + item.score, 0) / totalQuestions

  return (
    <Card>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-600">개인 결과 리포트</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            전체 문제 풀이 기록
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            종료된 세션에서 제출했던 문제별 답안과 피드백을 다시 확인할 수
            있습니다.
          </p>
        </div>
        <div className="rounded-[28px] bg-blue-50 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
            Average Score
          </p>
          <p className="mt-2 text-4xl font-semibold text-blue-900">
            {averageScore.toFixed(1)}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">총 문제 수</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {totalQuestions}
          </p>
        </div>
        <div className="rounded-3xl bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">제출 완료 수</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-900">
            {submittedCount}
          </p>
        </div>
        <div className="rounded-3xl bg-amber-50 p-5">
          <p className="text-sm text-amber-700">누적 점수</p>
          <p className="mt-2 text-3xl font-semibold text-amber-900">
            {history.reduce((sum, item) => sum + item.score, 0)}
          </p>
        </div>
      </div>
    </Card>
  )
}

export default StudentReportSummary
