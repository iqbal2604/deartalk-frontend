import { useState, useEffect } from 'react'
import { useChatStore, useAuthStore } from '../store'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'

export default function ChatPage() {
  const { activeRoomId, setActiveRoom } = useChatStore()
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    const handler = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (!mobile) setShowChat(false)
    }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const handleSelectRoom = (roomId) => {
    setActiveRoom(roomId)
    if (isMobile) setShowChat(true)
  }

  const handleBack = () => {
    setShowChat(false)
    setActiveRoom(null)
  }

  if (isMobile) {
    return (
      <div style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}>
        {/* Mobile: show sidebar or chat */}
        {!showChat ? (
          <Sidebar
            onSelectRoom={handleSelectRoom}
            activeRoomId={activeRoomId}
            mobileHidden={false}
          />
        ) : activeRoomId ? (
          <ChatWindow roomId={activeRoomId} onBack={handleBack} />
        ) : null}
      </div>
    )
  }

  // Desktop: side by side
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>
      <Sidebar
        onSelectRoom={handleSelectRoom}
        activeRoomId={activeRoomId}
        mobileHidden={false}
      />
      {activeRoomId ? (
        <ChatWindow roomId={activeRoomId} />
      ) : (
        <DesktopEmpty />
      )}
    </div>
  )
}

function DesktopEmpty() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0d1a1f',
      gap: 20,
      userSelect: 'none'
    }}>
      <div style={{ position: 'relative' }}>
        <div style={{
          width: 120, height: 120, borderRadius: '50%',
          background: 'rgba(0,168,132,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <svg width="64" height="64" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="24" fill="rgba(0,168,132,0.15)" />
            <path d="M14 18h20v12a2 2 0 01-2 2H16l-4 4V20a2 2 0 012-2z" fill="rgba(0,168,132,0.8)" />
            <circle cx="19" cy="24" r="2" fill="white" />
            <circle cx="24" cy="24" r="2" fill="white" />
            <circle cx="29" cy="24" r="2" fill="white" />
          </svg>
        </div>
        {/* Pulse ring */}
        <div style={{
          position: 'absolute', inset: -8, borderRadius: '50%',
          border: '2px solid rgba(0,168,132,0.2)',
          animation: 'pulse 2s ease-in-out infinite'
        }} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 22, fontWeight: 600, color: '#e9edef', marginBottom: 8 }}>
          DearTalk
        </h2>
        <p style={{ fontSize: 14, color: '#8696a0', lineHeight: 1.6, maxWidth: 300 }}>
          Pilih percakapan dari panel kiri untuk mulai chatting,<br />
          atau buat chat baru dengan menekan ikon edit.
        </p>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 18px',
        background: 'rgba(0,168,132,0.08)',
        borderRadius: 20,
        border: '1px solid rgba(0,168,132,0.15)'
      }}>
        <LockIcon />
        <span style={{ fontSize: 13, color: '#8696a0' }}>
          Pesan dienkripsi end-to-end
        </span>
      </div>
    </div>
  )
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00a884" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  )
}
