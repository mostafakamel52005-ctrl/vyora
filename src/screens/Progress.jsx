import React from 'react'
import Reports from './Reports.jsx'
import { BmiHistory, Measurements, WaterWeek } from './Measures.jsx'
import { Card, CardHead, Stat } from '../components/ui.jsx'
import { lastNDates, num, shiftISO, sum, todayISO } from '../lib/calc.js'

function weekday(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number)
  try {
    return new Date(y, m - 1, d).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'narrow' })
  } catch {
    return ''
  }
}

function WeightChart({ series }) {
  const w = 320
  const h = 132
  const px = 12
  const py = 16
  const vals = series.map((s) => s.v)
  let min = Math.min(...vals)
  let max = Math.max(...vals)
  if (max - min < 1) {
    const mid = (max + min) / 2
    min = mid - 0.5
    max = mid + 0.5
  }
  const x = (i) => (series.length === 1 ? w / 2 : px + (i / (series.length - 1)) * (w - px * 2))
  const y = (v) => h - py - ((v - min) / (max - min)) * (h - py * 2)
  const line = series.map((s, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(s.v).toFixed(1)}`).join(' ')
  const area = `${line} L ${x(series.length - 1).toFixed(1)} ${h - py} L ${x(0).toFixed(1)} ${h - py} Z`
  const last = series[series.length - 1]

  return (
    <svg className="chart" viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3DDCFF" />
          <stop offset="100%" stopColor="#C6FF3D" />
        </linearGradient>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(198,255,61,.28)" />
          <stop offset="100%" stopColor="rgba(198,255,61,0)" />
        </linearGradient>
      </defs>
      <line className="axis" x1={px} x2={w - px} y1={h - py} y2={h - py} />
      <path d={area} fill="url(#areaGrad)" stroke="none" />
      <path className="line" d={line} />
      {series.map((s, i) => (
        <circle key={s.date} className="dot" cx={x(i)} cy={y(s.v)} r={i === series.length - 1 ? 4.5 : 2.5} />
      ))}
      <text className="tick" x={x(series.length - 1)} y={Math.max(10, y(last.v) - 10)} textAnchor="middle" fill="#C6FF3D">
        {last.v}
      </text>
    </svg>
  )
}

function CalorieBars({ series, target, lang }) {
  const w = 320
  const h = 124
  const px = 6
  const py = 20
  const max = Math.max(target, ...series.map((s) => s.v), 1) * 1.12
  const bw = (w - px * 2) / series.length
  const yT = h - py - (target / max) * (h - py * 2)
  return (
    <svg className="chart" viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C6FF3D" />
          <stop offset="100%" stopColor="#3DDCFF" />
        </linearGradient>
      </defs>
      <line className="target" x1={px} x2={w - px} y1={yT} y2={yT} />
      {series.map((s, i) => {
        const bh = Math.max(2, (s.v / max) * (h - py * 2))
        return (
          <rect
            key={s.date}
            className="barrect"
            x={px + i * bw + bw * 0.2}
            y={h - py - bh}
            width={bw * 0.6}
            height={bh}
            rx={3}
            opacity={s.v ? 1 : 0.25}
          />
        )
      })}
      {series.map((s, i) => (
        <text key={'l' + s.date} className="tick" x={px + i * bw + bw / 2} y={h - 5} textAnchor="middle">
          {weekday(s.date, lang)}
        </text>
      ))}
    </svg>
  )
}

export default function Progress({ t, lang, days, foods, workouts, targets, profile, onSaveDayOn }) {
  const dates30 = lastNDates(30)
  const dates7 = lastNDates(7)

  const kcalByDate = {}
  for (const f of foods) kcalByDate[f.date] = (kcalByDate[f.date] || 0) + num(f.kcal)

  const weights = dates30
    .map((d) => ({ date: d, v: num(days[d] && days[d].weight_kg) }))
    .filter((x) => x.v > 0)

  const calSeries = dates7.map((d) => ({ date: d, v: Math.round(kcalByDate[d] || 0) }))

  const sleepVals = dates7.map((d) => num(days[d] && days[d].sleep_h)).filter((v) => v > 0)
  const stepVals = dates7.map((d) => num(days[d] && days[d].steps)).filter((v) => v > 0)
  const workoutCount = workouts.filter((w) => dates7.includes(w.date)).length

  const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0)

  // streak: consecutive days (ending today) with anything logged
  let streak = 0
  let cursor = todayISO()
  for (let i = 0; i < 400; i++) {
    const d = days[cursor]
    const anyDay =
      d &&
      (num(d.weight_kg) || num(d.sleep_h) || num(d.resting_hr) || num(d.steps) || num(d.burned_kcal) || num(d.water_ml))
    if (anyDay || kcalByDate[cursor] > 0) {
      streak++
      cursor = shiftISO(cursor, -1)
    } else break
  }

  const first = weights[0]
  const last = weights[weights.length - 1]
  const delta = first && last && weights.length > 1 ? (last.v - first.v).toFixed(1) : null

  const hasAnything = weights.length > 0 || foods.length > 0 || Object.keys(days).length > 0

  return (
    <>
      <div className="grid2" style={{ marginBottom: 12 }}>
        <Stat icon="moon" label={t('avgSleep')} value={sleepVals.length ? avg(sleepVals).toFixed(1) : '—'} unit={sleepVals.length ? t('hrs') : ''} color="#8B7DFF" />
        <Stat icon="steps" label={t('avgSteps')} value={stepVals.length ? Math.round(avg(stepVals)).toLocaleString('en-US') : '—'} color="#3DDCFF" />
        <Stat icon="dumbbell" label={t('workoutsWeek')} value={workoutCount} color="#C6FF3D" />
        <Stat icon="flame" label={t('streak')} value={streak} color="#FF8A3D" />
      </div>

      {!hasAnything ? (
        <Card>
          <div className="empty">{t('noData')}</div>
        </Card>
      ) : null}

      <Card>
        <CardHead
          icon="scale"
          title={t('weightTrend')}
          right={
            last ? (
              <span className="num" style={{ fontSize: 15 }}>
                {last.v} {t('kg')}
                {delta !== null ? (
                  <span style={{ color: delta <= 0 ? 'var(--lime)' : 'var(--orange)', marginInlineStart: 8 }}>
                    {delta > 0 ? '+' : ''}
                    {delta}
                  </span>
                ) : null}
              </span>
            ) : null
          }
        />
        {weights.length >= 2 ? (
          <>
            <WeightChart series={weights} />
            <div className="row-between muted" style={{ marginTop: 4 }}>
              <span>{t('last30')}</span>
              <span>
                {weights[0].date} → {weights[weights.length - 1].date}
              </span>
            </div>
          </>
        ) : (
          <div className="empty">{t('noData')}</div>
        )}
      </Card>

      <Card>
        <CardHead
          icon="flame"
          title={t('calories7')}
          right={<span className="muted">{t('targetLine')} {targets.kcal}</span>}
        />
        {calSeries.some((s) => s.v > 0) ? (
          <CalorieBars series={calSeries} target={targets.kcal} lang={lang} />
        ) : (
          <div className="empty">{t('noData')}</div>
        )}
      </Card>
      <Reports lang={lang} days={days} foods={foods} targets={targets} />
      <WaterWeek t={t} days={days} goal={targets.water} />
      <BmiHistory t={t} days={days} heightCm={num(profile.height_cm)} />
      <Measurements t={t} days={days} onSaveDayOn={onSaveDayOn} />
    </>
  )
}
