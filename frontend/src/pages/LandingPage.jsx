import React, { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../store/index.js'
import toast from 'react-hot-toast'

// ─── Data ──────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: '✦',
    title: 'Document Intelligence',
    desc: 'Upload your transcripts, test scores, essays and certificates. AI extracts every detail and builds your profile automatically.',
    color: 'amber',
  },
  {
    icon: '◎',
    title: 'Precision Matching',
    desc: 'Our AI cross-references your complete academic profile against 200+ global universities — giving you Dream, Target and Safety picks.',
    color: 'sky',
  },
  {
    icon: '◆',
    title: 'AI Consultant Chat',
    desc: 'Chat live with an expert AI consultant who knows your profile deeply. Ask anything — essays, deadlines, scholarships, strategy.',
    color: 'sage',
  },
  {
    icon: '◈',
    title: 'Deep Profile Analysis',
    desc: 'Get a scored breakdown of your strengths, gaps, and a prioritised improvement roadmap with actionable next steps.',
    color: 'coral',
  },
  {
    icon: '⊕',
    title: 'Custom Filters',
    desc: 'Filter by country, field, tuition budget, or scholarship availability. Your matches, your rules.',
    color: 'amber',
  },
  {
    icon: '◑',
    title: 'Local & Private',
    desc: 'Everything stored on your device. No cloud account, no data sent anywhere except to generate AI responses.',
    color: 'sky',
  },
]

const UNIVERSITIES = [
  { name: 'MIT', country: 'USA', rank: '#1' },
  { name: 'Oxford', country: 'UK', rank: '#2' },
  { name: 'Stanford', country: 'USA', rank: '#3' },
  { name: 'Cambridge', country: 'UK', rank: '#5' },
  { name: 'ETH Zürich', country: 'CH', rank: '#7' },
  { name: 'Imperial', country: 'UK', rank: '#8' },
  { name: 'NUS', country: 'SG', rank: '#8' },
  { name: 'Harvard', country: 'USA', rank: '#4' },
  { name: 'Caltech', country: 'USA', rank: '#6' },
  { name: 'TU Munich', country: 'DE', rank: '#30' },
  { name: 'Toronto', country: 'CA', rank: '#21' },
  { name: 'Melbourne', country: 'AU', rank: '#33' },
]

const STATS = [
  { value: '200+', label: 'Universities', desc: 'Across 20+ countries' },
  { value: '6', label: 'Continents', desc: 'Global reach' },
  { value: '100%', label: 'Private', desc: 'Local storage only' },
  { value: 'Claude', label: 'Powered by', desc: 'Anthropic claude-sonnet-4-20250514' },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Enter your API key', desc: 'Connect your Anthropic API key — it stays on your device and powers all AI features.' },
  { step: '02', title: 'Upload your documents', desc: 'Drag and drop transcripts, test scores, certificates, essays. AI reads and understands them all.' },
  { step: '03', title: 'Complete your profile', desc: 'Fill in preferences — target countries, fields, budget. The more you add, the better the matches.' },
  { step: '04', title: 'Get matched & guided', desc: 'Run the AI matching engine and chat with your consultant. Your perfect university list is ready.' },
]

// ─── Component helpers ────────────────────────────────────────
function NavBar({ onEnterApp }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16,1,0.3,1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-light shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-ink-900 flex items-center justify-center">
            <span className="text-amber-400 text-sm">✦</span>
          </div>
          <span className="font-sans font-semibold text-ink-900 tracking-tight">Scholar AI</span>
        </div>

        <div className="hidden md:flex items-center gap-7">
          {['Features', 'How it works', 'Universities'].map(item => (
            <a key={item} href={`#${item.toLowerCase().replace(/\s+/g,'-')}`}
              className="text-ink-500 text-sm font-sans hover:text-ink-900 transition-colors">
              {item}
            </a>
          ))}
        </div>

        <button onClick={onEnterApp} className="btn-primary text-sm py-2.5 px-5">
          Open App →
        </button>
      </div>
    </motion.nav>
  )
}

