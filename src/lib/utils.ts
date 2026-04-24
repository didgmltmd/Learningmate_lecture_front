import { clsx, type ClassValue } from 'clsx'
import type { Question, SessionState } from '../types/lecture'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function getSessionStateLabel(state: SessionState) {
  switch (state) {
    case 'waiting':
      return '대기 중'
    case 'answering':
      return '문제 풀이 중'
    case 'grading':
      return '채점 중'
    case 'result':
      return '결과 확인'
    case 'finished':
      return '종료'
    default:
      return state
  }
}

export function getSessionStateTone(state: SessionState) {
  switch (state) {
    case 'waiting':
      return 'gray'
    case 'answering':
      return 'blue'
    case 'grading':
      return 'amber'
    case 'result':
      return 'green'
    case 'finished':
      return 'slate'
  }
}

export function getConnectionLabel(status: string) {
  switch (status) {
    case 'connected':
      return '연결됨'
    case 'connecting':
      return '연결 중'
    case 'reconnecting':
      return '재연결 중'
    default:
      return '연결 끊김'
  }
}

export function formatQuestionOrder(index: number, total: number) {
  if (!Number.isFinite(index) || !Number.isFinite(total) || total <= 0) {
    return '문제 정보 없음'
  }

  return `${index + 1} / ${total}`
}

export function formatDateTime(value?: string) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value))
}

export function isCodeQuestion(question: Question | null | undefined) {
  if (!question) {
    return false
  }

  const type = question.questionType?.toLowerCase() ?? ''

  return Boolean(
    question.givenCode ||
      question.solutionCode ||
      question.expectedAnswer ||
      type.includes('code') ||
      type.includes('coding') ||
      type.includes('program'),
  )
}

export function looksLikeCode(value: string) {
  const trimmed = value.trim()

  if (!trimmed) {
    return false
  }

  if (trimmed.includes('```')) {
    return true
  }

  const codeSignals = [
    /[{};]/,
    /\b(const|let|var|function|return|if|else|for|while|class|import|export)\b/,
    /\b(int|void|char|float|double|String|boolean)\b/,
    /#include|Serial\.|pinMode|digitalWrite|delay\(/,
  ]

  return codeSignals.some((pattern) => pattern.test(trimmed))
}

export function extractTrailingCodeSnippet(value: string) {
  const text = value.trim()

  if (!text) {
    return null
  }

  const codeStartPattern =
    /(?:^|\n|\s)(void\s+\w+\s*\(|const\s+\w+|let\s+\w+|var\s+\w+|function\s+\w+|#include|pinMode\s*\(|digitalWrite\s*\(|delay\s*\(|Serial\.)/
  const match = codeStartPattern.exec(text)

  if (!match || match.index == null) {
    return null
  }

  const codeStart = match.index + (match[0].startsWith(' ') ? 1 : 0)
  const narrative = text.slice(0, codeStart).trim()
  const code = text.slice(codeStart).trim()

  if (!code || !looksLikeCode(code)) {
    return null
  }

  return {
    narrative,
    code,
  }
}

export function formatCodeSnippet(value: string) {
  return value
    .replace(/\r\n/g, '\n')
    .replace(/;\s*/g, ';\n')
    .replace(/\{\s*/g, '{\n  ')
    .replace(/\}\s*/g, '\n}\n')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim()
}
