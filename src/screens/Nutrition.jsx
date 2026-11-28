import React, { useMemo, useState } from 'react'
import LogScreen from './LogScreen.jsx'
import { Card, CardHead, Field, Icon, Segmented, Sheet } from '../components/ui.jsx'
import { FOODS, norm } from '../lib/foods.js'
import { num } from '../lib/calc.js'
import { uid, useStore } from '../lib/store2.js'
import { estimateFoods } from '../lib/estimate.js'

const r1 = (n) => Math.round(n * 10) / 10

/** Unified food item: built-in or custom. Values are per one serving. */
function allFoods(custom, ar) {
  const base = FOODS.map((f) => ({
    id: 'b:' + f.key,
    name: ar ? f.aliases[0] : f.sEn,
    serving: ar ? f.sAr : f.sEn,
    kcal: f.kcal, p: f.p, c: f.c, f: f.f,
    search: norm(f.aliases.join(' ') + ' ' + f.sAr + ' ' + f.sEn)
  }))
  const mine = custom.map((f) => ({
    id: 'c:' + f.id, custom: true, rawId: f.id,
    name: f.name, serving: f.serving || (ar ? 'حصة' : 'serving'),
    kcal: f.kcal, p: f.protein_g, c: f.carbs_g, f: f.fat_g,
    search: norm(f.name)
  }))
  return [...mine, ...base]
}

function Stepper({ value, onChange, step = 0.5, min = 0.5 }) {
  return (
    <div className="stepper" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button type="button" className="btn ghost small" onClick={() => onChange(Math.max(min, r1(value - step)))}>−</button>
      <b className="num" style={{ minWidth: 40, textAlign: 'center', fontSize: 18 }}>{value}</b>
      <button type="button" className="btn ghost small" onClick={() => onChange(r1(value + step))}>+</button>
    </div>
  )
}

function FoodSheet({ ar, food, onClose, onAdd }) {
  const [qty, setQty] = useState(1)
  const m = { kcal: Math.round(food.kcal * qty), p: r1(food.p * qty), c: r1(food.c * qty), f: r1(food.f * qty) }
  return (
    <Sheet title={food.name} onClose={onClose} closeLabel={ar ? 'إغلاق' : 'Close'}>
      <div className="li-sub" style={{ marginBottom: 10 }}>{ar ? 'الحصة: ' : 'Serving: '}{food.serving}</div>
      <div className="row-between" style={{ marginBottom: 12 }}>
        <span>{ar ? 'عدد الحصص' : 'Servings'}</span>
        <Stepper value={qty} onChange={setQty} />
      </div>
      <div className="grid2" style={{ marginBottom: 12 }}>
        <div><b className="num">{m.kcal}</b> <span className="li-sub">{ar ? 'سعرة' : 'kcal'}</span></div>
        <div className="li-sub">P {m.p} · C {m.c} · F {m.f}</div>
      </div>
      <button className="btn block" type="button" onClick={() => { onAdd({ name: food.name + (qty !== 1 ? ' ×' + qty : ''), kcal: m.kcal, protein_g: m.p, carbs_g: m.c, fat_g: m.f }); onClose() }}>
        {ar ? 'أضف لليوم' : 'Add to today'}
      </button>
    </Sheet>
  )
}

