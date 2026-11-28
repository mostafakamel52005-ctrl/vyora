import React, { useMemo } from 'react'
import { Card, CardHead } from '../components/ui.jsx'
import { EXERCISES } from '../lib/exercises.js'
import { num, shiftISO, todayISO } from '../lib/calc.js'
import { readStore } from '../lib/store2.js'
import { CARDIO } from './Workout.jsx'

const inRange = (d, a, b) => d >= a && d <= b
const avg = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)
const epley = (kg, reps) => num(kg) * (1 + num(reps) / 30)

function windowStats({ from, to, days, foods, sessions, cardio, targets }) {
  const f = foods.filter((x) => inRange(x.date, from, to))
  const byDay = {}
  f.forEach((x) => { byDay[x.date] = byDay[x.date] || { kcal: 0, p: 0 }; byDay[x.date].kcal += num(x.kcal); byDay[x.date].p += num(x.protein_g) })
  const logged = Object.values(byDay)
  const s = sessions.filter((x) => inRange(x.date, from, to))
  const c = cardio.filter((x) => inRange(x.date, from, to))
  const dayRows = Object.values(days).filter((d) => inRange(d.date, from, to))
  const weights = dayRows.filter((d) => num(d.weight_kg) > 0).sort((a, b) => (a.date < b.date ? -1 : 1))
  return {
    loggedDays: logged.length,
    avgKcal: Math.round(avg(logged.map((d) => d.kcal))),
    avgProtein: Math.round(avg(logged.map((d) => d.p))),
    proteinDays: logged.filter((d) => d.p >= targets.protein * 0.9).length,
    sessions: s.length,
    volume: s.reduce((v, x) => v + num(x.volume), 0),
    cardioMin: Math.round(c.reduce((v, x) => v + num(x.minutes), 0)),
    waterAvg: Math.round(avg(dayRows.filter((d) => num(d.water_ml) > 0).map((d) => num(d.water_ml)))),
    weightDelta: weights.length >= 2 ? Math.round((num(weights[weights.length - 1].weight_kg) - num(weights[0].weight_kg)) * 10) / 10 : null
  }
}

function Delta({ cur, prev, good = 'up', unit = '' }) {
  if (!prev && !cur) return <span className="li-sub">—</span>
  const d = Math.round((cur - prev) * 10) / 10
  if (!d) return <span className="li-sub">=</span>
  const ok = good === 'up' ? d > 0 : d < 0
  return <span dir="ltr" style={{ color: ok ? 'var(--lime)' : 'var(--orange)', fontSize: 12 }}>{d > 0 ? '+' : ''}{d}{unit}</span>
}

