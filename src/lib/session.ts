import { clearSocketAuth, disableSocketReconnect, socket } from './socket'
import { useSessionStore } from '../store/sessionStore'

export function logoutSession() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('accessToken')
    window.sessionStorage.removeItem('accessToken')
  }

  disableSocketReconnect()
  clearSocketAuth()
  socket.disconnect()
  useSessionStore.getState().clearSession()
}
