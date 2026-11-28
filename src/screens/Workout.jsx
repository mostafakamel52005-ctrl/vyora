import React, { useEffect, useMemo, useState } from 'react'
import Library from './Library.jsx'
import Coach from './Coach.jsx'
import { Card, CardHead, Field, Icon, Segmented, Sheet } from '../components/ui.jsx'
import { EXERCISES, MUSCLES, burn } from '../lib/exercises.js'
import { norm } from '../lib/foods.js'
import { num } from '../lib/calc.js'
import { uid, useStore } from '../lib/store2.js'

export const CARDIO = [
  { id: 'walk', met: 3.5, ar: 'مشي', en: 'Walking' },
  { id: 'brisk', met: 4.8, ar: 'مشي سريع', en: 'Brisk walk' },
  { id: 'jog', met: 7, ar: 'جري خفيف', en: 'Jogging' },
  { id: 'run', met: 9.8, ar: 'جري', en: 'Running' },
  { id: 'bike', met: 7.5, ar: 'عجلة', en: 'Cycling' },
  { id: 'swim', met: 6, ar: 'سباحة', en: 'Swimming' },
  { id: 'ellip', met: 5, ar: 'إليبتكال', en: 'Elliptical' },
  { id: 'row', met: 7, ar: 'تجديف', en: 'Rowing' },
  { id: 'rope', met: 11, ar: 'نط الحبل', en: 'Jump rope' },
  { id: 'hiit', met: 8, ar: 'HIIT', en: 'HIIT' },
  { id: 'stairs', met: 8.8, ar: 'سلالم', en: 'Stair climbing' },
  { id: 'ball', met: 7, ar: 'كورة', en: 'Football' }
]
export const WORKOUT_MET = 5 // average strength-session MET, shown as an estimate

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const ageOf = (dob) => {
  if (!dob) return null
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return null
  return Math.floor((Date.now() - d.getTime()) / 31557600000)
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const exById = (id) => EXERCISES[id]

function useTick(active) {
  const [, set] = useState(0)
  useEffect(() => {
    if (!active) return undefined
    const i = setInterval(() => set((x) => x + 1), 1000)
    return () => clearInterval(i)
  }, [active])
}

function ExercisePicker({ ar, onPick, onClose }) {
  const [q, setQ] = useState('')
  const [m, setM] = useState('all')
  const i = ar ? 0 : 1
  const nq = norm(q)
  const list = useMemo(() => EXERCISES.filter((e) => (m === 'all' || e.m === m) && (!nq || norm(e.ar + ' ' + e.en).includes(nq))), [m, nq])
  return (
    <Sheet title={ar ? 'اختار تمرين' : 'Pick an exercise'} onClose={onClose} closeLabel={ar ? 'إغلاق' : 'Close'}>
      <input className="ta" style={{ minHeight: 0, height: 44 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? 'ابحث...' : 'Search...'} />
      <div className="chips-row" style={{ margin: '8px 0' }}>
        {['all', ...Object.keys(MUSCLES)].map((k) => (
          <button key={k} type="button" className={'chip-q' + (m === k ? ' on' : '')} onClick={() => setM(k)}>{k === 'all' ? (ar ? 'الكل' : 'All') : MUSCLES[k][i]}</button>
        ))}
      </div>
      {list.slice(0, 50).map((e) => (
        <div key={e.id} className="res-row" style={{ cursor: 'pointer' }} onClick={() => { onPick(e.id); onClose() }}>
          <div><div className="li-main">{ar ? e.ar : e.en}</div><div className="li-sub">{MUSCLES[e.m][i]}</div></div>
          <Icon name="plus" size={16} />
        </div>
      ))}
    </Sheet>
  )
}

/* ------------------------------------------------------------ strength */
function Train({ ar, profile, sessions, setSessions, templates, setTemplates, onAddWorkout, notify }) {
  const [active, setActive] = useStore('activeWorkout', null)
  const [picker, setPicker] = useState(false)
  const [rest, setRest] = useState(0)
  useTick(Boolean(active))
  useEffect(() => {
    if (rest <= 0) return undefined
    const t = setTimeout(() => setRest((r) => r - 1), 1000)
    return () => clearTimeout(t)
  }, [rest])
  const kg = num(profile.weight_kg) || 70
  const lastFor = (exId) => {
    for (const s of sessions) {
      const ex = s.exercises.find((e) => e.exId === exId)
      const done = ex && ex.sets.filter((x) => x.done)
      if (done && done.length) { const b = done.reduce((a, c) => (num(c.kg) * num(c.reps) > num(a.kg) * num(a.reps) ? c : a)); return b }
    }
    return null
  }
  const start = (tpl) => setActive({ name: tpl ? tpl.name : (ar ? 'تمرين' : 'Workout'), startedAt: Date.now(), exercises: tpl ? tpl.exercises.map((e) => ({ exId: e.exId, sets: e.sets.map((s) => ({ ...s, done: false })) })) : [] })
  const upd = (fn) => setActive((a) => fn(a))
  const setSet = (ei, si, patch) => upd((a) => ({ ...a, exercises: a.exercises.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, ...patch } : s)) })) }))
  const addEx = (exId) => upd((a) => ({ ...a, exercises: [...a.exercises, { exId, sets: [{ kg: '', reps: '', done: false }] }] }))
  const addSet = (ei) => upd((a) => ({ ...a, exercises: a.exercises.map((e, i) => (i !== ei ? e : { ...e, sets: [...e.sets, { ...(e.sets[e.sets.length - 1] || {}), done: false }] })) }))
  const rmEx = (ei) => upd((a) => ({ ...a, exercises: a.exercises.filter((_, i) => i !== ei) }))
  const elapsed = active ? Math.floor((Date.now() - active.startedAt) / 1000) : 0
  const volume = active ? active.exercises.reduce((v, e) => v + e.sets.reduce((x, s) => (s.done ? x + num(s.kg) * num(s.reps) : x), 0), 0) : 0
  const doneSets = active ? active.exercises.reduce((v, e) => v + e.sets.filter((s) => s.done).length, 0) : 0

  const finish = async () => {
    const minutes = Math.max(1, Math.round(elapsed / 60))
    const cleaned = active.exercises.map((e) => ({ exId: e.exId, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length)
    if (!cleaned.length) { notify(ar ? 'علّم سيت واحد على الأقل كمكتمل' : 'Tick at least one set as done'); return }
    const kcal = burn(WORKOUT_MET, kg, minutes)
    setSessions((s) => [{ id: uid(), date: today(), name: active.name, minutes, kcal, volume: Math.round(volume), exercises: cleaned }, ...s])
    await onAddWorkout({ name: active.name, minutes, kcal })
    setActive(null); setRest(0)
  }
  const saveTpl = () => {
    if (!active.exercises.length) return
    setTemplates((s) => [{ id: uid(), name: active.name, exercises: active.exercises.map((e) => ({ exId: e.exId, sets: e.sets.map((x) => ({ kg: x.kg, reps: x.reps })) })) }, ...s])
    notify(ar ? 'اتحفظ كقالب' : 'Saved as template')
  }

  if (!active) {
    return (
      <>
        <button className="btn block" type="button" onClick={() => start(null)}><Icon name="dumbbell" size={16} /> {ar ? 'ابدأ تمرين فاضي' : 'Start empty workout'}</button>
        <div style={{ height: 10 }} />
        <Card>
          <CardHead icon="dumbbell" title={ar ? 'قوالب التمرين' : 'Templates'} />
          {templates.length === 0 ? <div className="empty">{ar ? 'ابدأ تمرين وضيف تمارين، وبعدين اضغط "احفظ كقالب".' : 'Start a workout, add exercises, then tap "Save as template".'}</div> : null}
          {templates.map((t) => (
            <div key={t.id} className="res-row">
              <div><div className="li-main">{t.name}</div><div className="li-sub">{t.exercises.map((e) => (ar ? exById(e.exId).ar : exById(e.exId).en)).slice(0, 3).join(' · ')}{t.exercises.length > 3 ? ' …' : ''}</div></div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn small" onClick={() => start(t)}>{ar ? 'ابدأ' : 'Start'}</button>
                <button type="button" className="btn ghost small" aria-label="delete" onClick={() => setTemplates((s) => s.filter((x) => x.id !== t.id))}><Icon name="trash" size={14} /></button>
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <CardHead icon="dumbbell" title={ar ? 'آخر تمارين' : 'Recent workouts'} />
          {sessions.length === 0 ? <div className="empty">{ar ? 'مفيش تمارين متسجلة لسه.' : 'No workouts logged yet.'}</div> : null}
          {sessions.slice(0, 3).map((s) => (
            <div key={s.id} className="res-row"><div><div className="li-main">{s.name}</div><div className="li-sub">{s.date} · {s.minutes} {ar ? 'د' : 'min'} · {s.volume} {ar ? 'حجم' : 'vol'}</div></div><b className="num">{s.kcal}</b></div>
          ))}
        </Card>
      </>
    )
  }

  return (
    <>
      <Card>
        <div className="row-between">
          <input className="inline-name" style={{ background: 'transparent', border: 0, color: 'var(--txt)', font: 'inherit', fontWeight: 800, fontSize: 18, width: '60%' }} value={active.name} onChange={(e) => upd((a) => ({ ...a, name: e.target.value }))} />
          <b className="num" style={{ fontSize: 22, color: 'var(--lime)' }}>{fmt(elapsed)}</b>
        </div>
        <div className="li-sub">{doneSets} {ar ? 'سيت' : 'sets'} · {Math.round(volume)} {ar ? 'حجم (كجم×تكرار)' : 'volume (kg×reps)'}</div>
        {rest > 0 ? <div className="tip" style={{ marginTop: 8 }}>{ar ? 'راحة' : 'Rest'}: <b className="num">{fmt(rest)}</b> <button type="button" className="btn ghost small" onClick={() => setRest(0)}>{ar ? 'تخطي' : 'Skip'}</button></div> : null}
      </Card>
      {active.exercises.map((e, ei) => {
        const ex = exById(e.exId)
        const last = lastFor(e.exId)
        return (
          <Card key={ei}>
            <div className="row-between">
              <div><div className="li-main">{ar ? ex.ar : ex.en}</div>{last ? <div className="li-sub">{ar ? 'آخر مرة' : 'Last'}: {last.kg || 0} × {last.reps || 0}</div> : <div className="li-sub">{MUSCLES[ex.m][ar ? 0 : 1]}</div>}</div>
              <button type="button" className="btn ghost small" aria-label="remove" onClick={() => rmEx(ei)}><Icon name="trash" size={14} /></button>
            </div>
            {e.sets.map((s, si) => (
              <div key={si} className="set-row" style={{ display: 'grid', gridTemplateColumns: '28px 1fr 1fr 44px', gap: 8, alignItems: 'center', marginTop: 8 }}>
                <span className="li-sub num">{si + 1}</span>
                <input className="set-in" inputMode="decimal" placeholder={ar ? 'كجم' : 'kg'} value={s.kg} onChange={(ev) => setSet(ei, si, { kg: ev.target.value })} />
                <input className="set-in" inputMode="numeric" placeholder={ar ? 'تكرار' : 'reps'} value={s.reps} onChange={(ev) => setSet(ei, si, { reps: ev.target.value })} />
                <button type="button" className={'btn small' + (s.done ? '' : ' ghost')} aria-label="done" onClick={() => { setSet(ei, si, { done: !s.done }); if (!s.done) setRest(90) }}>✓</button>
              </div>
            ))}
            <button type="button" className="btn ghost small" style={{ marginTop: 10 }} onClick={() => addSet(ei)}>+ {ar ? 'سيت' : 'Set'}</button>
          </Card>
        )
      })}
      <button className="btn ghost block" type="button" onClick={() => setPicker(true)}><Icon name="plus" size={16} /> {ar ? 'ضيف تمرين' : 'Add exercise'}</button>
      <div style={{ height: 10 }} />
      <div className="grid2">
        <button className="btn ghost" type="button" onClick={saveTpl} disabled={!active.exercises.length}>{ar ? 'احفظ كقالب' : 'Save as template'}</button>
        <button className="btn" type="button" onClick={finish}>{ar ? 'خلّص التمرين' : 'Finish'}</button>
      </div>
      <button className="btn danger block" type="button" style={{ marginTop: 10 }} onClick={() => { if (window.confirm(ar ? 'تلغي التمرين؟' : 'Discard this workout?')) { setActive(null); setRest(0) } }}>{ar ? 'إلغاء التمرين' : 'Discard'}</button>
      {picker ? <ExercisePicker ar={ar} onPick={addEx} onClose={() => setPicker(false)} /> : null}
    </>
  )
}

/* -------------------------------------------------------------- cardio */
function Cardio({ ar, profile, cardio, setCardio, onAddWorkout }) {
  const kg = num(profile.weight_kg) || 70
  const [active, setActive] = useStore('activeCardio', null)
  const [type, setType] = useState('walk')
  const [min, setMin] = useState('')
  const [km, setKm] = useState('')
  useTick(Boolean(active))
  const act = (id) => CARDIO.find((c) => c.id === id)
  const age = ageOf(profile.dob)
  const maxHr = age ? Math.round(208 - 0.7 * age) : null
  const zones = [[50, 60, ar ? 'خفيف' : 'Very light'], [60, 70, ar ? 'حرق دهون' : 'Fat burn'], [70, 80, ar ? 'لياقة' : 'Aerobic'], [80, 90, ar ? 'شدة عالية' : 'Hard'], [90, 100, ar ? 'أقصى' : 'Max']]
  const elapsed = active ? Math.floor((Date.now() - active.startedAt) / 1000) : 0

  const save = async (typeId, minutes, dist) => {
    if (!(minutes > 0)) return
    const a = act(typeId)
    const kcal = burn(a.met, kg, minutes)
    setCardio((s) => [{ id: uid(), date: today(), type: typeId, minutes: Math.round(minutes * 10) / 10, km: dist || 0, kcal }, ...s])
    await onAddWorkout({ name: ar ? a.ar : a.en, minutes: Math.round(minutes), kcal })
  }
  const stop = async () => { const m = elapsed / 60; await save(active.type, Math.max(0.1, m), 0); setActive(null) }

  return (
    <>
      <Card>
        <CardHead icon="heart" title={ar ? 'نشاط كارديو' : 'Cardio activity'} />
        <div className="chips-row" style={{ flexWrap: 'wrap' }}>
          {CARDIO.map((c) => (
            <button key={c.id} type="button" className={'chip-q' + ((active ? active.type : type) === c.id ? ' on' : '')} disabled={Boolean(active)} onClick={() => setType(c.id)}>{ar ? c.ar : c.en}</button>
          ))}
        </div>
        {active ? (
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            <div className="num" style={{ fontSize: 44, color: 'var(--lime)' }}>{fmt(elapsed)}</div>
            <div className="li-sub">≈ {burn(act(active.type).met, kg, elapsed / 60)} {ar ? 'سعرة (تقدير)' : 'kcal (estimate)'}</div>
            <button className="btn block" type="button" style={{ marginTop: 10 }} onClick={stop}>{ar ? 'وقّف واحفظ' : 'Stop and save'}</button>
            <button className="btn ghost block" type="button" style={{ marginTop: 8 }} onClick={() => setActive(null)}>{ar ? 'إلغاء' : 'Discard'}</button>
          </div>
        ) : (
          <>
            <button className="btn block" type="button" style={{ marginTop: 12 }} onClick={() => setActive({ type, startedAt: Date.now() })}>{ar ? 'ابدأ المؤقت' : 'Start timer'}</button>
            <div className="li-sub" style={{ margin: '12px 0 4px' }}>{ar ? 'أو سجّل يدوي' : 'Or log manually'}</div>
            <div className="grid2">
              <Field label={ar ? 'دقائق' : 'Minutes'}><input inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} /></Field>
              <Field label={ar ? 'مسافة (كم)' : 'Distance (km)'}><input inputMode="decimal" value={km} onChange={(e) => setKm(e.target.value)} /></Field>
            </div>
            <button className="btn ghost block" type="button" disabled={!(num(min) > 0)} onClick={async () => { await save(type, num(min), num(km)); setMin(''); setKm('') }}>{ar ? 'احفظ' : 'Save'}</button>
          </>
        )}
      </Card>
      <Card>
        <CardHead icon="heart" title={ar ? 'مناطق نبض القلب' : 'Heart-rate zones'} />
        {maxHr ? (
          <>
            <div className="li-sub" style={{ marginBottom: 6 }}>{ar ? 'أقصى نبض تقديري' : 'Estimated max HR'}: <b className="num">{maxHr}</b> {ar ? 'ن/د (208 − 0.7×السن). تقدير عام مش قياس.' : 'bpm (208 − 0.7×age). A general estimate, not a measurement.'}</div>
            {zones.map(([a, b, n]) => (
              <div key={a} className="res-row"><span className="li-main">{n}</span><span className="num">{Math.round(maxHr * a / 100)}–{Math.round(maxHr * b / 100)}</span></div>
            ))}
          </>
        ) : <div className="empty">{ar ? 'ضيف تاريخ ميلادك في الملف الشخصي.' : 'Add your date of birth in Profile.'}</div>}
        <div className="li-sub" style={{ marginTop: 8 }}>{ar ? 'ربط ساعة أو مستشعر نبض (Health Connect) مخطط له في تطبيق الأندرويد، مش متاح في المتصفح.' : 'Wearable heart-rate sync (Health Connect) is planned for the Android app, not available in the browser.'}</div>
      </Card>
      <Card>
        <CardHead icon="heart" title={ar ? 'سجل الكارديو' : 'Cardio history'} />
        {cardio.length === 0 ? <div className="empty">{ar ? 'مفيش نشاط متسجل.' : 'No cardio logged.'}</div> : null}
        {cardio.slice(0, 30).map((c) => (
          <div key={c.id} className="res-row">
            <div><div className="li-main">{ar ? act(c.type).ar : act(c.type).en}</div><div className="li-sub">{c.date} · {c.minutes} {ar ? 'د' : 'min'}{c.km ? ` · ${c.km} km` : ''}</div></div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><b className="num">{c.kcal}</b><button type="button" className="btn ghost small" aria-label="delete" onClick={() => setCardio((s) => s.filter((x) => x.id !== c.id))}><Icon name="trash" size={14} /></button></div>
          </div>
        ))}
      </Card>
    </>
  )
}

/* ------------------------------------------------------------- history */
function History({ ar, sessions, setSessions }) {
  const [open, setOpen] = useState(null)
  return (
    <Card>
      <CardHead icon="dumbbell" title={ar ? 'سجل التمارين' : 'Workout history'} />
      {sessions.length === 0 ? <div className="empty">{ar ? 'مفيش تمارين لسه. خلّص تمرين وهيظهر هنا.' : 'Nothing yet. Finish a workout and it shows here.'}</div> : null}
      {sessions.map((s) => (
        <div key={s.id} style={{ borderBottom: '1px solid var(--line)', padding: '8px 0' }}>
          <div className="row-between" style={{ cursor: 'pointer' }} onClick={() => setOpen(open === s.id ? null : s.id)}>
            <div><div className="li-main">{s.name}</div><div className="li-sub">{s.date} · {s.minutes} {ar ? 'د' : 'min'} · {s.exercises.length} {ar ? 'تمارين' : 'exercises'} · {s.volume} {ar ? 'حجم' : 'vol'}</div></div>
            <b className="num">{s.kcal}</b>
          </div>
          {open === s.id ? (
            <div style={{ marginTop: 6 }}>
              {s.exercises.map((e, i) => <div key={i} className="li-sub"><b style={{ color: 'var(--txt)' }}>{ar ? exById(e.exId).ar : exById(e.exId).en}</b>: {e.sets.map((x) => `${x.kg || 0}×${x.reps || 0}`).join('  ')}</div>)}
              <button type="button" className="btn ghost small" style={{ marginTop: 6 }} onClick={() => setSessions((a) => a.filter((x) => x.id !== s.id))}><Icon name="trash" size={14} /> {ar ? 'احذف من السجل' : 'Delete from history'}</button>
            </div>
          ) : null}
        </div>
      ))}
    </Card>
  )
}

export default function Workout({ lang, profile, targets, days, onAddWorkout, notify }) {
  const ar = lang === 'ar'
  const [sub, setSub] = useState('train')
  const [sessions, setSessions] = useStore('sessions', [])
  const [templates, setTemplates] = useStore('templates', [])
  const [cardio, setCardio] = useStore('cardio', [])
  return (
    <>
      <Segmented
        value={sub}
        onChange={setSub}
        options={[
          { value: 'train', label: ar ? 'تمرين' : 'Train' },
          { value: 'cardio', label: ar ? 'كارديو' : 'Cardio' },
          { value: 'hist', label: ar ? 'السجل' : 'History' },
          { value: 'lib', label: ar ? 'المكتبة' : 'Library' },
          { value: 'plan', label: ar ? 'الخطة' : 'Plan' }
        ]}
      />
      <div style={{ height: 10 }} />
      {sub === 'train' && <Train ar={ar} profile={profile} sessions={sessions} setSessions={setSessions} templates={templates} setTemplates={setTemplates} onAddWorkout={onAddWorkout} notify={notify} />}
      {sub === 'cardio' && <Cardio ar={ar} profile={profile} cardio={cardio} setCardio={setCardio} onAddWorkout={onAddWorkout} />}
      {sub === 'hist' && <History ar={ar} sessions={sessions} setSessions={setSessions} />}
      {sub === 'lib' && <Library lang={lang} profile={profile} />}
      {sub === 'plan' && <Coach lang={lang} targets={targets} profile={profile} days={days} />}
    </>
  )
}
