import React, { useState } from 'react'
import { Card, CardHead, Icon } from './ui.jsx'
import { parseMeal, itemMacros, byKey } from '../lib/foods.js'
import { estimateFoods } from '../lib/estimate.js'

export default function SmartLog({ lang, onAddFood }) {
  const ar = lang === 'ar'
  const [text, setText] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)

  const analyze = async () => {
    if (!text.trim() || busy) return
    const parsed = parseMeal(text, lang)
    let items = [...parsed.items]
    const notFood = []
    let offline = false
    if (parsed.unknown.length) {
      setBusy(true)
      setRes({ items, unknown: [], notFood, pending: true })
      // the local parser could not resolve everything: estimate the whole text in one go
      const est = await estimateFoods(text, lang)
      setBusy(false)
      if (est) {
        items = []
        for (const e of est) {
          if (e.edible === false) notFood.push({ name: e.name, note: e.note })
          else items.push({ est: true, ai: true, name: e.name + (e.serving ? ' (' + e.serving + ')' : ''), mult: 1, kcal: e.kcal, protein_g: e.protein_g, carbs_g: e.carbs_g, fat_g: e.fat_g })
        }
      } else {
        // Service unavailable: let the user enter calories themselves instead of dropping the food.
        offline = true
        for (const u of parsed.unknown) items.push({ est: true, manual: true, name: u, mult: 1, kcal: '', protein_g: 0, carbs_g: 0, fat_g: 0 })
      }
    }
    setRes({ items, unknown: [], notFood, offline, ai: items.some((i) => i.ai) })
  }
  const setKcal = (i, v) => setRes((r) => ({ ...r, items: r.items.map((it, j) => (j === i ? { ...it, kcal: v === '' ? '' : Math.max(0, Number(v) || 0), manual: false, edited: true } : it)) }))
  const setMult = (i, d) =>
    setRes((r) => ({
      ...r,
      items: r.items.map((it, j) => (j === i ? { ...it, grams: null, desc: null, mult: Math.max(0.25, Math.round((it.mult + d) * 100) / 100) } : it))
    }))
  const remove = (i) => setRes((r) => ({ ...r, items: r.items.filter((_, j) => j !== i) }))

  const tot = (res?.items || []).reduce(
    (a, it) => {
      const m = itemMacros(it)
      return { kcal: a.kcal + m.kcal, p: a.p + m.protein_g, c: a.c + m.carbs_g, f: a.f + m.fat_g }
    },
    { kcal: 0, p: 0, c: 0, f: 0 }
  )

  const addAll = async () => {
    setBusy(true)
    for (const it of res.items) {
      const m = itemMacros(it)
      const label = it.est ? `${it.mult !== 1 ? it.mult + '× ' : ''}${it.name}${it.ai ? (ar ? ' (تقدير)' : ' (est.)') : ''}` : it.desc ? it.desc : it.grams ? `${it.name.split(' ').slice(-1)[0]} ${it.grams}g` : `${it.mult !== 1 ? it.mult + '× ' : ''}${it.name}`
      await onAddFood({ name: label, ...m })
    }
    setBusy(false)
    setText('')
    setRes(null)
  }

  return (
    <Card>
      <CardHead icon="flame" title={ar ? 'اكتب اللي كلته' : 'Type what you ate'} />
      <textarea
        className="ta"
        style={{ minHeight: 130 }}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={ar ? 'اكتب كل اللي كلته النهارده، مثال: 3 معالق فول + نص رغيف + 3 بيض وطبق رز وصدر فراخ 200 جرام' : 'everything you ate today, e.g. 3 eggs, baladi bread, 200g chicken breast, a cup of rice'}
      />
      <button className="btn block" style={{ marginTop: 10 }} type="button" onClick={analyze}>
        {busy ? '…' : ar ? 'احسب السعرات' : 'Calculate calories'}
      </button>

      {res ? (
        <div style={{ marginTop: 12 }}>
          {res.pending ? <div className="tip">{ar ? 'بقدّر السعرات للأكل اللي مش في قاعدة البيانات...' : 'Estimating foods that are not in the database...'}</div> : null}
          {(res.notFood || []).map((n, i) => (
            <div key={i} className="tip" style={{ color: 'var(--orange)' }}>
              <b>{n.name}</b>: {n.note || (ar ? 'ده مش أكل، فمش هحسب له سعرات.' : 'This is not food, so I will not count calories for it.')}
            </div>
          ))}
          {res.offline ? <div className="tip" style={{ color: 'var(--orange)' }}>{ar ? 'التقدير الذكي مش متاح دلوقتي. اكتب السعرات بنفسك للأكل ده وهنضيفه.' : 'Smart estimate is unavailable right now. Enter the calories yourself and we will add it.'}</div> : null}
          {res.unknown && res.unknown.length ? (
            <div className="tip" style={{ color: 'var(--orange)' }}>
              {ar ? 'ملقيتش: ' : "Couldn't find: "}
              {res.unknown.join('، ')} {ar ? '— ضيفهم يدوي من تبويب سجّل.' : '— add them manually in the Log tab.'}
            </div>
          ) : null}
          {res.items.length ? (
            <>
              <div className="tot-box" style={{ textAlign: 'center', padding: '12px 0 4px' }}>
                <div className="li-sub">{ar ? 'إجمالي اللي كلته' : 'Total eaten'}</div>
                <div className="num" style={{ fontSize: 44, fontWeight: 800, color: 'var(--lime)', lineHeight: 1.1 }}>{Math.round(tot.kcal)}</div>
                <div className="li-sub">{ar ? 'سعرة حرارية' : 'kcal'}{res.ai ? (ar ? ' · تقدير' : ' · estimate') : ''}</div>
                <div className="macro-line">
                  {ar ? 'بروتين' : 'Protein'} {Math.round(tot.p)}g · {ar ? 'كارب' : 'Carbs'} {Math.round(tot.c)}g · {ar ? 'دهون' : 'Fat'} {Math.round(tot.f)}g
                </div>
              </div>
              <details style={{ marginTop: 10 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{ar ? `التفاصيل (${res.items.length})` : `Details (${res.items.length})`}</summary>
          {res.items.map((it, i) => {
              const m = itemMacros(it)
              return (
                <div className="res-row" key={i}>
                  <div>
                    <div className="li-main">{it.desc ? it.desc : it.grams && !it.est ? `${ar ? byKey[it.key].aliases[0] : byKey[it.key].sEn} · ${it.grams}g` : it.name}{it.ai ? <span className="li-sub"> · {ar ? 'تقدير' : 'estimate'}</span> : null}</div>
                    {it.est && (it.manual || it.edited) ? (
                      <div className="li-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input className="set-in" style={{ width: 80, height: 32 }} inputMode="decimal" value={it.kcal} placeholder={ar ? 'سعرات' : 'kcal'} onChange={(e) => setKcal(i, e.target.value)} />
                        {ar ? 'سعرة (انت اللي كتبتها)' : 'kcal (entered by you)'}
                      </div>
                    ) : (
                      <div className="li-sub">
                        {m.kcal} {ar ? 'سعرة' : 'kcal'} · P {m.protein_g} · C {m.carbs_g} · F {m.fat_g}
                        {it.ai ? <button type="button" className="btn ghost small" style={{ marginInlineStart: 8, padding: '2px 8px' }} onClick={() => setKcal(i, it.kcal)}>{ar ? 'عدّل' : 'Edit'}</button> : null}
                      </div>
                    )}
                  </div>
                  <div className="qty">
                    {!it.grams ? (
                      <>
                        <button type="button" onClick={() => setMult(i, -0.5)}>−</button>
                        <b className="num">{it.mult}</b>
                        <button type="button" onClick={() => setMult(i, 0.5)}>+</button>
                      </>
                    ) : null}
                    <button type="button" onClick={() => remove(i)} aria-label="remove">
                      <Icon name="close" size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
                </details>
              <button className="btn block" style={{ marginTop: 10 }} type="button" disabled={busy || res.items.some((it) => it.est && it.kcal === '')} onClick={addAll}>
                {ar ? 'ضيفهم ليومي' : 'Add to my day'}
              </button>
            </>
          ) : null}
          <div className="tip">{ar ? 'أرقام تقديرية للحصة المعتادة. الأكل اللي مكتوب جنبه "تقدير" مش من القاعدة المؤكدة. عدّل الكمية بـ + و −.' : 'Estimates for typical servings. Items marked "estimate" are not from the verified database. Adjust with + and −.'}</div>
        </div>
      ) : null}
    </Card>
  )
}
