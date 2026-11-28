// Body math. Pure functions, no side effects.

export const ACTIVITIES = [
  { v: 1.2, ar: 'قليل الحركة (شغل مكتبي)', en: 'Sedentary (desk job)' },
  { v: 1.375, ar: 'نشاط خفيف (1-3 تمرينات/أسبوع)', en: 'Light (1-3 workouts/week)' },
  { v: 1.55, ar: 'نشاط متوسط (3-5)', en: 'Moderate (3-5/week)' },
  { v: 1.725, ar: 'نشاط عالي (6-7)', en: 'Very active (6-7/week)' },
  { v: 1.9, ar: 'نشاط شديد (تمرين مرتين يومياً)', en: 'Athlete (2x/day)' }
]

export const GOALS = [
  { v: 'cut', ar: 'تنشيف', en: 'Cut' },
  { v: 'maintain', ar: 'ثبات', en: 'Maintain' },
  { v: 'bulk', ar: 'تضخيم نظيف', en: 'Lean bulk' }
]

export const DEFAULT_PROFILE = {
  name: '',
  goal_kind: 'maintain',
  units: 'metric',
  prefs: {},
  sex: 'male',
  age: 21,
  height_cm: 175,
  weight_kg: 70,
  body_fat: null,
  activity: 1.375,
  goal: 'maintain',
  lang: 'ar'
}

import { analyze, DEFAULT_SETTINGS } from './engine.js'

export const LEGACY_GOAL = { lose_fat: 'cut', recomp: 'cut', build_muscle: 'bulk', maintain: 'maintain', fitness: 'maintain', strength: 'maintain' }
export function goalKindOf(p) {
  return p.goal_kind || { cut: 'lose_fat', bulk: 'build_muscle' }[p.goal] || 'maintain'
}

/** Effective calc settings = defaults + the user's saved overrides. */
export function settingsOf(p) {
  const o = (p.prefs && p.prefs.calc) || {}
  return {
    ...DEFAULT_SETTINGS,
    activityFactors: { ...DEFAULT_SETTINGS.activityFactors, ...(o.activityFactors || {}) }
  }
}

export function analysisInput(p) {
  const prefs = p.prefs || {}
  const o = prefs.calc || {}
  return {
    sex: p.sex,
    age: num(p.age) || 21,
    heightCm: num(p.height_cm) || 175,
    weightKg: num(p.weight_kg) || 70,
    bodyFat: num(p.body_fat) || null,
    activityFactor: num(p.activity) || 1.375,
    goalKind: goalKindOf(p),
    rate: prefs.rate || 'normal',
    flags: prefs.flags || {},
    experience: prefs.experience,
    daysPerWeek: num(prefs.daysPerWeek) || undefined,
    useKatch: Boolean(o.useKatch),
    macroOverrides: { proteinPerKg: num(o.proteinPerKg) || undefined, fatPercent: num(o.fatPercent) ? num(o.fatPercent) / 100 : undefined },
    waterOverride: num(o.waterMl) || undefined
  }
}

/** Full analysis (see engine.js). */
export function analyzeProfile(p) {
  return analyze(analysisInput(p), settingsOf(p))
}

/** Flat targets used all over the UI. `full` has the whole breakdown. */
export function computeTargets(p) {
  const f = analyzeProfile(p)
  return {
    bmr: f.bmr,
    tdee: f.tdee,
    kcal: f.kcal,
    protein: f.macros.protein.g,
    fat: f.macros.fat.g,
    carbs: f.macros.carbs.g,
    water: f.water,
    bmi: f.bmi,
    full: f
  }
}

export function num(v) {
  const n = parseFloat(v)
  return isFinite(n) ? n : 0
}

/** Local YYYY-MM-DD (not UTC, so the day flips at local midnight). */
export function todayISO(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function shiftISO(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + days)
  return todayISO(dt)
}

export function lastNDates(n, endISO = todayISO()) {
  const out = []
  for (let i = n - 1; i >= 0; i--) out.push(shiftISO(endISO, -i))
  return out
}

export function sum(arr, key) {
  return arr.reduce((s, x) => s + (num(x[key]) || 0), 0)
}