function HeroSection({ onEnterApp }) {
  const { apiKey } = useAppStore()
  return (
    <section className="min-h-screen flex flex-col items-center justify-center pt-24 pb-20 px-6 relative overflow-hidden">
      {/* Background gradient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-amber-400/8 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-sky-400/6 rounded-full blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-sage-400/5 rounded-full blur-[80px]" />
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage:'linear-gradient(rgba(0,0,0,0.5) 1px, transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.5) 1px, transparent 1px)', backgroundSize:'60px 60px' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Badge */}
        <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-amber-700 text-xs font-sans font-medium">Powered by Claude claude-sonnet-4-20250514 · 200+ Universities</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2, duration:0.7, ease:[0.16,1,0.3,1] }}
          className="text-display text-[3.6rem] sm:text-[5rem] leading-[1.04] mb-6 text-ink-950">
          Find your{' '}
          <span className="text-display-italic text-gradient-amber">perfect</span>
          <br />university match.
        </motion.h1>

        {/* Sub */}
        <motion.p initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }}
          className="text-ink-400 text-lg sm:text-xl font-sans font-light max-w-2xl mx-auto leading-relaxed mb-10">
          An AI admissions consultant that reads your documents, understands your goals, and
          finds the best-fit universities — from MIT to Melbourne.
        </motion.p>

        {/* CTA row */}
        <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button onClick={onEnterApp} className="btn-amber text-base px-8 py-3.5 rounded-xl shadow-lg">
            {apiKey ? 'Open Your Dashboard' : 'Get Started Free'} →
          </button>
          <a href="#how-it-works" className="btn-secondary text-base px-8 py-3.5 rounded-xl">
            See how it works
          </a>
        </motion.div>

        {/* University pill ticker */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.65 }}
          className="mt-12 flex flex-wrap justify-center gap-2">
          {UNIVERSITIES.map((u, i) => (
            <motion.div key={u.name}
              initial={{ opacity:0, scale:0.85 }} animate={{ opacity:1, scale:1 }}
              transition={{ delay: 0.65 + i * 0.04 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-ink-100 shadow-sm text-xs font-sans">
              <span className="text-ink-900 font-medium">{u.name}</span>
              <span className="text-ink-300">·</span>
              <span className="text-ink-400">{u.country}</span>
              <span className="text-amber-500 font-mono font-medium text-[10px]">{u.rank}</span>
            </motion.div>
          ))}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink-50 border border-ink-100 text-xs font-sans text-ink-400">
            +190 more
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1.2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ink-300">
        <span className="text-xs font-sans">Scroll to explore</span>
        <motion.div animate={{ y:[0,6,0] }} transition={{ duration:2, repeat:Infinity }}
          className="w-px h-8 bg-gradient-to-b from-ink-300 to-transparent" />
      </motion.div>
    </section>
  )
}

