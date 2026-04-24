import { useEffect } from 'react'
import {
  configureSocketAuth,
  disableSocketReconnect,
  getSocketToken,
  socket,
} from '../lib/socket'
import { useSessionStore } from '../store/sessionStore'
import type { GradingResult, SessionSnapshot } from '../types/lecture'
import type {
  QuestionChangedPayload,
  QuestionStartedPayload,
  RawStudentResultPayload,
  SessionStateEnvelope,
  SocketConnectionMeta,
  StudentHistoryPayload,
} from '../types/socket'

interface UseSocketOptions {
  enabled: boolean
  connectionMeta: SocketConnectionMeta | null
}

let disconnectTimer: ReturnType<typeof setTimeout> | null = null

const normalizeSessionStatePayload = (
  payload: SessionStateEnvelope,
): SessionSnapshot => {
  const snapshot = payload.snapshot

  return {
    state: snapshot?.status ?? payload.dashboard?.status ?? 'waiting',
    question:
      snapshot?.currentQuestion ?? payload.dashboard?.currentQuestion ?? null,
    questionIndex: snapshot?.questionIndex ?? 0,
    totalQuestions: snapshot?.totalQuestions ?? 0,
    totalStudents: snapshot?.totalStudents,
    connectedStudents: snapshot?.connectedStudents,
    submittedStudents: snapshot?.submittedStudents,
    allSubmitted: snapshot?.allSubmitted ?? payload.dashboard?.allSubmitted,
  }
}

const normalizeQuestionChangedPayload = (payload: QuestionChangedPayload) => ({
  status: payload.status,
  question: payload.question,
  questionIndex: payload.questionIndex,
  totalQuestions: payload.totalQuestions,
})

