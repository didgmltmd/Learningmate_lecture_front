export type Role = 'instructor' | 'student'

export type SessionState =
  | 'waiting'
  | 'answering'
  | 'grading'
  | 'result'
  | 'finished'

export interface Question {
  id: string
  title: string
  description: string
  imageUrl?: string
  topic?: string
  questionType?: string
  givenCode?: string
  solutionCode?: string
  explanation?: string
  expectedAnswer?: string
  rubric?: string
  pdfReference?: PdfReference
  maxScore: number
}

export interface PdfReference {
  title: string
  fileUrl: string
  page?: number
  section?: string
  keywords?: string[]
}

export interface StudentIdentity {
  studentId: string
  name: string
}

export interface StudentInfo extends StudentIdentity {
  connected: boolean
  submitted: boolean
  submittedAt?: string
}

export interface Submission {
  questionId?: string
  studentId: string
  answer: string
  submittedAt: string
}

export interface GradingResult {
  questionId?: string
  studentId: string
  name: string
  score: number
  maxScore: number
  feedback: string
  weaknesses: string[]
  improvements: string[]
  gradedAt?: string
}

export interface StudentHistoryItem {
  questionId: string
  questionTitle: string
  questionDescription: string
  questionImageUrl?: string
  questionPdfReference?: PdfReference
  answer: string
  score: number
  maxScore: number
  feedback: string
  improvements: string[]
  weaknesses: string[]
  submittedAt?: string
  gradedAt?: string
}

export interface DashboardSummary {
  totalStudents: number
  connectedStudents: number
  submittedStudents: number
  allSubmitted: boolean
}

export interface ScoreSummaryItem extends StudentIdentity {
  userId?: string
  score: number
  maxScore: number
}

export interface SessionSnapshot {
  state: SessionState
  question: Question | null
  questionIndex: number
  totalQuestions: number
  totalStudents?: number
  connectedStudents?: number
  submittedStudents?: number
  students?: StudentInfo[]
  submissions?: Submission[]
  allSubmitted?: boolean
  gradingResults?: GradingResult[]
  studentHistory?: StudentHistoryItem[]
}
