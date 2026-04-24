import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  DashboardSummary,
  GradingResult,
  Question,
  Role,
  ScoreSummaryItem,
  SessionSnapshot,
  SessionState,
  StudentHistoryItem,
  StudentIdentity,
  StudentInfo,
  Submission,
} from "../types/lecture";
import type {
  GradingCompletedPayload,
  InstructorDashboardPayload,
  QuestionChangedPayload,
  QuestionStartedPayload,
  StudentHistoryPayload,
  StudentResultPayload,
  SubmissionCompletePayload,
} from "../types/socket";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting";

interface SessionStoreState {
  connectionStatus: ConnectionStatus;
  role: Role | null;
  studentProfile: StudentIdentity | null;
  sessionState: SessionState;
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  totalQuestions: number;
  dashboardSummary: DashboardSummary;
  participants: StudentInfo[];
  scoreSummary: ScoreSummaryItem[];
  submissions: Submission[];
  allSubmitted: boolean;
  myAnswer: string;
  isSubmittingAnswer: boolean;
  mySubmitted: boolean;
  myResult: GradingResult | null;
  studentHistory: StudentHistoryItem[];
  gradingResults: GradingResult[];
  lastError: string | null;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setRole: (role: Role | null) => void;
  setStudentProfile: (profile: StudentIdentity | null) => void;
  setMyAnswer: (answer: string) => void;
  setSubmittingAnswer: (isSubmitting: boolean) => void;
  clearError: () => void;
  setError: (message: string | null) => void;
  applySessionState: (payload: SessionSnapshot) => void;
  applyInstructorDashboard: (payload: InstructorDashboardPayload) => void;
  applyQuestionStarted: (payload: QuestionStartedPayload) => void;
  applyQuestionChanged: (payload: QuestionChangedPayload) => void;
  applySubmissionComplete: (payload: SubmissionCompletePayload) => void;
  setAllSubmitted: (value: boolean) => void;
  setGradingStarted: () => void;
  applyGradingCompleted: (payload: GradingCompletedPayload) => void;
  applyStudentResult: (payload: StudentResultPayload) => void;
  applyStudentHistory: (payload: StudentHistoryPayload) => void;
  resetLocalSession: () => void;
  clearSession: () => void;
}

function getStudentDerivedState(
  studentProfile: StudentIdentity | null,
  submissions: Submission[],
  gradingResults: GradingResult[],
  fallbackAnswer = "",
) {
  const studentId = studentProfile?.studentId;
  const mySubmission = studentId
    ? (submissions.find((submission) => submission.studentId === studentId) ??
      null)
    : null;
  const myResult = studentId
    ? (gradingResults.find((result) => result.studentId === studentId) ?? null)
    : null;

  return {
    myAnswer: mySubmission?.answer ?? fallbackAnswer,
    mySubmitted: Boolean(mySubmission),
    myResult,
  };
}

function buildParticipants(
  pendingStudents: StudentIdentity[],
  submittedStudentList: StudentIdentity[],
): StudentInfo[] {
  const submitted = submittedStudentList.map<StudentInfo>((student) => ({
    ...student,
    connected: true,
    submitted: true,
  }));
  const pending = pendingStudents
    .filter(
      (student) =>
        !submittedStudentList.some(
          (submittedStudent) =>
            submittedStudent.studentId === student.studentId,
        ),
    )
    .map<StudentInfo>((student) => ({
      ...student,
      connected: true,
      submitted: false,
    }));

  return [...submitted, ...pending];
}

function upsertHistoryItem(
  history: StudentHistoryItem[],
  item: StudentHistoryItem,
): StudentHistoryItem[] {
  const existingIndex = history.findIndex(
    (historyItem) => historyItem.questionId === item.questionId,
  );

  if (existingIndex === -1) {
    return [...history, item];
  }

  return history.map((historyItem, index) =>
    index === existingIndex ? { ...historyItem, ...item } : historyItem,
  );
}

