import { getInitials, getAvatarColor } from '../utils'

export default function Avatar({ src, name, size = 40, online = false, className = '' }) {
  const initials = getInitials(name)
  const bg = getAvatarColor(name)

  return (
    <div className={`avatar-wrap ${className}`} style={{ width: size, height: size, position: 'relative', flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: '50%',
        overflow: 'hidden', background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.38, fontWeight: 600, color: '#fff',
        userSelect: 'none'
      }}>
        {src
          ? <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none' }} />
          : initials
        }
      </div>
      {online && (
        <span style={{
          position: 'absolute', bottom: 1, right: 1,
          width: size * 0.28, height: size * 0.28,
          borderRadius: '50%', background: '#00a884',
          border: '2px solid var(--bg-primary)'
        }} />
      )}
    </div>
  )
}
