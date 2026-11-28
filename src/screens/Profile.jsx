import { STORE_KEYS, readStore } from '../lib/store2.js'
import React, { useState } from 'react'
import { goalKindOf, todayISO } from '../lib/calc.js'
import { Card, CardHead, Field, Icon, Segmented } from '../components/ui.jsx'
import { Logo } from '../components/Logo.jsx'
import { cmToFtIn, ftInToCm, kgToLb, lbToKg, round } from '../lib/engine.js'
import AnalysisView from './Analysis.jsx'
import { deleteAccount } from '../lib/backend.js'

const ACT = [['sedentary', 1.2], ['light', 1.375], ['moderate', 1.55], ['very', 1.725], ['extreme', 1.9]]
const GOALK = ['lose_fat', 'build_muscle', 'maintain', 'recomp', 'fitness', 'strength']
const NOTIF = ['workout', 'meal', 'water', 'daily', 'weekly', 'streak']

function Settings({ t, lang, setLang, theme, setTheme, units, setUnits, user, exportJson, onSignOut }) {
  const [n, setN] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vyora.notif')) || {} } catch { return {} }
  })
  const [confirm, setConfirm] = useState(false)
  const save = (next) => { setN(next); localStorage.setItem('vyora.notif', JSON.stringify(next)) }
  const allOff = NOTIF.every((k) => !(n[k] && n[k].on))
  const row = (k) => {
    const v = n[k] || { on: false, time: k === 'workout' ? '18:00' : k === 'meal' ? '13:00' : k === 'water' ? '15:00' : k === 'daily' ? '21:00' : '10:00' }
    return (
      <div className="switch" key={k}>
        <span>{t('n_' + k)}</span>
        <span className="row" style={{ gap: 8, alignItems: 'center' }}>
          {v.on && <input type="time" value={v.time} onChange={(e) => save({ ...n, [k]: { ...v, time: e.target.value } })} />}
          <input type="checkbox" checked={Boolean(v.on)} onChange={(e) => save({ ...n, [k]: { ...v, on: e.target.checked } })} aria-label={t('n_' + k)} />
        </span>
      </div>
    )
  }
  const doDelete = async () => {
    await deleteAccount()
    window.location.reload()
  }
  return (
    <>
      <Card>
        <CardHead icon="user" title={t('sSettings')} />
        <Field label={t('language')}>
          <Segmented value={lang} onChange={setLang} options={[{ value: 'ar', label: 'عربي' }, { value: 'en', label: 'English' }]} />
        </Field>
        <Field label={t('theme')}>
          <Segmented value={theme} onChange={setTheme} options={[{ value: 'dark', label: t('dark') }, { value: 'light', label: t('light') }]} />
        </Field>
        <Field label={t('units')}>
          <Segmented value={units} onChange={setUnits} options={[{ value: 'metric', label: t('metric') }, { value: 'imperial', label: t('imperial') }]} />
        </Field>
      </Card>

      <Card>
        <CardHead icon="bolt" title={t('notifs')} />
        <p className="foot-note" style={{ textAlign: 'start', marginTop: 0 }}>{t('notifNote')} {t('notifTone')}</p>
        {NOTIF.map(row)}
        <div className="switch">
          <span>{t('n_all')}</span>
          <input type="checkbox" checked={allOff} onChange={(e) => { if (e.target.checked) save(Object.fromEntries(NOTIF.map((k) => [k, { ...(n[k] || { time: '12:00' }), on: false }]))) }} aria-label={t('n_all')} />
        </div>
      </Card>

      <Card>
        <CardHead icon="heart" title={t('privacy')} />
        <p className="muted" style={{ marginTop: 0 }}>{t('privacyText')}</p>
        <div className="kv"><span>{t('email')}</span><b dir="ltr">{user.email}</b></div>
        <button className="btn ghost block" style={{ marginTop: 10 }} onClick={exportJson} type="button">{t('exportData')}</button>
        <button className="btn danger block" style={{ marginTop: 8 }} onClick={onSignOut} type="button">{t('signOut')}</button>
        {!confirm ? (
          <button className="btn ghost block" style={{ marginTop: 8, color: 'var(--err)' }} onClick={() => setConfirm(true)} type="button">{t('deleteAccount')}</button>
        ) : (
          <div className="notice" style={{ marginTop: 10 }}>
            {t('deleteConfirm')}
            <div className="row" style={{ gap: 8, marginTop: 8 }}>
              <button className="btn ghost" type="button" onClick={() => setConfirm(false)}>{t('cancel')}</button>
              <button className="btn danger" style={{ flex: 1 }} type="button" onClick={doDelete}>{t('deleteYes')}</button>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <CardHead icon="heart" title={t('helpSupport')} />
        <p className="muted" style={{ margin: 0 }}>{t('helpText')}</p>
      </Card>
    </>
  )
}

function Plan({ t }) {
  return (
    <>
      <div className="plan">
        <div className="row-between"><b>{t('planFree')}</b><span className="badge">{t('planNow')}</span></div>
        <ul><li>{t('freeList')}</li></ul>
      </div>
      <div className="plan premium">
        <div className="row-between"><b>{t('planPremium')}</b><span className="badge">{t('planSoon')}</span></div>
        <ul><li>{t('premList')}</li></ul>
      </div>
      <div className="notice info">{t('planNote')}</div>
    </>
  )
}

function About({ t }) {
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <div style={{ color: 'var(--lime)' }}><Logo size={64} /></div>
        <h2 style={{ letterSpacing: 6, margin: '4px 0' }}>VYORA</h2>
        <div className="muted">{t('taglineEn')}</div>
      </div>
      <p className="muted">{t('aboutText')}</p>
      <div className="kv"><span>{t('version')}</span><b className="num">3.0 (web)</b></div>
      <div className="notice info" style={{ marginTop: 10 }}>{t('disclaimerFull')}</div>
    </Card>
  )
}