export default function Reports({ lang, days, foods, targets }) {
  const ar = lang === 'ar'
  const data = useMemo(() => {
    const sessions = readStore('sessions', [])
    const cardio = readStore('cardio', [])
    const end = todayISO()
    const cur = windowStats({ from: shiftISO(end, -6), to: end, days, foods, sessions, cardio, targets })
    const prev = windowStats({ from: shiftISO(end, -13), to: shiftISO(end, -7), days, foods, sessions, cardio, targets })
    // weekly volume, last 6 weeks (oldest first)
    const weeks = [5, 4, 3, 2, 1, 0].map((w) => {
      const to = shiftISO(end, -7 * w); const from = shiftISO(to, -6)
      const s = sessions.filter((x) => inRange(x.date, from, to))
      return { label: to.slice(5), volume: s.reduce((v, x) => v + num(x.volume), 0), count: s.length }
    })
    // personal records by estimated 1RM
    const best = {}
    sessions.forEach((s) => s.exercises.forEach((e) => e.sets.forEach((x) => {
      if (!(num(x.kg) > 0 && num(x.reps) > 0)) return
      const v = epley(x.kg, x.reps)
      if (!best[e.exId] || v > best[e.exId].v) best[e.exId] = { v, kg: x.kg, reps: x.reps, date: s.date }
    })))
    const prs = Object.entries(best).sort((a, b) => b[1].v - a[1].v).slice(0, 5)
    const cardioTotals = CARDIO.map((c) => ({ c, min: cardio.filter((x) => x.type === c.id).reduce((v, x) => v + num(x.minutes), 0) })).filter((x) => x.min > 0).sort((a, b) => b.min - a.min).slice(0, 4)
    return { cur, prev, weeks, prs, cardioTotals, hasAny: sessions.length + cardio.length > 0 }
  }, [days, foods, targets])

  const { cur, prev, weeks, prs, cardioTotals } = data
  const maxV = Math.max(1, ...weeks.map((w) => w.volume))
  const rows = [
    [ar ? 'أيام تسجيل الأكل' : 'Days food logged', cur.loggedDays, prev.loggedDays, 'up', ''],
    [ar ? 'متوسط السعرات' : 'Avg calories', cur.avgKcal, prev.avgKcal, null, ''],
    [ar ? 'متوسط البروتين (جم)' : 'Avg protein (g)', cur.avgProtein, prev.avgProtein, 'up', ''],
    [ar ? 'أيام تحقيق البروتين' : 'Protein target days', cur.proteinDays, prev.proteinDays, 'up', ''],
    [ar ? 'تمارين' : 'Workouts', cur.sessions, prev.sessions, 'up', ''],
    [ar ? 'حجم التمرين' : 'Training volume', Math.round(cur.volume), Math.round(prev.volume), 'up', ''],
    [ar ? 'دقائق كارديو' : 'Cardio minutes', cur.cardioMin, prev.cardioMin, 'up', ''],
    [ar ? 'متوسط المياه (مل)' : 'Avg water (ml)', cur.waterAvg, prev.waterAvg, 'up', '']
  ]
  return (
    <>
      <Card>
        <CardHead icon="flame" title={ar ? 'التقرير الأسبوعي' : 'Weekly report'} right={<span className="muted">{ar ? 'آخر 7 أيام مقابل اللي قبلها' : 'last 7 days vs previous'}</span>} />
        {rows.map(([l, c, p, good, u]) => (
          <div key={l} className="res-row">
            <span className="li-main">{l}</span>
            <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><b className="num">{c}</b>{good ? <Delta cur={c} prev={p} good={good} unit={u} /> : <span className="li-sub">{ar ? 'الهدف' : 'target'} {targets.kcal}</span>}</span>
          </div>
        ))}
        <div className="res-row">
          <span className="li-main">{ar ? 'تغير الوزن' : 'Weight change'}</span>
          <b className="num">{cur.weightDelta === null ? '—' : `${cur.weightDelta > 0 ? '+' : ''}${cur.weightDelta} kg`}</b>
        </div>
        <div className="li-sub" style={{ marginTop: 8 }}>{ar ? 'الأرقام من اللي سجلته بس. الأيام الفاضية مش بتتحسب. ده مش نصيحة طبية.' : 'Numbers come only from what you logged. Empty days are not counted. This is not medical advice.'}</div>
      </Card>
      <Card>
        <CardHead icon="dumbbell" title={ar ? 'تحليلات التمرين' : 'Workout analytics'} right={<span className="muted">{ar ? 'حجم أسبوعي (6 أسابيع)' : 'weekly volume (6 wks)'}</span>} />
        {data.hasAny ? (
          <>
            <svg className="chart" viewBox="0 0 320 110">
              {weeks.map((w, i) => {
                const bh = Math.max(w.volume ? 3 : 1, (w.volume / maxV) * 70)
                const x = 10 + i * 52
                return (
                  <g key={i}>
                    <rect x={x} y={85 - bh} width="36" height={bh} rx="6" fill="var(--lime)" opacity={w.volume ? 1 : 0.25} />
                    <text className="tick" x={x + 18} y="100" textAnchor="middle">{w.label}</text>
                    {w.count ? <text className="tick" x={x + 18} y={80 - bh} textAnchor="middle">{w.count}</text> : null}
                  </g>
                )
              })}
            </svg>
            <div className="li-sub">{ar ? 'الرقم فوق العمود = عدد التمارين' : 'Number above a bar = workouts that week'}</div>
          </>
        ) : <div className="empty">{ar ? 'خلّص تمرين أو كارديو وهتظهر التحليلات هنا.' : 'Finish a workout or cardio session and analytics show up here.'}</div>}
        {prs.length ? (
          <>
            <div className="li-main" style={{ margin: '12px 0 4px' }}>{ar ? 'أفضل أرقامك' : 'Personal records'}</div>
            {prs.map(([id, b]) => (
              <div key={id} className="res-row"><span className="li-main">{ar ? EXERCISES[id].ar : EXERCISES[id].en}</span><span className="num">{b.kg} × {b.reps} <span className="li-sub">({b.date})</span></span></div>
            ))}
          </>
        ) : null}
        {cardioTotals.length ? (
          <>
            <div className="li-main" style={{ margin: '12px 0 4px' }}>{ar ? 'الكارديو (إجمالي دقايق)' : 'Cardio (total minutes)'}</div>
            {cardioTotals.map(({ c, min }) => <div key={c.id} className="res-row"><span className="li-main">{ar ? c.ar : c.en}</span><b className="num">{Math.round(min)}</b></div>)}
          </>
        ) : null}
      </Card>
    </>
  )
}
