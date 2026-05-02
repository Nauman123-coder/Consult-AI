import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { useAppStore } from '../store/index.js'
import { api } from '../utils/api.js'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const TYPE_STYLE = {
  'Transcript':            { color:'amber',  icon:'📋' },
  'Test Scores':           { color:'sky',    icon:'📊' },
  'Certificate':           { color:'sage',   icon:'🏅' },
  'Award':                 { color:'coral',  icon:'🏆' },
  'Essay':                 { color:'purple', icon:'✍️' },
  'Resume/CV':             { color:'blue',   icon:'📄' },
  'Recommendation Letter': { color:'orange', icon:'💌' },
  'Research Paper':        { color:'teal',   icon:'🔬' },
  'Project Description':   { color:'indigo', icon:'💡' },
  'Achievement':           { color:'yellow', icon:'⭐' },
  'Other':                 { color:'ink',    icon:'📎' },
}
const BADGE_MAP = {
  amber:'badge-amber-dark', sky:'badge-sky-dark', sage:'badge-sage-dark', coral:'badge-coral-dark',
  purple:'badge-amber-dark', blue:'badge-sky-dark', orange:'badge-amber-dark', teal:'badge-sage-dark',
  indigo:'badge-sky-dark', yellow:'badge-amber-dark', ink:'badge-ink',
}

