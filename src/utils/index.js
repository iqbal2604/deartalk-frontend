import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'

export function formatTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return format(date, 'HH:mm')
}

export function formatRoomTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isToday(date)) return format(date, 'HH:mm')
  if (isYesterday(date)) return 'Kemarin'
  return format(date, 'dd/MM/yyyy')
}

export function formatDateDivider(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isToday(date)) return 'Hari ini'
  if (isYesterday(date)) return 'Kemarin'
  return format(date, 'EEEE, d MMMM yyyy', { locale: id })
}

export function getInitials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export function getAvatarColor(name) {
  const colors = [
    '#f44336','#e91e63','#9c27b0','#673ab7',
    '#3f51b5','#2196f3','#009688','#4caf50',
    '#ff9800','#795548','#607d8b','#00bcd4'
  ]
  let hash = 0
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function getMemberUserId(member) {
  // Handle both camelCase (userID) and snake_case (user_id) from backend
  return member?.userID ?? member?.user_id ?? member?.userId
}

export function getRoomDisplayName(room, currentUserId) {
  if (!room) return ''
  if (room.type === 'group') return room.name || 'Group'
  const other = room.members?.find(m => getMemberUserId(m) !== currentUserId)
  // Try nested user object first, then fallback
  return other?.user?.username || other?.username || room.name || 'Chat'
}

export function getRoomAvatar(room, currentUserId) {
  if (room.type === 'group') return null
  const other = room.members?.find(m => getMemberUserId(m) !== currentUserId)
  return other?.user?.avatar || other?.avatar || null
}

export function isSameDay(d1, d2) {
  const a = new Date(d1), b = new Date(d2)
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
}

export function truncate(str, n = 40) {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '...' : str
}
