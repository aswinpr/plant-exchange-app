import { useState, useEffect, useRef } from 'react'
import { chatAPI } from '../api/chat'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import { useWindowSize } from '../hooks/useWindowSize'

const WS_BASE_URL =
  import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

export default function ChatPage() {
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState([])
  const [selectedConv, setSelectedConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showMessages, setShowMessages] = useState(false)
  const wsRef = useRef(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const { isMobile } = useWindowSize()

  useEffect(() => {
    chatAPI.getConversations()
      .then(res => setConversations(res.data))
      .catch(() => toast.error('Failed to load conversations'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!selectedConv) return

    chatAPI.getMessages(selectedConv.id)
      .then(res => setMessages(res.data))
      .catch(() => toast.error('Failed to load messages'))

    if (wsRef.current) {
      wsRef.current.close()
    }

    const ws = new WebSocket(
      `${WS_BASE_URL}/ws/chat/${selectedConv.id}/`
    )

    ws.onopen = () => {
      console.log('Chat websocket connected')
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === 'chat_message') {
        setMessages(prev => [
          ...prev,
          {
            id: data.message_id,
            content: data.message,
            sender: { id: data.sender_id },
            created_at: data.timestamp,
            is_read: false,
          }
        ])

        setConversations(prev =>
          prev.map(c =>
            c.id === selectedConv.id
              ? { ...c, last_message: data.message }
              : c
          )
        )
      }
    }

    ws.onerror = (err) => {
      console.error('WebSocket error:', err)
      toast.error('Connection error')
    }

    ws.onclose = (event) => {
      console.log('Chat websocket closed', event.code, event.reason)
    }

    wsRef.current = ws

    return () => {
      ws.close()
    }
  }, [selectedConv])

  const sendMessage = () => {
    if (!newMessage.trim() || !wsRef.current) return

    if (wsRef.current.readyState !== WebSocket.OPEN) {
      toast.error('Connection lost. Refresh the page.')
      return
    }

    setSending(true)

    wsRef.current.send(
      JSON.stringify({
        message: newMessage.trim(),
        sender_id: user.id,
      })
    )

    setNewMessage('')
    setSending(false)
    inputRef.current?.focus()
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const getOtherParticipant = (conv) =>
    conv.participants.find(p => p.id !== user?.id)

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const formatDate = (ts) => {
    const d = new Date(ts)
    const today = new Date()
    if (d.toDateString() === today.toDateString()) return 'Today'
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  if (loading) return (
    <div style={styles.loadingPage}>
      <div style={styles.loadingSpinner} className="spin">🌿</div>
      <p>Loading messages...</p>
    </div>
  )

  return (
    <div style={styles.page}>
      <div
        style={{
          ...styles.chatLayout,
          gridTemplateColumns: isMobile ? '1fr' : '320px 1fr',
        }}
      >

        {/* ── Sidebar ───────────────────────── */}
        {(!isMobile || !showMessages) && (
          <div style={styles.sidebar}>
            <div style={styles.sidebarHeader}>
              <h2 style={styles.sidebarTitle}>Messages</h2>
              <span style={styles.convCount}>{conversations.length}</span>
            </div>

            <div style={styles.convList}>
              {conversations.length === 0 ? (
                <div style={styles.emptyConv}>
                  <span style={styles.emptyConvIcon} className="float">💬</span>
                  <p style={styles.emptyConvTitle}>No conversations yet</p>
                  <p style={styles.emptyConvText}>
                    Contact a plant owner to start chatting
                  </p>
                </div>
              ) : (
                conversations.map(conv => {
                  const other = getOtherParticipant(conv)
                  const isSelected = selectedConv?.id === conv.id

                  return (
                    <div
                      key={conv.id}
                      onClick={() => {
                        setSelectedConv(conv)
                        if (isMobile) setShowMessages(true)
                      }}
                      style={{
                        ...styles.convItem,
                        background: isSelected
                          ? 'linear-gradient(135deg, #f0fdf4, #dcfce7)'
                          : 'transparent',
                        borderLeft: isSelected
                          ? '3px solid #16a34a'
                          : '3px solid transparent',
                      }}
                    >
                      <div style={styles.convAvatar}>
                        {other?.username?.[0]?.toUpperCase()}
                      </div>

                      <div style={styles.convInfo}>
                        <div style={styles.convTopRow}>
                          <p style={styles.convName}>
                            {other?.full_name || other?.username}
                          </p>
                          <span style={styles.convTime}>
                            {conv.updated_at ? formatDate(conv.updated_at) : ''}
                          </span>
                        </div>

                        <p style={styles.convLastMsg}>
                          {conv.last_message || 'Say hello! 👋'}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* ── Main chat area ────────────────── */}
        {(!isMobile || showMessages) && (
          <div style={styles.mainArea}>
            {!selectedConv ? (
              <div style={styles.noConv}>
                <div style={styles.noConvIcon} className="float">💬</div>
                <h3 style={styles.noConvTitle}>Select a conversation</h3>
                <p style={styles.noConvText}>
                  Choose a conversation from the left to start chatting
                </p>
                <div style={styles.noConvHint}>
                  <span>💡</span>
                  <span>
                    You can start a conversation by clicking
                    "Contact Owner" on any plant post
                  </span>
                </div>
              </div>
            ) : (
              <>
                {isMobile && showMessages && (
                  <button
                    onClick={() => setShowMessages(false)}
                    style={styles.backBtn}
                  >
                    ← Back to chats
                  </button>
                )}

                <div style={styles.chatHeader}>
                  <div style={styles.chatHeaderLeft}>
                    <div style={styles.chatAvatar}>
                      {getOtherParticipant(selectedConv)?.username?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={styles.chatHeaderName}>
                        {getOtherParticipant(selectedConv)?.full_name ||
                          getOtherParticipant(selectedConv)?.username}
                      </p>
                      <p style={styles.chatHeaderStatus}>
                        <span style={styles.statusDot} />
                        Active now
                      </p>
                    </div>
                  </div>
                  <div style={styles.chatHeaderRight}>
                    <span style={styles.chatHeaderPlant}>🌱</span>
                  </div>
                </div>

                <div style={styles.messagesList}>
                  {messages.length === 0 ? (
                    <div style={styles.noMessages}>
                      <span style={styles.noMessagesIcon}>👋</span>
                      <p style={styles.noMessagesText}>
                        Say hello to{' '}
                        {getOtherParticipant(selectedConv)?.username}!
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => {
                      const isMine =
                        msg.sender?.id === user?.id || msg.sender === user?.id

                      const showDate =
                        idx === 0 ||
                        new Date(messages[idx - 1]?.created_at).toDateString() !==
                          new Date(msg.created_at).toDateString()

                      return (
                        <div key={msg.id || idx}>
                          {showDate && (
                            <div style={styles.dateSeparator}>
                              <span style={styles.dateSeparatorLine} />
                              <span style={styles.dateSeparatorText}>
                                {formatDate(msg.created_at)}
                              </span>
                              <span style={styles.dateSeparatorLine} />
                            </div>
                          )}

                          <div
                            style={{
                              ...styles.msgWrapper,
                              justifyContent: isMine ? 'flex-end' : 'flex-start',
                              marginBottom: '4px',
                            }}
                          >
                            {!isMine && (
                              <div style={styles.msgAvatar}>
                                {getOtherParticipant(selectedConv)?.username?.[0]?.toUpperCase()}
                              </div>
                            )}

                            <div
                              style={{
                                ...styles.bubble,
                                background: isMine
                                  ? 'linear-gradient(135deg, #16a34a, #22c55e)'
                                  : '#ffffff',
                                color: isMine ? '#ffffff' : '#111827',
                                borderRadius: isMine
                                  ? '18px 18px 4px 18px'
                                  : '18px 18px 18px 4px',
                                boxShadow: isMine
                                  ? '0 4px 12px rgba(22,163,74,0.3)'
                                  : '0 2px 8px rgba(0,0,0,0.06)',
                              }}
                            >
                              <p style={styles.bubbleText}>{msg.content}</p>
                              <p
                                style={{
                                  ...styles.bubbleTime,
                                  color: isMine
                                    ? 'rgba(255,255,255,0.65)'
                                    : '#9ca3af',
                                }}
                              >
                                {formatTime(msg.created_at)}
                                {isMine && ' ✓'}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div style={styles.inputArea}>
                  <div style={styles.inputWrapper}>
                    <input
                      ref={inputRef}
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      style={styles.messageInput}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || sending}
                      style={newMessage.trim()
                        ? styles.sendBtn
                        : styles.sendBtnDisabled
                      }
                    >
                      <span style={styles.sendIcon}>→</span>
                    </button>
                  </div>
                  <p style={styles.inputHint}>
                    Press Enter to send
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`
        .float { animation: float 3s ease-in-out infinite; }
        .spin { animation: spin 1.5s linear infinite; display: inline-block; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}

const styles = {
  page: {
    height: 'calc(100vh - 68px)',
    background: '#f0fdf4',
    display: 'flex',
    padding: '16px',
    gap: '16px',
  },
  loadingPage: {
    height: 'calc(100vh - 68px)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    color: '#6b7280',
    fontSize: '16px',
  },
  loadingSpinner: { fontSize: '32px' },

  chatLayout: {
    flex: 1,
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 8px 40px rgba(20,83,45,0.1)',
    border: '1px solid rgba(20,83,45,0.08)',
  },

  sidebar: {
    background: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid #f0fdf4',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 20px 16px',
    borderBottom: '1px solid #f0fdf4',
  },
  sidebarTitle: { fontSize: '18px', fontWeight: '800', color: '#111827' },
  convCount: {
    background: '#16a34a',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: '700',
    padding: '2px 8px',
    borderRadius: '50px',
  },
  convList: { flex: 1, overflowY: 'auto', padding: '8px' },

  emptyConv: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    textAlign: 'center',
    gap: '8px',
  },
  emptyConvIcon: { fontSize: '40px', marginBottom: '8px', display: 'inline-block' },
  emptyConvTitle: { fontSize: '15px', fontWeight: '700', color: '#111827' },
  emptyConvText: { fontSize: '13px', color: '#9ca3af', lineHeight: '1.5' },

  convItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    borderRadius: '12px',
    cursor: 'pointer',
    marginBottom: '2px',
    transition: 'all 0.2s',
  },
  convAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(20,83,45,0.2)',
  },
  convInfo: { flex: 1, overflow: 'hidden' },
  convTopRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2px',
  },
  convName: { fontSize: '14px', fontWeight: '700', color: '#111827' },
  convTime: { fontSize: '11px', color: '#9ca3af' },
  convLastMsg: {
    fontSize: '13px',
    color: '#6b7280',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  mainArea: {
    background: '#fafaf9',
    display: 'flex',
    flexDirection: 'column',
  },

  noConv: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '40px',
    textAlign: 'center',
  },
  noConvIcon: { fontSize: '56px', display: 'inline-block', marginBottom: '8px' },
  noConvTitle: { fontSize: '20px', fontWeight: '700', color: '#111827' },
  noConvText: { fontSize: '15px', color: '#6b7280', maxWidth: '300px' },
  noConvHint: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    padding: '12px 16px',
    fontSize: '13px',
    color: '#374151',
    maxWidth: '320px',
    textAlign: 'left',
    marginTop: '8px',
    lineHeight: '1.5',
  },

  chatHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    background: '#ffffff',
    borderBottom: '1px solid #f0fdf4',
    boxShadow: '0 2px 8px rgba(20,83,45,0.04)',
  },
  chatHeaderLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  chatAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(20,83,45,0.2)',
  },
  chatHeaderName: { fontSize: '15px', fontWeight: '700', color: '#111827' },
  chatHeaderStatus: {
    fontSize: '12px',
    color: '#16a34a',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontWeight: '500',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#16a34a',
    display: 'inline-block',
    animation: 'pulse 2s infinite',
  },
  chatHeaderRight: {},
  chatHeaderPlant: { fontSize: '24px' },

  messagesList: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },

  noMessages: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: '12px',
    padding: '60px',
    textAlign: 'center',
  },
  noMessagesIcon: { fontSize: '40px' },
  noMessagesText: { fontSize: '16px', color: '#6b7280' },

  dateSeparator: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '16px 0 8px',
  },
  dateSeparatorLine: { flex: 1, height: '1px', background: '#e5e7eb' },
  dateSeparatorText: {
    fontSize: '12px',
    color: '#9ca3af',
    fontWeight: '500',
    whiteSpace: 'nowrap',
  },

  msgWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
  },
  msgAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    color: '#ffffff',
    fontSize: '11px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '65%',
    padding: '10px 14px',
    wordBreak: 'break-word',
  },
  bubbleText: { fontSize: '15px', lineHeight: '1.5' },
  bubbleTime: { fontSize: '11px', marginTop: '4px', textAlign: 'right' },

  inputArea: {
    padding: '16px 24px',
    background: '#ffffff',
    borderTop: '1px solid #f0fdf4',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  inputWrapper: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: '16px',
    padding: '6px 6px 6px 16px',
    transition: 'border-color 0.2s',
  },
  messageInput: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    fontSize: '15px',
    color: '#111827',
    padding: '8px 0',
  },
  sendBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 10px rgba(22,163,74,0.3)',
    transition: 'all 0.2s',
  },
  sendBtnDisabled: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    background: '#e5e7eb',
    border: 'none',
    cursor: 'not-allowed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: '#16a34a',
    fontSize: '15px',
    fontWeight: '700',
    padding: '12px 20px',
    cursor: 'pointer',
    borderBottom: '1px solid #f0fdf4',
    textAlign: 'left',
    width: '100%',
  },
  sendIcon: { fontSize: '16px', color: '#ffffff', fontWeight: '700' },
  inputHint: { fontSize: '11px', color: '#9ca3af', paddingLeft: '4px' },
}