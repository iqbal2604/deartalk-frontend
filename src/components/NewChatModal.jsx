import { useState, useEffect } from 'react'
import { usersAPI, roomsAPI } from '../api'
import { useAuthStore, useChatStore } from '../store'
import Avatar from './Avatar'
import toast from 'react-hot-toast'

export default function NewChatModal({ onClose, onRoomCreated }) {
  const { user } = useAuthStore()
  const { setActiveRoom } = useChatStore()
  const [tab, setTab] = useState('private')
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [selected, setSelected] = useState([])
  const [groupName, setGroupName] = useState('')
  const [creating, setCreating] = useState(false)

  // Debounce 400ms
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 400)
    return () => clearTimeout(timer)
  }, [query])

  // Search trigger
  useEffect(() => {
    if (!debouncedQuery.trim()) { setResults([]); return }
    let cancelled = false
    const doSearch = async () => {
      setSearching(true)
      try {
        const res = await usersAPI.search(debouncedQuery)
        if (!cancelled) setResults((res.data.data || []).filter(u => u.id !== user?.id))
      } catch {
        if (!cancelled) setResults([])
      } finally {
        if (!cancelled) setSearching(false)
      }
    }
    doSearch()
    return () => { cancelled = true }
  }, [debouncedQuery, user?.id])

  const toggleSelect = (u) => {
    setSelected(p => p.find(x => x.id === u.id) ? p.filter(x => x.id !== u.id) : [...p, u])
  }

  const handleCreate = async () => {
    if (selected.length === 0) return toast.error('Pilih minimal 1 user')
    if (tab === 'group' && !groupName.trim()) return toast.error('Masukkan nama group')
    setCreating(true)
    try {
      const payload = {
        type: tab,
        members: selected.map(u => u.id),
        ...(tab === 'group' ? { name: groupName.trim() } : {})
      }
      await roomsAPI.create(payload)
      onRoomCreated()
      onClose()
      toast.success(tab === 'group' ? 'Group berhasil dibuat!' : 'Chat dibuat!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuat chat')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <h3 style={styles.title}>Chat Baru</h3>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.tabs}>
          {['private', 'group'].map(t => (
            <button key={t} onClick={() => { setTab(t); setSelected([]) }}
              style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}>
              {t === 'private' ? '👤 Pribadi' : '👥 Group'}
            </button>
          ))}
        </div>

        {tab === 'group' && (
          <input
            placeholder="Nama group (wajib)"
            value={groupName}
            onChange={e => setGroupName(e.target.value)}
            style={styles.groupInput}
            maxLength={50}
          />
        )}

        {selected.length > 0 && (
          <div style={styles.chips}>
            {selected.map(u => (
              <div key={u.id} style={styles.chip}>
                <span>{u.username}</span>
                <button onClick={() => toggleSelect(u)} style={styles.chipX}>✕</button>
              </div>
            ))}
          </div>
        )}

        <div style={styles.searchWrap}>
          <input
            placeholder="Cari username atau email..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={styles.searchInput}
            autoFocus
          />
        </div>

        <div style={styles.results}>
          {searching ? (
            <p style={styles.hint}>Mencari...</p>
          ) : results.length === 0 && debouncedQuery ? (
            <p style={styles.hint}>Tidak ditemukan</p>
          ) : results.length === 0 ? (
            <p style={styles.hint}>Ketik username atau email untuk mencari</p>
          ) : (
            results.map(u => {
              const isSel = !!selected.find(x => x.id === u.id)
              return (
                <button key={u.id} onClick={() => {
                  if (tab === 'private') setSelected([u])
                  else toggleSelect(u)
                }} style={{
                  ...styles.userRow,
                  background: isSel ? 'rgba(0,168,132,0.12)' : 'transparent'
                }}>
                  <Avatar src={u.avatar} name={u.username} size={40} />
                  <div style={styles.userInfo}>
                    <span style={styles.userName}>{u.username}</span>
                    <span style={styles.userEmail}>{u.email}</span>
                  </div>
                  {isSel && <span style={{ color: '#00a884', fontSize: 18 }}>✓</span>}
                </button>
              )
            })
          )}
        </div>

        <button
          onClick={handleCreate}
          disabled={selected.length === 0 || creating}
          style={{
            ...styles.createBtn,
            opacity: selected.length === 0 || creating ? 0.5 : 1,
            cursor: selected.length === 0 || creating ? 'not-allowed' : 'pointer'
          }}
        >
          {creating ? 'Membuat...' : tab === 'group' ? 'Buat Group' : 'Mulai Chat'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(0,0,0,0.6)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', padding: 16
  },
  modal: {
    background: '#202c33', borderRadius: 16, width: '100%', maxWidth: 420,
    maxHeight: '80vh', display: 'flex', flexDirection: 'column',
    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)'
  },
  title: { fontSize: 17, fontWeight: 600, color: '#e9edef' },
  closeBtn: {
    background: 'none', border: 'none', color: '#8696a0',
    fontSize: 18, cursor: 'pointer', padding: 4
  },
  tabs: { display: 'flex', padding: '12px 16px 0', gap: 8 },
  tab: {
    flex: 1, padding: '8px', background: '#2a3942', border: 'none',
    borderRadius: 8, color: '#8696a0', fontSize: 14, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'all 0.15s'
  },
  tabActive: { background: '#00a884', color: '#fff' },
  groupInput: {
    margin: '12px 16px 0', padding: '10px 14px',
    background: '#2a3942', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10, color: '#e9edef', fontSize: 14,
    fontFamily: 'inherit', outline: 'none'
  },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 6, padding: '10px 16px 0' },
  chip: {
    display: 'flex', alignItems: 'center', gap: 6,
    background: 'rgba(0,168,132,0.2)', borderRadius: 20,
    padding: '4px 10px', fontSize: 13, color: '#00a884'
  },
  chipX: {
    background: 'none', border: 'none', color: '#00a884',
    cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1
  },
  searchWrap: { padding: '12px 16px' },
  searchInput: {
    width: '100%', padding: '10px 14px',
    background: '#2a3942', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10, color: '#e9edef', fontSize: 14,
    fontFamily: 'inherit', outline: 'none'
  },
  results: { flex: 1, overflowY: 'auto', minHeight: 100 },
  hint: { textAlign: 'center', color: '#8696a0', fontSize: 14, padding: '20px 0' },
  userRow: {
    width: '100%', display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 16px', border: 'none', cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s'
  },
  userInfo: { flex: 1, textAlign: 'left' },
  userName: { display: 'block', fontSize: 15, fontWeight: 500, color: '#e9edef' },
  userEmail: { display: 'block', fontSize: 12, color: '#8696a0' },
  createBtn: {
    margin: '12px 16px 16px', padding: '12px',
    background: '#00a884', border: 'none', borderRadius: 10,
    color: '#fff', fontSize: 15, fontWeight: 600,
    fontFamily: 'inherit', transition: 'opacity 0.15s'
  }
}