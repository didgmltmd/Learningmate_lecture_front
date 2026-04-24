import { useEffect, useRef, useState } from "react";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import Card from "../components/common/Card";
import EmptyState from "../components/common/EmptyState";
import InstructorScorePanel from "../components/instructor/InstructorScorePanel";
import QuestionControlPanel from "../components/instructor/QuestionControlPanel";
import StudentStatusList from "../components/instructor/StudentStatusList";
import SubmissionSummary from "../components/instructor/SubmissionSummary";
import { useInstructor } from "../hooks/useInstructor";
import DefaultLayout from "../layouts/DefaultLayout";
import {
  formatQuestionOrder,
  getSessionStateLabel,
  getSessionStateTone,
} from "../lib/utils";
import { useSessionStore } from "../store/sessionStore";

function InstructorPage() {
  const { startQuestion, gradeAnswers, nextQuestion, resetSession } =
    useInstructor();

  const sessionState = useSessionStore((state) => state.sessionState);
  const currentQuestion = useSessionStore((state) => state.currentQuestion);
  const currentQuestionIndex = useSessionStore(
    (state) => state.currentQuestionIndex,
  );
  const totalQuestions = useSessionStore((state) => state.totalQuestions);
  const students = useSessionStore((state) => state.participants);
  const allSubmitted = useSessionStore((state) => state.allSubmitted);
  const gradingResults = useSessionStore((state) => state.gradingResults);
  const scoreSummary = useSessionStore((state) => state.scoreSummary);

  const fullscreenTargetRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === fullscreenTargetRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleFullscreenToggle = async () => {
    if (document.fullscreenElement === fullscreenTargetRef.current) {
      await document.exitFullscreen();
      return;
    }

    await fullscreenTargetRef.current?.requestFullscreen();
  };

  return (
    <DefaultLayout description="" minimalHeader title="문제 진행">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-6">
          {currentQuestion ? (
            <div ref={fullscreenTargetRef}>
              <Card
                className={[
                  "rounded-[32px] border-slate-200 bg-white px-8 py-8 sm:px-10 sm:py-10",
                  isFullscreen ? "min-h-screen rounded-none px-10 py-10" : "min-h-[70vh]",
                ].join(" ")}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge tone={getSessionStateTone(sessionState)}>
                      {getSessionStateLabel(sessionState)}
                    </Badge>
                    <Badge tone="gray">
                      {formatQuestionOrder(currentQuestionIndex, totalQuestions)}
                    </Badge>
                    <Badge tone="blue">배점 {currentQuestion.maxScore}점</Badge>
                  </div>
                  <Button onClick={handleFullscreenToggle} variant="secondary">
                    {isFullscreen ? "전체화면 종료" : "전체화면"}
                  </Button>
                </div>

                <div className="mt-8">
                  <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                    {currentQuestion.title}
                  </h1>
                  <p className="mt-8 whitespace-pre-line text-xl leading-10 text-slate-700 sm:text-2xl sm:leading-[3rem]">
                    {currentQuestion.description}
                  </p>
                  {currentQuestion.imageUrl ? (
                    <div className="mt-8 overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50">
                      <img
                        alt={`${currentQuestion.title} 참고 이미지`}
                        className="max-h-[460px] w-full object-contain"
                        src={currentQuestion.imageUrl}
                      />
                    </div>
                  ) : null}
                </div>

              </Card>
            </div>
          ) : (
            <EmptyState title="표시 중인 문제가 없습니다" description="" />
          )}

          <QuestionControlPanel
            canGrade={allSubmitted && sessionState === "answering"}
            canNext={sessionState === "result"}
            canStart={sessionState === "waiting"}
            onGrade={gradeAnswers}
            onNext={nextQuestion}
            onReset={resetSession}
            onStart={startQuestion}
          />
        </div>

        <div className="space-y-4 lg:sticky lg:top-6">
          <SubmissionSummary allSubmitted={allSubmitted} students={students} />
          <StudentStatusList students={students} />
          <InstructorScorePanel
            gradingResults={gradingResults}
            scoreSummary={scoreSummary}
            sessionState={sessionState}
          />
        </div>
      </div>
    </DefaultLayout>
  );
}

export default InstructorPage;
