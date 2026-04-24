import type {
  GradingResult,
  Question,
  Role,
  ScoreSummaryItem,
  SessionState,
  StudentHistoryItem,
  StudentIdentity,
} from './lecture'

export interface SocketConnectionMeta {
  role: Role
  student?: StudentIdentity | null
}

export interface SetQuestionsPayload {
  questions: Question[]
}

export interface StartQuestionPayload {
  questionId: string
}

export interface SubmitAnswerPayload {
  questionId: string
  answer: string
}

export interface GradeAnswersPayload {
  questionId: string
}

export interface StudentHistoryPayload {
  studentId?: string
  summary?: {
    totalQuestions: number
    submittedCount: number
    averageScore: number
  }
  history: StudentHistoryItem[]
}

export interface SessionStateEnvelope {
  snapshot?: BackendSessionSnapshot
  dashboard?: InstructorDashboardPayload
}

export interface BackendSessionSnapshot {
  status: SessionState
  currentQuestion: Question | null
  questionIndex: number
  totalQuestions: number
  totalStudents: number
  connectedStudents: number
  submittedStudents: number
  allSubmitted: boolean
}

export interface InstructorDashboardPayload {
  status: SessionState
  currentQuestion: Question | null
  totalStudents: number
  connectedStudents: number
  submittedStudents: number
  pendingStudents: StudentIdentity[]
  submittedStudentList: StudentIdentity[]
  allSubmitted: boolean
  gradingCompleted: boolean
  scoreSummary: ScoreSummaryItem[]
}

export interface QuestionStartedPayload {
  status: 'answering'
  question: Question | null
  questionIndex: number
  totalQuestions: number
}

export interface SubmissionCompletePayload {
  questionId: string
  submittedAt: string
}

export interface AllSubmittedPayload {
  questionId: string
  totalStudents: number
}

export interface GradingStartedPayload {
  questionId: string
  totalSubmissions: number
}

export interface GradingCompletedPayload {
  questionId: string
  gradedCount: number
}

export interface RawStudentResultPayload {
  questionId: string
  result: {
    score: number
    feedback: string
    improvements: string[]
    weaknesses: string[]
    gradedAt: string
  }
}

export interface StudentResultPayload {
  result: GradingResult
}

export interface QuestionChangedPayload {
  status: SessionState
  question: Question | null
  questionIndex: number
  totalQuestions: number
}

export interface ErrorEventPayload {
  code?: string
  message: string
}

export interface ClientToServerEvents {
  'session:requestState': () => void
  'instructor:setQuestions': (payload: SetQuestionsPayload) => void
  'instructor:startQuestion': (payload: StartQuestionPayload) => void
  'student:submitAnswer': (payload: SubmitAnswerPayload) => void
  'student:requestHistory': () => void
  'instructor:gradeAnswers': (payload: GradeAnswersPayload) => void
  'instructor:nextQuestion': () => void
  'instructor:resetSession': () => void
}

export interface ServerToClientEvents {
  'session:state': (payload: SessionStateEnvelope) => void
  'instructor:dashboard': (payload: InstructorDashboardPayload) => void
  'question:started': (payload: QuestionStartedPayload) => void
  'student:submissionComplete': (payload: SubmissionCompletePayload) => void
  'session:allSubmitted': (payload: AllSubmittedPayload) => void
  'grading:started': (payload: GradingStartedPayload) => void
  'grading:completed': (payload: GradingCompletedPayload) => void
  'student:result': (payload: RawStudentResultPayload) => void
  'student:history': (payload: StudentHistoryPayload) => void
  'question:changed': (payload: QuestionChangedPayload) => void
  'error:event': (payload: ErrorEventPayload) => void
}
