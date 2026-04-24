import type { GradingResult } from '../../types/lecture'
import Badge from '../common/Badge'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import SectionHeader from '../common/SectionHeader'

interface GradingResultTableProps {
  results: GradingResult[]
}

function GradingResultTable({ results }: GradingResultTableProps) {
  if (results.length === 0) {
    return (
      <EmptyState
        title="채점 결과가 없습니다"
        description="채점이 완료되면 학생별 점수와 피드백이 이 영역에 표시됩니다."
      />
    )
  }

  return (
    <Card>
      <SectionHeader
        title="채점 결과"
        description="학생별 점수와 전달 피드백을 확인합니다."
      />
      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-100">
        <div className="hidden grid-cols-[1.2fr_0.5fr_1.3fr_1.3fr] gap-4 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-600 md:grid">
          <span>학생</span>
          <span>점수</span>
          <span>피드백</span>
          <span>부족한 점</span>
        </div>
        <div className="divide-y divide-slate-100">
          {results.map((result) => (
            <div
              key={result.studentId}
              className="grid gap-4 px-5 py-5 md:grid-cols-[1.2fr_0.5fr_1.3fr_1.3fr] md:items-start"
            >
              <div>
                <p className="font-semibold text-slate-900">{result.name}</p>
                <p className="text-sm text-slate-500">{result.studentId}</p>
              </div>
              <div>
                <Badge tone="green">
                  {result.score} / {result.maxScore}
                </Badge>
              </div>
              <p className="text-sm leading-6 text-slate-600">{result.feedback}</p>
              <div className="space-y-2">
                {result.weaknesses.slice(0, 2).map((point) => (
                  <p key={point} className="text-sm leading-6 text-slate-600">
                    • {point}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

export default GradingResultTable
