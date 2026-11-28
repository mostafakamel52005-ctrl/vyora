import { EXERCISES, MUSCLES, EQUIP, SPLITS, burn } from './exercises.js'
import { BODY } from './body.js'
import { FOODS, norm, parseMeal, itemMacros, byKey } from './foods.js'

const MUSCLE_WORDS = {
  chest: ['صدر', 'chest', 'pecs'], back: ['ضهر', 'ظهر', 'back', 'lats'], shoulders: ['كتف', 'اكتاف', 'shoulder', 'shoulders', 'delts'],
  biceps: ['باي', 'بايسبس', 'biceps', 'bicep'], triceps: ['تراي', 'ترايسبس', 'triceps', 'tricep'], forearms: ['ساعد', 'forearm', 'forearms'],
  abs: ['بطن', 'كور', 'abs', 'core', 'سكس باك'], quads: ['فخذ', 'رجل', 'رجلين', 'ارجل', 'legs', 'leg', 'quads', 'سكوات'], hamstrings: ['فخذ خلفي', 'hamstring', 'hamstrings'],
  glutes: ['جلوتس', 'مؤخره', 'glutes', 'glute'], calves: ['سمانه', 'سمانة', 'calves', 'calf'], traps: ['ترابيس', 'traps', 'trap'],
  cardio: ['كارديو', 'cardio', 'جري', 'running', 'حرق'], full: ['جسم كامل', 'فول بادي', 'full body'], mobility: ['اطاله', 'إطالة', 'مرونه', 'stretch', 'mobility']
}
const has = (t, w) => {
  const n = norm(w)
  if (/^[a-z]+$/.test(n)) return n.length <= 3 ? (' ' + t + ' ').includes(' ' + n + ' ') : t.includes(n)
  const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp('(^|\\s)(ال|و|ب|ل|ف|لل)?' + esc).test(t)
}
const clean = (s) => norm(s.replace(/\(.*?\)/g, ''))

function findExercise(t) {
  let best = null
  for (const e of EXERCISES) {
    for (const nm of [clean(e.ar), clean(e.en)]) {
      if (nm.length > 3 && t.includes(nm) && (!best || nm.length > best.l)) best = { e, l: nm.length }
    }
  }
  return best?.e
}

const L = (ar, a, e) => (ar ? a : e)
const fmtEx = (e, ar) => `• ${ar ? e.ar : e.en} (${EQUIP[e.eq][ar ? 0 : 1]})`

