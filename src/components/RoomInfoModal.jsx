import { useState } from 'react'
import { roomsAPI } from '../api'
import { useChatStore } from '../store'
import Avatar from './Avatar'
import { getRoomDisplayName, getRoomAvatar, getMemberUserId } from '../utils'
import toast from 'react-hot-toast'

export default function RoomInfoModal({ room, currentUserId, onClose }) {
  const { updateRoom, removeRoom } = useChatStore()
  const [editName, setEditName] = useState(room.name || '')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  const isAdmin = room.members?.find(m => getMemberUserId(m) === currentUserId)?.role === 'admin'
  const displayName = getRoomDisplayName(room, currentUserId)
  const avatarSrc = getRoomAvatar(room, currentUserId)

  const handleUpdateName = async () => {
    if (!editName.trim()) return
    setLoading(true)
    try {
      const res = await roomsAPI.update(room.id, { name: editName.trim() })
      updateRoom(res.data.data)
      setEditing(false)
      toast.success('Nama room diperbarui!')
    } catch {
      toast.error('Gagal memperbarui nama')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteRoom = async () => {
    if (!confirm('Hapus room ini? Tindakan ini tidak dapat diurungkan.')) return
    try {
      await roomsAPI.delete(room.id)
      removeRoom(room.id)
      onClose()
      toast.success('Room dihapus')
    } catch {
      toast.error('Gagal menghapus room')
    }
  }

  const handleRemoveMember = async (userId) => {
    if (!confirm('Keluarkan member ini?')) return
    try {
      await roomsAPI.removeMember(room.id, userId)
      updateRoom({
        ...room,
        members: room.members.filter(m => m.userID !== userId)
      })
      toast.success('Member dikeluarkan')
    } catch {
      toast.error('Gagal mengeluarkan member')
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <button onClick={onClose} style={styles.closeBtn}>
            <BackIcon />
          </button>
          <span style={styles.title}>Info {room.type === 'group' ? 'Group' : 'Kontak'}</span>
        </div>

        {/* Profile section */}
        <div style={styles.profile}>
          <Avatar src={avatarSrc} name={displayName} size={90} />
          <div style={styles.profileInfo}>
            {editing && room.type === 'group' ? (
              <div style={styles.editRow}>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  style={styles.editInput}
                  autoFocus
                  maxLength={50}
                />
                <button onClick={handleUpdateName} disabled={loading} style={styles.editSave}>
                  {loading ? '...' : '✓'}
                </button>
                <button onClick={() => setEditing(false)} style={styles.editCancel}>✕</button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 style={styles.profileName}>{displayName}</h2>
                {room.type === 'group' && isAdmin && (
                  <button onClick={() => setEditing(true)} style={styles.editBtn} title="Edit nama">
                    <PencilIcon />
                  </button>
                )}
              </div>
            )}
            <span style={styles.profileType}>
              {room.type === 'group' ? `Group · ${room.members?.length} anggota` : 'Chat Pribadi'}
            </span>
          </div>
        </div>

        {/* Members */}
        <div style={styles.section}>
          <p style={styles.sectionTitle}>Anggota ({room.members?.length})</p>
          <div style={styles.memberList}>
            {room.members?.map(m => (
              <div key={m.id ?? getMemberUserId(m)} style={styles.memberRow}>
                <Avatar src={m.user?.avatar} name={m.user?.username} size={42} />
                <div style={styles.memberInfo}>
                  <span style={styles.memberName}>
                    {m.user?.username}
                    {getMemberUserId(m) === currentUserId && ' (Saya)'}
                  </span>
                  <span style={styles.memberRole}>
                    {m.role === 'admin' ? '👑 Admin' : 'Anggota'}
                  </span>
                </div>
                {isAdmin && getMemberUserId(m) !== currentUserId && room.type === 'group' && (
                  <button onClick={() => handleRemoveMember(getMemberUserId(m))} style={styles.removeBtn}>
                    Keluarkan
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Danger zone */}
        {isAdmin && (
          <div style={styles.danger}>
            <button onClick={handleDeleteRoom} style={styles.dangerBtn}>
              🗑️ Hapus {room.type === 'group' ? 'Group' : 'Chat'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(0,0,0,0.6)', display: 'flex',
    alignItems: 'flex-start', justifyContent: 'flex-end'
  },
  modal: {
    background: '#111b21', width: 360, height: '100%',
    overflowY: 'auto', boxShadow: '-8px 0 32px rgba(0,0,0,0.4)',
    display: 'flex', flexDirection: 'column'
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 16,
    padding: '16px 20px', background: '#202c33', flexShrink: 0
  },
  closeBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#aebac1', display: 'flex', alignItems: 'center'
  },
  title: { fontSize: 17, fontWeight: 600, color: '#e9edef' },
  profile: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '32px 20px 24px', background: '#202c33',
    gap: 16, borderBottom: '1px solid rgba(255,255,255,0.06)'
  },
  profileInfo: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 },
  profileName: { fontSize: 20, fontWeight: 700, color: '#e9edef' },
  profileType: { fontSize: 13, color: '#8696a0' },
  editRow: { display: 'flex', alignItems: 'center', gap: 8 },
  editInput: {
    background: '#2a3942', border: '1px solid #00a884', borderRadius: 8,
    padding: '6px 10px', fontSize: 16, color: '#e9edef',
    outline: 'none', fontFamily: 'inherit'
  },
  editSave: {
    background: '#00a884', border: 'none', borderRadius: 6,
    color: '#fff', padding: '6px 10px', cursor: 'pointer', fontSize: 16
  },
  editCancel: {
    background: 'none', border: 'none', color: '#8696a0',
    cursor: 'pointer', fontSize: 16
  },
  editBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#8696a0', display: 'flex', padding: 4
  },
  section: { padding: '16px 0' },
  sectionTitle: { fontSize: 13, color: '#00a884', fontWeight: 600, padding: '0 20px 12px' },
  memberList: { display: 'flex', flexDirection: 'column' },
  memberRow: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 20px'
  },
  memberInfo: { flex: 1 },
  memberName: { display: 'block', fontSize: 15, fontWeight: 500, color: '#e9edef' },
  memberRole: { display: 'block', fontSize: 12, color: '#8696a0' },
  removeBtn: {
    background: 'none', border: '1px solid rgba(255,100,100,0.4)',
    borderRadius: 6, color: '#ff6b6b', fontSize: 12,
    padding: '4px 8px', cursor: 'pointer', fontFamily: 'inherit'
  },
  danger: { margin: '16px 20px', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' },
  dangerBtn: {
    width: '100%', padding: '12px', background: 'rgba(255,100,100,0.1)',
    border: '1px solid rgba(255,100,100,0.3)', borderRadius: 10,
    color: '#ff6b6b', fontSize: 14, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit'
  }
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M19 12H5M12 5l-7 7 7 7" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}