export default function Profile({ t, lang, setLang, theme, setTheme, units, setUnits, profile, targets, user, mode, days, foods, workouts, onSaveProfile, onSignOut }) {
  const [sub, setSub] = useState('profile')
  const initFt = cmToFtIn(Number(profile.height_cm) || 175)
  const [hft, setHft] = useState(initFt.ft)
  const [hin, setHin] = useState(initFt.in)
  const [wlb, setWlb] = useState(round(kgToLb(Number(profile.weight_kg) || 70), 1))
  const [p, setP] = useState({ ...profile, goal_kind: goalKindOf(profile) })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value })

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    await onSaveProfile(p)
    setBusy(false)
  }

  const exportJson = () => {
    const payload = {
      app: 'VYORA',
      exported_at: new Date().toISOString(),
      account: user.email,
      profile,
      days: Object.values(days),
      foods,
      workouts,
      training: Object.fromEntries(STORE_KEYS.map((k) => [k, readStore(k, [])]))
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `vyora-data-${todayISO()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }

  return (
    <>
      <Segmented
        value={sub}
        onChange={setSub}
        options={[
          { value: 'profile', label: t('sProfile') },
          { value: 'analysis', label: t('sAnalysis') },
          { value: 'settings', label: t('sSettings') },
          { value: 'plan', label: t('sPlan') },
          { value: 'about', label: t('sAbout') }
        ]}
      />
      <div style={{ height: 12 }} />
      {sub === 'profile' && (
        <>
      <Card>
        <CardHead icon="user" title={t('editStats')} />
        <form onSubmit={save}>
          <Field label={t('sex')}>
            <Segmented
              value={p.sex}
              onChange={(v) => setP({ ...p, sex: v })}
              options={[
                { value: 'male', label: t('male') },
                { value: 'female', label: t('female') }
              ]}
            />
          </Field>
          <Field label={t('name')}>
            <input value={p.name || ''} maxLength={40} onChange={set('name')} />
          </Field>
          <div className="grid2">
            <Field label={t('age')}>
              <input type="number" inputMode="numeric" value={p.age} onChange={set('age')} />
            </Field>
            {units === 'imperial' ? (
              <>
                <Field label={`${t('height')} (${t('ft')})`}>
                  <input type="number" inputMode="numeric" value={hft} onChange={(e) => { setHft(e.target.value); setP((s) => ({ ...s, height_cm: round(ftInToCm(e.target.value, hin), 1) })) }} />
                </Field>
                <Field label={`${t('height')} (${t('inch')})`}>
                  <input type="number" inputMode="numeric" value={hin} onChange={(e) => { setHin(e.target.value); setP((s) => ({ ...s, height_cm: round(ftInToCm(hft, e.target.value), 1) })) }} />
                </Field>
                <Field label={`${t('weight')} (${t('lb')})`}>
                  <input type="number" inputMode="decimal" step="0.1" value={wlb} onChange={(e) => { setWlb(e.target.value); setP((s) => ({ ...s, weight_kg: round(lbToKg(Number(e.target.value) || 0), 1) })) }} />
                </Field>
              </>
            ) : (
              <>
                <Field label={`${t('height')} (${t('cm')})`}>
                  <input type="number" inputMode="decimal" value={p.height_cm} onChange={set('height_cm')} />
                </Field>
                <Field label={`${t('weight')} (${t('kg')})`}>
                  <input type="number" inputMode="decimal" step="0.1" value={p.weight_kg} onChange={set('weight_kg')} />
                </Field>
              </>
            )}
            <Field label={`${t('bodyFat')} (%)`} hint={t('optional')}>
              <input type="number" inputMode="decimal" step="0.1" value={p.body_fat ?? ''} onChange={set('body_fat')} />
            </Field>
          </div>
          <Field label={t('activity')}>
            <select value={p.activity} onChange={set('activity')}>
              {ACT.map(([k, v]) => (
                <option key={k} value={v}>
                  {t('a_' + k)} ×{v}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('goal')}>
            <select value={p.goal_kind || 'maintain'} onChange={set('goal_kind')}>
              {GOALK.map((g) => (
                <option key={g} value={g}>{t('g_' + g)}</option>
              ))}
            </select>
          </Field>
          <div className="section-label">{t('health')}</div>
          {[['pregnant', 'h_pregnant'], ['edConcern', 'h_ed'], ['medical', 'h_medical']].map(([k, label]) => (
            <label className="check" key={k}>
              <input type="checkbox" checked={Boolean(((p.prefs || {}).flags || {})[k])} onChange={(e) => setP({ ...p, prefs: { ...(p.prefs || {}), flags: { ...((p.prefs || {}).flags || {}), [k]: e.target.checked } } })} />
              <span>{t(label)}</span>
            </label>
          ))}
          <button className="btn block" type="submit" disabled={busy}>
            {busy ? t('working') : t('save')}
          </button>
        </form>
      </Card>

        </>
      )}
      {sub === 'analysis' && <AnalysisView t={t} lang={lang} profile={profile} onSaveProfile={onSaveProfile} />}
      {sub === 'settings' && (
        <Settings t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} units={units} setUnits={setUnits} user={user} exportJson={exportJson} onSignOut={onSignOut} />
      )}
      {sub === 'plan' && <Plan t={t} />}
      {sub === 'about' && <About t={t} />}
      <div className="notice info">{t('disclaimerFull')}</div>
    </>
  )
}
