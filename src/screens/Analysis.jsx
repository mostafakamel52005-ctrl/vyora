import React, { useState } from 'react'
import { Card, CardHead, Field } from '../components/ui.jsx'
import { analyzeProfile, goalKindOf, settingsOf } from '../lib/calc.js'
import { ACTIVITY_FACTORS } from '../lib/engine.js'

const ACT_KEYS = ['sedentary', 'light', 'moderate', 'very', 'extreme']

function actKey(factor, settings) {
  const f = Number(factor)
  return ACT_KEYS.find((k) => Math.abs(settings.activityFactors[k] - f) < 0.0005) || null
}

export default function AnalysisView({ t, lang, profile, onSaveProfile }) {
  const full = analyzeProfile(profile)
  const settings = settingsOf(profile)
  const calc = (profile.prefs && profile.prefs.calc) || {}
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({
    useKatch: Boolean(calc.useKatch),
    proteinPerKg: calc.proteinPerKg || '',
    fatPercent: calc.fatPercent || '',
    waterMl: calc.waterMl || '',
    activityFactors: { ...settings.activityFactors }
  })
  const editable = Boolean(onSaveProfile)
  const gaugePos = Math.max(0, Math.min(100, ((full.bmi - 14) / (38 - 14)) * 100))
  const key = actKey(profile.activity, settings)
  const deltaTxt = full.delta === 0 ? '±0' : (full.delta > 0 ? '+' : '') + full.delta

  const saveCalc = async () => {
    const next = {
      ...(profile.prefs || {}),
      calc: {
        useKatch: draft.useKatch,
        proteinPerKg: Number(draft.proteinPerKg) || undefined,
        fatPercent: Number(draft.fatPercent) || undefined,
        waterMl: Number(draft.waterMl) || undefined,
        activityFactors: draft.activityFactors
      }
    }
    // If the chosen level's factor was edited, keep the profile pointing at the new value.
    const activity = key ? draft.activityFactors[key] : profile.activity
    await onSaveProfile({ ...profile, activity, prefs: next })
  }
  const reset = async () => {
    setDraft({ useKatch: false, proteinPerKg: '', fatPercent: '', waterMl: '', activityFactors: { ...ACTIVITY_FACTORS } })
    const activity = key ? ACTIVITY_FACTORS[key] : profile.activity
    await onSaveProfile({ ...profile, activity, prefs: { ...(profile.prefs || {}), calc: {} } })
  }

  const m = full.macros
  const bmrFormula =
    full.bmrFormula === 'katch'
      ? `BMR = 370 + 21.6 × lean mass (${(profile.weight_kg * (1 - profile.body_fat / 100)).toFixed(1)} kg) = ${full.bmr}`
      : profile.sex === 'female'
      ? `BMR = 10×${profile.weight_kg} + 6.25×${profile.height_cm} − 5×${profile.age} − 161 = ${full.bmr}`
      : `BMR = 10×${profile.weight_kg} + 6.25×${profile.height_cm} − 5×${profile.age} + 5 = ${full.bmr}`

  return (
    <>
      <Card>
        <CardHead icon="scale" title={t('bmiTitle')} />
        <div className="bigstat">
          <b className="num">{full.bmi || '—'}</b>
          <small>{t('bc_' + full.bmiClass)}</small>
        </div>
        <div className="gauge">
          <i style={{ insetInlineStart: gaugePos + '%' }} />
        </div>
        <p className="foot-note" style={{ textAlign: 'start' }}>{t('bmiNote')}</p>
      </Card>

      <Card>
        <CardHead icon="flame" title={t('goalKcal')} />
        <div className="bigstat">
          <b className="num" style={{ color: 'var(--lime)' }}>{full.kcal}</b>
          <small>{t('perDay')}</small>
        </div>
        <div className="kv"><span>{t('bmrTitle')}</span><b className="num">{full.bmr}</b></div>
        <div className="kv"><span>{t('tdeeTitle')}</span><b className="num">{full.tdee}</b></div>
        <div className="kv"><span>{t('goal')}</span><b className="num">{deltaTxt} {t('kcal')}</b></div>
        {full.eligibility.blockLoss && <div className="notice">{t('blockedMsg')}</div>}
        {full.notes.includes('floor') && <div className="notice">{t('floorMsg')}</div>}
        <div className="section-label" style={{ marginTop: 12 }}>{t('how')}</div>
        <div className="how">
          {bmrFormula}
          <br />
          TDEE = {full.bmr} × {full.activityFactor} = {full.tdee}
          <br />
          Target = {full.tdee} {deltaTxt} = {full.kcal}
        </div>
        <p className="foot-note" style={{ textAlign: 'start' }}>{t('doubleCount')}</p>
      </Card>

      <Card>
        <CardHead icon="chart" title={t('macrosTitle')} />
        <table className="macro-table">
          <thead>
            <tr><th /><th>{t('grams')}</th><th>{t('kcal')}</th><th>{t('pct')}</th></tr>
          </thead>
          <tbody>
            {[['protein', m.protein], ['carbs', m.carbs], ['fat', m.fat]].map(([k, v]) => (
              <tr key={k}>
                <td>{t(k)}</td>
                <td className="num"><b>{v.g}</b></td>
                <td className="num">{v.kcal}</td>
                <td className="num">{v.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="grid2">
        <Card>
          <div className="muted">{t('waterGoal')}</div>
          <div className="bigstat"><b className="num" style={{ fontSize: 30 }}>{(full.water / 1000).toFixed(2)}</b><small>{t('L')}</small></div>
        </Card>
        <Card>
          <div className="muted">{t('weeklyGoal')}</div>
          <div className="bigstat"><b className="num" style={{ fontSize: 30 }}>{full.weeklyWorkouts}</b><small>{t('perWeek')}</small></div>
        </Card>
      </div>

      <p className="foot-note" style={{ textAlign: 'start' }}>{t('estimateNote')}</p>

      {editable && (
        <Card>
          <button className="btn ghost block" type="button" onClick={() => setOpen(!open)}>
            {t('calcSettings')}
          </button>
          {open && (
            <div style={{ marginTop: 12 }}>
              <div className="section-label">{t('factorsTitle')}</div>
              <div className="grid2">
                {ACT_KEYS.map((k) => (
                  <Field key={k} label={t('a_' + k)}>
                    <input
                      type="number"
                      step="0.005"
                      min="1"
                      max="2.4"
                      value={draft.activityFactors[k]}
                      onChange={(e) => setDraft({ ...draft, activityFactors: { ...draft.activityFactors, [k]: Number(e.target.value) } })}
                    />
                  </Field>
                ))}
              </div>
              <div className="grid2">
                <Field label={t('proteinPerKg')}>
                  <input type="number" step="0.1" min="0.8" max="3" placeholder={String(settings.proteinPerKg[goalKindOf(profile)] || '')} value={draft.proteinPerKg} onChange={(e) => setDraft({ ...draft, proteinPerKg: e.target.value })} />
                </Field>
                <Field label={t('fatPct')}>
                  <input type="number" step="1" min="15" max="45" placeholder="27" value={draft.fatPercent} onChange={(e) => setDraft({ ...draft, fatPercent: e.target.value })} />
                </Field>
                <Field label={t('waterOverride')}>
                  <input type="number" step="50" min="500" max="8000" value={draft.waterMl} onChange={(e) => setDraft({ ...draft, waterMl: e.target.value })} />
                </Field>
              </div>
              <label className="check">
                <input type="checkbox" checked={draft.useKatch} onChange={(e) => setDraft({ ...draft, useKatch: e.target.checked })} />
                <span>{t('useKatch')}</span>
              </label>
              <div className="row" style={{ gap: 8, marginTop: 8 }}>
                <button className="btn ghost" type="button" onClick={reset}>{t('resetDefaults')}</button>
                <button className="btn" style={{ flex: 1 }} type="button" onClick={saveCalc}>{t('save')}</button>
              </div>
            </div>
          )}
        </Card>
      )}
    </>
  )
}
