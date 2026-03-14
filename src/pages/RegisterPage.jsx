import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI } from '../api'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('Password minimal 6 karakter')
    setLoading(true)
    try {
      await authAPI.register(form)
      toast.success('Akun berhasil dibuat! Silakan login.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  const inp = (k) => ({
    value: form[k],
    onChange: e => setForm(p => ({ ...p, [k]: e.target.value }),)
  })

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="24" fill="#00a884" />
            <path d="M14 18h20v12a2 2 0 01-2 2H16l-4 4V20a2 2 0 012-2z" fill="white" />
            <circle cx="19" cy="24" r="2" fill="#00a884" />
            <circle cx="24" cy="24" r="2" fill="#00a884" />
            <circle cx="29" cy="24" r="2" fill="#00a884" />
          </svg>
          <h1 style={styles.title}>Buat Akun</h1>
          <p style={styles.subtitle}>Bergabung dengan DearTalk sekarang</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <Field label="Username" type="text" placeholder="min. 3 karakter" required {...inp('username')} minLength={3} maxLength={20} />
          <Field label="Email" type="email" placeholder="email@contoh.com" required {...inp('email')} />
          <Field label="Password" type="password" placeholder="min. 6 karakter" required {...inp('password')} minLength={6} />
          <button type="submit" disabled={loading} style={{
            ...styles.btn, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer'
          }}>
            {loading ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>

        <p style={styles.footer}>
          Sudah punya akun?{' '}
          <Link to="/login" style={styles.link}>Masuk</Link>
        </p>
      </div>
    </div>
  )
}

function Field({ label, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: '#8696a0' }}>{label}</label>
      <input {...props} style={{
        background: '#2a3942', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 10, padding: '12px 16px', fontSize: 15, color: '#e9edef',
        outline: 'none', fontFamily: 'inherit'
      }} />
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #111b21 0%, #0d1a1f 50%, #0a1a14 100%)',
    padding: '20px'
  },
  card: {
    background: '#202c33', borderRadius: 20, padding: '40px 36px',
    width: '100%', maxWidth: 420,
    boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)'
  },
  logo: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginBottom: 36 },
  title: { fontSize: 28, fontWeight: 700, color: '#e9edef', letterSpacing: '-0.5px' },
  subtitle: { fontSize: 14, color: '#8696a0', textAlign: 'center' },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  btn: {
    background: '#00a884', color: '#fff', border: 'none',
    borderRadius: 10, padding: '14px', fontSize: 15, fontWeight: 600,
    fontFamily: 'inherit', transition: 'background 0.2s', marginTop: 4
  },
  footer: { textAlign: 'center', marginTop: 24, fontSize: 14, color: '#8696a0' },
  link: { color: '#00a884', textDecoration: 'none', fontWeight: 500 }
}