function CustomFoodSheet({ ar, onClose, onSave }) {
  const [f, setF] = useState({ name: '', serving: '', kcal: '', protein_g: '', carbs_g: '', fat_g: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const ok = f.name.trim() && num(f.kcal) >= 0 && f.kcal !== ''
  return (
    <Sheet title={ar ? 'أكلة مخصصة' : 'Custom food'} onClose={onClose} closeLabel={ar ? 'إغلاق' : 'Close'}>
      <form onSubmit={(e) => { e.preventDefault(); if (!ok) return; onSave({ id: uid(), name: f.name.trim(), serving: f.serving.trim(), kcal: Math.round(num(f.kcal)), protein_g: num(f.protein_g), carbs_g: num(f.carbs_g), fat_g: num(f.fat_g) }); onClose() }}>
        <Field label={ar ? 'الاسم' : 'Name'}><input value={f.name} onChange={set('name')} autoFocus /></Field>
        <Field label={ar ? 'الحصة (مثلا: طبق، 100 جم)' : 'Serving (e.g. plate, 100 g)'}><input value={f.serving} onChange={set('serving')} /></Field>
        <div className="grid2">
          <Field label={ar ? 'سعرات' : 'kcal'}><input inputMode="decimal" value={f.kcal} onChange={set('kcal')} /></Field>
          <Field label={ar ? 'بروتين (جم)' : 'Protein (g)'}><input inputMode="decimal" value={f.protein_g} onChange={set('protein_g')} /></Field>
          <Field label={ar ? 'كارب (جم)' : 'Carbs (g)'}><input inputMode="decimal" value={f.carbs_g} onChange={set('carbs_g')} /></Field>
          <Field label={ar ? 'دهون (جم)' : 'Fat (g)'}><input inputMode="decimal" value={f.fat_g} onChange={set('fat_g')} /></Field>
        </div>
        <button className="btn block" type="submit" disabled={!ok}>{ar ? 'احفظ' : 'Save'}</button>
      </form>
    </Sheet>
  )
}

function FoodBrowser({ ar, custom, setCustom, onAddFood }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [adding, setAdding] = useState(false)
  const [est, setEst] = useState({ state: 'idle', note: '' })
  const nq = norm(q)
  const list = useMemo(() => allFoods(custom, ar).filter((f) => !nq || f.search.includes(nq)), [custom, ar, nq])
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="ta" style={{ minHeight: 0, height: 44, flex: 1 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? 'ابحث عن أكلة...' : 'Search foods...'} />
        <button className="btn small" type="button" onClick={() => setAdding(true)}><Icon name="plus" size={16} /> {ar ? 'مخصص' : 'Custom'}</button>
      </div>
      {q.trim().length > 1 && list.length < 3 ? (
        <button className="btn ghost block" type="button" style={{ marginTop: 10 }} disabled={est.state === 'busy'} onClick={async () => {
          setEst({ state: 'busy', note: '' })
          const items = await estimateFoods(q.trim(), ar ? 'ar' : 'en')
          if (!items) { setEst({ state: 'idle', note: ar ? 'التقدير الذكي مش متاح دلوقتي. ضيفه كأكلة مخصصة.' : 'Smart estimate is unavailable. Add it as a custom food.' }); return }
          const it = items[0]
          if (it.edible === false) { setEst({ state: 'idle', note: it.note || (ar ? 'ده مش أكل.' : 'That is not food.') }); return }
          setEst({ state: 'idle', note: '' })
          setOpen({ id: 'e:' + uid(), name: it.name + (ar ? ' (تقدير)' : ' (estimate)'), serving: it.serving || (ar ? 'حصة' : 'serving'), kcal: it.kcal, p: it.protein_g, c: it.carbs_g, f: it.fat_g })
        }}>{est.state === 'busy' ? '…' : ar ? `قدّر سعرات "${q.trim()}" بالذكاء الاصطناعي` : `Estimate "${q.trim()}" with AI`}</button>
      ) : null}
      {est.note ? <div className="tip" style={{ color: 'var(--orange)' }}>{est.note}</div> : null}
      <Card>
        {list.length === 0 ? <div className="empty">{ar ? 'مفيش نتائج. ضيف أكلتك كأكلة مخصصة.' : 'No results. Add it as a custom food.'}</div> : null}
        {list.slice(0, 60).map((f) => (
          <div key={f.id} className="res-row" style={{ cursor: 'pointer' }} onClick={() => setOpen(f)}>
            <div>
              <div className="li-main">{f.name}{f.custom ? <span className="li-sub"> · {ar ? 'مخصص' : 'custom'}</span> : null}</div>
              <div className="li-sub">{f.serving} · P {r1(f.p)} C {r1(f.c)} F {r1(f.f)}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <b className="num">{Math.round(f.kcal)}</b>
              {f.custom ? (
                <button type="button" className="btn ghost small" aria-label="delete" onClick={(e) => { e.stopPropagation(); setCustom((s) => s.filter((x) => x.id !== f.rawId)) }}><Icon name="trash" size={14} /></button>
              ) : null}
            </div>
          </div>
        ))}
        {list.length > 60 ? <div className="li-sub" style={{ paddingTop: 8 }}>{ar ? 'اكتب في البحث لتضييق النتائج' : 'Type to narrow the results'}</div> : null}
      </Card>
      {open ? <FoodSheet ar={ar} food={open} onClose={() => setOpen(null)} onAdd={onAddFood} /> : null}
      {adding ? <CustomFoodSheet ar={ar} onClose={() => setAdding(false)} onSave={(f) => setCustom((s) => [f, ...s])} /> : null}
    </>
  )
}

function Recipes({ ar, custom, recipes, setRecipes, onAddFood }) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [servings, setServings] = useState(2)
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const nq = norm(q)
  const pool = useMemo(() => allFoods(custom, ar), [custom, ar])
  const hits = nq ? pool.filter((f) => f.search.includes(nq)).slice(0, 6) : []
  const tot = items.reduce((a, i) => ({ kcal: a.kcal + i.food.kcal * i.qty, p: a.p + i.food.p * i.qty, c: a.c + i.food.c * i.qty, f: a.f + i.food.f * i.qty }), { kcal: 0, p: 0, c: 0, f: 0 })
  const per = (k) => (servings > 0 ? tot[k] / servings : 0)
  const reset = () => { setCreating(false); setName(''); setServings(2); setItems([]); setQ('') }
  const save = () => {
    if (!name.trim() || !items.length) return
    setRecipes((s) => [{ id: uid(), name: name.trim(), servings, kcal: Math.round(per('kcal')), protein_g: r1(per('p')), carbs_g: r1(per('c')), fat_g: r1(per('f')), items: items.map((i) => ({ name: i.food.name, qty: i.qty })) }, ...s])
    reset()
  }
  return (
    <>
      <button className="btn block" type="button" onClick={() => setCreating(true)}><Icon name="plus" size={16} /> {ar ? 'وصفة جديدة' : 'New recipe'}</button>
      <div style={{ height: 10 }} />
      <Card>
        <CardHead icon="flame" title={ar ? 'وصفاتي' : 'My recipes'} />
        {recipes.length === 0 ? <div className="empty">{ar ? 'لسه معندكش وصفات. اعمل وصفة من مكونات المكتبة وهتتحسب سعراتها لكل حصة.' : 'No recipes yet. Build one from library foods and get per-serving macros.'}</div> : null}
        {recipes.map((r) => (
          <div key={r.id} className="res-row">
            <div>
              <div className="li-main">{r.name}</div>
              <div className="li-sub">{r.kcal} {ar ? 'سعرة / حصة' : 'kcal / serving'} · P {r.protein_g} C {r.carbs_g} F {r.fat_g} · {r.items.length} {ar ? 'مكونات' : 'items'}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn small" onClick={() => onAddFood({ name: r.name, kcal: r.kcal, protein_g: r.protein_g, carbs_g: r.carbs_g, fat_g: r.fat_g })}>{ar ? 'أضف حصة' : 'Add 1'}</button>
              <button type="button" className="btn ghost small" aria-label="delete" onClick={() => setRecipes((s) => s.filter((x) => x.id !== r.id))}><Icon name="trash" size={14} /></button>
            </div>
          </div>
        ))}
      </Card>
      {creating ? (
        <Sheet title={ar ? 'وصفة جديدة' : 'New recipe'} onClose={reset} closeLabel={ar ? 'إغلاق' : 'Close'}>
          <Field label={ar ? 'اسم الوصفة' : 'Recipe name'}><input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
          <div className="row-between" style={{ margin: '4px 0 10px' }}>
            <span>{ar ? 'عدد الحصص' : 'Servings'}</span>
            <Stepper value={servings} onChange={setServings} step={1} min={1} />
          </div>
          <input className="ta" style={{ minHeight: 0, height: 44 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? 'ابحث عن مكوّن...' : 'Search an ingredient...'} />
          {hits.map((f) => (
            <div key={f.id} className="res-row" style={{ cursor: 'pointer' }} onClick={() => { setItems((s) => [...s, { food: f, qty: 1 }]); setQ('') }}>
              <span className="li-main">{f.name}</span><span className="li-sub">{f.serving} · {Math.round(f.kcal)}</span>
            </div>
          ))}
          {items.map((i, idx) => (
            <div key={idx} className="res-row">
              <span className="li-main">{i.food.name}</span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Stepper value={i.qty} onChange={(v) => setItems((s) => s.map((x, j) => (j === idx ? { ...x, qty: v } : x)))} />
                <button type="button" className="btn ghost small" onClick={() => setItems((s) => s.filter((_, j) => j !== idx))}><Icon name="trash" size={14} /></button>
              </span>
            </div>
          ))}
          <div className="li-sub" style={{ margin: '10px 0' }}>
            {ar ? 'لكل حصة: ' : 'Per serving: '}<b className="num">{Math.round(per('kcal'))}</b> {ar ? 'سعرة' : 'kcal'} · P {r1(per('p'))} C {r1(per('c'))} F {r1(per('f'))}
          </div>
          <button className="btn block" type="button" disabled={!name.trim() || !items.length} onClick={save}>{ar ? 'احفظ الوصفة' : 'Save recipe'}</button>
        </Sheet>
      ) : null}
    </>
  )
}

export default function Nutrition(props) {
  const ar = props.lang === 'ar'
  const [sub, setSub] = useState('diary')
  const [custom, setCustom] = useStore('customFoods', [])
  const [recipes, setRecipes] = useStore('recipes', [])
  return (
    <>
      <Segmented
        value={sub}
        onChange={setSub}
        options={[
          { value: 'diary', label: ar ? 'اليومية' : 'Diary' },
          { value: 'foods', label: ar ? 'الأكل' : 'Foods' },
          { value: 'recipes', label: ar ? 'وصفات' : 'Recipes' }
        ]}
      />
      <div style={{ height: 10 }} />
      {sub === 'diary' && <LogScreen {...props} />}
      {sub === 'foods' && <FoodBrowser ar={ar} custom={custom} setCustom={setCustom} onAddFood={props.onAddFood} />}
      {sub === 'recipes' && <Recipes ar={ar} custom={custom} recipes={recipes} setRecipes={setRecipes} onAddFood={props.onAddFood} />}
    </>
  )
}
