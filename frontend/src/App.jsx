import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { useAppStore } from './store/index.js'
import { api } from './utils/api.js'
import LandingPage from './pages/LandingPage.jsx'
import AppShell from './pages/AppShell.jsx'

export default function App() {
  const { apiKey, setProfile, setDocuments, setMessages, appMode } = useAppStore()
  const [backendOk, setBackendOk] = useState(null) // null=checking

  useEffect(() => {
    api.health()
      .then(() => setBackendOk(true))
      .catch(() => setBackendOk(false))
  }, [])

  useEffect(() => {
    if (apiKey && backendOk) {
      api.getProfile()
        .then(r => { setProfile(r.data.profile || {}); setDocuments(r.data.documents || []) })
        .catch(() => {})
      api.getChatHistory()
        .then(r => setMessages(r.data.history || []))
        .catch(() => {})
    }
  }, [apiKey, backendOk])

  // Apply body class based on mode
  useEffect(() => {
    if (appMode) document.body.classList.add('app-mode')
    else document.body.classList.remove('app-mode')
  }, [appMode])

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: 'Geist, sans-serif',
            fontSize: '0.875rem',
            fontWeight: 500,
            borderRadius: '12px',
            padding: '12px 16px',
          },
          success: {
            style: { background: '#111113', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
            iconTheme: { primary: '#4ADE80', secondary: '#111113' },
          },
          error: {
            style: { background: '#111113', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
            iconTheme: { primary: '#FB7185', secondary: '#111113' },
          },
        }}
      />

      <AnimatePresence mode="wait">
        {backendOk === null ? (
          <motion.div key="loading" className="h-screen flex items-center justify-center bg-cream-50"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex flex-col items-center gap-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 rounded-full border-2 border-ink-200 border-t-amber-500"
              />
              <p className="text-ink-400 text-sm font-sans">Starting Scholar AI…</p>
            </div>
          </motion.div>
        ) : !backendOk ? (
          <motion.div key="error" className="h-screen flex items-center justify-center bg-cream-50 p-8"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="max-w-sm text-center">
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-coral-500/10 border border-coral-500/20 flex items-center justify-center text-2xl">⚠</div>
              <h2 className="text-display text-2xl mb-2 text-ink-900">Backend Offline</h2>
              <p className="text-ink-400 text-sm mb-6">Start the Python server first, then refresh.</p>
              <div className="text-left bg-ink-900 rounded-xl p-4 font-mono text-xs text-emerald-400 mb-5">
                <p className="text-ink-400 mb-1"># In /backend directory:</p>
                <p>python main.py</p>
              </div>
              <button onClick={() => window.location.reload()} className="btn-primary w-full">Retry Connection</button>
            </div>
          </motion.div>
        ) : appMode ? (
          <motion.div key="app"
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }}
            className="h-screen"
          >
            <AppShell backendOk={backendOk} />
          </motion.div>
        ) : (
          <motion.div key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage backendOk={backendOk} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
