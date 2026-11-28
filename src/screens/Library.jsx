import React, { useMemo, useState } from 'react'
import { Card, Segmented } from '../components/ui.jsx'
import { EXERCISES, MUSCLES, EQUIP, burn } from '../lib/exercises.js'
import { FOODS } from '../lib/foods.js'
import { BODY } from '../lib/body.js'
import { norm } from '../lib/foods.js'

export default function Library({ lang, profile }) {
  const ar = lang === 'ar'
  const i = ar ? 0 : 1
  const [tab, setTab] = useState('ex')
  const [q, setQ] = useState('')
  const [m, setM] = useState('all')
  const [open, setOpen] = useState(null)
  const kg = Number(profile.weight_kg) || 70
  const nq = norm(q)

  const ex = useMemo(
    () => EXERCISES.filter((e) => (m === 'all' || e.m === m) && (!nq || norm(e.ar + ' ' + e.en).includes(nq))),
    [m, nq]
  )
  const foods = useMemo(() => FOODS.filter((f) => !nq || norm(f.aliases.join(' ') + ' ' + f.sAr + ' ' + f.sEn).includes(nq)), [nq])
  const body = useMemo(() => BODY.filter((b) => !nq || norm(b[1].join(' ') + b[2] + b[3]).includes(nq)), [nq])

  return (
    <>
      <Segmented
        value={tab}
        onChange={(v) => { setTab(v); setQ(''); setOpen(null) }}
        options={[
          { value: 'ex', label: ar ? `التمارين (${EXERCISES.length})` : `Exercises (${EXERCISES.length})` },
          { value: 'food', label: ar ? `الأكل (${FOODS.length})` : `Foods (${FOODS.length})` },
          { value: 'body', label: ar ? 'الجسم' : 'Body' }
        ]}
      />
      <div style={{ height: 10 }} />
      <input className="ta" style={{ minHeight: 0, height: 44 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? 'ابحث...' : 'Search...'} />

      {tab === 'ex' ? (
        <>
          <div className="chips-row" style={{ marginTop: 10 }}>
            {['all', ...Object.keys(MUSCLES)].map((k) => (
              <button key={k} type="button" className={'chip-q' + (m === k ? ' on' : '')} onClick={() => setM(k)}>
                {k === 'all' ? (ar ? 'الكل' : 'All') : MUSCLES[k][i]}
              </button>
            ))}
          </div>
          <Card>
            {ex.map((e) => (
              <div key={e.id} className="res-row" style={{ display: 'block' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setOpen(open === e.id ? null : e.id)}>
                  <div>
                    <div className="li-main">{ar ? e.ar : e.en}</div>
                    <div className="li-sub">{MUSCLES[e.m][i]} · {EQUIP[e.eq][i]}</div>
                  </div>
                  <span className="li-sub">{open === e.id ? '−' : '+'}</span>
                </div>
                {open === e.id ? (
                  <div className="tip" style={{ color: 'var(--txt)' }}>
                    {ar ? e.cueAr : e.cueEn}
                    <div className="li-sub" style={{ marginTop: 4 }}>
                      {ar ? 'حرق تقريبي لـ 30 دقيقة' : 'Approx. burn per 30 min'}: {burn(e.met, kg, 30)} {ar ? 'سعرة' : 'kcal'}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
            {ex.length === 0 ? <div className="empty">{ar ? 'مفيش نتائج' : 'No results'}</div> : null}
          </Card>
        </>
      ) : null}

      {tab === 'food' ? (
        <Card style={{ marginTop: 10 }}>
          {foods.map((f) => (
            <div key={f.key} className="res-row">
              <div>
                <div className="li-main">{ar ? f.sAr : f.sEn}</div>
                <div className="li-sub">P {f.p} · C {f.c} · F {f.f} · ~{f.g}g</div>
              </div>
              <b className="num" style={{ color: 'var(--lime)' }}>{f.kcal}</b>
            </div>
          ))}
        </Card>
      ) : null}

      {tab === 'body' ? (
        <Card style={{ marginTop: 10 }}>
          {body.map((b) => (
            <div key={b[0]} className="res-row" style={{ display: 'block' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setOpen(open === b[0] ? null : b[0])}>
                <div className="li-main">{ar ? b[2] : b[3]}</div>
                <span className="li-sub">{open === b[0] ? '−' : '+'}</span>
              </div>
              {open === b[0] ? <div className="tip" style={{ color: 'var(--txt)' }}>{ar ? b[4] : b[5]}</div> : null}
            </div>
          ))}
        </Card>
      ) : null}
    </>
  )
}
