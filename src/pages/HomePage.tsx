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
      setLocalError('강사 비밀번호를 입력해 주세요.')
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
      const message = '강사 입장에 실패했습니다. 비밀번호를 확인해 주세요.'
      setLocalError(message)
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStudentEnter = async () => {
    if (!name.trim() || !studentId.trim()) {
      setLocalError('이름과 학번을 모두 입력해 주세요.')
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
      const message = '학생 입장에 실패했습니다. 잠시 후 다시 시도해 주세요.'
      setLocalError(message)
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-950">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-5 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,0.95fr)_420px] lg:items-stretch">
          <section className="rounded-[28px] border border-slate-200 bg-white px-7 py-8 shadow-card sm:px-9 sm:py-10">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
              <span>러닝메이트</span>
              <span className="text-slate-300">/</span>
              <span>문제 풀이</span>
              <span className="text-slate-300">/</span>
              <span>IoT 기출</span>
            </div>

            <div className="mt-12 max-w-2xl">
              <p className="text-sm font-semibold text-blue-700">
                실시간 IoT 기출문제 풀이 세션
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                IoT기출문제풀기
              </h1>
              <p className="mt-6 text-base leading-8 text-slate-600">
                작년, 제작년에 나왔던 IoT 기출문제를 같이 풀어보며 답안을
                제출하는 실시간 문제 풀이 화면입니다. 강사는 문제를 순서대로
                진행하고, 학생은 각 문제에 답안을 제출한 뒤 채점 결과를
                확인합니다.
              </p>
            </div>

            <div className="mt-10 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-3">
              <InfoItem label="주제" value="IoT 기출문제" />
              <InfoItem label="방식" value="실시간 풀이" />
              <InfoItem label="대상" value="학생 답안 제출" />
            </div>
          </section>

          <Card className="self-center border-slate-200 bg-white p-7 sm:p-8">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Problem Access
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                세션 입장
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                학생은 이름과 학번으로, 강사는 비밀번호로 입장합니다.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
              <button
                className={[
                  'h-11 rounded-xl text-sm font-semibold transition',
                  selectedRole === 'student'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
                disabled={isLoading}
                onClick={() => setSelectedRole('student')}
                type="button"
              >
                학생
              </button>
              <button
                className={[
                  'h-11 rounded-xl text-sm font-semibold transition',
                  selectedRole === 'instructor'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
                disabled={isLoading}
                onClick={() => setSelectedRole('instructor')}
                type="button"
              >
                강사
              </button>
            </div>

            {selectedRole === 'instructor' ? (
              <form
                className="mt-6 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  void handleInstructorEnter()
                }}
              >
                <TextInput
                  disabled={isLoading}
                  label="강사 비밀번호"
                  onChange={setInstructorPassword}
                  placeholder="비밀번호 입력"
                  type="password"
                  value={instructorPassword}
                />
                <ErrorMessage message={error} />
                <Button disabled={isLoading} fullWidth type="submit">
                  {isLoading ? '입장 중...' : '강사로 입장'}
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
                <TextInput
                  disabled={isLoading}
                  label="이름"
                  onChange={setName}
                  placeholder="양희승"
                  value={name}
                />
                <TextInput
                  disabled={isLoading}
                  label="학번"
                  onChange={setStudentId}
                  placeholder="22260035"
                  value={studentId}
                />
                <ErrorMessage message={error} />
                <Button disabled={isLoading} fullWidth type="submit">
                  {isLoading ? '입장 중...' : '학생으로 입장'}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}

function TextInput({
  disabled,
  label,
  onChange,
  placeholder,
  type = 'text',
  value,
}: {
  disabled: boolean
  label: string
  onChange: (value: string) => void
  placeholder: string
  type?: string
  value: string
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <input
        className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        value={value}
      />
    </label>
  )
}

function ErrorMessage({ message }: { message: string }) {
  if (!message) {
    return null
  }

  return (
    <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {message}
    </p>
  )
}

export default HomePage