export function useSocket({ enabled, connectionMeta }: UseSocketOptions) {
  const studentProfile = useSessionStore((state) => state.studentProfile)
  const currentQuestion = useSessionStore((state) => state.currentQuestion)
  const setConnectionStatus = useSessionStore(
    (state) => state.setConnectionStatus,
  )
  const setError = useSessionStore((state) => state.setError)
  const clearError = useSessionStore((state) => state.clearError)
  const applySessionState = useSessionStore((state) => state.applySessionState)
  const applyInstructorDashboard = useSessionStore(
    (state) => state.applyInstructorDashboard,
  )
  const applyQuestionStarted = useSessionStore(
    (state) => state.applyQuestionStarted,
  )
  const applySubmissionComplete = useSessionStore(
    (state) => state.applySubmissionComplete,
  )
  const setAllSubmitted = useSessionStore((state) => state.setAllSubmitted)
  const setGradingStarted = useSessionStore((state) => state.setGradingStarted)
  const applyGradingCompleted = useSessionStore(
    (state) => state.applyGradingCompleted,
  )
  const applyStudentResult = useSessionStore(
    (state) => state.applyStudentResult,
  )
  const applyStudentHistory = useSessionStore(
    (state) => state.applyStudentHistory,
  )
  const applyQuestionChanged = useSessionStore(
    (state) => state.applyQuestionChanged,
  )

  useEffect(() => {
    if (!enabled || connectionMeta == null) {
      return
    }

    if (disconnectTimer != null) {
      clearTimeout(disconnectTimer)
      disconnectTimer = null
    }

    const token = getSocketToken()

    if (!token) {
      disableSocketReconnect()
      setConnectionStatus('disconnected')
      setError('인증 토큰이 없어 소켓 연결을 시작할 수 없습니다.')
      return
    }

    configureSocketAuth(token)

    const requestHistoryIfFinished = (state: string) => {
      if (connectionMeta.role === 'student' && state === 'finished') {
        socket.emit('student:requestHistory')
      }
    }

    const handleConnect = () => {
      setConnectionStatus('connected')
      clearError()
      socket.emit('session:requestState')
    }

    const handleDisconnect = () => {
      setConnectionStatus('disconnected')
    }

    const handleConnectError = (error: Error) => {
      const message = error.message || '소켓 연결에 실패했습니다.'
      const isAuthFailure =
        /jwt|token|auth|unauthorized|forbidden|authentication/i.test(message)

      if (isAuthFailure) {
        disableSocketReconnect()
      }

      setConnectionStatus('disconnected')
      setError(
        isAuthFailure
          ? '소켓 인증에 실패해 자동 재연결을 중단했습니다. JWT를 확인해 주세요.'
          : '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
    }

    const handleReconnectAttempt = () => {
      setConnectionStatus('reconnecting')
    }

    const handleSessionState = (payload: SessionStateEnvelope) => {
      const normalizedPayload = normalizeSessionStatePayload(payload)
      applySessionState(normalizedPayload)

      if (payload.dashboard != null) {
        applyInstructorDashboard(payload.dashboard)
      }

      requestHistoryIfFinished(normalizedPayload.state)
    }

    const handleQuestionStarted = (payload: QuestionStartedPayload) => {
      applyQuestionStarted(payload)
    }

    const handleSubmissionComplete = applySubmissionComplete
    const handleAllSubmitted = () => {
      setAllSubmitted(true)
    }
    const handleGradingStarted = () => {
      setGradingStarted()
    }
    const handleGradingCompleted = () => {
      applyGradingCompleted({
        questionId: currentQuestion?.id ?? '',
        gradedCount: 0,
      })
    }
    const handleStudentResult = (payload: RawStudentResultPayload) => {
      const normalizedResult: GradingResult = {
        questionId: payload.questionId,
        studentId: studentProfile?.studentId ?? '',
        name: studentProfile?.name ?? '',
        score: payload.result.score,
        maxScore: 100,
        feedback: payload.result.feedback,
        weaknesses: payload.result.weaknesses,
        improvements: payload.result.improvements,
        gradedAt: payload.result.gradedAt,
      }

      applyStudentResult({ result: normalizedResult })
    }
    const handleStudentHistory = (payload: StudentHistoryPayload) => {
      applyStudentHistory(payload)
    }
    const handleQuestionChanged = (payload: QuestionChangedPayload) => {
      const normalizedPayload = normalizeQuestionChangedPayload(payload)
      applyQuestionChanged(normalizedPayload)
      requestHistoryIfFinished(normalizedPayload.status)
    }
    const handleErrorEvent = (payload: { message: string }) => {
      setError(payload.message)
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.io.on('reconnect_attempt', handleReconnectAttempt)
    socket.on('connect_error', handleConnectError)
    socket.on('session:state', handleSessionState)
    socket.on('instructor:dashboard', applyInstructorDashboard)
    socket.on('question:started', handleQuestionStarted)
    socket.on('student:submissionComplete', handleSubmissionComplete)
    socket.on('session:allSubmitted', handleAllSubmitted)
    socket.on('grading:started', handleGradingStarted)
    socket.on('grading:completed', handleGradingCompleted)
    socket.on('student:result', handleStudentResult)
    socket.on('student:history', handleStudentHistory)
    socket.on('question:changed', handleQuestionChanged)
    socket.on('error:event', handleErrorEvent)

    if (!socket.connected) {
      setConnectionStatus('connecting')
      socket.connect()
    } else {
      setConnectionStatus('connected')
      clearError()
      socket.emit('session:requestState')
    }

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.io.off('reconnect_attempt', handleReconnectAttempt)
      socket.off('connect_error', handleConnectError)
      socket.off('session:state', handleSessionState)
      socket.off('instructor:dashboard', applyInstructorDashboard)
      socket.off('question:started', handleQuestionStarted)
      socket.off('student:submissionComplete', handleSubmissionComplete)
      socket.off('session:allSubmitted', handleAllSubmitted)
      socket.off('grading:started', handleGradingStarted)
      socket.off('grading:completed', handleGradingCompleted)
      socket.off('student:result', handleStudentResult)
      socket.off('student:history', handleStudentHistory)
      socket.off('question:changed', handleQuestionChanged)
      socket.off('error:event', handleErrorEvent)

      disconnectTimer = setTimeout(() => {
        socket.disconnect()
        disableSocketReconnect()
        setConnectionStatus('disconnected')
        disconnectTimer = null
      }, 150)
    }
  }, [
    applyGradingCompleted,
    applyInstructorDashboard,
    applyQuestionChanged,
    applyQuestionStarted,
    applySessionState,
    applyStudentHistory,
    applyStudentResult,
    applySubmissionComplete,
    clearError,
    connectionMeta,
    currentQuestion,
    enabled,
    setAllSubmitted,
    setConnectionStatus,
    setError,
    setGradingStarted,
    studentProfile,
  ])
}
