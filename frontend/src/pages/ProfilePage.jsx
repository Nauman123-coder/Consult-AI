import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../store/index.js'
import { api } from '../utils/api.js'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const SECTIONS = [
  {
    id: 'personal', title: 'Personal Information', icon: '◈', color: 'sky',
    fields: [
      { key:'name',           label:'Full Name',       type:'text',   placeholder:'Your full name' },
      { key:'nationality',    label:'Nationality',     type:'text',   placeholder:'e.g. Pakistani, American' },
      { key:'date_of_birth',  label:'Date of Birth',   type:'date' },
      { key:'email',          label:'Email Address',   type:'email',  placeholder:'you@email.com' },
      { key:'target_degree',  label:'Target Degree',   type:'select', options:['Undergraduate','Graduate (Masters)','PhD','Transfer','Foundation Year'] },
    ]
  },
  {
    id: 'academics', title: 'Academic Records', icon: '⬡', color: 'amber',
    fields: [
      { key:'gpa',       label:'GPA / Grade',          type:'number', placeholder:'e.g. 3.8', step:'0.01', min:0, max:10 },
      { key:'gpa_scale', label:'GPA Scale',             type:'select', options:['4.0','5.0','10.0','100%','Percentage','Letter Grade','A-Level','IB','O-Level'] },
      { key:'ib_score',  label:'IB Score',              type:'number', placeholder:'e.g. 38', min:24, max:45 },
      { key:'ap_courses',label:'AP Courses & Scores',   type:'textarea',placeholder:'AP Calculus BC (5), AP Physics C (4)…' },
    ]
  },
  {
    id: 'tests', title: 'Standardized Test Scores', icon: '◇', color: 'sage',
    fields: [
      { key:'sat_score',   label:'SAT Score',   type:'number', placeholder:'400–1600', min:400,  max:1600 },
      { key:'act_score',   label:'ACT Score',   type:'number', placeholder:'1–36',     min:1,    max:36 },
      { key:'ielts_score', label:'IELTS Score', type:'number', placeholder:'0–9',      min:0,    max:9,  step:'0.5' },
      { key:'toefl_score', label:'TOEFL Score', type:'number', placeholder:'0–120',    min:0,    max:120 },
    ]
  },
  {
    id: 'prefs', title: 'University Preferences', icon: '◉', color: 'coral',
    fields: [
      { key:'target_fields',    label:'Target Fields / Majors',   type:'text',   placeholder:'Computer Science, Data Science, AI' },
      { key:'target_countries', label:'Preferred Countries',      type:'text',   placeholder:'USA, UK, Canada, Germany' },
      { key:'budget_min',       label:'Min Budget (USD/year)',     type:'number', placeholder:'0', min:0 },
      { key:'budget_max',       label:'Max Budget (USD/year)',     type:'number', placeholder:'60000', min:0 },
      { key:'scholarship_required', label:'Scholarship Required?',type:'select', options:['0','1'], labels:['No — open to all','Yes — must have scholarships'] },
    ]
  },
  {
    id: 'activities', title: 'Activities & Experience', icon: '⬕', color: 'amber',
    fields: [
      { key:'extracurriculars',   label:'Extracurricular Activities', type:'textarea', placeholder:'Clubs, societies, hobbies — role & impact' },
      { key:'leadership',         label:'Leadership Roles',           type:'textarea', placeholder:'President of X, Captain of Y, Founded Z…' },
      { key:'sports',             label:'Sports & Athletics',         type:'text',     placeholder:'National-level swimmer, Cricket captain' },
      { key:'volunteer_work',     label:'Volunteer Work',             type:'textarea', placeholder:'Organizations, hours, impact…' },
      { key:'research_experience',label:'Research Experience',        type:'textarea', placeholder:'Topics, institutions, publications…' },
      { key:'work_experience',    label:'Work / Internship Experience',type:'textarea',placeholder:'Company, role, duration, achievements…' },
    ]
  },
  {
    id: 'skills', title: 'Skills, Awards & Projects', icon: '✦', color: 'sky',
    fields: [
      { key:'skills',       label:'Technical & Soft Skills', type:'text',     placeholder:'Python, ML, Public Speaking, Design…' },
      { key:'languages',    label:'Languages',               type:'text',     placeholder:'English (C2), Urdu (Native), Arabic (B1)' },
      { key:'awards',       label:'Awards & Honors',         type:'textarea', placeholder:'National Olympiad, Hackathon winner, Dean\'s List…' },
      { key:'projects',     label:'Projects & Portfolios',   type:'textarea', placeholder:'App, research project, startup, creative work…' },
      { key:'essay_themes', label:'Essay Themes / Your Story',type:'textarea',placeholder:'What makes you unique? Key experiences…' },
    ]
  },
]

