import { useState } from 'react'
import { useAuthStore } from '../store'
import { usersAPI } from '../api'
import Avatar from './Avatar'
import toast from 'react-hot-toast'

export default function ProfileModal({ onClose }) {
  const { user, updateUser } = useAuthStore()
  const [form, setForm] = useState({ username: user?.username || '', avatar: user?.avatar || '' })
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await usersAPI.updateMe({
        username: form.username.trim() || undefined,
        avatar: form.avatar.trim() || undefined
      })
      updateUser(res.data.data)
      toast.success('Profil berhasil diperbarui!')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui profil')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <h3 style={styles.title}>Profil Saya</h3>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.avatarSection}>
          <Avatar src={form.avatar || user?.avatar} name={user?.username} size={80} />
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <span style={{ fontSize: 13, color: '#8696a0' }}>ID: {user?.id}</span>
          </div>
        </div>

        <div style={styles.body}>
          <Field
            label="Username"
            value={form.username}
            onChange={v => setForm(p => ({ ...p, username: v }))}
            placeholder="Nama pengguna"
            minLength={3} maxLength={20}
          />
          <Field
            label="URL Avatar"
            value={form.avatar}
            onChange={v => setForm(p => ({ ...p, avatar: v }))}
            placeholder="https://..."
          />
          <div style={styles.emailField}>
            <span style={styles.label}>Email</span>
            <span style={{ fontSize: 15, color: '#8696a0' }}>{user?.email}</span>
          </div>
        </div>

        <div style={styles.actions}>
          <button onClick={onClose} style={styles.cancelBtn}>Batal</button>
          <button onClick={handleSave} disabled={loading} style={{
            ...styles.saveBtn,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}>
            {loading ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: '#8696a0' }}>{label}</label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        {...props}
        style={{
          background: '#2a3942', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 10, padding: '10px 14px', fontSize: 15, color: '#e9edef',
          outline: 'none', fontFamily: 'inherit'
        }}
      />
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
    background: '#202c33', borderRadius: 16, width: '100%', maxWidth: 380,
    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)'
  },
  title: { fontSize: 17, fontWeight: 600, color: '#e9edef' },
  closeBtn: { background: 'none', border: 'none', color: '#8696a0', fontSize: 18, cursor: 'pointer' },
  avatarSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0 8px' },
  body: { display: 'flex', flexDirection: 'column', gap: 16, padding: '16px 20px' },
  emailField: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 13, fontWeight: 500, color: '#8696a0' },
  actions: { display: 'flex', gap: 10, padding: '16px 20px' },
  cancelBtn: {
    flex: 1, padding: '12px', background: '#2a3942', border: 'none',
    borderRadius: 10, color: '#e9edef', fontSize: 15, cursor: 'pointer', fontFamily: 'inherit'
  },
  saveBtn: {
    flex: 1, padding: '12px', background: '#00a884', border: 'none',
    borderRadius: 10, color: '#fff', fontSize: 15, fontWeight: 600,
    fontFamily: 'inherit', transition: 'opacity 0.15s'
  }
}
