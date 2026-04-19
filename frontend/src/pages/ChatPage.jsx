import { useState, useEffect, useRef } from 'react'
import { chatAPI } from '../api/chat'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function ChatPage() {
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState([])
  const [selectedConv, setSelectedConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const wsRef = useRef(null)
  const messagesEndRef = useRef(null)

  // fetch conversations on load
  useEffect(() => {
    chatAPI.getConversations()
      .then(res => setConversations(res.data))
      .catch(() => toast.error('Failed to load conversations'))
      .finally(() => setLoading(false))
  }, [])

  // scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // connect WebSocket when conversation selected
  useEffect(() => {
    if (!selectedConv) return

    // load message history
    chatAPI.getMessages(selectedConv.id)
      .then(res => setMessages(res.data))
      .catch(() => toast.error('Failed to load messages'))

    // close existing WebSocket
    if (wsRef.current) wsRef.current.close()

    // open new WebSocket
    const ws = new WebSocket(
      `ws://localhost:8000/ws/chat/${selectedConv.id}/`
    )

    ws.onopen = () => console.log('WebSocket connected')

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'chat_message') {
        setMessages(prev => [...prev, {
          id: data.message_id,
          content: data.message,
          sender: { id: data.sender_id },
          created_at: data.timestamp,
          is_read: false,
        }])
        // update last message in conversation list
        setConversations(prev => prev.map(c =>
          c.id === selectedConv.id
            ? { ...c, last_message: data.message }
            : c
        ))
      }
    }

    ws.onerror = () => toast.error('WebSocket connection error')

    wsRef.current = ws

    return () => ws.close()
  }, [selectedConv])

  const sendMessage = () => {
    if (!newMessage.trim() || !wsRef.current) return
    if (wsRef.current.readyState !== WebSocket.OPEN) {
      toast.error('Connection lost. Please refresh.')
      return
    }

    wsRef.current.send(JSON.stringify({
      message: newMessage.trim(),
      sender_id: user.id,
    }))
    setNewMessage('')
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const getOtherParticipant = (conv) => {
    return conv.participants.find(p => p.id !== user?.id)
  }

  if (loading) return <div style={styles.center}>Loading chats...</div>

  return (
    <div style={styles.page}>
      <div style={styles.chatContainer}>

        {/* ── Conversations sidebar ─────────── */}
        <div style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>💬 Messages</h2>

          {conversations.length === 0 ? (
            <div style={styles.emptyConv}>
              <p>No conversations yet.</p>
              <p style={styles.emptyHint}>
                Contact a plant owner to start chatting!
              </p>
            </div>
          ) : (
            conversations.map(conv => {
              const other = getOtherParticipant(conv)
              const isSelected = selectedConv?.id === conv.id
              return (
                <div
                  key={conv.id}
                  style={{
                    ...styles.convItem,
                    background: isSelected ? '#dcfce7' : '#ffffff',
                    borderLeft: isSelected
                      ? '3px solid #16a34a'
                      : '3px solid transparent',
                  }}
                  onClick={() => setSelectedConv(conv)}
                >
                  <div style={styles.convAvatar}>
                    {other?.username?.[0]?.toUpperCase()}
                  </div>
                  <div style={styles.convInfo}>
                    <p style={styles.convName}>
                      {other?.full_name || other?.username}
                    </p>
                    <p style={styles.convLast}>
                      {conv.last_message || 'No messages yet'}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ── Messages area ─────────────────── */}
        <div style={styles.messagesArea}>
          {!selectedConv ? (
            <div style={styles.noConvSelected}>
              <p style={styles.noConvIcon}>💬</p>
              <p style={styles.noConvText}>
                Select a conversation to start chatting
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={styles.messagesHeader}>
                <div style={styles.headerAvatar}>
                  {getOtherParticipant(selectedConv)?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p style={styles.headerName}>
                    {getOtherParticipant(selectedConv)?.full_name ||
                     getOtherParticipant(selectedConv)?.username}
                  </p>
                  <p style={styles.headerOnline}>🟢 Online</p>
                </div>
              </div>

              {/* Messages */}
              <div style={styles.messagesList}>
                {messages.length === 0 ? (
                  <div style={styles.noMessages}>
                    Say hello! 👋
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMine = msg.sender?.id === user?.id ||
                                   msg.sender === user?.id
                    return (
                      <div
                        key={msg.id || idx}
                        style={{
                          ...styles.messageBubbleWrapper,
                          justifyContent: isMine ? 'flex-end' : 'flex-start',
                        }}
                      >
                        <div style={{
                          ...styles.messageBubble,
                          background: isMine ? '#16a34a' : '#ffffff',
                          color: isMine ? '#ffffff' : '#111827',
                          borderRadius: isMine
                            ? '16px 16px 4px 16px'
                            : '16px 16px 16px 4px',
                        }}>
                          <p style={styles.messageText}>{msg.content}</p>
                          <p style={{
                            ...styles.messageTime,
                            color: isMine
                              ? 'rgba(255,255,255,0.7)'
                              : '#9ca3af',
                          }}>
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div style={styles.inputArea}>
                <input
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                  style={styles.messageInput}
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  style={newMessage.trim()
                    ? styles.sendBtn
                    : styles.sendBtnDisabled
                  }
                >
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    height: 'calc(100vh - 64px)',
    background: '#f0fdf4',
    display: 'flex',
    alignItems: 'stretch',
  },
  chatContainer: {
    display: 'flex',
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    background: '#ffffff',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
  },
  center: {
    textAlign: 'center',
    padding: '60px',
    color: '#6b7280',
  },
  // Sidebar
  sidebar: {
    width: '320px',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
  sidebarTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111827',
    padding: '20px',
    borderBottom: '1px solid #e5e7eb',
  },
  emptyConv: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#6b7280',
  },
  emptyHint: {
    fontSize: '13px',
    marginTop: '8px',
    color: '#9ca3af',
  },
  convItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 20px',
    cursor: 'pointer',
    borderBottom: '1px solid #f3f4f6',
  },
  convAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: '#16a34a',
    color: '#ffffff',
    fontSize: '18px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  convInfo: { flex: 1, overflow: 'hidden' },
  convName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '2px',
  },
  convLast: {
    fontSize: '13px',
    color: '#9ca3af',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  // Messages area
  messagesArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  noConvSelected: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#9ca3af',
  },
  noConvIcon: { fontSize: '48px', marginBottom: '16px' },
  noConvText: { fontSize: '16px' },
  messagesHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 24px',
    borderBottom: '1px solid #e5e7eb',
    background: '#f9fafb',
  },
  headerAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: '#16a34a',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerName: { fontSize: '15px', fontWeight: '700', color: '#111827' },
  headerOnline: { fontSize: '12px', color: '#16a34a' },
  messagesList: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    background: '#f9fafb',
  },
  noMessages: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: '40px',
  },
  messageBubbleWrapper: {
    display: 'flex',
  },
  messageBubble: {
    maxWidth: '70%',
    padding: '10px 14px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
  },
  messageText: { fontSize: '15px', lineHeight: '1.5' },
  messageTime: { fontSize: '11px', marginTop: '4px', textAlign: 'right' },
  inputArea: {
    display: 'flex',
    gap: '12px',
    padding: '16px 24px',
    borderTop: '1px solid #e5e7eb',
    background: '#ffffff',
  },
  messageInput: {
    flex: 1,
    padding: '12px 16px',
    border: '1px solid #e5e7eb',
    borderRadius: '24px',
    fontSize: '15px',
    background: '#f9fafb',
  },
  sendBtn: {
    background: '#16a34a',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '24px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
  },
  sendBtnDisabled: {
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '12px 24px',
    borderRadius: '24px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'not-allowed',
    border: 'none',
  },
}