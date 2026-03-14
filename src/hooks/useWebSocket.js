import { useEffect, useRef, useCallback } from 'react'
import { useAuthStore, useChatStore } from '../store'
import { createWebSocket } from '../api'

export function useWebSocket(roomId) {
  const { token } = useAuthStore()
  const { addMessage, updateMessage, deleteMessage, setWs, closeWs } = useChatStore()
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const shouldReconnect = useRef(true)

  const connect = useCallback(() => {
    if (!roomId || !token) return
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    try {
      const ws = createWebSocket(roomId, token)
      wsRef.current = ws
      setWs(roomId, ws)

      ws.onopen = () => {
        console.log(`[WS] Connected to room ${roomId}`)
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          switch (data.type) {
            case 'new_message':
              addMessage(roomId, data.payload)
              break
            case 'message_edited':
              updateMessage(roomId, data.payload)
              break
            case 'message_deleted':
              deleteMessage(roomId, data.payload.id)
              break
            default:
              break
          }
        } catch (e) {
          console.error('[WS] Parse error', e)
        }
      }

      ws.onclose = (e) => {
        console.log(`[WS] Disconnected from room ${roomId}`, e.code)
        if (shouldReconnect.current && e.code !== 1000) {
          reconnectTimer.current = setTimeout(connect, 3000)
        }
      }

      ws.onerror = (e) => {
        console.error('[WS] Error', e)
        ws.close()
      }
    } catch (e) {
      console.error('[WS] Connection failed', e)
    }
  }, [roomId, token])

  useEffect(() => {
    shouldReconnect.current = true
    connect()
    return () => {
      shouldReconnect.current = false
      clearTimeout(reconnectTimer.current)
      closeWs(roomId)
    }
  }, [roomId])

  const sendMessage = useCallback((payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload))
    }
  }, [])

  return { sendMessage }
}