function mergeStudentHistory(
  currentHistory: StudentHistoryItem[],
  incomingHistory: StudentHistoryItem[] | undefined,
) {
  if (incomingHistory == null || incomingHistory.length === 0) {
    return currentHistory;
  }

  return incomingHistory.reduce(
    (mergedHistory, item) => upsertHistoryItem(mergedHistory, item),
    currentHistory,
  );
}

function buildHistoryItem(
  question: Question,
  submission: Submission | null,
  result: GradingResult | null,
): StudentHistoryItem {
  return {
    questionId: question.id,
    questionTitle: question.title,
    questionDescription: question.description,
    questionImageUrl: question.imageUrl,
    questionPdfReference: question.pdfReference,
    answer: submission?.answer ?? "",
    score: result?.score ?? 0,
    maxScore: result?.maxScore ?? question.maxScore,
    feedback: result?.feedback ?? "",
    improvements: result?.improvements ?? [],
    weaknesses: result?.weaknesses ?? [],
    submittedAt: submission?.submittedAt,
    gradedAt: result?.gradedAt,
  };
}

const initialState = {
  connectionStatus: "disconnected" as ConnectionStatus,
  role: null as Role | null,
  studentProfile: null as StudentIdentity | null,
  sessionState: "waiting" as SessionState,
  currentQuestion: null as Question | null,
  currentQuestionIndex: 0,
  totalQuestions: 0,
  dashboardSummary: {
    totalStudents: 0,
    connectedStudents: 0,
    submittedStudents: 0,
    allSubmitted: false,
  } as DashboardSummary,
  participants: [] as StudentInfo[],
  scoreSummary: [] as ScoreSummaryItem[],
  submissions: [] as Submission[],
  allSubmitted: false,
  myAnswer: "",
  isSubmittingAnswer: false,
  mySubmitted: false,
  myResult: null as GradingResult | null,
  studentHistory: [] as StudentHistoryItem[],
  gradingResults: [] as GradingResult[],
  lastError: null as string | null,
};

