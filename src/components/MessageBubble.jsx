import { useState, useRef } from 'react'
import Avatar from './Avatar'
import { formatTime } from '../utils'

export default function MessageBubble({ msg, isMe, showAvatar, onEdit, onDelete }) {
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  const isDeleted = !!msg.deletedAt
  const isEdited = msg.updatedAt && msg.updatedAt !== msg.createdAt && !isDeleted

  const handleContextMenu = (e) => {
    e.preventDefault()
    if (isDeleted) return
    setShowMenu(true)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isMe ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        gap: 6,
        padding: '2px 16px',
        position: 'relative',
        zIndex: 1,
        animation: 'fadeIn 0.2s ease'
      }}
    >
      {/* Avatar for group chat incoming */}
      {showAvatar ? (
        <Avatar src={msg.sender?.avatar} name={msg.sender?.username} size={28} />
      ) : !isMe ? (
        <div style={{ width: 28 }} />
      ) : null}

      <div
        onContextMenu={handleContextMenu}
        onClick={() => isMe && !isDeleted && setShowMenu(p => !p)}
        style={{
          maxWidth: '65%',
          background: isDeleted
            ? 'rgba(255,255,255,0.05)'
            : isMe ? 'var(--bg-bubble-out)' : 'var(--bg-bubble-in)',
          borderRadius: isMe
            ? '18px 18px 4px 18px'
            : '18px 18px 18px 4px',
          padding: isDeleted ? '8px 14px' : '8px 12px 6px',
          cursor: isMe && !isDeleted ? 'pointer' : 'default',
          position: 'relative',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          transition: 'opacity 0.15s'
        }}
      >
        {/* Sender name for group chat */}
        {!isMe && showAvatar && msg.sender?.username && (
          <div style={{
            fontSize: 12, fontWeight: 600, color: getSenderColor(msg.sender?.username),
            marginBottom: 4
          }}>
            {msg.sender.username}
          </div>
        )}

        {isDeleted ? (
          <span style={{ color: '#8696a0', fontStyle: 'italic', fontSize: 14 }}>
            🚫 Pesan telah dihapus
          </span>
        ) : (
          <p style={{
            fontSize: 15, color: '#e9edef', lineHeight: 1.5,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word'
          }}>
            {msg.content}
          </p>
        )}

        {/* Time & status */}
        {!isDeleted && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
            gap: 4, marginTop: 2
          }}>
            {isEdited && (
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>diedit</span>
            )}
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>
              {formatTime(msg.createdAt)}
            </span>
            {isMe && <ChecksIcon />}
          </div>
        )}

        {/* Context menu */}
        {showMenu && isMe && (
          <>
            <div onClick={(e) => { e.stopPropagation(); setShowMenu(false) }}
              style={{ position: 'fixed', inset: 0, zIndex: 50 }}
            />
            <div style={{
              position: 'absolute',
              bottom: '100%',
              right: 0,
              background: '#233138',
              borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              overflow: 'hidden',
              zIndex: 51,
              border: '1px solid rgba(255,255,255,0.06)',
              minWidth: 140
            }}>
              <button onClick={(e) => {
                e.stopPropagation()
                setShowMenu(false)
                onEdit()
              }} style={menuBtnStyle}>
                ✏️ Edit
              </button>
              <button onClick={(e) => {
                e.stopPropagation()
                setShowMenu(false)
                if (confirm('Hapus pesan ini?')) onDelete()
              }} style={{ ...menuBtnStyle, color: '#ff6b6b' }}>
                🗑️ Hapus
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const menuBtnStyle = {
  display: 'block', width: '100%', padding: '10px 16px',
  textAlign: 'left', background: 'none', border: 'none',
  color: '#e9edef', fontSize: 14, cursor: 'pointer',
  fontFamily: 'inherit', transition: 'background 0.15s'
}

const senderColors = ['#e57373','#f06292','#ba68c8','#7986cb','#4fc3f7','#4db6ac','#81c784','#ffb74d']
function getSenderColor(name) {
  let hash = 0
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return senderColors[Math.abs(hash) % senderColors.length]
}

function ChecksIcon() {
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
      <path d="M1 5l3 3 6-7" stroke="#53bdeb" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 5l3 3 6-7" stroke="#53bdeb" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
