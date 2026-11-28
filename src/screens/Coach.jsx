import React, { useMemo, useState } from 'react'
import { Card, CardHead, Segmented } from '../components/ui.jsx'
import { buildPlan, byKey, itemMacros } from '../lib/foods.js'
import { num, sum, lastNDates } from '../lib/calc.js'

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const fmt = (min, ar) => {
  min = ((Math.round(min) % 1440) + 1440) % 1440
  const h = Math.floor(min / 60)
  const m = min % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  const suf = h < 12 ? (ar ? 'ص' : 'AM') : ar ? 'م' : 'PM'
  return `${h12}:${String(m).padStart(2, '0')} ${suf}`
}

const SLOT = {
  breakfast: ['الفطار', 'Breakfast'],
  lunch: ['الغداء', 'Lunch'],
  snack: ['سناك / قبل التمرين', 'Snack / pre-workout'],
  dinner: ['العشاء', 'Dinner']
}

export default function Coach({ lang, targets, profile, days }) {
  const ar = lang === 'ar'
  const [wake, setWake] = useState(() => localStorage.getItem('pulse.wake') || '07:00')
  const [train, setTrain] = useState(() => localStorage.getItem('pulse.train') || 'evening')
  const [variant, setVariant] = useState(0)
  const [sleepNeed, setSleepNeed] = useState(() => Number(localStorage.getItem('pulse.sleepNeed')) || 8)

  const save = (k, v, set) => {
    set(v)
    localStorage.setItem(k, String(v))
  }

  const w = toMin(wake)
  const bed = w - sleepNeed * 60 - 15 // 15 min to fall asleep
  const bedAbs = bed < w ? bed + (bed < 0 ? 1440 : 0) : bed

  // recent sleep average
  const recent = lastNDates(7)
    .map((d) => num(days[d]?.sleep_h))
    .filter((x) => x > 0)
  const avgSleep = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0

  // timeline minutes from wake; bedtime expressed after wake in the same day
  const bedFromWake = (((bedAbs - w) % 1440) + 1440) % 1440 // minutes after waking when bed happens
  const at = (offsetMin) => w + offsetMin

  const plan = useMemo(() => buildPlan(targets, variant), [targets, variant])

  const times = {
    breakfast: at(60),
    lunch: at(Math.min(300, bedFromWake - 360)),
    snack: train === 'morning' ? at(30) : train === 'afternoon' ? at(Math.min(420, bedFromWake - 420)) : at(Math.min(600, bedFromWake - 330)),
    dinner: at(bedFromWake - 200)
  }
  const order = ['breakfast', 'lunch', 'snack', 'dinner'].sort((a, b) => times[a] - times[b])

  // water schedule
  const cups = Math.max(6, Math.ceil(targets.water / 250))
  const lastDrink = bedFromWake - 90
  const waterTimes = Array.from({ length: cups }, (_, i) => at(i === 0 ? 5 : Math.round((lastDrink / (cups - 1 || 1)) * i)))

  const name = (it) => (ar ? byKey[it.key].sAr : byKey[it.key].sEn)

  return (
    <>
      <Card>
        <CardHead icon="moon" title={ar ? 'النوم' : 'Sleep'} />
        <div className="row2">
          <label className="field">
            <span>{ar ? 'بتصحى الساعة كام؟' : 'Wake-up time'}</span>
            <input type="time" value={wake} onChange={(e) => save('pulse.wake', e.target.value, setWake)} />
          </label>
          <label className="field">
            <span>{ar ? 'ساعات النوم' : 'Hours of sleep'}</span>
            <input type="number" step="0.5" min="5" max="10" value={sleepNeed} onChange={(e) => save('pulse.sleepNeed', Math.min(10, Math.max(5, num(e.target.value) || 8)), setSleepNeed)} />
          </label>
        </div>
        <div style={{ textAlign: 'center', margin: '8px 0' }}>
          <div className="li-sub">{ar ? 'نام الساعة' : 'Be in bed by'}</div>
          <div className="big-time num" style={{ color: 'var(--cyan)' }}>{fmt(bedAbs, ar)}</div>
        </div>
        <div className="tl">
          <div className="tl-item"><span className="tl-time cy">{fmt(bedAbs - 90, ar)}</span><div className="tl-txt">{ar ? 'قلل الإضاءة وبطّل موبايل قبل النوم بساعة ونص، واقفل الشاشات الزرقاء.' : 'Dim lights, wind down. Cut bright screens in the last 90 minutes.'}</div></div>
          <div className="tl-item"><span className="tl-time cy">{fmt(bedAbs - 480, ar)}</span><div className="tl-txt">{ar ? 'آخر شاي أو قهوة أو مشروب طاقة (الكافيين بيفضل في جسمك حوالي 6-8 ساعات).' : 'Last tea, coffee or energy drink (caffeine lingers 6-8 hours).'}</div></div>
          <div className="tl-item"><span className="tl-time cy">{fmt(bedAbs - 180, ar)}</span><div className="tl-txt">{ar ? 'آخر وجبة تقيلة. نوم على معدة فاضية شوية أحسن.' : 'Last big meal, so digestion does not wreck your sleep.'}</div></div>
        </div>
        {avgSleep ? (
          <div className="tip" style={{ color: avgSleep < sleepNeed - 0.75 ? 'var(--orange)' : 'var(--dim)' }}>
            {ar ? `متوسط نومك آخر أيام: ${avgSleep.toFixed(1)} ساعة. ` : `Your recent average: ${avgSleep.toFixed(1)} h. `}
            {avgSleep < sleepNeed - 0.75
              ? ar ? 'أقل من المطلوب. قلة النوم بتزود الجوع وبتبطّأ بناء العضل.' : 'Below target. Short sleep raises hunger and slows muscle recovery.'
              : ar ? 'كويس، كمّل.' : 'Good, keep it up.'}
          </div>
        ) : (
          <div className="tip">{ar ? 'سجّل ساعات نومك في تبويب سجّل وأنا هقارنها بالمطلوب.' : 'Log your sleep in the Log tab and I will compare it to your target.'}</div>
        )}
      </Card>

      <Card>
        <CardHead
          icon="flame"
          title={ar ? 'خطة أكلك النهاردة' : "Today's meal plan"}
          right={<span className="num">{targets.kcal} {ar ? 'سعرة' : 'kcal'}</span>}
        />
        <div className="li-sub" style={{ marginBottom: 8 }}>{ar ? 'وقت التمرين' : 'Training time'}</div>
        <Segmented
          value={train}
          onChange={(v) => save('pulse.train', v, setTrain)}
          options={[
            { value: 'morning', label: ar ? 'الصبح' : 'Morning' },
            { value: 'afternoon', label: ar ? 'العصر' : 'Afternoon' },
            { value: 'evening', label: ar ? 'بالليل' : 'Evening' }
          ]}
        />
        <div className="tl" style={{ marginTop: 10 }}>
          {order.map((slot) => {
            const p = plan.find((x) => x.slot === slot)
            return (
              <div className="tl-item" key={slot}>
                <span className="tl-time">{fmt(times[slot], ar)}</span> <b style={{ marginInlineStart: 6 }}>{SLOT[slot][ar ? 0 : 1]}</b>
                <div className="tl-txt">
                  {p.items.map((it) => `${it.mult !== 1 ? it.mult + '× ' : ''}${name(it)}`).join(' + ')}
                </div>
                <div className="macro-line">
                  ≈ {Math.round(p.tot.kcal)} {ar ? 'سعرة' : 'kcal'} · P {Math.round(p.tot.p)} · C {Math.round(p.tot.c)} · F {Math.round(p.tot.f)}
                </div>
              </div>
            )
          })}
        </div>
        <div className="macro-line" style={{ marginTop: 8 }}>
          {ar ? 'هدفك' : 'Target'}: P {targets.protein}g · C {targets.carbs}g · F {targets.fat}g
        </div>
        <button className="btn ghost block" style={{ marginTop: 10 }} type="button" onClick={() => setVariant((v) => v + 1)}>
          {ar ? 'غيّر الخطة' : 'Swap meals'}
        </button>
        <div className="tip">
          {profile.goal === 'cut'
            ? ar ? 'تنشيف: خلي البروتين عالي (2.2 جم/كجم) عشان تحافظ على العضل.' : 'Cutting: keep protein high (2.2 g/kg) to hold muscle.'
            : profile.goal === 'bulk'
            ? ar ? 'تضخيم: زوّد 300 سعرة بس، والوزن يزيد حوالي 0.25 كجم في الأسبوع.' : 'Lean bulk: +300 kcal only. Aim for ~0.25 kg gain per week.'
            : ar ? 'ثبات: التزم بالسعرات واتحرك كل يوم.' : 'Maintenance: hold calories and keep moving daily.'}
        </div>
      </Card>

      <Card>
        <CardHead icon="drop" title={ar ? 'المياه والمشروبات' : 'Water & drinks'} right={<span className="num">{(targets.water / 1000).toFixed(1)} L</span>} />
        <div className="tl">
          {waterTimes.map((m, i) => (
            <div className="tl-item" key={i} style={{ padding: '5px 0 7px' }}>
              <span className="tl-time cy">{fmt(m, ar)}</span> <span className="tl-txt" style={{ marginInlineStart: 6 }}>{i === 0 ? (ar ? 'كوباية أول ما تصحى' : 'Glass right after waking') : ar ? 'كوب مياه (250 مل)' : 'Glass of water (250 ml)'}</span>
            </div>
          ))}
        </div>
        <div className="tip">
          {ar
            ? `وقف المياه الكتير قبل النوم بساعة ونص عشان متصحاش. زوّد 500 مل مع كل ساعة تمرين، وزيادة في الحر. الشاي والقهوة في حدود 3-4 أكواب وقبل ${fmt(bedAbs - 480, true)}. أقل المشروبات الغازية والعصاير المحلاة، دي سعرات سايلة.`
            : `Stop heavy drinking 90 minutes before bed. Add ~500 ml per hour of training and more in heat. Keep tea or coffee to 3-4 cups and before ${fmt(bedAbs - 480, false)}. Limit soda and sweet juice, they are liquid calories.`}
        </div>
      </Card>
      <div className="tip" style={{ textAlign: 'center', paddingBottom: 20 }}>
        {ar ? 'إرشادات عامة وتقديرية، مش بديل لدكتور أو أخصائي تغذية.' : 'General estimates, not a substitute for a doctor or dietitian.'}
      </div>
    </>
  )
}