export const useSessionStore = create<SessionStoreState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setConnectionStatus: (status) => set({ connectionStatus: status }),
      setRole: (role) => set({ role }),
      setStudentProfile: (profile) => {
        const current = get();
        const derived = getStudentDerivedState(
          profile,
          current.submissions,
          current.gradingResults,
          current.myAnswer,
        );

        set({ studentProfile: profile, ...derived });
      },
      setMyAnswer: (answer) => set({ myAnswer: answer }),
      setSubmittingAnswer: (isSubmitting) =>
        set({ isSubmittingAnswer: isSubmitting }),
      clearError: () => set({ lastError: null }),
      setError: (message) => set({ lastError: message }),
      applySessionState: (payload) => {
        const current = get();
        const submissions = payload.submissions ?? current.submissions;
        const gradingResults = payload.gradingResults ?? current.gradingResults;
        const derived = getStudentDerivedState(
          current.studentProfile,
          submissions,
          gradingResults,
          current.myAnswer,
        );

        set({
          sessionState: payload.state,
          currentQuestion: payload.question,
          currentQuestionIndex: payload.questionIndex,
          totalQuestions: payload.totalQuestions,
          dashboardSummary: {
            totalStudents:
              payload.totalStudents ?? current.dashboardSummary.totalStudents,
            connectedStudents:
              payload.connectedStudents ??
              current.dashboardSummary.connectedStudents,
            submittedStudents:
              payload.submittedStudents ??
              current.dashboardSummary.submittedStudents,
            allSubmitted: payload.allSubmitted ?? current.allSubmitted,
          },
          allSubmitted: payload.allSubmitted ?? false,
          submissions,
          studentHistory: mergeStudentHistory(
            current.studentHistory,
            payload.studentHistory,
          ),
          gradingResults,
          isSubmittingAnswer: false,
          ...derived,
        });
      },
      applyInstructorDashboard: (payload) => {
        const current = get();
        const participants = buildParticipants(
          payload.pendingStudents ?? [],
          payload.submittedStudentList ?? [],
        );

        set({
          sessionState: payload.status ?? current.sessionState,
          currentQuestion: payload.currentQuestion ?? current.currentQuestion,
          dashboardSummary: {
            totalStudents: payload.totalStudents,
            connectedStudents: payload.connectedStudents,
            submittedStudents: payload.submittedStudents,
            allSubmitted: payload.allSubmitted,
          },
          participants,
          scoreSummary: payload.scoreSummary ?? [],
          allSubmitted: payload.allSubmitted,
        });
      },
      applyQuestionStarted: (payload) =>
        set({
          sessionState: payload.status,
          currentQuestion: payload.question,
          currentQuestionIndex: payload.questionIndex,
          totalQuestions: payload.totalQuestions,
          submissions: [],
          allSubmitted: false,
          scoreSummary: [],
          gradingResults: [],
          myAnswer: "",
          mySubmitted: false,
          myResult: null,
          isSubmittingAnswer: false,
          dashboardSummary: {
            ...get().dashboardSummary,
            submittedStudents: 0,
            allSubmitted: false,
          },
          participants: get().participants.map((student) => ({
            ...student,
            submitted: false,
            submittedAt: undefined,
          })),
        }),
      applyQuestionChanged: (payload) =>
        set({
          sessionState: payload.status,
          currentQuestion: payload.question,
          currentQuestionIndex: payload.questionIndex,
          totalQuestions: payload.totalQuestions,
          submissions: [],
          allSubmitted: false,
          scoreSummary: [],
          gradingResults: [],
          myAnswer: "",
          mySubmitted: false,
          myResult: null,
          isSubmittingAnswer: false,
          dashboardSummary: {
            ...get().dashboardSummary,
            submittedStudents: 0,
            allSubmitted: false,
          },
          participants: get().participants.map((student) => ({
            ...student,
            submitted: false,
            submittedAt: undefined,
          })),
        }),
      applySubmissionComplete: (payload) => {
        const current = get();
        const studentId = current.studentProfile?.studentId;
        const nextSubmission =
          studentId == null
            ? null
            : {
                questionId: payload.questionId,
                studentId,
                answer: current.myAnswer,
                submittedAt: payload.submittedAt,
              };

        set({
          submissions: nextSubmission
            ? [
                ...current.submissions.filter(
                  (item) => item.studentId !== nextSubmission.studentId,
                ),
                nextSubmission,
              ]
            : current.submissions,
          mySubmitted: true,
          isSubmittingAnswer: false,
        });
      },
      setAllSubmitted: (value) =>
        set({
          allSubmitted: value,
          dashboardSummary: {
            ...get().dashboardSummary,
            allSubmitted: value,
          },
        }),
      setGradingStarted: () =>
        set({ sessionState: "grading", isSubmittingAnswer: false }),
      applyGradingCompleted: () =>
        set({
          sessionState: "result",
          isSubmittingAnswer: false,
        }),
      applyStudentResult: (payload) => {
        const current = get();
        const filteredResults = current.gradingResults.filter(
          (result) => result.studentId !== payload.result.studentId,
        );

        set({
          gradingResults: [...filteredResults, payload.result],
          studentHistory:
            current.currentQuestion != null &&
            current.studentProfile?.studentId === payload.result.studentId
              ? upsertHistoryItem(
                  current.studentHistory,
                  buildHistoryItem(
                    current.currentQuestion,
                    current.submissions.find(
                      (submission) =>
                        submission.studentId === payload.result.studentId,
                    ) ?? null,
                    payload.result,
                  ),
                )
              : current.studentHistory,
          myResult:
            current.studentProfile?.studentId === payload.result.studentId
              ? payload.result
              : current.myResult,
        });
      },
      applyStudentHistory: (payload) => {
        const current = get();

        set({
          studentHistory: mergeStudentHistory(
            current.studentHistory,
            payload.history,
          ),
        });
      },
      resetLocalSession: () =>
        set({
          ...initialState,
          role: get().role,
          studentProfile: get().studentProfile,
        }),
      clearSession: () =>
        set({
          ...initialState,
        }),
    }),
    {
      name: "live-lecture-session",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        role: state.role,
        studentProfile: state.studentProfile,
        studentHistory: state.studentHistory,
      }),
    },
  ),
);