export function reply(input, ctx) {
  const { lang, targets, profile, wake, sleepNeed } = ctx
  const ar = lang === 'ar'
  const t = norm(input)
  const raw = String(input).toLowerCase().replace(/[\u064B-\u065F]/g, '')
  const tt = t + ' | ' + raw
  const kg = Number(profile.weight_kg) || 70
  const age = Number(profile.age) || 21

  if (!t) return L(ar, 'اسألني أي حاجة.', 'Ask me anything.')

  // greeting
  if (/^(هاي|هلا|اهلا|أهلا|مرحبا|سلام|ازيك|صباح|مساء|hi|hello|hey)(\s|$)/.test(raw.trim()) && t.length < 25)
    return L(ar, 'أهلاً! أنا مدربك. اسألني عن سعرات أكل، تمرين لعضلة، جدول تمرين، النوم، أو أي وظيفة في الجسم.', "Hi! I'm your coach. Ask about food calories, exercises for a muscle, a workout plan, sleep, or any body function.")

  // personal numbers
  if (/(سعراتي|محتاج كام سعر|احتياجي|my calories|how many calories (do )?i need|my targets|هدفي)/.test(tt))
    return L(ar,
      `هدفك اليومي: ${targets.kcal} سعرة.\nبروتين ${targets.protein}g · كارب ${targets.carbs}g · دهون ${targets.fat}g · مياه ${(targets.water / 1000).toFixed(1)} لتر.\nحرق الراحة ${targets.bmr}، واحتياجك الكلي ${targets.tdee}.`,
      `Daily target: ${targets.kcal} kcal.\nProtein ${targets.protein}g · Carbs ${targets.carbs}g · Fat ${targets.fat}g · Water ${(targets.water / 1000).toFixed(1)} L.\nResting burn ${targets.bmr}, total need ${targets.tdee}.`)
  if (/(انام امتى|انام الساعه|ميعاد نومي|bedtime|when (should i|to) sleep|what time.*sleep)/.test(tt)) {
    const [h, m] = wake.split(':').map(Number)
    let b = h * 60 + m - sleepNeed * 60 - 15
    b = ((b % 1440) + 1440) % 1440
    const hh = Math.floor(b / 60), mm = b % 60
    const s = `${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? (ar ? 'ص' : 'AM') : ar ? 'م' : 'PM'}`
    return L(ar, `عشان تصحى ${wake} وتاخد ${sleepNeed} ساعات نوم، لازم تكون في السرير ${s}. تقدر تغيّر الميعاد من صفحة الخطة.`, `To wake at ${wake} with ${sleepNeed} h of sleep, be in bed by ${s}. Change times in the Plan page.`)
  }
  if (/(نبض|zone|heart rate|زون)/.test(tt) && /(انا|my|بتاعي|عندي|مناطق|zones|كام)/.test(tt)) {
    const mx = 220 - age
    const z = (a, b) => `${Math.round(mx * a)}-${Math.round(mx * b)}`
    return L(ar,
      `أقصى نبض تقديري ${mx}.\nZone 1 (50-60%): ${z(.5, .6)} إحماء\nZone 2 (60-70%): ${z(.6, .7)} حرق دهون وتحمل\nZone 3 (70-80%): ${z(.7, .8)} لياقة\nZone 4 (80-90%): ${z(.8, .9)} أداء\nZone 5 (90%+): ${Math.round(mx * 0.9)}+ مجهود أقصى`,
      `Estimated max HR ${mx}.\nZone 1 (50-60%): ${z(.5, .6)} warm-up\nZone 2 (60-70%): ${z(.6, .7)} fat burn & endurance\nZone 3 (70-80%): ${z(.7, .8)} fitness\nZone 4 (80-90%): ${z(.8, .9)} performance\nZone 5 (90%+): ${Math.round(mx * 0.9)}+ max effort`)
  }

  // workout plan
  if (/(جدول|خطه|خطة|برنامج|سبليت|split|program|routine|plan|schedule)/.test(tt) && /(تمرين|تمارين|workout|train|gym|جيم|رياضه|اسبوع)/.test(tt + ' تمرين')) {
    const dm = t.match(/([3-6])/)
    const days = dm ? Number(dm[1]) : 4
    const sp = SPLITS[days]
    const goalSets = profile.goal === 'cut' ? L(ar, 'وزوّد كارديو 2-3 جلسات 30 دقيقة.', 'Add 2-3 cardio sessions of 30 min.') : ''
    const lines = sp.map(([a, e, ms], i) => {
      const picks = ms.flatMap((m) => EXERCISES.filter((x) => x.m === m && x.eq !== 'none' || x.m === m).slice(0, m === 'cardio' ? 2 : 2)).slice(0, 6)
      return `${L(ar, 'اليوم', 'Day')} ${i + 1}: ${ar ? a : e}\n${picks.map((x) => fmtEx(x, ar)).join('\n')}`
    })
    return `${L(ar, `خطة ${days} أيام في الأسبوع`, `${days}-day weekly plan`)}\n\n${lines.join('\n\n')}\n\n${L(ar, '3-4 سيت × 8-12 تكرار للأوزان، راحة 60-120 ثانية، وزوّد الوزن تدريجياً.', '3-4 sets × 8-12 reps for lifts, 60-120 s rest, progress the weight gradually.')} ${goalSets}\n${L(ar, 'عاوز كمان أيام؟ قول "جدول 5 أيام".', 'Want a different length? Say "5 day plan".')}`
  }

  const calorieQ = /(سعر|كالوري|calorie|kcal|كلت|اكلت|ايه سعرات|how many|كام)/.test(tt)

  // calories / food
  if (calorieQ) {
    const r = parseMeal(input, lang)
    if (r.items.length) return foodAnswer(r, ar)
  }

  // best foods
  if (/(اعلى بروتين|أعلى بروتين|high protein|بروتين عالي|اكل بروتين|مصادر البروتين)/.test(tt)) {
    const list = [...FOODS].filter((f) => f.p > 5 && f.kcal > 0).sort((a, b) => b.p / b.kcal - a.p / a.kcal).slice(0, 8)
    return L(ar, 'أحسن أكل بروتين مقابل السعرات:\n', 'Best protein per calorie:\n') + list.map((f) => `• ${ar ? f.sAr : f.sEn}: ${f.p}g بروتين / ${f.kcal} ${L(ar, 'سعرة', 'kcal')}`).join('\n')
  }
  if (/(قليل السعرات|اقل سعرات|low calorie|ساعات قليله|خفيف)/.test(tt) && /(اكل|أكل|food|foods)/.test(tt)) {
    const list = FOODS.filter((f) => f.kcal > 0 && f.kcal <= 100 && f.key !== 'sugar').slice(0, 10)
    return L(ar, 'أكل خفيف في السعرات:\n', 'Low-calorie foods:\n') + list.map((f) => `• ${ar ? f.sAr : f.sEn}: ${f.kcal} ${L(ar, 'سعرة', 'kcal')}`).join('\n')
  }

  // muscle -> exercises
  const intentEx = /(تمرين|تمارين|exercise|workout|عاوز اقوي|اقوي|اكبر|اضخم|اشتغل|train|ازاي اشتغل)/.test(tt)
  const hasBodyTopic = BODY.some((b) => b[1].some((k) => has(t, k) && norm(k).length > 4)) && !intentEx
  if (!hasBodyTopic) {
    const ex = findExercise(t)
    if (ex) {
      return `${ar ? ex.ar : ex.en}\n${L(ar, 'العضلة', 'Muscle')}: ${MUSCLES[ex.m][ar ? 0 : 1]} · ${L(ar, 'الأداة', 'Equipment')}: ${EQUIP[ex.eq][ar ? 0 : 1]}\n${ar ? ex.cueAr : ex.cueEn}\n${L(ar, 'حرق تقريبي لـ 30 دقيقة', 'Approx. burn per 30 min')}: ${burn(ex.met, kg, 30)} ${L(ar, 'سعرة', 'kcal')}`
    }
    for (const [m, words] of Object.entries(MUSCLE_WORDS)) {
      const w = [...words].sort((a, b) => b.length - a.length)
      if (intentEx && w.some((x) => has(t, x))) {
        const list = EXERCISES.filter((e) => e.m === m)
        const sets = m === 'cardio' ? L(ar, '20-45 دقيقة، 3-5 مرات أسبوعياً. معظمها Zone 2 وجلسة فترات واحدة.', '20-45 min, 3-5x/week, mostly Zone 2 plus one interval session.') : m === 'mobility' ? L(ar, '30 ثانية لكل وضع بعد التمرين.', '30 s per position after training.') : L(ar, '3-4 سيت × 8-12 تكرار، راحة 60-120 ثانية. ابدأ بالمركّبة وبعدين العزل.', '3-4 sets × 8-12 reps, 60-120 s rest. Start with compounds, then isolation.')
        return `${MUSCLES[m][ar ? 0 : 1]}:\n${list.map((e) => fmtEx(e, ar)).join('\n')}\n\n${sets}\n${L(ar, 'اكتب اسم أي تمرين وأقولك طريقته.', 'Type any exercise name for its technique.')}`
      }
    }
  }

  // body topics
  let best = null
  for (const b of BODY) for (const k of b[1]) if (has(t, k)) { const l = norm(k).length; if (!best || l > best.l) best = { b, l } }
  if (best) return `${ar ? best.b[2] : best.b[3]}\n${ar ? best.b[4] : best.b[5]}`

  // plain food parse
  const r = parseMeal(input, lang)
  if (r.items.length && r.unknown.length === 0) return foodAnswer(r, ar)

  return L(ar,
    'مش متأكد فهمت. جرّب:\n• "كام سعرات 2 بيضة وعيش بلدي"\n• "تمارين صدر" أو "طريقة السكوات"\n• "جدول 4 أيام"\n• "سعراتي" / "انام امتى"\n• أسئلة عن النوم، البروتين، الكرياتين، الهرمونات، الهضم، النبض...',
    'Not sure I got that. Try:\n• "calories in 2 eggs and baladi bread"\n• "chest exercises" or "how to squat"\n• "4 day plan"\n• "my calories" / "when to sleep"\n• Questions on sleep, protein, creatine, hormones, digestion, heart rate...')
}

