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

  if (loading) return (
    <div className="h-[calc(100vh-68px)] flex flex-col items-center justify-center gap-4 text-[#6b7280] text-base">
      <div className="text-[32px] inline-block animate-[spin_1.5s_linear_infinite]"></div>
      <p>Loading messages...</p>
    </div>
  )

  return (
    <div className="h-[calc(100vh-68px)] bg-[#f0fdf4] flex p-4 gap-4">
      <div className={`
        flex-1 grid rounded-[20px] overflow-hidden 
        shadow-[0_8px_40px_rgba(20,83,45,0.1)] 
        border border-[rgba(20,83,45,0.08)]
        ${isMobile ? 'grid-cols-1' : 'grid-cols-[320px_1fr]'}
      `}>
        {/* ── Sidebar ───────────────────────── */}
        {(!isMobile || !showMessages) && (
          <div className="bg-white flex flex-col border-r border-[#f0fdf4]">
            <div className="flex items-center justify-between px-5 py-4 pb-4 border-b border-[#f0fdf4]">
              <h2 className="text-lg font-extrabold text-[#111827]">Messages</h2>
              <span className="bg-[#16a34a] text-white text-xs font-bold px-2 py-0.5 rounded-[50px]">
                {conversations.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center gap-2">
                  <span className="text-[40px] mb-2 inline-block animate-[float_3s_ease-in-out_infinite]">💬</span>
                  <p className="text-[15px] font-bold text-[#111827]">No conversations yet</p>
                  <p className="text-[13px] text-[#9ca3af] leading-[1.5]">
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
                      className={`
                        flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer 
                        mb-0.5 transition-all duration-200
                        ${isSelected 
                          ? 'bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7] border-l-[3px] border-l-[#16a34a]' 
                          : 'bg-transparent border-l-[3px] border-l-transparent'
                        }
                      `}
                    >
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#14532d] to-[#22c55e] text-white text-base font-extrabold flex items-center justify-center flex-shrink-0 shadow-[0_2px_8px_rgba(20,83,45,0.2)]">
                        {other?.username?.[0]?.toUpperCase()}
                      </div>

                      <div className="flex-1 overflow-hidden">
                        <div className="flex justify-between items-center mb-0.5">
                          <p className="text-[14px] font-bold text-[#111827]">
                            {other?.full_name || other?.username}
                          </p>
                          <span className="text-[11px] text-[#9ca3af]">
                            {conv.updated_at ? formatDate(conv.updated_at) : ''}
                          </span>
                        </div>

                        <p className="text-[13px] text-[#6b7280] overflow-hidden text-ellipsis whitespace-nowrap">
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
          <div className="bg-[#fafaf9] flex flex-col">
            {!selectedConv ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 p-10 text-center">
                <div className="text-[56px] mb-2 inline-block animate-[float_3s_ease-in-out_infinite]">💬</div>
                <h3 className="text-xl font-bold text-[#111827]">Select a conversation</h3>
                <p className="text-[15px] text-[#6b7280] max-w-[300px]">
                  Choose a conversation from the left to start chatting
                </p>
                <div className="flex items-start gap-2 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-4 py-3 text-[13px] text-[#374151] max-w-[320px] text-left leading-[1.5] mt-2">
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
                    className="bg-none border-none text-[#16a34a] text-[15px] font-bold px-5 py-3 cursor-pointer border-b border-[#f0fdf4] text-left w-full"
                  >
                    ← Back to chats
                  </button>
                )}

                <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#f0fdf4] shadow-[0_2px_8px_rgba(20,83,45,0.04)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#14532d] to-[#22c55e] text-white text-[15px] font-extrabold flex items-center justify-center shadow-[0_2px_8px_rgba(20,83,45,0.2)]">
                      {getOtherParticipant(selectedConv)?.username?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-[#111827]">
                        {getOtherParticipant(selectedConv)?.full_name ||
                          getOtherParticipant(selectedConv)?.username}
                      </p>
                      <p className="text-xs text-[#16a34a] flex items-center gap-1 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] inline-block animate-pulse" />
                        Active now
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl">🌿</span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-0.5">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center flex-1 gap-3 p-16 text-center">
                      <span className="text-[40px]">👋</span>
                      <p className="text-base text-[#6b7280]">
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
                        getIstDateKey(messages[idx - 1]?.created_at) !==
                          getIstDateKey(msg.created_at)

                      return (
                        <div key={msg.id || idx}>
                          {showDate && (
                            <div className="flex items-center gap-3 my-4 mb-2">
                              <div className="flex-1 h-px bg-[#e5e7eb]" />
                              <span className="text-xs text-[#9ca3af] font-medium whitespace-nowrap">
                                {formatDate(msg.created_at)}
                              </span>
                              <div className="flex-1 h-px bg-[#e5e7eb]" />
                            </div>
                          )}

                          <div className={`
                            flex items-end gap-2 mb-1
                            ${isMine ? 'justify-end' : 'justify-start'}
                          `}>
                            {!isMine && (
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#14532d] to-[#22c55e] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                                {getOtherParticipant(selectedConv)?.username?.[0]?.toUpperCase()}
                              </div>
                            )}

                            <div className={`
                              max-w-[65%] px-3.5 py-2.5 break-words
                              ${isMine 
                                ? 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white rounded-[18px] rounded-br-[4px] shadow-[0_4px_12px_rgba(22,163,74,0.3)]' 
                                : 'bg-white text-[#111827] rounded-[18px] rounded-bl-[4px] shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
                              }
                            `}>
                              <p className="text-[15px] leading-[1.5]">{msg.content}</p>
                              <p className={`
                                text-[11px] mt-1 text-right
                                ${isMine ? 'text-white/65' : 'text-[#9ca3af]'}
                              `}>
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

                <div className="px-6 py-4 bg-white border-t border-[#f0fdf4] flex flex-col gap-1.5">
                  <div className="flex gap-2.5 items-center bg-[#f9fafb] border-[1.5px] border-[#e5e7eb] rounded-2xl px-4 py-1.5 transition-colors duration-200 focus-within:border-[#16a34a]">
                    <input
                      ref={inputRef}
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      className="flex-1 border-none bg-transparent text-[15px] text-[#111827] py-2 focus:outline-none"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || sending}
                      className={`
                        w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                        transition-all duration-200
                        ${newMessage.trim() 
                          ? 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] cursor-pointer shadow-[0_4px_10px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_16px_rgba(22,163,74,0.4)] hover:scale-105' 
                          : 'bg-[#e5e7eb] cursor-not-allowed'
                        }
                      `}
                    >
                      <span className="text-base text-white font-bold">→</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#9ca3af] pl-1">
                    Press Enter to send
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 2s infinite;
        }
      `}</style>
    </div>
  )
}