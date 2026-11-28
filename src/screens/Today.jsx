import React, { useState } from 'react'
import { Bar, Card, CardHead, Field, Icon, Ring, Sheet, Stat } from '../components/ui.jsx'
import SmartLog from '../components/SmartLog.jsx'
import { num, sum } from '../lib/calc.js'

// Common foods, per typical serving. Rough estimates, editable after adding.
const PRESETS = [
  { ar: 'فول وعيش', en: 'Fava beans + bread', kcal: 350, p: 15, c: 50, f: 8 },
  { ar: 'كشري (طبق)', en: 'Koshari (plate)', kcal: 550, p: 18, c: 95, f: 10 },
  { ar: 'صدر فراخ مشوي', en: 'Grilled chicken breast', kcal: 250, p: 45, c: 0, f: 6 },
  { ar: 'رز مطبوخ (كوب)', en: 'Cooked rice (cup)', kcal: 205, p: 4, c: 45, f: 0 },
  { ar: 'بيض (2)', en: 'Eggs (2)', kcal: 155, p: 13, c: 1, f: 11 },
  { ar: 'زبادي (علبة)', en: 'Yogurt (cup)', kcal: 100, p: 10, c: 12, f: 2 },
  { ar: 'تونة (علبة)', en: 'Tuna (can)', kcal: 130, p: 28, c: 0, f: 2 },
  { ar: 'مكرونة (طبق)', en: 'Pasta (plate)', kcal: 400, p: 12, c: 75, f: 6 }
]

const emptyFood = { name: '', kcal: '', protein_g: '', carbs_g: '', fat_g: '' }
const emptyWorkout = { name: '', minutes: '', kcal: '' }

function prettyDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  try {
    return dt.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'short'
    })
  } catch {
    return iso
  }
}

