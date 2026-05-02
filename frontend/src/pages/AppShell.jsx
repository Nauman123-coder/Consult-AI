import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../store/index.js'
import { api } from '../utils/api.js'
import DashboardHome from './DashboardHome.jsx'
import ChatPage from './ChatPage.jsx'
import DocumentsPage from './DocumentsPage.jsx'
import ProfilePage from './ProfilePage.jsx'
import MatchesPage from './MatchesPage.jsx'
import AnalysisPage from './AnalysisPage.jsx'
import clsx from 'clsx'

const NAV = [
  { id:'dashboard', label:'Dashboard',    icon:'⬡', shortcut:'D' },
  { id:'chat',      label:'AI Consultant',icon:'◎', shortcut:'C' },
  { id:'documents', label:'Documents',    icon:'⬕', shortcut:'U' },
  { id:'profile',   label:'My Profile',   icon:'◈', shortcut:'P' },
  { id:'matches',   label:'Universities', icon:'◉', shortcut:'M' },
  { id:'analysis',  label:'Analysis',     icon:'◇', shortcut:'A' },
]

function Sidebar() {
  const { activeTab, setActiveTab, setAppMode, profile, documents, getProfileCompleteness } = useAppStore()
  const pct = getProfileCompleteness()

  return (
    <aside className="w-[220px] flex-shrink-0 h-full flex flex-col bg-ink-900 border-r border-white/[0.06]">
      {/* Logo + back to home */}
      <div className="px-4 pt-5 pb-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-ink-700 border border-white/10 flex items-center justify-center">
              <span className="text-amber-400 text-sm">✦</span>
            </div>
            <span className="font-sans font-semibold text-white text-sm tracking-tight">Scholar AI</span>
          </div>
          <button onClick={() => setAppMode(false)}
            title="Back to Home"
            className="w-6 h-6 rounded-md flex items-center justify-center text-ink-500 hover:text-ink-300 hover:bg-white/[0.06] transition-all text-xs">
            ⌂
          </button>
        </div>
      </div>

      {/* Profile strip */}
      <div className="px-3 py-3 border-b border-white/[0.06]">
        <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-ink-400 text-[11px] font-sans font-medium">Profile</span>
            <span className={clsx('font-mono text-[11px] font-semibold',
              pct>=70?'text-sage-400': pct>=40?'text-amber-400':'text-coral-400')}>
              {pct}%
            </span>
          </div>
          <div className="h-1 rounded-full bg-white/[0.08] overflow-hidden">
            <motion.div
              initial={{width:0}} animate={{width:`${pct}%`}}
              transition={{duration:1.2,ease:[0.16,1,0.3,1]}}
              className={clsx('h-full rounded-full',
                pct>=70?'bg-sage-400': pct>=40?'bg-amber-400':'bg-coral-400')} />
          </div>
          {profile?.name && (
            <p className="text-ink-300 text-xs mt-2 truncate">{profile.name}</p>
          )}
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-2 overflow-y-auto no-scrollbar space-y-0.5">
        {NAV.map(item => {
          const active = activeTab === item.id
          return (
            <motion.button key={item.id} onClick={() => setActiveTab(item.id)}
              whileTap={{ scale:0.97 }}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 group',
                active
                  ? 'bg-white/[0.09] border border-white/[0.1]'
                  : 'hover:bg-white/[0.04] border border-transparent'
              )}>
              <span className={clsx('text-sm w-4 text-center flex-shrink-0 transition-colors',
                active?'text-amber-400':'text-ink-500 group-hover:text-ink-300')}>
                {item.icon}
              </span>
              <span className={clsx('font-sans text-[13px] font-medium flex-1 leading-none transition-colors',
                active?'text-white':'text-ink-400 group-hover:text-ink-200')}>
                {item.label}
              </span>
              {active && (
                <motion.div layoutId="nav-pill"
                  className="w-1 h-3.5 rounded-full bg-amber-400 flex-shrink-0" />
              )}
            </motion.button>
          )
        })}
      </nav>

      {/* Docs badge */}
      {documents.length > 0 && (
        <div className="px-3 py-2 border-t border-white/[0.06]">
          <button onClick={()=>setActiveTab('documents')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.04] transition-colors">
            <span className="text-sage-400 text-xs">✓</span>
            <span className="text-ink-400 text-xs font-sans">{documents.length} doc{documents.length>1?'s':''} loaded</span>
          </button>
        </div>
      )}

      {/* Bottom: back home prominent */}
      <div className="px-3 py-4 border-t border-white/[0.06]">
        <button onClick={() => setAppMode(false)}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/[0.07] hover:bg-white/[0.05] transition-colors group">
          <span className="text-ink-500 text-sm group-hover:text-ink-300 transition-colors">←</span>
          <span className="text-ink-500 text-xs font-sans group-hover:text-ink-300 transition-colors">Back to Home</span>
        </button>
      </div>
    </aside>
  )
}

function TopBar() {
  const { activeTab, apiKey, setApiKey, setAppMode } = useAppStore()
  const titles = {
    dashboard: 'Dashboard',
    chat: 'AI Consultant',
    documents: 'Documents',
    profile: 'My Profile',
    matches: 'Universities',
    analysis: 'Analysis',
  }
  return (
    <header className="h-13 flex-shrink-0 flex items-center justify-between px-6 border-b border-white/[0.06] bg-ink-950/60 backdrop-blur-sm" style={{height:'52px'}}>
      <div className="flex items-center gap-3">
        <h2 className="font-sans font-semibold text-white text-sm">{titles[activeTab]}</h2>
        <span className="w-1 h-1 rounded-full bg-ink-600" />
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-sage-400 animate-pulse" />
          <span className="text-sage-400 text-xs font-sans">Connected</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={()=>setAppMode(false)}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-ink-500 hover:text-ink-300 hover:bg-white/[0.05] transition-all text-xs font-sans">
          ← Home
        </button>
        <button onClick={()=>{if(confirm('Clear API key and logout?')){setApiKey('');setAppMode(false)}}}
          className="px-3 py-1.5 rounded-lg text-ink-600 hover:text-ink-400 hover:bg-white/[0.04] transition-colors text-xs font-sans">
          Logout
        </button>
      </div>
    </header>
  )
}

const PAGES = {
  dashboard: DashboardHome,
  chat:      ChatPage,
  documents: DocumentsPage,
  profile:   ProfilePage,
  matches:   MatchesPage,
  analysis:  AnalysisPage,
}

export default function AppShell({ backendOk }) {
  const { activeTab, apiKey, setAppMode } = useAppStore()

  // If no API key, send back to landing
  useEffect(() => {
    if (!apiKey) setAppMode(false)
  }, [apiKey])

  const PageComponent = PAGES[activeTab] || DashboardHome

  return (
    <div className="h-screen flex bg-ink-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab}
              initial={{ opacity:0, y:6 }}
              animate={{ opacity:1, y:0 }}
              exit={{ opacity:0, y:-6 }}
              transition={{ duration:0.18, ease:'easeOut' }}
              className="h-full overflow-y-auto">
              <PageComponent />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
