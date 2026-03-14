import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        localStorage.setItem('access_token', token)
        set({ user, token })
      },
      updateUser: (user) => set({ user }),
      logout: () => {
        localStorage.clear()
        set({ user: null, token: null })
      }
    }),
    { name: 'auth-store', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
)

export const useChatStore = create((set, get) => ({
  rooms: [],
  activeRoomId: null,
  messages: {}, // roomId -> Message[]
  unreadCounts: {}, // roomId -> number
  wsConnections: {}, // roomId -> WebSocket

  setRooms: (rooms) => set({ rooms }),
  setActiveRoom: (id) => set({ activeRoomId: id }),

  addRoom: (room) => set((s) => ({
    rooms: [room, ...s.rooms.filter(r => r.id !== room.id)]
  })),

  updateRoom: (room) => set((s) => ({
    rooms: s.rooms.map(r => r.id === room.id ? { ...r, ...room } : r)
  })),

  removeRoom: (id) => set((s) => ({
    rooms: s.rooms.filter(r => r.id !== id),
    activeRoomId: s.activeRoomId === id ? null : s.activeRoomId
  })),

  setMessages: (roomId, messages) => set((s) => ({
    messages: { ...s.messages, [roomId]: messages }
  })),

  prependMessages: (roomId, messages) => set((s) => ({
    messages: {
      ...s.messages,
      [roomId]: [...messages, ...(s.messages[roomId] || [])]
    }
  })),

  addMessage: (roomId, msg) => set((s) => {
    const existing = s.messages[roomId] || []
    if (existing.find(m => m.id === msg.id)) return s
    const isActive = s.activeRoomId === roomId
    return {
      messages: { ...s.messages, [roomId]: [...existing, msg] },
      unreadCounts: isActive
        ? s.unreadCounts
        : { ...s.unreadCounts, [roomId]: (s.unreadCounts[roomId] || 0) + 1 },
      rooms: s.rooms.map(r => r.id === roomId
        ? { ...r, lastMessage: msg }
        : r
      )
    }
  }),

  updateMessage: (roomId, msg) => set((s) => ({
    messages: {
      ...s.messages,
      [roomId]: (s.messages[roomId] || []).map(m => m.id === msg.id ? msg : m)
    }
  })),

  deleteMessage: (roomId, msgId) => set((s) => ({
    messages: {
      ...s.messages,
      [roomId]: (s.messages[roomId] || []).map(m =>
        m.id === msgId ? { ...m, deletedAt: new Date().toISOString() } : m
      )
    }
  })),

  clearUnread: (roomId) => set((s) => ({
    unreadCounts: { ...s.unreadCounts, [roomId]: 0 }
  })),

  setWs: (roomId, ws) => set((s) => ({
    wsConnections: { ...s.wsConnections, [roomId]: ws }
  })),

  closeWs: (roomId) => {
    const ws = get().wsConnections[roomId]
    if (ws) ws.close()
    set((s) => {
      const { [roomId]: _, ...rest } = s.wsConnections
      return { wsConnections: rest }
    })
  }
}))
