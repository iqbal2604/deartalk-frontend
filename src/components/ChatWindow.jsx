import { useState, useEffect, useRef, useCallback } from 'react'
import { useChatStore, useAuthStore } from '../store'
import { messagesAPI, roomsAPI } from '../api'
import { useWebSocket } from '../hooks/useWebSocket'
import Avatar from './Avatar'
import MessageBubble from './MessageBubble'
import RoomInfoModal from './RoomInfoModal'
import { getRoomDisplayName, getRoomAvatar, getMemberUserId, formatDateDivider, isSameDay } from '../utils'
import toast from 'react-hot-toast'

export default function ChatWindow({ roomId, onBack }) {
  const { user } = useAuthStore()
  const { rooms, messages, setMessages, prependMessages, addMessage, clearUnread } = useChatStore()
  const room = rooms.find(r => r.id === roomId)

  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const [editingMsg, setEditingMsg] = useState(null)
  const [replyTo, setReplyTo] = useState(null)

  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const roomMessages = messages[roomId] || []

  useWebSocket(roomId)

  const fetchMessages = useCallback(async (pg = 1, append = false) => {
    try {
      const res = await messagesAPI.getHistory(roomId, pg, 30)
      const data = res.data.data || []
      const meta = res.data.meta

      if (append) {
        prependMessages(roomId, data.reverse())
      } else {
        setMessages(roomId, data.reverse())
      }

      if (meta) {
        setHasMore(pg < meta.total_page)
      } else {
        setHasMore(data.length === 30)
      }
    } catch {
      toast.error('Gagal memuat pesan')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [roomId])

  useEffect(() => {
    setLoading(true)
    setPage(1)
    setHasMore(true)
    fetchMessages(1)
    clearUnread(roomId)
    roomsAPI.markRead(roomId).catch(() => {})
  }, [roomId])

  useEffect(() => {
    if (!loading) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [loading, roomId])

  // Auto scroll on new msg if near bottom
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 200
    if (nearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [roomMessages.length])

  const handleScroll = useCallback(() => {
    const list = listRef.current
    if (!list || loadingMore || !hasMore) return
    if (list.scrollTop < 80) {
      const pg = page + 1
      setPage(pg)
      setLoadingMore(true)
      const prevHeight = list.scrollHeight
      fetchMessages(pg, true).then(() => {
        requestAnimationFrame(() => {
          list.scrollTop = list.scrollHeight - prevHeight
        })
      })
    }
  }, [page, hasMore, loadingMore, fetchMessages])

  const handleSend = async () => {
    const content = input.trim()
    if (!content || sending) return
    setInput('')
    setSending(true)

    try {
      if (editingMsg) {
        await messagesAPI.edit(editingMsg.id, content)
        setEditingMsg(null)
      } else {
        const res = await messagesAPI.send(roomId, { content, type: 'text' })
        // addMessage will be called via WS, but fallback:
        addMessage(roomId, res.data.data)
      }
    } catch {
      toast.error('Gagal mengirim pesan')
      setInput(content)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const name = room ? getRoomDisplayName(room, user?.id) : ''
  const avatarSrc = room ? getRoomAvatar(room, user?.id) : null
  const otherMember = room?.type === 'private'
    ? room.members?.find(m => getMemberUserId(m) !== user?.id)
    : null
  const isOnline = otherMember?.user?.isOnline || false
  const membersCount = room?.members?.length || 0

  if (!room) return <EmptyState />

  return (
    <div style={styles.window}>
      {/* Header */}
      <div style={styles.header}>
        {onBack && (
          <button onClick={onBack} style={styles.backBtn}>
            <BackIcon />
          </button>
        )}
        <button onClick={() => setShowInfo(true)} style={styles.roomBtn}>
          <Avatar src={avatarSrc} name={name} size={40} online={isOnline} />
          <div style={styles.roomMeta}>
            <span style={styles.roomName}>{name}</span>
            <span style={styles.roomSub}>
              {room.type === 'group'
                ? `${membersCount} anggota`
                : isOnline ? 'Online' : 'Offline'
              }
            </span>
          </div>
        </button>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => setShowInfo(true)} style={styles.iconBtn} title="Info">
            <InfoIcon />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        style={styles.messages}
      >
        {/* Chat background pattern */}
        <div style={styles.bgPattern} />

        {loadingMore && (
          <div style={styles.loadingMore}>
            <Spinner size={20} />
          </div>
        )}

        {loading ? (
          <div style={styles.loadingCenter}>
            <Spinner size={32} />
          </div>
        ) : roomMessages.length === 0 ? (
          <div style={styles.noMessages}>
            <p>Belum ada pesan. Mulai percakapan! 👋</p>
          </div>
        ) : (
          roomMessages.map((msg, i) => {
            const prev = roomMessages[i - 1]
            const showDate = !prev || !isSameDay(prev.createdAt, msg.createdAt)
            const isMe = msg.senderID === user?.id
            const showAvatar = !isMe && (
              !roomMessages[i + 1] || roomMessages[i + 1].senderID !== msg.senderID
            )

            return (
              <div key={msg.id}>
                {showDate && (
                  <div style={styles.dateDivider}>
                    <span>{formatDateDivider(msg.createdAt)}</span>
                  </div>
                )}
                <MessageBubble
                  msg={msg}
                  isMe={isMe}
                  showAvatar={showAvatar && room.type === 'group'}
                  onEdit={() => { setEditingMsg(msg); setInput(msg.content); inputRef.current?.focus() }}
                  onDelete={async () => {
                    try {
                      await messagesAPI.delete(msg.id)
                    } catch { toast.error('Gagal menghapus') }
                  }}
                />
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Edit indicator */}
      {editingMsg && (
        <div style={styles.editBar}>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 12, color: '#00a884', fontWeight: 500 }}>Edit Pesan</span>
            <p style={{ fontSize: 13, color: '#8696a0', marginTop: 2 }}>{editingMsg.content}</p>
          </div>
          <button onClick={() => { setEditingMsg(null); setInput('') }} style={styles.cancelBtn}>✕</button>
        </div>
      )}

      {/* Input */}
      <div style={styles.inputArea}>
        <div style={styles.inputWrap}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ketik pesan..."
            rows={1}
            style={styles.textarea}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          style={{
            ...styles.sendBtn,
            background: input.trim() ? '#00a884' : '#2a3942',
            cursor: input.trim() ? 'pointer' : 'default'
          }}
        >
          <SendIcon />
        </button>
      </div>

      {showInfo && <RoomInfoModal room={room} currentUserId={user?.id} onClose={() => setShowInfo(false)} />}
    </div>
  )
}

function EmptyState() {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#0d1a1f', gap: 16
    }}>
      <div style={{ fontSize: 64 }}>💬</div>
      <h2 style={{ color: '#e9edef', fontWeight: 600, fontSize: 22 }}>DearTalk</h2>
      <p style={{ color: '#8696a0', fontSize: 14, textAlign: 'center', maxWidth: 300 }}>
        Pilih chat dari daftar atau buat percakapan baru
      </p>
    </div>
  )
}

function Spinner({ size = 24 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `2px solid rgba(0,168,132,0.2)`,
      borderTopColor: '#00a884',
      animation: 'spin 0.8s linear infinite'
    }} />
  )
}

const styles = {
  window: {
    flex: 1, display: 'flex', flexDirection: 'column',
    height: '100%', overflow: 'hidden', background: '#0d1a1f',
    position: 'relative'
  },
  header: {
    height: 60, padding: '0 16px',
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#202c33', flexShrink: 0,
    borderBottom: '1px solid rgba(255,255,255,0.04)'
  },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#aebac1', padding: '8px 4px',
    display: 'flex', alignItems: 'center'
  },
  roomBtn: {
    flex: 1, background: 'none', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
    padding: 0
  },
  roomMeta: { display: 'flex', flexDirection: 'column', gap: 2 },
  roomName: { fontWeight: 600, fontSize: 15, color: '#e9edef' },
  roomSub: { fontSize: 12, color: '#8696a0' },
  iconBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#aebac1', padding: 8, borderRadius: '50%',
    display: 'flex', alignItems: 'center'
  },
  messages: {
    flex: 1, overflowY: 'auto', padding: '16px 0',
    display: 'flex', flexDirection: 'column',
    position: 'relative'
  },
  bgPattern: {
    position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.015'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
  },
  dateDivider: {
    display: 'flex', justifyContent: 'center',
    margin: '16px 0', position: 'relative', zIndex: 1,
    '& span': {
      background: '#182229', color: '#8696a0', fontSize: 12,
      padding: '4px 12px', borderRadius: 8
    }
  },
  noMessages: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#8696a0', fontSize: 14, position: 'relative', zIndex: 1
  },
  loadingCenter: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  loadingMore: {
    display: 'flex', justifyContent: 'center', padding: '12px 0'
  },
  editBar: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 16px', background: '#182229',
    borderTop: '1px solid rgba(0,168,132,0.3)'
  },
  cancelBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#8696a0', fontSize: 16, padding: 4
  },
  inputArea: {
    padding: '8px 12px', display: 'flex', alignItems: 'flex-end', gap: 8,
    background: '#202c33', flexShrink: 0,
    paddingBottom: 'calc(8px + var(--safe-bottom))'
  },
  inputWrap: {
    flex: 1, background: '#2a3942', borderRadius: 24,
    padding: '10px 16px', display: 'flex', alignItems: 'center'
  },
  textarea: {
    width: '100%', background: 'none', border: 'none', outline: 'none',
    color: '#e9edef', fontSize: 15, fontFamily: 'inherit',
    resize: 'none', maxHeight: 120, lineHeight: 1.5
  },
  sendBtn: {
    width: 48, height: 48, borderRadius: '50%', border: 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, transition: 'background 0.2s'
  }
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M19 12H5M12 5l-7 7 7 7" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
      <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
    </svg>
  )
}
