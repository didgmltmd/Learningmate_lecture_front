import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import { loginAsInstructor, loginAsStudent } from '../lib/auth'
import { useSessionStore } from '../store/sessionStore'

function HomePage() {
  const navigate = useNavigate()
  const setRole = useSessionStore((state) => state.setRole)
  const setStudentProfile = useSessionStore((state) => state.setStudentProfile)
  const setError = useSessionStore((state) => state.setError)
  const clearError = useSessionStore((state) => state.clearError)

  const [selectedRole, setSelectedRole] = useState<'instructor' | 'student'>(
    'student',
  )
  const [instructorPassword, setInstructorPassword] = useState('')
  const [name, setName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setLocalError] = useState('')

  const handleInstructorEnter = async () => {
    if (!instructorPassword.trim()) {
      setLocalError('강사용 개발 비밀번호를 입력해주세요.')
      return
    }

    try {
      setIsLoading(true)
      setLocalError('')
      clearError()

      const response = await loginAsInstructor(instructorPassword.trim())
      window.localStorage.setItem('accessToken', response.accessToken)
      setRole('instructor')
      navigate('/instructor')
    } catch {
      const message = '강사용 개발 로그인에 실패했습니다.'
      setLocalError(message)
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStudentEnter = async () => {
    if (!name.trim() || !studentId.trim()) {
      setLocalError('이름과 학번을 모두 입력해주세요.')
      return
    }

    try {
      setIsLoading(true)
      setLocalError('')
      clearError()

      const profile = {
        name: name.trim(),
        studentId: studentId.trim(),
      }

      const response = await loginAsStudent(profile)
      window.localStorage.setItem('accessToken', response.accessToken)
      setRole('student')
      setStudentProfile(profile)
      navigate('/student')
    } catch {
      const message = '학생용 개발 로그인에 실패했습니다.'
      setLocalError(message)
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[36px] border border-white/70 bg-white/90 p-8 shadow-card backdrop-blur sm:p-10">
            <p className="text-sm font-semibold text-brand-600">
              Live Lecture Studio
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              실시간 문제 풀이 세션을 깔끔하게 운영하는 프론트엔드
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              강사는 대시보드에서 문제 시작, 제출 현황 확인, 채점, 다음 문제
              전환까지 한 번에 관리하고 학생은 현재 해야 할 행동만 보이는
              집중형 화면에서 답안을 제출할 수 있습니다.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                '실시간 제출 현황 반영',
                '상태별 자연스러운 화면 전환',
                '모바일 대응 카드 기반 UI',
              ].map((item) => (
                <div key={item} className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-sm font-medium leading-6 text-slate-700">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Card className="self-center">
            <p className="text-sm font-semibold text-slate-500">빠른 입장</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              역할을 선택하고 바로 시작하세요
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button
                disabled={isLoading}
                fullWidth
                onClick={() => setSelectedRole('instructor')}
                variant={selectedRole === 'instructor' ? 'primary' : 'secondary'}
              >
                강사용 입장
              </Button>
              <Button
                disabled={isLoading}
                fullWidth
                onClick={() => setSelectedRole('student')}
                variant={selectedRole === 'student' ? 'primary' : 'secondary'}
              >
                학생용 입장
              </Button>
            </div>

            {selectedRole === 'instructor' ? (
              <form
                className="mt-6 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  void handleInstructorEnter()
                }}
              >
                <p className="rounded-3xl bg-slate-50 p-5 text-sm leading-7 text-slate-600">
                  강사용은 개발 로그인 API로 비밀번호를 전달해 토큰을 발급받은 뒤
                  대시보드로 이동합니다.
                </p>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    개발 비밀번호
                  </span>
                  <input
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    disabled={isLoading}
                    onChange={(event) => setInstructorPassword(event.target.value)}
                    placeholder="dev_instructor_password"
                    type="password"
                    value={instructorPassword}
                  />
                </label>
                {error ? (
                  <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
                    {error}
                  </p>
                ) : null}
                <Button disabled={isLoading} fullWidth type="submit">
                  {isLoading ? '로그인 중...' : '강사용 대시보드 열기'}
                </Button>
              </form>
            ) : (
              <form
                className="mt-6 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  void handleStudentEnter()
                }}
              >
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    이름
                  </span>
                  <input
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    disabled={isLoading}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="예: 홍길동"
                    value={name}
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    학번 또는 studentId
                  </span>
                  <input
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    disabled={isLoading}
                    onChange={(event) => setStudentId(event.target.value)}
                    placeholder="예: 2026001"
                    value={studentId}
                  />
                </label>
                {error ? (
                  <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
                    {error}
                  </p>
                ) : null}
                <Button disabled={isLoading} fullWidth type="submit">
                  {isLoading ? '로그인 중...' : '학생용 입장'}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default HomePage
