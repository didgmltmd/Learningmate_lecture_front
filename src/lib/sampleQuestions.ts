import type { Question } from '../types/lecture'

export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'q1',
    title: 'HTTP와 WebSocket의 차이를 설명해보세요.',
    description:
      '실시간 서비스 관점에서 HTTP 요청/응답 모델과 WebSocket 연결 방식의 차이를 설명하고, 어떤 상황에서 WebSocket이 더 적합한지 작성해보세요.',
    maxScore: 10,
    rubric: `HTTP와 WebSocket의 통신 구조 차이
양방향 실시간 통신의 장점
실제 사용 예시 제시`,
  },
  {
    id: 'q2',
    title: 'React 상태 관리 전략을 선택해보세요.',
    description:
      'Context API와 Zustand 중 하나를 선택했다고 가정하고 선택 이유와 장단점을 설명해보세요.',
    maxScore: 15,
    rubric: `선택 근거를 구체적으로 설명
장단점을 균형 있게 설명
프로젝트 상황에 맞는 판단 제시`,
  },
  {
    id: 'q3',
    title: '타입 안정성이 프론트엔드에 미치는 영향을 서술해보세요.',
    description:
      'TypeScript strict 모드가 프론트엔드 서비스 유지보수에 어떤 이점을 주는지 예를 들어 작성해보세요.',
    maxScore: 15,
    rubric: `실제 문제 예방 여부 언급
작업 관리 측면의 이점 포함
타입 오류 감소 효과 설명`,
  },
]