function StatsSection() {
  return (
    <section className="py-16 px-6 border-y border-ink-100 bg-white">
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }}
            viewport={{ once:true }} transition={{ delay: i * 0.08 }}
            className="text-center">
            <p className="text-display text-4xl text-ink-950 mb-1">{s.value}</p>
            <p className="font-sans font-semibold text-ink-700 text-sm">{s.label}</p>
            <p className="font-sans text-ink-400 text-xs mt-0.5">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function FeaturesSection() {
  const colorMap = {
    amber: 'bg-amber-50 border-amber-100 text-amber-600',
    sky:   'bg-sky-50 border-sky-100 text-sky-600',
    sage:  'bg-green-50 border-green-100 text-green-600',
    coral: 'bg-rose-50 border-rose-100 text-rose-500',
  }
  return (
    <section id="features" className="py-24 px-6 bg-cream-100">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="text-center mb-14">
          <p className="badge badge-ink mb-4">Features</p>
          <h2 className="text-display text-4xl sm:text-5xl text-ink-950 mb-4">
            Everything your counsellor<br />
            <span className="text-display-italic">should have been.</span>
          </h2>
          <p className="text-ink-400 font-sans text-lg max-w-xl mx-auto">
            Scholar AI combines deep document reading, real-time AI chat, and global university data in one seamless experience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title}
              initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
              viewport={{ once:true }} transition={{ delay: i * 0.07 }}
              className="card-elevated rounded-2xl p-6 group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg mb-4 ${colorMap[f.color]}`}>
                {f.icon}
              </div>
              <h3 className="font-sans font-semibold text-ink-900 text-base mb-2">{f.title}</h3>
              <p className="font-sans text-ink-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 px-6 bg-white">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="text-center mb-14">
          <p className="badge badge-ink mb-4">Process</p>
          <h2 className="text-display text-4xl sm:text-5xl text-ink-950 mb-4">
            From documents to<br />
            <span className="text-display-italic">dream school in minutes.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {HOW_IT_WORKS.map((step, i) => (
            <motion.div key={step.step}
              initial={{ opacity:0, x: i%2===0 ? -20:20 }} whileInView={{ opacity:1, x:0 }}
              viewport={{ once:true }} transition={{ delay: i * 0.1 }}
              className="relative p-7 rounded-2xl border border-ink-100 bg-cream-50 hover:border-amber-200 hover:bg-amber-50/30 transition-all group">
              <span className="font-mono text-5xl font-light text-ink-100 group-hover:text-amber-100 transition-colors absolute top-5 right-6 select-none">
                {step.step}
              </span>
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-ink-900 flex items-center justify-center text-amber-400 text-sm font-sans font-bold mb-4">
                  {parseInt(step.step)}
                </div>
                <h3 className="font-sans font-semibold text-ink-900 text-lg mb-2">{step.title}</h3>
                <p className="font-sans text-ink-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function UniversitiesSection() {
  return (
    <section id="universities" className="py-24 px-6 bg-cream-100">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="text-center mb-12">
          <p className="badge badge-ink mb-4">Coverage</p>
          <h2 className="text-display text-4xl sm:text-5xl text-ink-950 mb-4">
            200+ universities,<br />
            <span className="text-display-italic">every continent.</span>
          </h2>
          <p className="text-ink-400 font-sans text-lg max-w-xl mx-auto">
            From Ivy League to European public universities to Singapore's tech powerhouses — we cover the world's best.
          </p>
        </motion.div>

        {/* Region pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {[
            { label:'🇺🇸 USA', count:'40+' },
            { label:'🇬🇧 United Kingdom', count:'15+' },
            { label:'🇨🇦 Canada', count:'12+' },
            { label:'🇩🇪 Germany', count:'10+' },
            { label:'🇦🇺 Australia', count:'10+' },
            { label:'🇸🇬 Singapore', count:'4' },
            { label:'🇨🇭 Switzerland', count:'3' },
            { label:'🇯🇵 Japan', count:'5+' },
            { label:'🇨🇳 China', count:'8+' },
            { label:'🇫🇷 France', count:'5+' },
          ].map((r, i) => (
            <motion.div key={r.label}
              initial={{ opacity:0, scale:0.9 }} whileInView={{ opacity:1, scale:1 }}
              viewport={{ once:true }} transition={{ delay: i * 0.04 }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-ink-100 shadow-sm">
              <span className="font-sans text-sm text-ink-700">{r.label}</span>
              <span className="badge badge-amber text-[10px]">{r.count}</span>
            </motion.div>
          ))}
        </div>

        {/* University grid preview */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {UNIVERSITIES.map((u, i) => (
            <motion.div key={u.name}
              initial={{ opacity:0, y:12 }} whileInView={{ opacity:1, y:0 }}
              viewport={{ once:true }} transition={{ delay: i * 0.05 }}
              className="card-elevated rounded-xl p-4 text-center hover:shadow-md hover:-translate-y-0.5 transition-all">
              <p className="font-sans font-semibold text-ink-800 text-sm">{u.name}</p>
              <p className="font-sans text-ink-400 text-xs mt-0.5">{u.country}</p>
              <p className="font-mono text-amber-500 text-xs font-medium mt-1">{u.rank} World</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ApiKeyModal({ onClose, onConfirm }) {
  const [key, setKey] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 100) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!key.trim()) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 400))
    setLoading(false)
    onConfirm(key.trim())
  }

  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background:'rgba(0,0,0,0.4)', backdropFilter:'blur(8px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity:0, scale:0.92, y:20 }} animate={{ opacity:1, scale:1, y:0 }}
        exit={{ opacity:0, scale:0.94, y:10 }}
        transition={{ duration:0.3, ease:[0.16,1,0.3,1] }}
        className="w-full max-w-md card-elevated rounded-2xl p-8 relative"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-ink-100 flex items-center justify-center text-ink-400 hover:bg-ink-200 transition-colors text-sm">
          ✕
        </button>
        <div className="w-12 h-12 rounded-2xl bg-ink-900 flex items-center justify-center mb-5">
          <span className="text-amber-400 text-xl">✦</span>
        </div>
        <h2 className="font-sans font-semibold text-xl text-ink-900 mb-1">Connect your API key</h2>
        <p className="text-ink-400 text-sm mb-6 leading-relaxed">
          Your Anthropic API key powers all AI features. It's stored locally on your device and never sent to any server.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input ref={inputRef} type={show ? 'text' : 'password'} value={key} onChange={e=>setKey(e.target.value)}
              placeholder="sk-ant-api03-..." className="input-light pr-16" autoComplete="off" />
            <button type="button" onClick={()=>setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 text-xs font-sans font-medium hover:text-ink-700">
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <button type="submit" disabled={!key.trim()||loading} className="btn-amber w-full text-base py-3 rounded-xl">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:'linear'}}
                  className="block w-4 h-4 border-2 border-ink-900/20 border-t-ink-900 rounded-full"/>
                Connecting…
              </span>
            ) : 'Enter Scholar AI →'}
          </button>
        </form>
        <p className="text-ink-300 text-xs text-center mt-4 leading-relaxed">
          Get your key at{' '}
          <a href="https://console.anthropic.com" target="_blank" rel="noopener" className="text-sky-500 underline">console.anthropic.com</a>
        </p>
      </motion.div>
    </motion.div>
  )
}

