import { useEffect, useMemo } from 'react'
import { socket } from '../lib/socket'
import { useSessionStore } from '../store/sessionStore'
import { useSocket } from './useSocket'

export function useInstructor() {
  const role = useSessionStore((state) => state.role)
  const setRole = useSessionStore((state) => state.setRole)
  const currentQuestion = useSessionStore((state) => state.currentQuestion)
  const setError = useSessionStore((state) => state.setError)
  const clearError = useSessionStore((state) => state.clearError)
  const resetLocalSession = useSessionStore((state) => state.resetLocalSession)

  useEffect(() => {
    if (role !== 'instructor') {
      setRole('instructor')
    }
  }, [role, setRole])

  const connectionMeta = useMemo(() => ({ role: 'instructor' as const }), [])

  useSocket({
    enabled: true,
    connectionMeta,
  })

  const startQuestion = () => {
    const questionId = currentQuestion?.id

    if (!questionId) {
      setError(
        '서버가 시작 가능한 실제 questionId를 내려주지 않아 첫 문제를 시작할 수 없습니다.',
      )
      return
    }

    socket.emit('instructor:startQuestion', { questionId })
  }

  const gradeAnswers = () => {
    const questionId = currentQuestion?.id

    if (!questionId) {
      setError('현재 문제 ID가 없어 채점을 시작할 수 없습니다.')
      return
    }

    socket.emit('instructor:gradeAnswers', { questionId })
  }

  return {
    startQuestion,
    gradeAnswers,
    nextQuestion: () => socket.emit('instructor:nextQuestion'),
    resetSession: () => {
      clearError()
      resetLocalSession()
      socket.emit('instructor:resetSession')
      socket.emit('session:requestState')
    },
  }
}
