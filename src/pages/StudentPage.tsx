import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import LoadingOverlay from '../components/common/LoadingOverlay'
import AnswerEditor from '../components/student/AnswerEditor'
import ResultCard from '../components/student/ResultCard'
import StudentHistoryCarousel from '../components/student/StudentHistoryCarousel'
import StudentReportSummary from '../components/student/StudentReportSummary'
import SubmissionStatusCard from '../components/student/SubmissionStatusCard'
import { useStudent } from '../hooks/useStudent'
import DefaultLayout from '../layouts/DefaultLayout'
import { getSessionStateLabel, isCodeQuestion } from '../lib/utils'
import { useSessionStore } from '../store/sessionStore'

function StudentPage() {
  const { updateAnswer, submitAnswer, hasStudentProfile } = useStudent()

  const studentProfile = useSessionStore((state) => state.studentProfile)
  const sessionState = useSessionStore((state) => state.sessionState)
  const currentQuestion = useSessionStore((state) => state.currentQuestion)
  const myAnswer = useSessionStore((state) => state.myAnswer)
  const mySubmitted = useSessionStore((state) => state.mySubmitted)
  const isSubmittingAnswer = useSessionStore(
    (state) => state.isSubmittingAnswer,
  )
  const myResult = useSessionStore((state) => state.myResult)
  const studentHistory = useSessionStore((state) => state.studentHistory)

  if (!hasStudentProfile || studentProfile == null) {
    return (
      <DefaultLayout
        description="학생 프로필 정보가 없으면 세션에 참여할 수 없습니다."
        eyebrow="Student Workspace"
        title="학생 정보가 필요합니다"
      >
        <EmptyState
          action={
            <Link
              className="inline-flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
              to="/"
            >
              홈으로 이동
            </Link>
          }
          description="홈 화면에서 이름과 학번을 입력한 뒤 학생으로 다시 입장해 주세요."
          title="입장 정보가 비어 있습니다"
        />
      </DefaultLayout>
    )
  }

  return (
    <DefaultLayout
      description={`${studentProfile.name} 님의 답안 작성 및 결과 확인 공간입니다.`}
      eyebrow="Student Workspace"
      title={getSessionStateLabel(sessionState)}
    >
      <div className="space-y-6">
        {sessionState === 'waiting' ? (
          <EmptyState
            description="강사가 문제를 시작하면 답안 작성 화면으로 전환됩니다."
            title="문제 시작을 기다리는 중입니다"
          />
        ) : null}

        {sessionState === 'finished' ? (
          studentHistory.length > 0 ? (
            <>
              <StudentReportSummary history={studentHistory} />
              <StudentHistoryCarousel history={studentHistory} />
            </>
          ) : (
            <EmptyState
              description="세션은 종료됐지만 개인 결과 기록이 없습니다. 서버가 개인 리포트를 다시 보내면 자동으로 표시됩니다."
              title="개인 결과 리포트를 불러오지 못했습니다"
            />
          )
        ) : null}

        {sessionState === 'answering' || sessionState === 'grading' ? (
          <>
            <SubmissionStatusCard
              state={sessionState}
              submitted={mySubmitted || isSubmittingAnswer}
            />
            <AnswerEditor
              disabled={mySubmitted || sessionState === 'grading'}
              isCodeQuestion={isCodeQuestion(currentQuestion)}
              isSubmitting={isSubmittingAnswer}
              onChange={updateAnswer}
              onSubmit={submitAnswer}
              value={myAnswer}
            />
          </>
        ) : null}

        {sessionState === 'grading' ? (
          <LoadingOverlay
            description="답안 채점이 끝나면 결과가 자동으로 표시됩니다."
            title="강사가 답안을 채점 중입니다"
          />
        ) : null}

        {sessionState === 'result' && myResult ? (
          <ResultCard
            isCodeQuestion={isCodeQuestion(currentQuestion)}
            pdfReference={currentQuestion?.pdfReference}
            result={myResult}
            submittedAnswer={myAnswer}
          />
        ) : null}
      </div>
    </DefaultLayout>
  )
}

export default StudentPage
