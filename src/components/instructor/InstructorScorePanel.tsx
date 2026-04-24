import type { GradingResult, ScoreSummaryItem, SessionState } from '../../types/lecture'
import Card from '../common/Card'

interface InstructorScorePanelProps {
  sessionState: SessionState
  scoreSummary: ScoreSummaryItem[]
  gradingResults: GradingResult[]
}

function mergeScoreRows(
  scoreSummary: ScoreSummaryItem[],
  gradingResults: GradingResult[],
) {
  const rows = new Map<
    string,
    {
      studentId: string
      name: string
      score: number
      maxScore: number
      feedback?: string
    }
  >()

  for (const item of scoreSummary) {
    rows.set(item.studentId, {
      studentId: item.studentId,
      name: item.name,
      score: item.score,
      maxScore: item.maxScore,
    })
  }

  for (const result of gradingResults) {
    rows.set(result.studentId, {
      studentId: result.studentId,
      name: result.name,
      score: result.score,
      maxScore: result.maxScore,
      feedback: result.feedback,
    })
  }

  return [...rows.values()].sort((left, right) => right.score - left.score)
}

function InstructorScorePanel({
  sessionState,
  scoreSummary,
  gradingResults,
}: InstructorScorePanelProps) {
  const rows = mergeScoreRows(scoreSummary, gradingResults)

  if (sessionState !== 'grading' && sessionState !== 'result') {
    return null
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">점수 확인</p>
          <p className="mt-1 text-xs text-slate-500">
            {sessionState === 'grading' ? '채점 진행 중' : '채점 완료'}
          </p>
        </div>
        <div
          className={
            sessionState === 'grading'
              ? 'rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700'
              : 'rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700'
          }
        >
          {rows.length}명
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-5 text-sm text-slate-500">
          {sessionState === 'grading'
            ? '점수가 들어오면 여기서 바로 확인할 수 있습니다.'
            : '아직 표시할 점수가 없습니다.'}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {rows.map((row) => (
            <div
              key={row.studentId}
              className="rounded-2xl border border-slate-200 px-4 py-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {row.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {row.studentId}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-lg font-semibold text-slate-950">
                    {row.score}
                    <span className="ml-1 text-sm font-medium text-slate-500">
                      / {row.maxScore}
                    </span>
                  </p>
                </div>
              </div>
              {row.feedback ? (
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {row.feedback}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

export default InstructorScorePanel
