import type { Role, StudentIdentity } from '../types/lecture'

interface DevAuthResponse {
  accessToken: string
  user: {
    userId: string
    role: Role
    studentId?: string
    name?: string
  }
}

const apiBaseUrl =
  import.meta.env.VITE_SERVER_URL?.trim() || 'http://localhost:3000'

async function requestDevToken(
  path: string,
  body: Record<string, string>,
): Promise<DevAuthResponse> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error('개발용 로그인 요청에 실패했습니다.')
  }

  return (await response.json()) as DevAuthResponse
}

export async function loginAsInstructor(password: string) {
  return requestDevToken('/api/auth/dev/instructor', { password })
}

export async function loginAsStudent(profile: StudentIdentity) {
  return requestDevToken('/api/auth/dev/student', {
    userId: `student-user-${profile.studentId}`,
    studentId: profile.studentId,
    name: profile.name,
  })
}