const COLOR = {
  sky:   { dot:'bg-sky-400',   ring:'focus-within:border-sky-400/40',   badge:'badge-sky-dark',   text:'text-sky-400'   },
  amber: { dot:'bg-amber-400', ring:'focus-within:border-amber-400/40', badge:'badge-amber-dark', text:'text-amber-400' },
  sage:  { dot:'bg-sage-400',  ring:'focus-within:border-sage-400/40',  badge:'badge-sage-dark',  text:'text-sage-400'  },
  coral: { dot:'bg-coral-400', ring:'focus-within:border-coral-400/40', badge:'badge-coral-dark', text:'text-coral-400' },
}

function Section({ section, data, onChange }) {
  const [open, setOpen] = useState(section.id === 'personal' || section.id === 'academics')
  const c = COLOR[section.color] || COLOR.amber
  const filled = section.fields.filter(f => data[f.key] && data[f.key] !== '').length

  return (
    <div className="card-elevated-dark rounded-2xl overflow-hidden border border-white/[0.07]">
      {/* Header */}
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white/[0.02] transition-colors">
        <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', c.dot)} />
        <span className="font-sans font-semibold text-white/80 text-sm flex-1">{section.title}</span>
        {filled > 0 && (
          <span className={`badge ${c.badge} text-[10px]`}>{filled}/{section.fields.length}</span>
        )}
        <motion.span animate={{ rotate: open ? 90 : 0 }} className="text-ink-600 text-sm ml-1">›</motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height:0, opacity:0 }}
            animate={{ height:'auto', opacity:1 }}
            exit={{ height:0, opacity:0 }}
            transition={{ duration:0.25, ease:[0.16,1,0.3,1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/[0.05]">
              {section.fields.map(field => (
                <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                  <label className="block text-ink-500 text-[11px] font-sans font-medium uppercase tracking-wide mb-1.5">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea rows={3} value={data[field.key]||''} onChange={e=>onChange(field.key,e.target.value)}
                      placeholder={field.placeholder} className="input-dark resize-none text-sm" />
                  ) : field.type === 'select' ? (
                    <select value={data[field.key]||''} onChange={e=>onChange(field.key,e.target.value)} className="input-dark text-sm">
                      <option value="">Select…</option>
                      {field.options.map((o,i) => <option key={o} value={o}>{field.labels?field.labels[i]:o}</option>)}
                    </select>
                  ) : (
                    <input type={field.type} value={data[field.key]||''} onChange={e=>onChange(field.key,e.target.value)}
                      placeholder={field.placeholder} step={field.step} min={field.min} max={field.max}
                      className="input-dark text-sm" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ProfilePage() {
  const { profile, setProfile, getProfileCompleteness } = useAppStore()
  const [local, setLocal] = useState({})
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const pct = getProfileCompleteness()

  useEffect(() => { setLocal({ ...profile }) }, [profile])

  const onChange = (key, val) => { setLocal(p => ({...p, [key]:val})); setDirty(true) }

  const save = async () => {
    setSaving(true)
    try {
      await api.updateProfileBulk(local)
      setProfile(local)
      setDirty(false)
      toast.success('Profile saved!')
    } catch { toast.error('Save failed. Check backend.') }
    finally { setSaving(false) }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      {/* Header bar */}
      <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}
        className="flex items-center justify-between pb-2">
        <div>
          <h3 className="font-sans font-semibold text-white/80 text-base">Academic Profile</h3>
          <p className="text-ink-500 text-xs font-sans mt-0.5">
            Completeness: <span className={clsx('font-mono font-semibold',
              pct>=70?'text-sage-400':pct>=40?'text-amber-400':'text-coral-400')}>{pct}%</span>
            {dirty && <span className="text-amber-400/60 ml-2">· Unsaved changes</span>}
          </p>
        </div>
        <motion.button onClick={save} disabled={saving||!dirty} whileTap={{scale:0.97}}
          className={clsx('btn-amber text-sm py-2.5 px-5 rounded-xl transition-all',
            !dirty && 'opacity-40 cursor-not-allowed')}>
          {saving ? 'Saving…' : 'Save Profile'}
        </motion.button>
      </motion.div>

      {/* Progress */}
      <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
        <motion.div animate={{width:`${pct}%`}} transition={{duration:1,ease:[0.16,1,0.3,1]}}
          className={clsx('h-full rounded-full', pct>=70?'bg-sage-400':pct>=40?'bg-amber-400':'bg-coral-400')} />
      </div>

      {/* Sections */}
      {SECTIONS.map((sec, i) => (
        <motion.div key={sec.id} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}>
          <Section section={sec} data={local} onChange={onChange} />
        </motion.div>
      ))}

      {/* Sticky save */}
      <AnimatePresence>
        {dirty && (
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}
            className="sticky bottom-6 flex justify-center z-20">
            <button onClick={save} disabled={saving}
              className="btn-amber px-8 py-3 rounded-2xl text-sm shadow-2xl shadow-amber-500/30">
              {saving ? 'Saving…' : '✓ Save Changes'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
