import React, { useState } from 'react'
import { Card, CardHead, Field } from '../components/ui.jsx'
import { lastNDates, num, todayISO } from '../lib/calc.js'
import { bmi, bmiClass } from '../lib/engine.js'

const KEYS = ['waist', 'chest', 'neck', 'arms', 'forearms', 'hips', 'thighs', 'calves']

function Spark({ series }) {
  if (series.length < 2) return null
  const w = 120, h = 34
  const vals = series.map((s) => s.v)
  const min = Math.min(...vals), max = Math.max(...vals)
  const span = max - min || 1
  const pts = series.map((s, i) => `${(i / (series.length - 1)) * w},${h - 4 - ((s.v - min) / span) * (h - 8)}`).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ direction: 'ltr' }}>
      <polyline points={pts} fill="none" stroke="var(--lime)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function Measurements({ t, days, onSaveDayOn }) {
  const [vals, setVals] = useState({})
  const [customName, setCustomName] = useState('')
  const dates = Object.keys(days).filter((d) => days[d] && days[d].measures).sort()
  const seriesOf = (k) => dates.map((d) => ({ date: d, v: num(days[d].measures[k]) })).filter((x) => x.v > 0)
  const allKeys = [...KEYS, ...Array.from(new Set(dates.flatMap((d) => Object.keys(days[d].measures)))).filter((k) => !KEYS.includes(k))]

  const save = async (e) => {
    e.preventDefault()
    const clean = {}
    for (const [k, v] of Object.entries(vals)) if (num(v) > 0 && num(v) < 400) clean[k] = num(v)
    if (customName.trim() && num(vals.__custom) > 0) { clean[customName.trim().slice(0, 24)] = num(vals.__custom) }
    delete clean.__custom
    if (!Object.keys(clean).length) return
    const today = todayISO()
    await onSaveDayOn(today, { measures: { ...((days[today] && days[today].measures) || {}), ...clean } })
    setVals({})
    setCustomName('')
  }

  return (
    <Card>
      <CardHead icon="scale" title={t('measTitle')} />
      {allKeys.some((k) => seriesOf(k).length) ? (
        <div style={{ marginBottom: 10 }}>
          {allKeys.map((k) => {
            const s = seriesOf(k)
            if (!s.length) return null
            const last = s[s.length - 1]
            const d = s.length > 1 ? Math.round((last.v - s[0].v) * 10) / 10 : null
            return (
              <div className="kv" key={k}>
                <span>{t(k) === k ? k : t(k)}</span>
                <span className="row" style={{ gap: 10, alignItems: 'center' }}>
                  <Spark series={s} />
                  <b className="num">{last.v}</b>
                  {d !== null && <small className="muted num">{d > 0 ? '+' : ''}{d}</small>}
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="empty">{t('noData')}</div>
      )}
      <form onSubmit={save}>
        <div className="grid2">
          {KEYS.map((k) => (
            <Field key={k} label={`${t(k)} (${t('cm')})`}>
              <input type="number" inputMode="decimal" step="0.1" value={vals[k] ?? ''} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
            </Field>
          ))}
          <Field label={t('custom')}><input value={customName} maxLength={24} onChange={(e) => setCustomName(e.target.value)} /></Field>
          <Field label={`${t('cm')}`}><input type="number" inputMode="decimal" step="0.1" value={vals.__custom ?? ''} onChange={(e) => setVals({ ...vals, __custom: e.target.value })} /></Field>
        </div>
        <button className="btn block" type="submit">{t('measSave')}</button>
      </form>
    </Card>
  )
}

export function BmiHistory({ t, days, heightCm }) {
  const rows = Object.keys(days).sort().map((d) => ({ date: d, w: num(days[d].weight_kg) })).filter((x) => x.w > 0).slice(-6).reverse()
  return (
    <Card>
      <CardHead icon="chart" title={t('bmiHistory')} />
      {rows.length === 0 ? (
        <div className="empty">{t('noData')}</div>
      ) : (
        rows.map((r) => {
          const b = bmi(r.w, heightCm)
          return (
            <div className="kv" key={r.date}>
              <span className="num">{r.date}</span>
              <b className="num">{b.toFixed(1)} <small className="muted">{t('bc_' + bmiClass(b))}</small></b>
            </div>
          )
        })
      )}
      <p className="foot-note" style={{ textAlign: 'start' }}>{t('bmiNote')}</p>
    </Card>
  )
}

export function WaterWeek({ t, days, goal }) {
  const ds = lastNDates(7)
  const vals = ds.map((d) => num(days[d] && days[d].water_ml))
  const max = Math.max(goal, ...vals, 1)
  return (
    <Card>
      <CardHead icon="drop" title={t('waterWeek')} right={<span className="muted">{(goal / 1000).toFixed(1)} {t('L')}</span>} />
      {vals.some((v) => v > 0) ? (
        <div className="hist">
          {ds.map((d, i) => (
            <div key={d}>
              <i style={{ height: Math.max(3, (vals[i] / max) * 56) + 'px', opacity: vals[i] >= goal ? 1 : 0.6 }} />
              <span className="num">{d.slice(8)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">{t('noData')}</div>
      )}
    </Card>
  )
}
