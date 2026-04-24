import type { PropsWithChildren, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import { logoutSession } from '../lib/session'
import { getConnectionLabel } from '../lib/utils'
import { useSessionStore } from '../store/sessionStore'

interface DefaultLayoutProps extends PropsWithChildren {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
  minimalHeader?: boolean
}

function DefaultLayout({
  eyebrow,
  title,
  description,
  action,
  minimalHeader = false,
  children,
}: DefaultLayoutProps) {
  const navigate = useNavigate()
  const connectionStatus = useSessionStore((state) => state.connectionStatus)
  const lastError = useSessionStore((state) => state.lastError)
  const clearError = useSessionStore((state) => state.clearError)
  const role = useSessionStore((state) => state.role)

  const handleLogout = () => {
    logoutSession()
    navigate('/', { replace: true })
  }

  return (
    <div className="app-shell">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header
          className={
            minimalHeader
              ? 'flex justify-end'
              : 'rounded-[32px] border border-white/60 bg-white/95 p-6 shadow-card sm:p-8'
          }
        >
          <div
            className={
              minimalHeader
                ? 'flex flex-wrap items-center gap-3'
                : 'flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between'
            }
          >
            {minimalHeader ? null : (
              <div>
                {eyebrow ? (
                  <p className="text-sm font-semibold text-brand-600">{eyebrow}</p>
                ) : null}
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  {title}
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500 sm:text-base">
                  {description}
                </p>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Badge
                tone={
                  connectionStatus === 'connected'
                    ? 'green'
                    : connectionStatus === 'reconnecting'
                      ? 'amber'
                      : 'gray'
                }
              >
                {getConnectionLabel(connectionStatus)}
              </Badge>
              {action}
              {role ? (
                <Button onClick={handleLogout} variant="secondary">
                  로그아웃
                </Button>
              ) : null}
            </div>
          </div>
        </header>

        {connectionStatus !== 'connected' ? (
          <div className="mt-4 rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
            서버 연결 상태를 확인하는 중입니다. 네트워크가 안정되면 자동으로 다시 연결합니다.
          </div>
        ) : null}

        {lastError ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            <span>{lastError}</span>
            <Button onClick={clearError} variant="ghost">
              닫기
            </Button>
          </div>
        ) : null}

        <main className={minimalHeader ? 'mt-4' : 'mt-6'}>{children}</main>
      </div>
    </div>
  )
}

export default DefaultLayout