export default function Today({
  t,
  lang,
  targets,
  date,
  day,
  foods,
  workouts,
  onAddFood,
  onAddWorkout,
  onSaveDay,
  onDeleteFood,
  onOpenLog,
  name,
  go,
  onCoach
}) {
  const [sheet, setSheet] = useState(null)
  const [food, setFood] = useState(emptyFood)
  const [workout, setWorkout] = useState(emptyWorkout)

  const eaten = Math.round(sum(foods, 'kcal'))
  const protein = Math.round(sum(foods, 'protein_g'))
  const carbs = Math.round(sum(foods, 'carbs_g'))
  const fat = Math.round(sum(foods, 'fat_g'))
  const burned = Math.round(sum(workouts, 'kcal') + num(day.burned_kcal))
  // The activity factor already covers normal training, so logged exercise is shown but not added to the target.
  const goal = targets.kcal
  const left = Math.round(goal - eaten)

  const water = num(day.water_ml)
  const [cup, setCupState] = useState(() => Number(localStorage.getItem('vyora.cup')) || 250)
  const setCup = (v) => { setCupState(v); localStorage.setItem('vyora.cup', String(v)) }
  const [wInput, setWInput] = useState('')
  const cups = Math.min(16, Math.max(6, Math.ceil(targets.water / cup)))
  const hour = new Date().getHours()
  const greetKey = hour < 12 ? 'goodMorning' : hour < 18 ? 'goodAfternoon' : 'goodEvening'

  const submitFood = async (e) => {
    e.preventDefault()
    if (!food.name.trim()) return
    await onAddFood({
      name: food.name.trim(),
      kcal: Math.round(num(food.kcal)),
      protein_g: num(food.protein_g),
      carbs_g: num(food.carbs_g),
      fat_g: num(food.fat_g)
    })
    setFood(emptyFood)
    setSheet(null)
  }

  const submitWorkout = async (e) => {
    e.preventDefault()
    if (!workout.name.trim()) return
    await onAddWorkout({
      name: workout.name.trim(),
      minutes: Math.round(num(workout.minutes)),
      kcal: Math.round(num(workout.kcal))
    })
    setWorkout(emptyWorkout)
    setSheet(null)
  }

  const usePreset = (p) =>
    setFood({
      name: lang === 'ar' ? p.ar : p.en,
      kcal: String(p.kcal),
      protein_g: String(p.p),
      carbs_g: String(p.c),
      fat_g: String(p.f)
    })

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <h2 className="greet">{t(greetKey, { name: name || '' }).replace(/[,،]\s*$/, '')}</h2>
        <span className="muted">{prettyDate(date, lang)}</span>
      </div>

      <div className="quick">
        <button type="button" onClick={() => setSheet('food')}><Icon name="plus" size={20} />{t('qAddFood')}</button>
        <button type="button" onClick={() => go('workout')}><Icon name="dumbbell" size={20} />{t('qWorkout')}</button>
        <button type="button" onClick={() => setSheet('weight')}><Icon name="scale" size={20} />{t('qWeight')}</button>
        <button type="button" onClick={() => onSaveDay({ water_ml: water + cup })}><Icon name="drop" size={20} />{t('qWater')}</button>
        <button type="button" onClick={() => { setWorkout({ ...emptyWorkout, name: lang === 'ar' ? 'كارديو' : 'Cardio' }); setSheet('workout') }}><Icon name="heart" size={20} />{t('qCardio')}</button>
        <button type="button" onClick={onCoach}><Icon name="bolt" size={20} />{t('qCoach')}</button>
      </div>

      <Card>
        <div className="hero">
          <Ring value={eaten} max={goal} label={left} sub={<><span>{t('remaining')}</span><br /><span dir="ltr" style={{ unicodeBidi: 'isolate' }}>{eaten} / {goal}</span></>} />
          <div className="hero-foot">
            <div>
              <b style={{ color: 'var(--lime)' }}>{eaten}</b>
              <span>{t('eaten')}</span>
            </div>
            <div>
              <b style={{ color: 'var(--orange)' }}>{burned}</b>
              <span>{t('burned')}</span>
            </div>
            <div>
              <b>{targets.kcal}</b>
              <span>{t('kcalDay')}</span>
            </div>
          </div>
        </div>

        <div className="macros">
          <div className="macro">
            <div className="macro-top">
              <b>
                {protein}
                <span style={{ fontSize: 11 }}> / {targets.protein}</span>
              </b>
              <span>{t('protein')}</span>
            </div>
            <Bar value={protein} max={targets.protein} />
          </div>
          <div className="macro">
            <div className="macro-top">
              <b>
                {carbs}
                <span style={{ fontSize: 11 }}> / {targets.carbs}</span>
              </b>
              <span>{t('carbs')}</span>
            </div>
            <Bar value={carbs} max={targets.carbs} color="var(--cyan)" />
          </div>
          <div className="macro">
            <div className="macro-top">
              <b>
                {fat}
                <span style={{ fontSize: 11 }}> / {targets.fat}</span>
              </b>
              <span>{t('fat')}</span>
            </div>
            <Bar value={fat} max={targets.fat} color="var(--orange)" />
          </div>
        </div>
      </Card>

      <div className="grid2">
        <Stat icon="moon" label={t('sleep')} value={day.sleep_h || '—'} unit={day.sleep_h ? t('hrs') : ''} color="#8B7DFF" />
        <Stat icon="heart" label={t('restingHr')} value={day.resting_hr || '—'} unit={day.resting_hr ? t('bpmShort') : ''} color="#FF3D8A" />
        <Stat icon="steps" label={t('steps')} value={day.steps || '—'} unit={day.steps ? '' : ''} color="#3DDCFF" />
        <Stat icon="flame" label={t('burned')} value={burned} unit={t('kcal')} color="#FF8A3D" />
      </div>

      <SmartLog lang={lang} onAddFood={onAddFood} />

      <Card style={{ marginTop: 12 }}>
        <CardHead
          icon="drop"
          title={t('waterTitle')}
          right={
            <span className="num" style={{ fontSize: 15 }}>
              {(water / 1000).toFixed(2)} / {(targets.water / 1000).toFixed(1)} {t('L')}
            </span>
          }
        />
        <div className="cups">
          {Array.from({ length: cups }).map((_, i) => (
            <div key={i} className={'cup' + (water >= (i + 1) * cup ? ' on' : '')} />
          ))}
        </div>
        <div className="chips" style={{ marginTop: 10 }}>
          <span className="muted" style={{ alignSelf: 'center' }}>{t('cup')}</span>
          {[150, 250, 330, 500].map((c) => (
            <button key={c} type="button" className={'chip-sel' + (cup === c ? ' on' : '')} onClick={() => setCup(c)}>{c}</button>
          ))}
        </div>
        <div className="pill-row" style={{ marginTop: 10 }}>
          <button className="btn small" onClick={() => onSaveDay({ water_ml: water + cup })} type="button">
            + {cup} {t('ml')}
          </button>
          <button className="btn ghost small" onClick={() => onSaveDay({ water_ml: Math.max(0, water - cup) })} type="button">
            − {cup} {t('ml')}
          </button>
        </div>
      </Card>

      <Card>
        <CardHead
          icon="flame"
          title={t('foodLog')}
          right={
            <button className="btn small" onClick={() => setSheet('food')} type="button">
              + {t('addFood')}
            </button>
          }
        />
        {foods.length === 0 ? (
          <div className="empty">{t('nothing')}</div>
        ) : (
          <ul className="list">
            {foods.map((f) => (
              <li className="li" key={f.id}>
                <div>
                  <div className="li-main">{f.name}</div>
                  <div className="li-sub">
                    {Math.round(num(f.kcal))} {t('kcal')} · {Math.round(num(f.protein_g))}g {t('protein')} ·{' '}
                    {Math.round(num(f.carbs_g))}g {t('carbs')} · {Math.round(num(f.fat_g))}g {t('fat')}
                  </div>
                </div>
                <button className="icon-btn" onClick={() => onDeleteFood(f.id)} aria-label={t('delete')} type="button">
                  <Icon name="trash" size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardHead
          icon="dumbbell"
          title={t('workout')}
          right={
            <button className="btn small" onClick={() => setSheet('workout')} type="button">
              + {t('addWorkout')}
            </button>
          }
        />
        {workouts.length === 0 ? (
          <div className="empty">{t('noWorkout')}</div>
        ) : (
          <ul className="list">
            {workouts.map((w) => (
              <li className="li" key={w.id}>
                <div>
                  <div className="li-main">{w.name}</div>
                  <div className="li-sub">
                    {w.minutes ? `${w.minutes} ${t('minutes')} · ` : ''}
                    {w.kcal ? `${Math.round(num(w.kcal))} ${t('kcal')}` : ''}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {sheet === 'food' && (
        <Sheet title={t('addFood')} onClose={() => setSheet(null)} closeLabel={t('close')}>
          <div className="pill-row" style={{ marginBottom: 12 }}>
            {PRESETS.map((p) => (
              <button key={p.en} type="button" className="chip" style={{ cursor: 'pointer' }} onClick={() => usePreset(p)}>
                {lang === 'ar' ? p.ar : p.en}
              </button>
            ))}
          </div>
          <form onSubmit={submitFood}>
            <Field label={t('foodName')}>
              <input value={food.name} onChange={(e) => setFood({ ...food, name: e.target.value })} autoFocus />
            </Field>
            <Field label={t('kcal')}>
              <input type="number" inputMode="numeric" value={food.kcal} onChange={(e) => setFood({ ...food, kcal: e.target.value })} />
            </Field>
            <div className="grid2">
              <Field label={t('proteinG')}>
                <input type="number" inputMode="decimal" value={food.protein_g} onChange={(e) => setFood({ ...food, protein_g: e.target.value })} />
              </Field>
              <Field label={t('carbsG')}>
                <input type="number" inputMode="decimal" value={food.carbs_g} onChange={(e) => setFood({ ...food, carbs_g: e.target.value })} />
              </Field>
            </div>
            <Field label={t('fatG')}>
              <input type="number" inputMode="decimal" value={food.fat_g} onChange={(e) => setFood({ ...food, fat_g: e.target.value })} />
            </Field>
            <button className="btn block" type="submit">
              {t('add')}
            </button>
          </form>
        </Sheet>
      )}

      {sheet === 'weight' && (
        <Sheet title={t('logWeightTitle')} onClose={() => setSheet(null)} closeLabel={t('close')}>
          <form onSubmit={(e) => { e.preventDefault(); const v = num(wInput); if (v >= 25 && v <= 350) { onSaveDay({ weight_kg: v }); setWInput(''); setSheet(null) } }}>
            <Field label={`${t('weightToday')}`}>
              <input type="number" inputMode="decimal" step="0.1" value={wInput} onChange={(e) => setWInput(e.target.value)} autoFocus placeholder={day.weight_kg || ''} />
            </Field>
            <button className="btn block" type="submit">{t('save')}</button>
          </form>
        </Sheet>
      )}

      {sheet === 'workout' && (
        <Sheet title={t('addWorkout')} onClose={() => setSheet(null)} closeLabel={t('close')}>
          <form onSubmit={submitWorkout}>
            <Field label={t('workoutName')}>
              <input value={workout.name} onChange={(e) => setWorkout({ ...workout, name: e.target.value })} autoFocus />
            </Field>
            <div className="grid2">
              <Field label={t('duration')}>
                <input type="number" inputMode="numeric" value={workout.minutes} onChange={(e) => setWorkout({ ...workout, minutes: e.target.value })} />
              </Field>
              <Field label={t('burnedKcal')}>
                <input type="number" inputMode="numeric" value={workout.kcal} onChange={(e) => setWorkout({ ...workout, kcal: e.target.value })} />
              </Field>
            </div>
            <button className="btn block" type="submit">
              {t('add')}
            </button>
          </form>
        </Sheet>
      )}
    </>
  )
}