function foodAnswer(r, ar) {
  let k = 0, p = 0, c = 0, f = 0
  const lines = r.items.map((it) => {
    const m = itemMacros(it)
    k += m.kcal; p += m.protein_g; c += m.carbs_g; f += m.fat_g
    const nm = it.grams ? `${ar ? byKey[it.key].aliases[0] : byKey[it.key].sEn} ${it.grams}g` : `${it.mult !== 1 ? it.mult + '× ' : ''}${ar ? byKey[it.key].sAr : byKey[it.key].sEn}`
    return `• ${nm}: ${m.kcal} ${ar ? 'سعرة' : 'kcal'}`
  })
  const miss = r.unknown.length ? `\n${ar ? 'ملقيتش: ' : 'Not found: '}${r.unknown.join('، ')}` : ''
  return `${lines.join('\n')}\n${ar ? 'الإجمالي' : 'Total'}: ${Math.round(k)} ${ar ? 'سعرة' : 'kcal'} · ${ar ? 'بروتين' : 'P'} ${Math.round(p)}g · ${ar ? 'كارب' : 'C'} ${Math.round(c)}g · ${ar ? 'دهون' : 'F'} ${Math.round(f)}g${miss}\n${ar ? 'لو عاوز تسجلهم، اكتبهم في خانة "اكتب اللي كلته" في تبويب سجّل.' : 'To log them, type them in "Type what you ate" in the Log tab.'}`
}
