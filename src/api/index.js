import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout')
}

// Users
export const usersAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  getUser: (id) => api.get(`/users/${id}`),
  search: (q) => api.get('/users/search', { params: { q } })
}

// Rooms
export const roomsAPI = {
  getAll: () => api.get('/rooms/'),
  get: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms/', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
  addMember: (roomId, userId) => api.post(`/rooms/${roomId}/members`, { user_id: userId }),
  removeMember: (roomId, userId) => api.delete(`/rooms/${roomId}/members/${userId}`),
  markRead: (id) => api.post(`/rooms/${id}/read`)
}

// Messages
export const messagesAPI = {
  getHistory: (roomId, page = 1, limit = 20) =>
    api.get(`/rooms/${roomId}/messages`, { params: { page, limit } }),
  send: (roomId, data) => api.post(`/rooms/${roomId}/messages`, data),
  edit: (msgId, content) => api.put(`/messages/${msgId}`, { content }),
  delete: (msgId) => api.delete(`/messages/${msgId}`)
}

// WebSocket
export const createWebSocket = (roomId, token) => {
  const wsBase = (import.meta.env.VITE_WS_URL || 'ws://localhost:8080').replace(/^http/, 'ws')
  return new WebSocket(`${wsBase}/ws/${roomId}?token=${token}`)
}
