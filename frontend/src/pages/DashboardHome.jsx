import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '../store/index.js'
import { api } from '../utils/api.js'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const s = { c:{hidden:{},show:{transition:{staggerChildren:0.07}}}, i:{hidden:{opacity:0,y:16},show:{opacity:1,y:0,transition:{ease:[0.16,1,0.3,1],duration:0.5}}} }

function Ring({ score, size=72 }) {
  const r = (size-8)/2, circ = 2*Math.PI*r, offset = circ-(score/100)*circ
  const color = score>=70?'#4ADE80':score>=40?'#FBBF24':'#FB7185'
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
      <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={circ} initial={{strokeDashoffset:circ}} animate={{strokeDashoffset:offset}}
        transition={{duration:1.4,ease:[0.16,1,0.3,1],delay:0.3}} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`} style={{filter:`drop-shadow(0 0 6px ${color}50)`}} />
    </svg>
  )
}

export default function DashboardHome() {
  const { profile, documents, matches, setActiveTab, apiKey, getProfileCompleteness, setAnalysis } = useAppStore()
  const [analyzing, setAnalyzing] = useState(false)
  const pct = getProfileCompleteness()
  const dream = matches.filter(m=>m.category==='Dream').length
  const target = matches.filter(m=>m.category==='Target').length
  const safety = matches.filter(m=>m.category==='Safety').length

  const runAnalysis = async () => {
    if(!apiKey) return
    setAnalyzing(true)
    try {
      const r = await api.analyzeProfile(apiKey)
      setAnalysis(r.data.analysis)
      setActiveTab('analysis')
      toast.success('Analysis complete!')
    } catch { toast.error('Analysis failed.') }
    finally { setAnalyzing(false) }
  }

  const stats = [
    { n: documents.length, label:'Documents', sub:'uploaded', color:'sky',   icon:'⬕', tab:'documents' },
    { n: matches.length,   label:'Matches',   sub:'universities found', color:'amber', icon:'◉', tab:'matches' },
    { n: dream,            label:'Dream',     sub:'reach schools', color:'coral', icon:'★', tab:'matches' },
    { n: `${pct}%`,        label:'Profile',   sub:'completeness', color:'sage',  icon:'◈', tab:'profile' },
  ]
  const c = { sky:'text-sky-400', amber:'text-amber-400', coral:'text-coral-400', sage:'text-sage-400' }
  const cb = { sky:'bg-sky-400/10 border-sky-400/15', amber:'bg-amber-400/10 border-amber-400/15', coral:'bg-coral-400/10 border-coral-400/15', sage:'bg-sage-400/10 border-sage-400/15' }

  const actions = [
    { icon:'◎', label:'Chat with Consultant', desc:'Ask anything about your applications', tab:'chat', color:'amber' },
    { icon:'⬕', label:'Upload Documents',      desc:'Transcripts, test scores, certificates', tab:'documents', color:'sky' },
    { icon:'◉', label:'Find Universities',     desc:'AI-matched to your profile', tab:'matches', color:'sage' },
    { icon:'◈', label:'Complete Profile',      desc:'Add your academic info', tab:'profile', color:'coral' },
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div variants={s.c} initial="hidden" animate="show" className="space-y-5">

        {/* Welcome card */}
        <motion.div variants={s.i} className="card-elevated-dark rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03]"
            style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)',backgroundSize:'40px 40px'}} />
          <div className="absolute top-0 right-0 w-64 h-40 bg-amber-400/6 blur-3xl rounded-full pointer-events-none" />
          <div className="relative flex items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-amber-400/80 text-xs font-sans font-medium tracking-wide uppercase">Scholar AI · Active</span>
              </div>
              <h2 className="font-sans font-semibold text-2xl text-white mb-1.5 tracking-tight">
                {profile?.name ? `Welcome back, ${profile.name.split(' ')[0]}.` : 'Welcome to Scholar AI.'}
              </h2>
              <p className="text-ink-400 text-sm leading-relaxed max-w-lg">
                {pct < 35 ? 'Start by uploading your documents or completing your profile to unlock personalized university matches.' :
                 pct < 65 ? `Your profile is ${pct}% complete. Add more details for better-tailored matches.` :
                 'Your profile looks great. Run an analysis or explore your university matches.'}
              </p>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="relative">
                <Ring score={pct} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-mono font-bold text-xs text-white">{pct}%</span>
                </div>
              </div>
              <button onClick={runAnalysis} disabled={analyzing}
                className="btn-ghost-dark text-xs py-2 px-4 rounded-xl disabled:opacity-40">
                {analyzing ? '⏳ Analyzing…' : '◇ Analyze'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={s.i} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map(st => (
            <motion.button key={st.label} onClick={()=>setActiveTab(st.tab)}
              whileHover={{y:-2}} whileTap={{scale:0.97}}
              className={`card-elevated-dark rounded-xl p-4 text-left border ${cb[st.color]} hover:border-opacity-50 transition-all`}>
              <div className={`text-xl mb-2.5 ${c[st.color]}`}>{st.icon}</div>
              <div className={`font-sans font-bold text-2xl mb-0.5 ${c[st.color]}`}>{st.n}</div>
              <div className="text-white/70 text-xs font-sans font-medium">{st.label}</div>
              <div className="text-ink-500 text-[10px] font-sans mt-0.5">{st.sub}</div>
            </motion.button>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div variants={s.i}>
          <p className="text-ink-600 text-[11px] font-sans font-medium tracking-widest uppercase mb-3">Quick Actions</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {actions.map(a => (
              <motion.button key={a.label} onClick={()=>setActiveTab(a.tab)}
                whileHover={{y:-3}} whileTap={{scale:0.97}}
                className="card-elevated-dark rounded-xl p-4 text-left hover:border-white/10 border border-transparent transition-all group">
                <span className={`text-lg block mb-2.5 ${c[a.color]}`}>{a.icon}</span>
                <p className="font-sans font-semibold text-white/80 text-sm mb-1">{a.label}</p>
                <p className="text-ink-500 text-xs leading-relaxed">{a.desc}</p>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Matches + Profile row */}
        <motion.div variants={s.i} className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Match dist */}
          <div className="lg:col-span-3 card-elevated-dark rounded-xl p-5 border border-white/[0.06]">
            <div className="flex items-center justify-between mb-4">
              <p className="font-sans font-semibold text-white/70 text-sm">Match Distribution</p>
              {matches.length>0 && <button onClick={()=>setActiveTab('matches')} className="text-amber-400/60 text-xs hover:text-amber-400 transition-colors">View all →</button>}
            </div>
            {matches.length===0 ? (
              <div className="text-center py-8">
                <p className="text-ink-500 text-sm mb-3">No matches yet</p>
                <button onClick={()=>setActiveTab('matches')} className="btn-ghost-dark text-xs py-2 px-4 rounded-xl">Find Universities</button>
              </div>
            ) : (
              <div className="space-y-3">
                {[{l:'Dream',n:dream,color:'#FB7185'},{l:'Target',n:target,color:'#FBBF24'},{l:'Safety',n:safety,color:'#4ADE80'}].map(cat=>(
                  <div key={cat.l}>
                    <div className="flex justify-between text-xs font-sans mb-1.5">
                      <span className="text-ink-400">{cat.l}</span>
                      <span className="text-ink-300 font-mono">{cat.n}</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                      <motion.div initial={{width:0}} animate={{width:matches.length>0?`${(cat.n/matches.length)*100}%`:'0%'}}
                        transition={{duration:1,ease:[0.16,1,0.3,1],delay:0.4}}
                        className="h-full rounded-full" style={{background:cat.color}} />
                    </div>
                  </div>
                ))}
                <div className="pt-3 border-t border-white/[0.05] space-y-1.5">
                  {matches.slice(0,4).map(m=>(
                    <div key={m.id||m.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{background:m.category==='Dream'?'#FB7185':m.category==='Target'?'#FBBF24':'#4ADE80'}} />
                        <span className="text-ink-300 text-xs font-sans">{m.short||m.name}</span>
                        <span className="text-ink-600 text-xs">{m.country}</span>
                      </div>
                      <span className="text-ink-400 text-xs font-mono">{m.match_score}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Snapshot */}
          <div className="lg:col-span-2 card-elevated-dark rounded-xl p-5 border border-white/[0.06]">
            <p className="font-sans font-semibold text-white/70 text-sm mb-4">Academic Snapshot</p>
            <div className="space-y-2.5">
              {[
                ['GPA', profile?.gpa ? `${profile.gpa}${profile.gpa_scale?' / '+profile.gpa_scale:''}` : null],
                ['SAT', profile?.sat_score],
                ['ACT', profile?.act_score],
                ['IELTS', profile?.ielts_score],
                ['Degree', profile?.target_degree],
                ['Budget', profile?.budget_max ? `$${Number(profile.budget_max).toLocaleString()}/yr` : null],
              ].filter(([,v])=>v).map(([k,v])=>(
                <div key={k} className="flex items-center justify-between">
                  <span className="text-ink-500 text-xs font-sans">{k}</span>
                  <span className="text-ink-200 text-xs font-mono">{v}</span>
                </div>
              ))}
              {Object.values(profile||{}).filter(Boolean).length < 3 && (
                <button onClick={()=>setActiveTab('profile')}
                  className="w-full mt-1 py-2 rounded-lg border border-dashed border-white/[0.08] text-ink-600 text-xs hover:border-amber-400/30 hover:text-amber-400/70 transition-colors font-sans">
                  + Complete your profile
                </button>
              )}
            </div>
          </div>
        </motion.div>

      </motion.div>
    </div>
  )
}
