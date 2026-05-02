import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../store/index.js'
import { api } from '../utils/api.js'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function ScoreRing({ score, size=100, stroke=7 }) {
  const r = (size-stroke*2)/2
  const circ = 2*Math.PI*r
  const offset = circ-(score/100)*circ
  const color = score>=80?'#4ADE80':score>=60?'#FBBF24':score>=40?'#FB923C':'#FB7185'
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
      <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} initial={{strokeDashoffset:circ}} animate={{strokeDashoffset:offset}}
        transition={{duration:2,ease:[0.16,1,0.3,1],delay:0.3}} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{filter:`drop-shadow(0 0 10px ${color}55)`}} />
    </svg>
  )
}

const scoreColor = s => s>=80?'text-sage-400':s>=60?'text-amber-400':s>=40?'text-orange-400':'text-coral-400'

export default function AnalysisPage() {
  const { analysis, setAnalysis, apiKey, profile, documents } = useAppStore()
  const [loading, setLoading] = useState(false)
  const hasData = Object.values(profile||{}).filter(Boolean).length > 2 || documents.length > 0

  const run = async () => {
    if (!apiKey) { toast.error('API key required'); return }
    setLoading(true)
    try {
      const r = await api.analyzeProfile(apiKey)
      setAnalysis(r.data.analysis)
      toast.success('Analysis complete!')
    } catch (e) { toast.error(e?.response?.data?.detail||'Analysis failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">

      {/* Run CTA */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
        className="card-elevated-dark rounded-2xl p-6 border border-white/[0.07] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)',backgroundSize:'40px 40px'}} />
        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-sans font-semibold text-white/80 text-base mb-1">AI Profile Analysis</h3>
            <p className="text-ink-500 text-sm">
              {analysis
                ? `Last score: ${analysis.overall_score}/100 — ${analysis.profile_strength}`
                : hasData
                ? 'Get a comprehensive AI breakdown of your application strength.'
                : 'Add profile info or documents before running analysis.'}
            </p>
          </div>
          <button onClick={run} disabled={loading||!hasData} className="btn-amber text-sm py-2.5 px-6 rounded-xl flex-shrink-0">
            {loading ? (
              <span className="flex items-center gap-2">
                <motion.span animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:'linear'}}
                  className="block w-4 h-4 border-2 border-ink-900/30 border-t-ink-900 rounded-full" />
                Analyzing…
              </span>
            ) : analysis ? '↻ Re-Analyze' : '◇ Run Analysis'}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {analysis && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">

            {/* Score + UVP */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="card-elevated-dark rounded-2xl p-6 border border-white/[0.07] flex items-center gap-5">
                <div className="relative flex-shrink-0">
                  <ScoreRing score={analysis.overall_score} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className={clsx('font-sans font-bold text-lg', scoreColor(analysis.overall_score))}>
                      {analysis.overall_score}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-ink-500 text-[11px] font-sans uppercase tracking-widest font-medium mb-1">Profile Score</p>
                  <p className={clsx('font-sans font-bold text-xl leading-tight', scoreColor(analysis.overall_score))}>
                    {analysis.profile_strength}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 card-elevated-dark rounded-2xl p-5 border border-white/[0.07] space-y-3">
                <div>
                  <p className="text-ink-500 text-[11px] font-sans uppercase tracking-widest font-medium mb-1.5">Academic Assessment</p>
                  <p className="text-ink-300 text-sm leading-relaxed">{analysis.academic_assessment}</p>
                </div>
                {analysis.unique_value_proposition && (
                  <div className="p-3.5 rounded-xl bg-amber-400/[0.06] border border-amber-400/15">
                    <p className="text-amber-400 text-[11px] font-sans font-semibold uppercase tracking-wide mb-1">✨ Your Unique Angle</p>
                    <p className="text-ink-300 text-xs leading-relaxed">{analysis.unique_value_proposition}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Strengths / Weaknesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="card-elevated-dark rounded-2xl p-5 border border-white/[0.07]">
                <p className="text-sage-400 text-[11px] font-sans font-semibold uppercase tracking-widest mb-3">Strengths</p>
                <div className="space-y-2">
                  {(analysis.strengths||[]).map((s,i) => (
                    <motion.div key={i} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:i*0.07}}
                      className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-sage-400/[0.05] border border-sage-400/10">
                      <span className="text-sage-400 text-xs mt-0.5 flex-shrink-0">✓</span>
                      <p className="text-ink-300 text-xs leading-relaxed">{s}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="card-elevated-dark rounded-2xl p-5 border border-white/[0.07]">
                <p className="text-coral-400 text-[11px] font-sans font-semibold uppercase tracking-widest mb-3">Areas to Address</p>
                <div className="space-y-2">
                  {(analysis.weaknesses||[]).map((w,i) => (
                    <motion.div key={i} initial={{opacity:0,x:8}} animate={{opacity:1,x:0}} transition={{delay:i*0.07}}
                      className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-coral-400/[0.05] border border-coral-400/10">
                      <span className="text-coral-400 text-xs mt-0.5 flex-shrink-0">△</span>
                      <p className="text-ink-300 text-xs leading-relaxed">{w}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Improvement roadmap */}
            {analysis.improvement_areas?.length > 0 && (
              <div className="card-elevated-dark rounded-2xl p-5 border border-white/[0.07]">
                <p className="text-ink-500 text-[11px] font-sans uppercase tracking-widest font-medium mb-4">Improvement Roadmap</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {analysis.improvement_areas.map((item,i) => {
                    const pc = { High:{bg:'bg-coral-400/[0.07]',border:'border-coral-400/15',badge:'badge-coral-dark',label:'text-coral-400'}, Medium:{bg:'bg-amber-400/[0.07]',border:'border-amber-400/15',badge:'badge-amber-dark',label:'text-amber-400'}, Low:{bg:'bg-sage-400/[0.06]',border:'border-sage-400/12',badge:'badge-sage-dark',label:'text-sage-400'} }
                    const p = pc[item.priority]||pc.Medium
                    return (
                      <motion.div key={i} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}}
                        className={`rounded-xl p-4 border ${p.bg} ${p.border}`}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`font-sans font-semibold text-xs ${p.label}`}>{item.area}</span>
                          <span className={`badge ${p.badge} text-[10px]`}>{item.priority}</span>
                        </div>
                        <p className="text-ink-400 text-xs leading-relaxed">{item.action}</p>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* University range */}
            {analysis.estimated_range && (
              <div className="card-elevated-dark rounded-2xl p-5 border border-white/[0.07]">
                <p className="text-ink-500 text-[11px] font-sans uppercase tracking-widest font-medium mb-4">Realistic University Range</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {label:'Top Reach',key:'top_reach',bg:'bg-coral-400/[0.06]',border:'border-coral-400/15',t:'text-coral-400'},
                    {label:'Solid Targets',key:'solid_target',bg:'bg-amber-400/[0.06]',border:'border-amber-400/15',t:'text-amber-400'},
                    {label:'Safe Options',key:'safe_options',bg:'bg-sage-400/[0.05]',border:'border-sage-400/12',t:'text-sage-400'},
                  ].map(cat => (
                    <div key={cat.key} className={`rounded-xl p-4 border ${cat.bg} ${cat.border}`}>
                      <p className={`text-[11px] font-sans font-semibold mb-1.5 ${cat.t}`}>{cat.label}</p>
                      <p className="text-ink-400 text-xs leading-relaxed">{analysis.estimated_range[cat.key]}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next steps */}
            {analysis.next_steps?.length > 0 && (
              <div className="card-elevated-dark rounded-2xl p-5 border border-sky-400/15 bg-sky-400/[0.03]">
                <p className="text-sky-400 text-[11px] font-sans font-semibold uppercase tracking-widest mb-4">⚡ Your Next Steps</p>
                <div className="space-y-3">
                  {analysis.next_steps.map((step,i) => (
                    <motion.div key={i} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:i*0.08}}
                      className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-sky-400/10 border border-sky-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-sky-400 font-mono font-bold text-[11px]">{i+1}</span>
                      </div>
                      <p className="text-ink-300 text-sm leading-relaxed">{step}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing info */}
            {analysis.missing_information?.length > 0 && (
              <div className="card-elevated-dark rounded-2xl p-5 border border-white/[0.07]">
                <p className="text-ink-600 text-[11px] font-sans uppercase tracking-widest font-medium mb-3">Missing Information</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.missing_information.map((m,i) => (
                    <span key={i} className="badge badge-ink">+ {m}</span>
                  ))}
                </div>
              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>

      {!analysis && !loading && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center py-24">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center text-2xl opacity-30">◇</div>
          <p className="text-ink-500 text-sm">Run the analysis to see your detailed profile insights.</p>
        </motion.div>
      )}
    </div>
  )
}
