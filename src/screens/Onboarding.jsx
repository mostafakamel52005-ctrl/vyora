import React, { useState } from 'react'
import { DEFAULT_PROFILE, num } from '../lib/calc.js'
import { cmToFtIn, ftInToCm, kgToLb, lbToKg, round } from '../lib/engine.js'
import { Card, Field, LangToggle, Segmented } from '../components/ui.jsx'
import { Logo } from '../components/Logo.jsx'
import AnalysisView from './Analysis.jsx'

const GOALS = ['lose_fat', 'build_muscle', 'maintain', 'recomp', 'fitness', 'strength']
const ACTS = [['sedentary', 1.2], ['light', 1.375], ['moderate', 1.55], ['very', 1.725], ['extreme', 1.9]]
const EXP = ['beginner', 'intermediate', 'advanced']
const EQUIP = ['barbell', 'dumbbell', 'machines', 'cables', 'bands', 'bodyweight']
const MUSCLES = ['chest', 'back', 'shoulders', 'arms', 'legs', 'glutes', 'core']
const MEAS = ['waist', 'chest', 'neck', 'arms', 'forearms', 'hips', 'thighs', 'calves']
const TOTAL = 8

function ageFromDob(dob) {
  if (!dob) return 0
  const d = new Date(dob)
  if (isNaN(d)) return 0
  const n = new Date()
  let a = n.getFullYear() - d.getFullYear()
  if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--
  return a
}

