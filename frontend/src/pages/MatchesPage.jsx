import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../store/index.js'
import { api } from '../utils/api.js'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const COUNTRIES = ['USA','UK','Canada','Australia','Germany','Singapore','Switzerland','Netherlands','Japan','China','South Korea','France','India','UAE','Hong Kong']
const FIELDS    = ['Computer Science','Engineering','Business','Medicine','Law','Sciences','Humanities','Economics','Mathematics','Arts','Architecture','Environmental Sciences']

const CAT_STYLE = {
  Dream:  { badge:'badge-coral-dark',  dot:'bg-coral-400',  ring:'border-coral-400/20',  glow:'shadow-coral-400/10' },
  Target: { badge:'badge-amber-dark',  dot:'bg-amber-400',  ring:'border-amber-400/20',  glow:'shadow-amber-400/10' },
  Safety: { badge:'badge-sage-dark',   dot:'bg-sage-400',   ring:'border-sage-400/20',   glow:'shadow-sage-400/10'  },
}

function ScoreBadge({ score, category }) {
  const s = CAT_STYLE[category] || CAT_STYLE.Target
  return (
    <div className={`badge ${s.badge} gap-1.5`}>
      <span className="font-mono font-bold">{score}%</span>
      <span>{category}</span>
    </div>
  )
}

