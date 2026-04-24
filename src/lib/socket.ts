import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '../types/socket'

const serverUrl =
  import.meta.env.VITE_SERVER_URL?.trim() || 'http://localhost:3000'
const envToken = import.meta.env.VITE_SOCKET_AUTH_TOKEN?.trim() || ''

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
  serverUrl,
  {
    autoConnect: false,
    reconnection: false,
    reconnectionAttempts: 3,
    transports: ['websocket', 'polling'],
  },
)

export function getSocketToken() {
  if (envToken) {
    return envToken
  }

  if (typeof window === 'undefined') {
    return ''
  }

  return (
    window.localStorage.getItem('accessToken')?.trim() ||
    window.sessionStorage.getItem('accessToken')?.trim() ||
    ''
  )
}

export function configureSocketAuth(token: string) {
  socket.auth = { token }
  socket.io.opts.reconnection = true
  socket.io.opts.reconnectionAttempts = 3
}

export function disableSocketReconnect() {
  socket.io.opts.reconnection = false
}

export function clearSocketAuth() {
  socket.auth = {}
}