function CTASection({ onEnterApp }) {
  return (
    <section className="py-24 px-6 bg-ink-950 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-amber-500/8 rounded-full blur-[100px]" />
      </div>
      <div className="relative max-w-2xl mx-auto text-center">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}>
          <p className="badge badge-amber-dark mb-6 mx-auto">Free to use · No account needed</p>
          <h2 className="text-display text-4xl sm:text-5xl text-white mb-5">
            Your future starts<br />
            <span className="text-display-italic text-gradient-amber">right now.</span>
          </h2>
          <p className="text-ink-300 font-sans text-lg mb-8 leading-relaxed">
            Stop guessing. Start getting matched. Scholar AI is the most advanced free university consultant available.
          </p>
          <button onClick={onEnterApp} className="btn-amber text-base px-10 py-4 rounded-xl">
            Open Scholar AI → 
          </button>
        </motion.div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="py-8 px-6 bg-ink-950 border-t border-white/06">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-ink-800 flex items-center justify-center">
            <span className="text-amber-400 text-xs">✦</span>
          </div>
          <span className="text-ink-400 font-sans text-sm">Scholar AI</span>
        </div>
        <p className="text-ink-600 font-sans text-xs">
          Powered by Anthropic Claude · Built for high school graduates worldwide
        </p>
      </div>
    </footer>
  )
}

// ─── Main Landing Page ────────────────────────────────────────
export default function LandingPage({ backendOk }) {
  const { apiKey, setApiKey, setAppMode } = useAppStore()
  const [showModal, setShowModal] = useState(false)

  const handleEnterApp = () => {
    if (apiKey) {
      setAppMode(true)
    } else {
      setShowModal(true)
    }
  }

  const handleConfirmKey = (key) => {
    setApiKey(key)
    setShowModal(false)
    toast.success('Welcome to Scholar AI!')
    setTimeout(() => setAppMode(true), 300)
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <NavBar onEnterApp={handleEnterApp} />
      <HeroSection onEnterApp={handleEnterApp} />
      <StatsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <UniversitiesSection />
      <CTASection onEnterApp={handleEnterApp} />
      <Footer />

      <AnimatePresence>
        {showModal && (
          <ApiKeyModal
            onClose={() => setShowModal(false)}
            onConfirm={handleConfirmKey}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
