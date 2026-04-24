import { useMemo } from 'react'
import { socket } from '../lib/socket'
import { useSessionStore } from '../store/sessionStore'
import { useSocket } from './useSocket'

export function useStudent() {
  const studentProfile = useSessionStore((state) => state.studentProfile)
  const currentQuestion = useSessionStore((state) => state.currentQuestion)
  const myAnswer = useSessionStore((state) => state.myAnswer)
  const mySubmitted = useSessionStore((state) => state.mySubmitted)
  const isSubmittingAnswer = useSessionStore(
    (state) => state.isSubmittingAnswer,
  )
  const setMyAnswer = useSessionStore((state) => state.setMyAnswer)
  const setSubmittingAnswer = useSessionStore(
    (state) => state.setSubmittingAnswer,
  )
  const setRole = useSessionStore((state) => state.setRole)
  const setError = useSessionStore((state) => state.setError)

  const connectionMeta = useMemo(
    () =>
      studentProfile == null
        ? null
        : {
            role: 'student' as const,
            student: {
              studentId: studentProfile.studentId,
              name: studentProfile.name,
            },
          },
    [studentProfile],
  )

  useSocket({
    enabled: studentProfile != null,
    connectionMeta,
  })

  const submitAnswer = () => {
    if (studentProfile == null || currentQuestion == null) {
      setError('현재 제출 가능한 문제가 없습니다.')
      return
    }

    if (mySubmitted || isSubmittingAnswer) {
      return
    }

    if (!myAnswer.trim()) {
      setError('답안을 입력한 뒤 제출해 주세요.')
      return
    }

    setRole('student')
    setSubmittingAnswer(true)
    socket.emit('student:submitAnswer', {
      questionId: currentQuestion.id,
      answer: myAnswer.trim(),
    })
  }

  return {
    updateAnswer: setMyAnswer,
    submitAnswer,
    hasStudentProfile: studentProfile != null,
  }
}
