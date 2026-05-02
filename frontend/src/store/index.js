import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAppStore = create(
  persist(
    (set, get) => ({
      appMode: false,
      setAppMode: (v) => set({ appMode: v }),
      apiKey: '',
      setApiKey: (key) => set({ apiKey: key }),
      activeTab: 'dashboard',
      setActiveTab: (tab) => set({ activeTab: tab }),
      profile: {},
      setProfile: (p) => set({ profile: p }),
      updateProfile: (updates) => set(state => ({ profile: { ...state.profile, ...updates } })),
      documents: [],
      setDocuments: (docs) => set({ documents: docs }),
      messages: [],
      setMessages: (msgs) => set({ messages: msgs }),
      addMessage: (msg) => set(state => ({ messages: [...state.messages, msg] })),
      clearMessages: () => set({ messages: [] }),
      matches: [],
      setMatches: (m) => set({ matches: m }),
      analysis: null,
      setAnalysis: (a) => set({ analysis: a }),
      getProfileCompleteness: () => {
        const p = get().profile
        const docs = get().documents
        const checks = [p.name, p.nationality, p.gpa, p.target_fields, p.target_countries, p.sat_score || p.act_score || p.ielts_score, p.skills, p.awards || p.extracurriculars, p.target_degree]
        const filled = checks.filter(Boolean).length
        const docBonus = Math.min(docs.length * 8, 28)
        return Math.min(Math.round((filled / checks.length) * 72) + docBonus, 100)
      },
    }),
    {
      name: 'scholar-v2',
      partialize: (state) => ({ apiKey: state.apiKey, appMode: state.appMode, messages: state.messages.slice(-60), activeTab: state.activeTab }),
    }
  )
)
