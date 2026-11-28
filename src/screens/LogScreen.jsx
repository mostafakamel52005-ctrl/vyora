import React, { useEffect, useState } from 'react'
import SmartLog from '../components/SmartLog.jsx'
import { Card, CardHead, Field, Icon } from '../components/ui.jsx'
import { num, shiftISO, sum, todayISO } from '../lib/calc.js'

const pick = (day) => ({
  weight_kg: day.weight_kg ?? '',
  sleep_h: day.sleep_h ?? '',
  resting_hr: day.resting_hr ?? '',
  steps: day.steps ?? '',
  burned_kcal: day.burned_kcal ?? '',
  workout_note: day.workout_note ?? ''
})

const emptyFood = { name: '', kcal: '', protein_g: '', carbs_g: '', fat_g: '' }
const emptyWorkout = { name: '', minutes: '', kcal: '' }

export default function LogScreen({
  t,
  lang,
  date,
  setDate,
  day,
  foods,
  workouts,
  onSaveDay,
  onAddFood,
  onDeleteFood,
  onAddWorkout,
  onDeleteWorkout
}) {
  const [form, setForm] = useState(() => pick(day))
  const [food, setFood] = useState(emptyFood)
  const [workout, setWorkout] = useState(emptyWorkout)

  useEffect(() => {
    setForm(pick(day))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date])

  const save = async (e) => {
    e.preventDefault()
    await onSaveDay({
      weight_kg: form.weight_kg === '' ? null : num(form.weight_kg),
      sleep_h: form.sleep_h === '' ? null : num(form.sleep_h),
      resting_hr: form.resting_hr === '' ? null : Math.round(num(form.resting_hr)),
      steps: form.steps === '' ? null : Math.round(num(form.steps)),
      burned_kcal: form.burned_kcal === '' ? null : Math.round(num(form.burned_kcal)),
      workout_note: form.workout_note || null
    })
  }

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
  }

  return (
    <>
      <div className="date-nav">
        <button className="icon-btn" onClick={() => setDate(shiftISO(date, -1))} aria-label={t('prev')} type="button">
          <Icon name="back" size={16} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <b>{date}</b>
          {date !== todayISO() ? (
            <div>
              <button className="btn ghost small" style={{ padding: '3px 10px', marginTop: 4 }} onClick={() => setDate(todayISO())} type="button">
                {t('today')}
              </button>
            </div>
          ) : null}
        </div>
        <button
          className="icon-btn"
          onClick={() => setDate(shiftISO(date, 1))}
          aria-label={t('nextDay')}
          type="button"
          disabled={date >= todayISO()}
          style={{ opacity: date >= todayISO() ? 0.35 : 1 }}
        >
          <Icon name="forward" size={16} />
        </button>
      </div>

      <SmartLog lang={lang} onAddFood={onAddFood} />

      <Card>
        <CardHead icon="scale" title={t('bodyMetrics')} />
        <form onSubmit={save}>
          <div className="grid2">
            <Field label={t('weightToday')}>
              <input type="number" inputMode="decimal" step="0.1" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} />
            </Field>
            <Field label={t('sleepHours')}>
              <input type="number" inputMode="decimal" step="0.5" value={form.sleep_h} onChange={(e) => setForm({ ...form, sleep_h: e.target.value })} />
            </Field>
            <Field label={t('restingHrBpm')}>
              <input type="number" inputMode="numeric" value={form.resting_hr} onChange={(e) => setForm({ ...form, resting_hr: e.target.value })} />
            </Field>
            <Field label={t('stepsCount')}>
              <input type="number" inputMode="numeric" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} />
            </Field>
          </div>
          <Field label={t('extraBurn')} hint={t('extraBurnHint')}>
            <input type="number" inputMode="numeric" value={form.burned_kcal} onChange={(e) => setForm({ ...form, burned_kcal: e.target.value })} />
          </Field>
          <Field label={t('workoutNote')}>
            <input value={form.workout_note} onChange={(e) => setForm({ ...form, workout_note: e.target.value })} />
          </Field>
          <button className="btn block" type="submit">
            {t('save')}
          </button>
        </form>
      </Card>

      <Card>
        <CardHead icon="flame" title={t('foodLog')} right={<span className="num">{Math.round(sum(foods, 'kcal'))} {t('kcal')}</span>} />
        <form onSubmit={submitFood} style={{ marginBottom: 12 }}>
          <Field label={t('foodName')}>
            <input value={food.name} onChange={(e) => setFood({ ...food, name: e.target.value })} />
          </Field>
          <div className="grid2">
            <Field label={t('kcal')}>
              <input type="number" inputMode="numeric" value={food.kcal} onChange={(e) => setFood({ ...food, kcal: e.target.value })} />
            </Field>
            <Field label={t('proteinG')}>
              <input type="number" inputMode="decimal" value={food.protein_g} onChange={(e) => setFood({ ...food, protein_g: e.target.value })} />
            </Field>
            <Field label={t('carbsG')}>
              <input type="number" inputMode="decimal" value={food.carbs_g} onChange={(e) => setFood({ ...food, carbs_g: e.target.value })} />
            </Field>
            <Field label={t('fatG')}>
              <input type="number" inputMode="decimal" value={food.fat_g} onChange={(e) => setFood({ ...food, fat_g: e.target.value })} />
            </Field>
          </div>
          <button className="btn ghost block" type="submit">
            + {t('add')}
          </button>
        </form>

        {foods.length === 0 ? (
          <div className="empty">{t('noFood')}</div>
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
        <CardHead icon="dumbbell" title={t('workoutLog')} />
        <form onSubmit={submitWorkout} style={{ marginBottom: 12 }}>
          <Field label={t('workoutName')}>
            <input value={workout.name} onChange={(e) => setWorkout({ ...workout, name: e.target.value })} />
          </Field>
          <div className="grid2">
            <Field label={t('duration')}>
              <input type="number" inputMode="numeric" value={workout.minutes} onChange={(e) => setWorkout({ ...workout, minutes: e.target.value })} />
            </Field>
            <Field label={t('burnedKcal')}>
              <input type="number" inputMode="numeric" value={workout.kcal} onChange={(e) => setWorkout({ ...workout, kcal: e.target.value })} />
            </Field>
          </div>
          <button className="btn ghost block" type="submit">
            + {t('add')}
          </button>
        </form>

        {workouts.length === 0 ? (
          <div className="empty">{t('noWorkoutYet')}</div>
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
                <button className="icon-btn" onClick={() => onDeleteWorkout(w.id)} aria-label={t('delete')} type="button">
                  <Icon name="trash" size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
