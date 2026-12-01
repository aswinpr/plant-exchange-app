import { useState, useEffect, useRef } from 'react'
import { MessageCircle, ArrowLeft, Send, Check, Leaf, Sprout, Lightbulb } from 'lucide-react'
import toast from 'react-hot-toast'
import { chatAPI } from '../api/chat'
import useAuthStore from '../store/authStore'
import { useWindowSize } from '../hooks/useWindowSize'
import { Frond } from '../components/BotanicalArt'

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

  const getIstDate = (ts) => {
    if (!ts) return null

    const value = typeof ts === 'string' &&
      !/([zZ]|[+-]\d{2}:?\d{2})$/.test(ts)
      ? `${ts}Z`
      : ts
    const date = new Date(value)

    return Number.isNaN(date.getTime()) ? null : date
  }

  const getIstDateKey = (ts) => {
    const date = getIstDate(ts)
    if (!date) return ''

    return date.toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    })
  }

  const formatTime = (ts) => {
    const date = getIstDate(ts)
    if (!date) return ''

    return date.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' IST'
  }

  const formatDate = (ts) => {
    const d = getIstDate(ts)
    if (!d) return ''

    const today = new Date()
    if (getIstDateKey(d) === getIstDateKey(today)) return 'Today'
    return d.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  /* ── Loading: skeleton in the shape of the inbox ── */
  if (loading) return (
    <div className="pe-chat" aria-busy="true">
      <div className="pe-chat__shell">
        <div className="pe-chat__side">
          <div className="pe-chat__sidehead"><h1 className="pe-h2">Messages</h1></div>
          <div style={{ padding: 16, display: 'grid', gap: 12 }}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="skeleton" style={{ height: 64, borderRadius: 20, opacity: 0.25 }} />
            ))}
          </div>
        </div>
        {!isMobile && <div className="pe-chat__main" />}
      </div>
    </div>
  )

  const other = selectedConv ? getOtherParticipant(selectedConv) : null

  return (
    <div className="pe-chat">
      <div className={`pe-chat__shell ${isMobile ? 'is-mobile' : ''}`}>

        {/* ── Sidebar ───────────────────────── */}
        {(!isMobile || !showMessages) && (
          <aside className="pe-chat__side" aria-label="Conversations">
            <div className="pe-chat__art" aria-hidden="true"><Frond n={22} /></div>

            <div className="pe-chat__sidehead">
              <h1 className="pe-h2">Messages</h1>
              <span className="pe-chat__count">{conversations.length}</span>
            </div>

            <div className="pe-chat__list">
              {conversations.length === 0 ? (
                <div className="pe-chat__empty">
                  <span className="pe-chat__emptyicon float"><MessageCircle size={26} strokeWidth={1.7} /></span>
                  <p className="pe-chat__emptytitle">No conversations yet</p>
                  <p>Contact a plant owner to start chatting.</p>
                </div>
              ) : (
                conversations.map(conv => {
                  const o = getOtherParticipant(conv)
                  const isSelected = selectedConv?.id === conv.id

                  return (
                    <button
                      key={conv.id}
                      onClick={() => {
                        setSelectedConv(conv)
                        if (isMobile) setShowMessages(true)
                      }}
                      className={`pe-conv ${isSelected ? 'is-selected' : ''}`}
                      aria-current={isSelected ? 'true' : undefined}
                    >
                      <span className="pe-avatar">{o?.username?.[0]?.toUpperCase()}</span>
                      <span className="pe-conv__body">
                        <span className="pe-conv__top">
                          <strong>{o?.full_name || o?.username}</strong>
                          <small>{conv.updated_at ? formatDate(conv.updated_at) : ''}</small>
                        </span>
                        <span className="pe-conv__last">{conv.last_message || 'Say hello!'}</span>
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </aside>
        )}

        {/* ── Main chat area ────────────────── */}
        {(!isMobile || showMessages) && (
          <section className="pe-chat__main" aria-label="Conversation">
            {!selectedConv ? (
              <div className="pe-chat__empty pe-chat__empty--main">
                <span className="pe-chat__emptyicon float"><MessageCircle size={30} strokeWidth={1.6} /></span>
                <h2 className="pe-h2">Select a conversation</h2>
                <p>Choose a conversation from the list to start chatting.</p>
                <div className="pe-note" style={{ maxWidth: 360, textAlign: 'left' }}>
                  <Lightbulb size={20} />
                  <p>You can start a conversation by clicking "Contact owner" on any plant post.</p>
                </div>
              </div>
            ) : (
              <>
                <header className="pe-chat__head">
                  {isMobile && showMessages && (
                    <button className="pe-icon-btn" onClick={() => setShowMessages(false)} aria-label="Back to chats">
                      <ArrowLeft size={20} />
                    </button>
                  )}
                  <span className="pe-avatar">{other?.username?.[0]?.toUpperCase()}</span>
                  <div>
                    <p className="pe-chat__name">{other?.full_name || other?.username}</p>
                    <p className="pe-chat__active"><i /> Active now</p>
                  </div>
                  <Leaf size={22} strokeWidth={1.6} className="pe-chat__leaf" aria-hidden="true" />
                </header>

                <div className="pe-chat__msgs">
                  {messages.length === 0 ? (
                    <div className="pe-chat__empty">
                      <span className="pe-chat__emptyicon"><Sprout size={26} strokeWidth={1.7} /></span>
                      <p className="pe-chat__emptytitle">Say hello to {other?.username}!</p>
                      <p>Ask about the plant, the condition, or where to meet.</p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => {
                      const isMine =
                        msg.sender?.id === user?.id || msg.sender === user?.id

                      const showDate =
                        idx === 0 ||
                        getIstDateKey(messages[idx - 1]?.created_at) !==
                          getIstDateKey(msg.created_at)

                      return (
                        <div key={msg.id || idx}>
                          {showDate && (
                            <div className="pe-divider" style={{ margin: '22px 0 10px' }}>
                              <span>{formatDate(msg.created_at)}</span>
                            </div>
                          )}

                          <div className={`pe-msg ${isMine ? 'is-mine' : ''}`}>
                            {!isMine && (
                              <span className="pe-avatar pe-avatar--sm">{other?.username?.[0]?.toUpperCase()}</span>
                            )}
                            <div className="pe-bubble">
                              <p>{msg.content}</p>
                              <span className="pe-bubble__meta">
                                {formatTime(msg.created_at)}
                                {isMine && <Check size={13} strokeWidth={2.6} />}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="pe-chat__composer">
                  <div className="pe-compose">
                    <input
                      ref={inputRef}
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Type a message…"
                      aria-label="Message"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || sending}
                      className="pe-compose__send"
                      aria-label="Send message"
                    >
                      <Send size={18} strokeWidth={2.2} />
                    </button>
                  </div>
                  <p className="pe-meta">Press Enter to send</p>
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </div>
  )
}