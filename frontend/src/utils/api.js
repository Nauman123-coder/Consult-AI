import axios from 'axios'
const BASE = '/api'
export const api = {
  getProfile: () => axios.get(`${BASE}/profile`),
  updateProfileBulk: (profile) => axios.post(`${BASE}/profile/update-bulk`, { profile }),
  uploadDocument: (file, apiKey) => {
    const fd = new FormData(); fd.append('file', file); fd.append('api_key', apiKey)
    return axios.post(`${BASE}/documents/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  deleteDocument: (id) => axios.delete(`${BASE}/documents/${id}`),
  getChatHistory: () => axios.get(`${BASE}/chat/history`),
  clearChat: () => axios.post(`${BASE}/chat/clear`),
  matchUniversities: (apiKey, filters = {}) => axios.post(`${BASE}/match/universities`, { api_key: apiKey, filters }),
  getSavedMatches: () => axios.get(`${BASE}/match/saved`),
  analyzeProfile: (apiKey) => axios.post(`${BASE}/profile/analyze`, { api_key: apiKey }),
  health: () => axios.get(`${BASE}/health`),
}
export async function streamChat(message, apiKey, onChunk, onDone, onError) {
  try {
    const res = await fetch('/api/chat/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, api_key: apiKey }),
    })
    if (!res.ok) { const e = await res.json(); onError(e.detail || 'Request failed'); return }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n'); buf = lines.pop() || ''
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const d = JSON.parse(line.slice(6))
            if (d.text) onChunk(d.text)
            if (d.done) onDone()
            if (d.error) onError(d.error)
          } catch {}
        }
      }
    }
    onDone()
  } catch (e) { onError(e.message) }
}