function Opt({ on, title, sub, onClick }) {
  return (
    <button type="button" className={'opt' + (on ? ' on' : '')} onClick={onClick}>
      <b>{title}</b>
      {sub ? <span>{sub}</span> : null}
    </button>
  )
}
function Chip({ on, label, onClick }) {
  return (
    <button type="button" className={'chip-sel' + (on ? ' on' : '')} onClick={onClick}>
      {label}
    </button>
  )
}
const toggle = (arr = [], v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

export default function Onboarding({ t, lang, setLang, onDone, units, setUnits }) {
  const [step, setStep] = useState(1)
  const [p, setP] = useState({
    ...DEFAULT_PROFILE,
    age: 0,
    height_cm: '',
    weight_kg: '',
    goal_kind: 'lose_fat',
    activity: 1.375,
    units,
    prefs: { experience: 'beginner', place: 'gym', equipment: ['dumbbell', 'barbell', 'machines'], daysPerWeek: 4, sessionMin: 60, muscles: [], cardio: 'some', diet: 'any', allergies: '', dislikes: '', meals: 4, budget: 'mid', rate: 'normal', flags: {}, measures: {} },
    lang
  })
  const [ft, setFt] = useState({ ft: '', in: '' })
  const [lbs, setLbs] = useState('')
  const [target, setTarget] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const imp = units === 'imperial'
  const prefs = p.prefs
  const setPref = (k, v) => setP({ ...p, prefs: { ...prefs, [k]: v } })
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value })
  const age = ageFromDob(p.dob) || num(p.age)

  const applyUnits = (cand) => {
    const h = imp ? ftInToCm(ft.ft, ft.in) : num(p.height_cm)
    const w = imp ? lbToKg(num(lbs)) : num(p.weight_kg)
    return { ...cand, height_cm: round(h, 1), weight_kg: round(w, 1), age, units }
  }

  const validate = () => {
    if (step === 1) {
      const c = applyUnits(p)
      if (!p.name.trim()) return t('name')
      if (!(age >= 13 && age <= 90)) return t('dob')
      if (!(c.height_cm >= 120 && c.height_cm <= 230)) return t('height')
      if (!(c.weight_kg >= 30 && c.weight_kg <= 300)) return t('weight')
    }
    return ''
  }
  const next = () => {
    const e = validate()
    if (e) return setErr(e + ' ✗')
    setErr('')
    if (step === 1) setP((s) => applyUnits(s))
    setStep(step + 1)
  }
  const back = () => setStep(Math.max(1, step - 1))

  const flags = prefs.flags || {}
  const final = applyUnits({ ...p, prefs: { ...prefs, targetWeight: target ? (imp ? lbToKg(num(target)) : num(target)) : undefined } })
  const weeks = (() => {
    const tw = num(final.prefs.targetWeight)
    const w = num(final.weight_kg)
    const rate = { slow: 0.25, normal: 0.5, fast: 0.75 }[prefs.rate] || 0.5
    if (!tw || !w) return 0
    const diff = Math.abs(tw - w)
    const r = p.goal_kind === 'build_muscle' ? rate / 2 : rate
    return Math.ceil(diff / r)
  })()

  const finish = async () => {
    setBusy(true)
    await onDone(final)
    setBusy(false)
  }

  const showRate = ['lose_fat', 'build_muscle', 'recomp'].includes(p.goal_kind)

  return (
    <div className="app" style={{ paddingTop: 16 }}>
      <div className="row-between" style={{ marginBottom: 8 }}>
        <div className="brand">
          <div className="brand-mark"><Logo size={30} /></div>
          <div className="brand-txt">
            <span className="brand-name">VYORA</span>
            <span className="brand-sub">{t('stepOf', { n: step, total: TOTAL })}</span>
          </div>
        </div>
        <LangToggle lang={lang} setLang={setLang} />
      </div>
      <div className="steps">{Array.from({ length: TOTAL }, (_, i) => <i key={i} className={i < step ? 'on' : ''} />)}</div>
      <h2 style={{ fontSize: 22, margin: '0 0 12px' }}>{t('ob' + step)}</h2>

      {step === 1 && (
        <Card>
          <Field label={t('name')}><input value={p.name} maxLength={40} onChange={set('name')} autoComplete="given-name" /></Field>
          <Field label={t('dob')} hint={age ? t('ageCalc', { n: age }) : ''}>
            <input type="date" value={p.dob || ''} max={new Date().toISOString().slice(0, 10)} onChange={set('dob')} />
          </Field>
          <Field label={t('sex')} hint={t('sexNote')}>
            <Segmented value={p.sex} onChange={(v) => setP({ ...p, sex: v })} options={[{ value: 'male', label: t('male') }, { value: 'female', label: t('female') }]} />
          </Field>
          <Field label={t('units')}>
            <Segmented
              value={units}
              onChange={(u) => {
                if (u === 'imperial' && p.height_cm) { const x = cmToFtIn(num(p.height_cm)); setFt({ ft: x.ft, in: x.in }) }
                if (u === 'imperial' && p.weight_kg) setLbs(round(kgToLb(num(p.weight_kg)), 1))
                if (u === 'metric' && (ft.ft || ft.in)) setP((s) => ({ ...s, height_cm: round(ftInToCm(ft.ft, ft.in), 1) }))
                if (u === 'metric' && lbs) setP((s) => ({ ...s, weight_kg: round(lbToKg(num(lbs)), 1) }))
                setUnits(u)
              }}
              options={[{ value: 'metric', label: t('metric') }, { value: 'imperial', label: t('imperial') }]}
            />
          </Field>
          {imp ? (
            <div className="grid2">
              <Field label={`${t('height')} (${t('ft')})`}><input type="number" inputMode="numeric" value={ft.ft} onChange={(e) => setFt({ ...ft, ft: e.target.value })} /></Field>
              <Field label={`${t('height')} (${t('inch')})`}><input type="number" inputMode="numeric" value={ft.in} onChange={(e) => setFt({ ...ft, in: e.target.value })} /></Field>
              <Field label={`${t('weight')} (${t('lb')})`}><input type="number" inputMode="decimal" value={lbs} onChange={(e) => setLbs(e.target.value)} /></Field>
              <Field label={`${t('targetWeight')} (${t('lb')})`}><input type="number" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} /></Field>
            </div>
          ) : (
            <div className="grid2">
              <Field label={`${t('height')} (${t('cm')})`}><input type="number" inputMode="decimal" value={p.height_cm} onChange={set('height_cm')} /></Field>
              <Field label={`${t('weight')} (${t('kg')})`}><input type="number" inputMode="decimal" step="0.1" value={p.weight_kg} onChange={set('weight_kg')} /></Field>
              <Field label={`${t('targetWeight')} (${t('kg')})`}><input type="number" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} /></Field>
            </div>
          )}
        </Card>
      )}

      {step === 2 && (
        <div className="opt-list">
          {GOALS.map((g) => <Opt key={g} on={p.goal_kind === g} title={t('g_' + g)} sub={t('gd_' + g)} onClick={() => setP({ ...p, goal_kind: g })} />)}
        </div>
      )}

      {step === 3 && (
        <>
          <div className="opt-list">
            {ACTS.map(([k, v]) => <Opt key={k} on={Number(p.activity) === v} title={`${t('a_' + k)}  ×${v}`} sub={t('ad_' + k)} onClick={() => setP({ ...p, activity: v })} />)}
          </div>
          <div className="notice info">{t('activityTip')}</div>
        </>
      )}

      {step === 4 && (
        <div className="opt-list">
          {EXP.map((e) => <Opt key={e} on={prefs.experience === e} title={t('e_' + e)} sub={t('ed_' + e)} onClick={() => setPref('experience', e)} />)}
        </div>
      )}

      {step === 5 && (
        <Card>
          <Field label={t('where')}>
            <Segmented value={prefs.place} onChange={(v) => setPref('place', v)} options={['gym', 'home', 'both'].map((v) => ({ value: v, label: t('w_' + v) }))} />
          </Field>
          <div className="section-label">{t('equipment')}</div>
          <div className="chips" style={{ marginBottom: 12 }}>
            {EQUIP.map((e) => <Chip key={e} on={prefs.equipment.includes(e)} label={t('eq_' + e)} onClick={() => setPref('equipment', toggle(prefs.equipment, e))} />)}
          </div>
          <div className="grid2">
            <Field label={t('daysPerWeek')}>
              <select value={prefs.daysPerWeek} onChange={(e) => setPref('daysPerWeek', Number(e.target.value))}>{[2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select>
            </Field>
            <Field label={t('sessionMin')}>
              <select value={prefs.sessionMin} onChange={(e) => setPref('sessionMin', Number(e.target.value))}>{[30, 45, 60, 75, 90].map((n) => <option key={n}>{n}</option>)}</select>
            </Field>
          </div>
          <div className="section-label">{t('targetMuscles')}</div>
          <div className="chips" style={{ marginBottom: 12 }}>
            {MUSCLES.map((m) => <Chip key={m} on={prefs.muscles.includes(m)} label={t('m_' + m)} onClick={() => setPref('muscles', toggle(prefs.muscles, m))} />)}
          </div>
          <Field label={t('cardioPref')}>
            <Segmented value={prefs.cardio} onChange={(v) => setPref('cardio', v)} options={['none', 'some', 'lot'].map((v) => ({ value: v, label: t('c_' + v) }))} />
          </Field>
        </Card>
      )}

      {step === 6 && (
        <Card>
          <Field label={t('diet')}>
            <select value={prefs.diet} onChange={(e) => setPref('diet', e.target.value)}>{['any', 'vegetarian', 'halal', 'highprotein'].map((d) => <option key={d} value={d}>{t('d_' + d)}</option>)}</select>
          </Field>
          <Field label={t('allergies')} hint={t('allergiesHint')}><input value={prefs.allergies} maxLength={120} onChange={(e) => setPref('allergies', e.target.value)} /></Field>
          <Field label={t('dislikes')}><input value={prefs.dislikes} maxLength={120} onChange={(e) => setPref('dislikes', e.target.value)} /></Field>
          <div className="grid2">
            <Field label={t('mealsPerDay')}>
              <select value={prefs.meals} onChange={(e) => setPref('meals', Number(e.target.value))}>{[2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select>
            </Field>
            <Field label={t('budget')}>
              <select value={prefs.budget} onChange={(e) => setPref('budget', e.target.value)}>{['low', 'mid', 'high'].map((d) => <option key={d} value={d}>{t('b_' + d)}</option>)}</select>
            </Field>
          </div>
          <p className="foot-note" style={{ textAlign: 'start' }}>{t('nutNote')}</p>
        </Card>
      )}

      {step === 7 && (
        <Card>
          {showRate && (
            <>
              <Field label={t('rate')}>
                <Segmented value={prefs.rate} onChange={(v) => setPref('rate', v)} options={['slow', 'normal', 'fast'].map((v) => ({ value: v, label: t('r_' + v).split(' (')[0] }))} />
              </Field>
              <p className="foot-note" style={{ textAlign: 'start', marginTop: 0 }}>{t('r_' + prefs.rate)}. {t('rateNote')}</p>
              {weeks > 0 && weeks < 200 && <div className="notice info">{t('weeksTo', { n: weeks })}</div>}
            </>
          )}
          <Field label={t('bfOpt')}><input type="number" inputMode="decimal" step="0.1" value={p.body_fat ?? ''} onChange={set('body_fat')} placeholder="—" /></Field>
          <div className="section-label">{t('measOpt')}</div>
          <div className="grid2">
            {MEAS.map((k) => (
              <Field key={k} label={`${t(k)} (${t('cm')})`}>
                <input type="number" inputMode="decimal" value={prefs.measures[k] ?? ''} onChange={(e) => setPref('measures', { ...prefs.measures, [k]: e.target.value })} />
              </Field>
            ))}
          </div>
          <div className="section-label" style={{ marginTop: 12 }}>{t('health')}</div>
          <p className="foot-note" style={{ textAlign: 'start', marginTop: 0 }}>{t('healthNote')}</p>
          {[['pregnant', 'h_pregnant'], ['edConcern', 'h_ed'], ['medical', 'h_medical']].map(([k, label]) => (
            <label className="check" key={k}>
              <input type="checkbox" checked={Boolean(flags[k])} onChange={(e) => setPref('flags', { ...flags, [k]: e.target.checked })} />
              <span>{t(label)}</span>
            </label>
          ))}
        </Card>
      )}

      {step === 8 && (
        <>
          <AnalysisView t={t} lang={lang} profile={final} />
          <div className="notice info">{t('disclaimerFull')}</div>
        </>
      )}

      {err ? <div className="notice">{err}</div> : null}
      <div className="row" style={{ gap: 8, marginTop: 14 }}>
        {step > 1 && <button className="btn ghost" onClick={back} type="button">{t('back')}</button>}
        {step < TOTAL ? (
          <button className="btn" style={{ flex: 1 }} onClick={next} type="button">{step === 7 ? t('finish') : t('next')}</button>
        ) : (
          <button className="btn" style={{ flex: 1 }} onClick={finish} disabled={busy} type="button">{busy ? t('working') : t('start')}</button>
        )}
      </div>
    </div>
  )
}
