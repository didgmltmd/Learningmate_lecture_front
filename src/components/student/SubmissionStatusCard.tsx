import type { SessionState } from '../../types/lecture'
import Badge from '../common/Badge'
import Card from '../common/Card'

interface SubmissionStatusCardProps {
  submitted: boolean
  state: SessionState
}

function SubmissionStatusCard({
  submitted,
  state,
}: SubmissionStatusCardProps) {
  const description =
    state === 'grading'
      ? '강사가 답안을 검토하고 있습니다. 채점이 끝나면 결과가 자동으로 표시됩니다.'
      : submitted
        ? '답안을 정상적으로 제출했습니다. 채점을 기다려 주세요.'
        : '제출 전까지는 답안을 자유롭게 수정할 수 있습니다.'

  return (
    <Card className="bg-slate-900 text-white">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">제출 상태</p>
          <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
        </div>
        <Badge tone={submitted ? 'green' : 'gray'}>
          {submitted ? '제출 완료' : '작성 중'}
        </Badge>
      </div>
    </Card>
  )
}

export default SubmissionStatusCard