function DocCard({ doc, onDelete }) {
  const s = TYPE_STYLE[doc.document_type] || TYPE_STYLE['Other']
  const [expanded, setExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const del = async (e) => {
    e.stopPropagation()
    if (!confirm('Remove this document?')) return
    setDeleting(true)
    try { await api.deleteDocument(doc.id); onDelete(doc.id); toast.success('Removed') }
    catch { toast.error('Failed'); setDeleting(false) }
  }
  return (
    <motion.div layout initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:0.95}}
      onClick={()=>setExpanded(!expanded)}
      className="card-elevated-dark rounded-xl border border-white/[0.07] hover:border-white/[0.12] transition-all cursor-pointer overflow-hidden">
      <div className="p-4 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-white/[0.05] flex items-center justify-center text-base flex-shrink-0">{s.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-white/80 text-sm font-sans font-medium truncate">{doc.original_name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`badge ${BADGE_MAP[s.color]}`}>{doc.document_type}</span>
                <span className="text-ink-600 text-[11px] font-sans">{new Date(doc.uploaded_at).toLocaleDateString()}</span>
              </div>
            </div>
            <button onClick={del} disabled={deleting}
              className="w-7 h-7 rounded-lg text-ink-600 hover:text-coral-400 hover:bg-coral-400/10 flex items-center justify-center transition-colors text-xs flex-shrink-0">
              {deleting ? '…' : '✕'}
            </button>
          </div>
          {doc.ai_summary && <p className="text-ink-500 text-xs mt-2 leading-relaxed line-clamp-2">{doc.ai_summary}</p>}
        </div>
      </div>
      <AnimatePresence>
        {expanded && doc.extracted_text && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
            className="border-t border-white/[0.06] overflow-hidden">
            <div className="p-4 pt-3">
              <p className="text-ink-600 text-[11px] font-sans font-medium mb-2 uppercase tracking-wide">Preview</p>
              <p className="text-ink-400 text-xs font-mono leading-relaxed bg-ink-900/60 rounded-lg p-3 max-h-36 overflow-y-auto">
                {doc.extracted_text.slice(0,500)}{doc.extracted_text.length>500?'…':''}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function UploadingCard({ name, progress }) {
  return (
    <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} exit={{opacity:0}}
      className="card-elevated-dark rounded-xl p-4 border border-sky-400/20">
      <div className="flex items-center gap-3 mb-3">
        <motion.div animate={{rotate:360}} transition={{duration:1.5,repeat:Infinity,ease:'linear'}}
          className="w-8 h-8 rounded-full border-2 border-ink-700 border-t-sky-400 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-white/70 text-sm font-sans font-medium truncate">{name}</p>
          <p className="text-sky-400/70 text-xs mt-0.5">AI is reading your document…</p>
        </div>
        <span className="text-sky-400 text-xs font-mono">{progress}%</span>
      </div>
      <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
        <motion.div animate={{width:`${progress}%`}} className="h-full bg-sky-400 rounded-full" transition={{duration:0.3}} />
      </div>
    </motion.div>
  )
}

export default function DocumentsPage() {
  const { documents, apiKey } = useAppStore()
  const [uploading, setUploading] = useState([])

  const onDrop = useCallback(async (files) => {
    if (!apiKey) { toast.error('API key required'); return }
    for (const file of files) {
      const id = Date.now() + Math.random()
      setUploading(p => [...p, { id, name:file.name, progress:10 }])
      const tick = setInterval(() => {
        setUploading(p => p.map(u => u.id===id ? {...u, progress:Math.min(u.progress+12,80)} : u))
      }, 350)
      try {
        const r = await api.uploadDocument(file, apiKey)
        clearInterval(tick)
        setUploading(p => p.map(u => u.id===id ? {...u, progress:100} : u))
        setTimeout(() => {
          setUploading(p => p.filter(u => u.id!==id))
          if (r.data.duplicate) toast(`Already uploaded`, {icon:'ℹ️'})
          else {
            toast.success(`${r.data.document_type||'Document'} added!`)
            api.getProfile().then(res => useAppStore.setState({ documents:res.data.documents||[] }))
          }
        }, 400)
      } catch {
        clearInterval(tick)
        setUploading(p => p.filter(u => u.id!==id))
        toast.error(`Failed: ${file.name}`)
      }
    }
  }, [apiKey])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf':['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':['.docx'], 'text/plain':['.txt'], 'image/jpeg':['.jpg','.jpeg'], 'image/png':['.png'] },
    maxFiles:10,
  })

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      {/* Drop zone */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
        {...getRootProps()}
        className={clsx(
          'rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all',
          isDragActive ? 'border-amber-400/60 bg-amber-400/[0.04]' : 'border-white/[0.1] hover:border-amber-400/30 hover:bg-white/[0.02]'
        )}>
        <input {...getInputProps()} />
        <motion.div animate={isDragActive?{scale:1.04}:{scale:1}} transition={{duration:0.2}}>
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/[0.05] border border-white/[0.09] flex items-center justify-center">
            <span className="text-2xl">{isDragActive ? '📥' : '⬕'}</span>
          </div>
          <h3 className="font-sans font-semibold text-white/80 text-base mb-1.5">
            {isDragActive ? 'Drop to upload' : 'Upload your documents'}
          </h3>
          <p className="text-ink-500 text-sm max-w-sm mx-auto leading-relaxed">
            Drag & drop your academic files here, or click to browse. AI will read and understand them automatically.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {['PDF','DOCX','TXT','JPG','PNG'].map(t=>(
              <span key={t} className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.07] text-ink-500 text-[11px] font-mono">{t}</span>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Uploading */}
      <AnimatePresence>
        {uploading.length > 0 && (
          <div className="space-y-2">
            <p className="text-ink-600 text-[11px] font-sans uppercase tracking-widest font-medium">Processing</p>
            {uploading.map(u => <UploadingCard key={u.id} name={u.name} progress={u.progress} />)}
          </div>
        )}
      </AnimatePresence>

      {/* Documents */}
      {documents.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-ink-500 text-[11px] font-sans uppercase tracking-widest font-medium">
              {documents.length} Document{documents.length>1?'s':''} Loaded
            </p>
            <div className="flex gap-1.5 flex-wrap justify-end">
              {Object.entries(documents.reduce((a,d)=>{a[d.document_type]=(a[d.document_type]||0)+1;return a},{})).map(([t,n])=>(
                <span key={t} className={`badge ${BADGE_MAP[(TYPE_STYLE[t]||TYPE_STYLE['Other']).color]}`}>
                  {(TYPE_STYLE[t]||TYPE_STYLE['Other']).icon} {n}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <AnimatePresence>
              {documents.map(doc => (
                <DocCard key={doc.id} doc={doc}
                  onDelete={id => useAppStore.setState(s=>({documents:s.documents.filter(d=>d.id!==id)}))} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {documents.length===0 && uploading.length===0 && (
        <p className="text-center text-ink-600 text-sm py-6">No documents uploaded yet.</p>
      )}

      {/* Guide */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
        className="card-elevated-dark rounded-xl p-5 border border-white/[0.06]">
        <p className="text-ink-500 text-[11px] font-sans uppercase tracking-widest font-medium mb-4">Recommended Documents</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            {icon:'📋',l:'Official Transcript',d:'GPA, grades, courses'},
            {icon:'📊',l:'Test Scores',d:'SAT, ACT, IELTS, TOEFL'},
            {icon:'✍️',l:'Personal Essays',d:'Application essays'},
            {icon:'💌',l:'Recommendation Letters',d:'From teachers, mentors'},
            {icon:'🏅',l:'Certificates & Awards',d:'Competitions, achievements'},
            {icon:'📄',l:'Resume / CV',d:'Activities, experience'},
          ].map(i=>(
            <div key={i.l} className="flex items-start gap-2.5">
              <span className="text-base flex-shrink-0 mt-0.5">{i.icon}</span>
              <div>
                <p className="text-ink-300 text-xs font-sans font-medium">{i.l}</p>
                <p className="text-ink-600 text-[11px] mt-0.5">{i.d}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
