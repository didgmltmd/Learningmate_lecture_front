import Button from '../common/Button'
import Card from '../common/Card'
import SectionHeader from '../common/SectionHeader'

interface QuestionControlPanelProps {
  canStart: boolean
  canGrade: boolean
  canNext: boolean
  onStart: () => void
  onGrade: () => void
  onNext: () => void
  onReset: () => void
}

function QuestionControlPanel({
  canStart,
  canGrade,
  canNext,
  onStart,
  onGrade,
  onNext,
  onReset,
}: QuestionControlPanelProps) {
  return (
    <Card>
      <SectionHeader title="문제 제어" description="세션 진행을 관리합니다." />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button disabled={!canStart} fullWidth onClick={onStart}>
          문제 시작
        </Button>
        <Button
          disabled={!canGrade}
          fullWidth
          onClick={onGrade}
          variant="secondary"
        >
          채점 시작
        </Button>
        <Button disabled={!canNext} fullWidth onClick={onNext}>
          다음 문제
        </Button>
        <Button fullWidth onClick={onReset} variant="danger">
          세션 초기화
        </Button>
      </div>
    </Card>
  )
}

export default QuestionControlPanel
