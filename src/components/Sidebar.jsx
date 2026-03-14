import { useState, useEffect, useCallback } from 'react'
import { useChatStore, useAuthStore } from '../store'
import { roomsAPI, authAPI } from '../api'
import Avatar from './Avatar'
import NewChatModal from './NewChatModal'
import ProfileModal from './ProfileModal'
import { getRoomDisplayName, getRoomAvatar, getMemberUserId, formatRoomTime, truncate, getInitials } from '../utils'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function Sidebar({ onSelectRoom, activeRoomId, mobileHidden }) {
  const { user, logout } = useAuthStore()
  const { rooms, setRooms, unreadCounts } = useChatStore()
  const [loading, setLoading] = useState(true)
  const [showNewChat, setShowNewChat] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const fetchRooms = useCallback(async () => {
    try {
      const res = await roomsAPI.getAll()
      const data = res.data.data || []
      // DEBUG: log struktur room pertama untuk cek field names
      setRooms(data)
    } catch {
      toast.error('Gagal memuat chat')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRooms()
  }, [])

  const handleLogout = async () => {
    try {
      await authAPI.logout()
    } catch {}
    logout()
    navigate('/login')
  }

  const filtered = rooms.filter(r => {
    const name = getRoomDisplayName(r, user?.id)
    return name.toLowerCase().includes(search.toLowerCase())
  })

  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0)

  return (
    <div style={{
      ...styles.sidebar,
      display: mobileHidden ? 'none' : 'flex'
    }}>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => setShowProfile(true)} style={styles.avatarBtn}>
          <Avatar src={user?.avatar} name={user?.username} size={40} />
        </button>
        <span style={styles.appName}>DearTalk</span>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <button onClick={() => setShowNewChat(true)} style={styles.iconBtn} title="Chat baru">
            <EditIcon />
          </button>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowMenu(p => !p)} style={styles.iconBtn} title="Menu">
              <DotsIcon />
            </button>
            {showMenu && (
              <>
                <div onClick={() => setShowMenu(false)} style={styles.menuOverlay} />
                <div style={styles.menu}>
                  <button onClick={() => { setShowProfile(true); setShowMenu(false) }} style={styles.menuItem}>Profil</button>
                  <button onClick={handleLogout} style={styles.menuItem}>Keluar</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <div style={styles.searchBox}>
          <SearchIcon />
          <input
            type="text"
            placeholder="Cari atau mulai chat baru"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={styles.searchInput}
          />
          {search && (
            <button onClick={() => setSearch('')} style={styles.clearBtn}>✕</button>
          )}
        </div>
      </div>

      {/* Room List */}
      <div style={styles.list}>
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <RoomSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ color: '#8696a0', fontSize: 14 }}>
              {search ? 'Tidak ada hasil' : 'Belum ada chat'}
            </p>
            {!search && (
              <button onClick={() => setShowNewChat(true)} style={styles.emptyBtn}>
                Mulai chat baru
              </button>
            )}
          </div>
        ) : (
          filtered.map(room => (
            <RoomItem
              key={room.id}
              room={room}
              currentUserId={user?.id}
              active={room.id === activeRoomId}
              unread={unreadCounts[room.id] || 0}
              onClick={() => onSelectRoom(room.id)}
            />
          ))
        )}
      </div>

      {showNewChat && <NewChatModal onClose={() => setShowNewChat(false)} onRoomCreated={fetchRooms} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  )
}

function RoomItem({ room, currentUserId, active, unread, onClick }) {
  const name = getRoomDisplayName(room, currentUserId)
  const avatarSrc = getRoomAvatar(room, currentUserId)
  const lastMsg = room.lastMessage

  // For private rooms, get other member's online status
  const otherMember = room.type === 'private'
    ? room.members?.find(m => getMemberUserId(m) !== currentUserId)
    : null
  const isOnline = otherMember?.user?.isOnline || false

  return (
    <button onClick={onClick} style={{
      ...styles.roomItem,
      background: active ? 'rgba(0,168,132,0.12)' : 'transparent',
    }}>
      <div style={{ position: 'relative' }}>
        <Avatar src={avatarSrc} name={name} size={50} online={isOnline} />
        {room.type === 'group' && (
          <span style={styles.groupBadge}>
            <GroupIcon />
          </span>
        )}
      </div>
      <div style={styles.roomInfo}>
        <div style={styles.roomTop}>
          <span style={styles.roomName}>{name}</span>
          <span style={styles.roomTime}>
            {lastMsg ? formatRoomTime(lastMsg.createdAt) : formatRoomTime(room.createdAt)}
          </span>
        </div>
        <div style={styles.roomBottom}>
          <span style={styles.roomPreview}>
            {lastMsg
              ? (lastMsg.deletedAt ? '🚫 Pesan dihapus' : truncate(lastMsg.content, 35))
              : <span style={{ color: '#8696a0', fontStyle: 'italic' }}>Mulai percakapan...</span>
            }
          </span>
          {unread > 0 && (
            <span style={styles.badge}>{unread > 99 ? '99+' : unread}</span>
          )}
        </div>
      </div>
    </button>
  )
}

