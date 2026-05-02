import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppStore } from '../store/index.js'
import { streamChat, api } from '../utils/api.js'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const SUGGESTIONS = [
  "What universities match my profile?",
  "How can I improve my SAT score strategy?",
  "Compare MIT vs Stanford for Computer Science",
  "What scholarships should I apply for?",
  "Review my extracurricular profile",
  "What GPA do I need for Oxford?",
  "Best universities in Germany for engineering?",
  "How do I write a strong personal statement?",
]

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0,1,2].map(i => (
        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-amber-400/60"
          animate={{ scale:[1,1.4,1], opacity:[0.4,1,0.4] }}
          transition={{ duration:1.2, repeat:Infinity, delay:i*0.15 }} />
      ))}
    </div>
  )
}

function Message({ msg, isStreaming }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.25, ease:[0.16,1,0.3,1] }}
      className={clsx('flex gap-3 max-w-3xl', isUser ? 'ml-auto flex-row-reverse' : '')}>
      {/* Avatar */}
      <div className={clsx('w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-sans font-semibold mt-0.5',
        isUser ? 'bg-ink-700 border border-ink-600 text-ink-200' : 'bg-amber-400/10 border border-amber-400/20 text-amber-400')}>
        {isUser ? 'You' : '✦'}
      </div>
      {/* Bubble */}
      <div className={clsx('rounded-2xl px-4 py-3 text-sm max-w-[85%]',
        isUser
          ? 'bg-ink-700 border border-ink-600/50 text-ink-100 rounded-tr-sm'
          : 'bg-ink-800/70 border border-white/[0.07] rounded-tl-sm')}>
        {isUser ? (
          <p className="leading-relaxed text-ink-100">{msg.content}</p>
        ) : (
          <div className="prose-chat">
            {msg.content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
            ) : (
              <TypingDots />
            )}
            {isStreaming && msg.content && (
              <motion.span animate={{opacity:[1,0]}} transition={{duration:0.6,repeat:Infinity}}
                className="inline-block w-2 h-[1.1em] bg-amber-400/50 rounded-sm ml-0.5 align-middle" />
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function ChatPage() {
  const { messages, addMessage, clearMessages, apiKey, profile, documents } = useAppStore()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streamingId, setStreamingId] = useState(null)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [messages])

  const send = async (text) => {
    if (!text?.trim() || loading || !apiKey) return
    setInput('')
    if (textareaRef.current) { textareaRef.current.style.height = '52px' }
    setLoading(true)

    const uid = Date.now()
    addMessage({ role:'user', content:text, id:uid })
    const aid = uid + 1
    setStreamingId(aid)
    addMessage({ role:'assistant', content:'', id:aid })

    let full = ''
    await streamChat(text, apiKey,
      (chunk) => {
        full += chunk
        useAppStore.setState(s => ({ messages: s.messages.map(m => m.id===aid ? {...m, content:full} : m) }))
      },
      () => { setLoading(false); setStreamingId(null) },
      (err) => {
        toast.error(err)
        setLoading(false)
        setStreamingId(null)
        useAppStore.setState(s => ({ messages: s.messages.map(m => m.id===aid ? {...m, content:`Error: ${err}`} : m) }))
      }
    )
  }

  const handleKey = (e) => {
    if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send(input) }
  }

  const handleInput = (e) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'
  }

  const handleClear = async () => {
    try { await api.clearChat() } catch {}
    clearMessages()
    toast.success('Chat cleared')
  }

  const hasContext = documents.length > 0 || Object.values(profile||{}).filter(Boolean).length > 2

  return (
    <div className="h-full flex flex-col bg-ink-950">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-b border-white/[0.06] bg-ink-900/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
            <span className="text-amber-400 text-sm">✦</span>
          </div>
          <div>
            <p className="font-sans font-semibold text-white/90 text-sm leading-none">Scholar AI Consultant</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sage-400 animate-pulse" />
              <span className="text-sage-400 text-[11px] font-sans">Active</span>
              {hasContext && <span className="text-ink-600 text-[11px]">· {documents.length} docs · profile loaded</span>}
            </div>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={handleClear}
            className="text-ink-600 hover:text-ink-400 text-xs font-sans hover:bg-white/[0.04] px-3 py-1.5 rounded-lg transition-colors">
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
            className="max-w-xl mx-auto text-center pt-16">
            <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
              <span className="text-2xl text-amber-400">✦</span>
            </div>
            <h3 className="font-sans font-semibold text-lg text-white mb-2">Your AI Admissions Consultant</h3>
            <p className="text-ink-400 text-sm leading-relaxed mb-1">
              I've read your profile and {documents.length} document{documents.length!==1?'s':''}. Ask me anything about universities, applications, or strategy.
            </p>
            {!hasContext && (
              <p className="text-amber-400/60 text-xs mb-8">Tip: Upload documents and complete your profile for personalized advice.</p>
            )}
            {/* Suggestion grid */}
            <div className="grid grid-cols-2 gap-2 mt-7 text-left">
              {SUGGESTIONS.map((s, i) => (
                <motion.button key={s}
                  initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:0.1+i*0.04}}
                  onClick={() => send(s)}
                  className="px-3.5 py-3 rounded-xl border border-white/[0.07] bg-white/[0.02] text-ink-400 text-xs text-left
                    hover:border-amber-400/25 hover:text-white/80 hover:bg-amber-400/[0.04] transition-all leading-relaxed font-sans">
                  {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          messages.map(msg => (
            <Message key={msg.id || msg.role+msg.content?.slice(0,10)}
              msg={msg} isStreaming={streamingId && msg.id===streamingId} />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-5 pb-5 pt-3 border-t border-white/[0.06] bg-ink-950/80">
        {/* Quick chips (when messages exist) */}
        {messages.length > 0 && (
          <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar pb-0.5">
            {SUGGESTIONS.slice(0,5).map(s => (
              <button key={s} onClick={() => send(s)}
                className="flex-shrink-0 px-3 py-1.5 rounded-full border border-white/[0.07] text-ink-500 text-[11px] font-sans
                  hover:border-amber-400/25 hover:text-amber-400/80 transition-all whitespace-nowrap">
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-3 items-end">
          <div className="flex-1 relative bg-ink-800 border border-white/[0.09] rounded-2xl focus-within:border-amber-400/40 focus-within:shadow-[0_0_0_3px_rgba(251,191,36,0.06)] transition-all overflow-hidden">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKey}
              placeholder="Message Scholar AI…"
              rows={1}
              style={{ height:'52px', minHeight:'52px', maxHeight:'160px' }}
              className="w-full bg-transparent text-ink-100 text-sm font-sans px-4 py-[14px] resize-none outline-none placeholder:text-ink-600 leading-relaxed"
            />
          </div>
          <motion.button
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            whileTap={{ scale:0.93 }}
            className={clsx(
              'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all',
              input.trim() && !loading
                ? 'bg-amber-400 text-ink-950 shadow-lg shadow-amber-400/25 hover:bg-amber-300'
                : 'bg-ink-800 border border-white/[0.08] text-ink-600 cursor-not-allowed'
            )}>
            {loading ? (
              <motion.span animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:'linear'}}
                className="block w-4 h-4 border-2 border-ink-700 border-t-amber-400 rounded-full" />
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13"/><path d="M22 2L15 22 11 13 2 9l20-7z"/>
              </svg>
            )}
          </motion.button>
        </div>
        <p className="text-ink-700 text-[10px] font-sans text-center mt-2">
          Enter to send · Shift+Enter for new line · Powered by Claude claude-sonnet-4-20250514
        </p>
      </div>
    </div>
  )
}