function UniCard({ match, index }) {
  const [open, setOpen] = useState(false)
  const s = CAT_STYLE[match.category] || CAT_STYLE.Target
  const isElite = match.world_rank <= 15

  return (
    <motion.div
      initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }}
      transition={{ delay:index*0.04, ease:[0.16,1,0.3,1] }}
      className={clsx(
        'card-elevated-dark rounded-2xl border overflow-hidden cursor-pointer transition-all duration-200',
        open ? s.ring : 'border-white/[0.07] hover:border-white/[0.13]'
      )}
      style={open ? { boxShadow:`0 0 30px rgba(0,0,0,0.3)` } : {}}
      onClick={() => setOpen(!open)}
    >
      {/* Main row */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Rank */}
          <div className="w-12 h-12 rounded-xl bg-ink-800 border border-white/[0.08] flex flex-col items-center justify-center flex-shrink-0">
            <span className="text-ink-600 text-[9px] font-mono leading-none">#</span>
            <span className={clsx('font-sans font-bold text-sm leading-tight', isElite ? 'text-amber-400' : 'text-ink-300')}>
              {match.world_rank}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h3 className="font-sans font-semibold text-white/90 text-base leading-tight">{match.name}</h3>
              {isElite && <span className="badge badge-amber-dark text-[10px]">Elite</span>}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-500 font-sans mb-3">
              <span>{match.city}, {match.country}</span>
              <span className="text-ink-700">·</span>
              <span>{match.type}</span>
              <span className="text-ink-700">·</span>
              <span className={match.tuition_usd === 0 ? 'text-sage-400 font-medium' : 'text-ink-400'}>
                {match.tuition_usd === 0 ? '✓ Free tuition' : `$${match.tuition_usd.toLocaleString()}/yr`}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {match.fields?.slice(0,4).map(f => (
                <span key={f} className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-ink-400 text-[11px] font-sans">{f}</span>
              ))}
              {match.fields?.length > 4 && <span className="text-ink-600 text-[11px] self-center">+{match.fields.length-4}</span>}
            </div>
            {match.match_reasons?.length > 0 && (
              <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                {match.match_reasons.slice(0,2).map((r,i) => (
                  <span key={i} className="flex items-center gap-1 text-sage-400/70 text-[11px] font-sans">
                    <span className="text-sage-400">✓</span>{r}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Score */}
          <div className="flex-shrink-0 flex flex-col items-end gap-2">
            <ScoreBadge score={match.match_score} category={match.category} />
            <motion.span animate={{rotate: open ? 90 : 0}} className="text-ink-600 text-base">›</motion.span>
          </div>
        </div>
      </div>

      {/* Expanded */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
            transition={{duration:0.25,ease:[0.16,1,0.3,1]}} className="border-t border-white/[0.06] overflow-hidden">
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Stats */}
              <div>
                <p className="text-ink-600 text-[11px] font-sans uppercase tracking-widest font-medium mb-3">University Stats</p>
                <div className="space-y-2">
                  {[
                    ['Acceptance Rate', `${match.acceptance_rate}%`],
                    ['Avg GPA', match.avg_gpa],
                    ['SAT Range', match.sat_range ? `${match.sat_range[0]}–${match.sat_range[1]}` : '—'],
                    ['Total Students', match.total_students?.toLocaleString()],
                    ['Research', match.research_output],
                    ['Language', match.language],
                    ['Campus', match.campus_life],
                    ['Student:Faculty', match.student_faculty_ratio],
                  ].map(([k,v]) => (
                    <div key={k} className="flex justify-between items-center">
                      <span className="text-ink-500 text-xs font-sans">{k}</span>
                      <span className="text-ink-200 text-xs font-mono">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insights */}
              <div className="space-y-4">
                {match.strengths && (
                  <div className="p-3.5 rounded-xl bg-sage-400/[0.06] border border-sage-400/15">
                    <p className="text-sage-400 text-[11px] font-sans font-semibold uppercase tracking-wide mb-1.5">Why It Fits You</p>
                    <p className="text-ink-300 text-xs leading-relaxed">{match.strengths}</p>
                  </div>
                )}
                {match.concerns && (
                  <div className="p-3.5 rounded-xl bg-coral-400/[0.05] border border-coral-400/15">
                    <p className="text-coral-400 text-[11px] font-sans font-semibold uppercase tracking-wide mb-1.5">Challenges to Address</p>
                    <p className="text-ink-300 text-xs leading-relaxed">{match.concerns}</p>
                  </div>
                )}
                {match.application_tip && (
                  <div className="p-3.5 rounded-xl bg-amber-400/[0.06] border border-amber-400/15">
                    <p className="text-amber-400 text-[11px] font-sans font-semibold uppercase tracking-wide mb-1.5">💡 Application Tip</p>
                    <p className="text-ink-300 text-xs leading-relaxed">{match.application_tip}</p>
                  </div>
                )}
                {match.notable_programs?.length > 0 && (
                  <div>
                    <p className="text-ink-600 text-[11px] font-sans uppercase tracking-widest font-medium mb-2">Notable Programs</p>
                    <div className="flex flex-wrap gap-1.5">
                      {match.notable_programs.map(p => <span key={p} className="badge badge-sky-dark">{p}</span>)}
                    </div>
                  </div>
                )}
                {match.website && (
                  <a href={match.website} target="_blank" rel="noopener" onClick={e=>e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-sky-400/70 text-xs hover:text-sky-400 transition-colors font-sans">
                    Visit Website ↗
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function MatchesPage() {
  const { matches, setMatches, apiKey, profile } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [tab, setTab] = useState('All')
  const [filters, setFilters] = useState({ country:'', field:'', max_tuition:'', scholarship_only:false })

  useEffect(() => {
    api.getSavedMatches().then(r => { if (r.data.matches?.length > 0) setMatches(r.data.matches) }).catch(()=>{})
  }, [])

  const runMatch = async () => {
    if (!apiKey) { toast.error('API key required'); return }
    setLoading(true)
    try {
      const active = Object.fromEntries(Object.entries(filters).filter(([,v])=>v!==''&&v!==false))
      const r = await api.matchUniversities(apiKey, active)
      setMatches(r.data.matches)
      setTab('All')
      toast.success(`${r.data.matches.length} universities matched!`)
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Matching failed')
    } finally { setLoading(false) }
  }

  const counts = {
    All: matches.length,
    Dream: matches.filter(m=>m.category==='Dream').length,
    Target: matches.filter(m=>m.category==='Target').length,
    Safety: matches.filter(m=>m.category==='Safety').length,
  }
  const filtered = tab === 'All' ? matches : matches.filter(m => m.category === tab)

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">

      {/* Control panel */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
        className="card-elevated-dark rounded-2xl p-5 border border-white/[0.07]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-sans font-semibold text-white/80 text-sm">University Matching Engine</h3>
            <p className="text-ink-500 text-xs mt-0.5">AI-powered matching based on your complete profile & documents</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowFilters(!showFilters)}
              className={clsx('btn-ghost-dark text-xs py-2 px-4 rounded-xl',
                showFilters && 'border-amber-400/30 text-amber-400 bg-amber-400/[0.06]')}>
              ⚙ Filters {Object.values(filters).some(Boolean) ? '·' : ''}
            </button>
            <button onClick={runMatch} disabled={loading} className="btn-amber text-sm py-2.5 px-5 rounded-xl">
              {loading ? (
                <span className="flex items-center gap-2">
                  <motion.span animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:'linear'}}
                    className="block w-3.5 h-3.5 border-2 border-ink-900/30 border-t-ink-900 rounded-full" />
                  Matching…
                </span>
              ) : '◉ Find Universities'}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
              className="overflow-hidden">
              <div className="pt-4 mt-4 border-t border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-ink-600 text-[11px] font-sans uppercase tracking-wide font-medium block mb-1.5">Country</label>
                  <select value={filters.country} onChange={e=>setFilters(f=>({...f,country:e.target.value}))} className="input-dark text-xs">
                    <option value="">Any</option>
                    {COUNTRIES.map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-ink-600 text-[11px] font-sans uppercase tracking-wide font-medium block mb-1.5">Field</label>
                  <select value={filters.field} onChange={e=>setFilters(f=>({...f,field:e.target.value}))} className="input-dark text-xs">
                    <option value="">Any</option>
                    {FIELDS.map(f=><option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-ink-600 text-[11px] font-sans uppercase tracking-wide font-medium block mb-1.5">Max Tuition</label>
                  <input type="number" value={filters.max_tuition} onChange={e=>setFilters(f=>({...f,max_tuition:e.target.value}))}
                    placeholder="e.g. 30000" className="input-dark text-xs" />
                </div>
                <div className="flex flex-col justify-end pb-0.5">
                  <button onClick={() => setFilters(f=>({...f,scholarship_only:!f.scholarship_only}))}
                    className="flex items-center gap-2.5 group cursor-pointer">
                    <div className={clsx('w-9 h-5 rounded-full transition-colors relative flex-shrink-0',
                      filters.scholarship_only ? 'bg-amber-400' : 'bg-white/[0.1]')}>
                      <motion.div animate={{x: filters.scholarship_only ? 18 : 2}}
                        className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow" />
                    </div>
                    <span className="text-ink-400 text-xs font-sans group-hover:text-ink-200 transition-colors">Scholarships only</span>
                  </button>
                </div>
              </div>
              <button onClick={()=>setFilters({country:'',field:'',max_tuition:'',scholarship_only:false})}
                className="mt-3 text-ink-600 text-xs hover:text-ink-400 transition-colors font-sans">
                Reset filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Category tabs */}
      {matches.length > 0 && (
        <div className="flex gap-1">
          {['All','Dream','Target','Safety'].map(cat => {
            const s = CAT_STYLE[cat]
            return (
              <button key={cat} onClick={()=>setTab(cat)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-xl font-sans text-sm font-medium transition-all',
                  tab===cat
                    ? 'bg-ink-800 border border-white/[0.1] text-white'
                    : 'text-ink-500 hover:text-ink-200'
                )}>
                {s && <span className={clsx('w-1.5 h-1.5 rounded-full', s.dot)} />}
                {cat}
                <span className={clsx('font-mono text-xs', tab===cat?'text-ink-400':'text-ink-700')}>{counts[cat]}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((m, i) => <UniCard key={m.id||m.university_id||m.name} match={m} index={i} />)}
        </div>
      ) : matches.length === 0 ? (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center text-2xl opacity-40">◉</div>
          <p className="text-ink-400 text-sm font-sans font-medium mb-1">No matches yet</p>
          <p className="text-ink-600 text-xs font-sans max-w-xs mx-auto">
            {Object.values(profile||{}).filter(Boolean).length < 3
              ? 'Complete your profile first, then run the matching engine.'
              : 'Click "Find Universities" to generate AI-powered matches.'}
          </p>
        </motion.div>
      ) : (
        <p className="text-center text-ink-600 text-sm py-8">No universities in this category.</p>
      )}
    </div>
  )
}