function RoomSkeleton() {
  return (
    <div style={{ ...styles.roomItem, pointerEvents: 'none', gap: 12 }}>
      <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(90deg, #2a3942 25%, #3d4f5a 50%, #2a3942 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ height: 14, width: '60%', borderRadius: 4, background: 'linear-gradient(90deg, #2a3942 25%, #3d4f5a 50%, #2a3942 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
        <div style={{ height: 12, width: '80%', borderRadius: 4, background: 'linear-gradient(90deg, #2a3942 25%, #3d4f5a 50%, #2a3942 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
      </div>
    </div>
  )
}

const styles = {
  sidebar: {
    width: 'var(--sidebar-width)', minWidth: 320, maxWidth: 480,
    height: '100%', flexDirection: 'column',
    background: '#111b21', borderRight: '1px solid var(--border)',
    overflow: 'hidden', flexShrink: 0
  },
  header: {
    height: 60, padding: '0 16px',
    display: 'flex', alignItems: 'center', gap: 12,
    background: '#202c33', flexShrink: 0
  },
  avatarBtn: {
    background: 'none', border: 'none', cursor: 'pointer', padding: 0, borderRadius: '50%'
  },
  appName: { flex: 1, fontWeight: 700, fontSize: 18, color: '#e9edef' },
  iconBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#aebac1', padding: 8, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.15s'
  },
  menuOverlay: {
    position: 'fixed', inset: 0, zIndex: 100
  },
  menu: {
    position: 'absolute', top: '100%', right: 0, zIndex: 101,
    background: '#233138', borderRadius: 10,
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    overflow: 'hidden', minWidth: 160,
    border: '1px solid rgba(255,255,255,0.06)'
  },
  menuItem: {
    display: 'block', width: '100%', padding: '12px 20px', textAlign: 'left',
    background: 'none', border: 'none', color: '#e9edef', fontSize: 14,
    cursor: 'pointer', fontFamily: 'inherit',
    transition: 'background 0.15s'
  },
  searchWrap: {
    padding: '8px 12px', background: '#111b21', flexShrink: 0
  },
  searchBox: {
    background: '#202c33', borderRadius: 10,
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 12px'
  },
  searchInput: {
    flex: 1, background: 'none', border: 'none', outline: 'none',
    color: '#e9edef', fontSize: 14, fontFamily: 'inherit'
  },
  clearBtn: {
    background: 'none', border: 'none', color: '#8696a0',
    cursor: 'pointer', fontSize: 14, padding: 2
  },
  list: { flex: 1, overflowY: 'auto' },
  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', height: '200px', gap: 12
  },
  emptyBtn: {
    background: '#00a884', color: '#fff', border: 'none',
    borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit'
  },
  roomItem: {
    width: '100%', display: 'flex', alignItems: 'center', gap: 12,
    padding: '12px 16px', border: 'none', cursor: 'pointer',
    transition: 'background 0.15s', borderBottom: '1px solid rgba(255,255,255,0.03)',
    fontFamily: 'inherit'
  },
  groupBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 18, height: 18, borderRadius: '50%',
    background: '#00a884', display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '2px solid #111b21'
  },
  roomInfo: { flex: 1, minWidth: 0 },
  roomTop: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4
  },
  roomName: {
    fontWeight: 500, fontSize: 15, color: '#e9edef',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
  },
  roomTime: { fontSize: 12, color: '#8696a0', flexShrink: 0 },
  roomBottom: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8
  },
  roomPreview: {
    fontSize: 13, color: '#8696a0',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1
  },
  badge: {
    background: '#00a884', color: '#fff', borderRadius: 10,
    fontSize: 11, fontWeight: 600, padding: '2px 7px', flexShrink: 0
  }
}

function EditIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function DotsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  )
}

function GroupIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  )
}
