// VYORA body analytics engine. Pure functions, no UI, no storage. Covered by tests/engine.test.mjs.

/* ---------- units ---------- */
export const LB_PER_KG = 2.2046226218
export const CM_PER_IN = 2.54
export const kgToLb = (kg) => kg * LB_PER_KG
export const lbToKg = (lb) => lb / LB_PER_KG
export const cmToFtIn = (cm) => {
  const totalIn = cm / CM_PER_IN
  let ft = Math.floor(totalIn / 12)
  let inch = Math.round(totalIn - ft * 12)
  if (inch === 12) { ft += 1; inch = 0 }
  return { ft, in: inch }
}
export const ftInToCm = (ft, inch) => ((Number(ft) || 0) * 12 + (Number(inch) || 0)) * CM_PER_IN
export const round = (n, d = 0) => { const f = 10 ** d; return Math.round(n * f) / f }

/* ---------- configurable defaults ---------- */
export const ACTIVITY_FACTORS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extreme: 1.9
}

export const DEFAULT_SETTINGS = {
  activityFactors: ACTIVITY_FACTORS,
  proteinPerKg: { lose_fat: 2.0, build_muscle: 1.8, maintain: 1.6, recomp: 2.0, fitness: 1.4, strength: 1.8 },
  fatPercent: 0.27, // share of calories from fat
  minFatPerKg: 0.6,
  kcalPerG: { protein: 4, carbs: 4, fat: 9 },
  maxDeficitPct: 0.25, // never cut more than 25% under TDEE
  maxSurplusPct: 0.15,
  minKcal: { male: 1500, female: 1200 },
  waterMlPerKg: 35,
  // weekly change in kg (positive = loss for lose_fat, gain for build_muscle)
  rates: { slow: 0.25, normal: 0.5, fast: 0.75 }
}

/* ---------- BMI ---------- */
export function bmi(weightKg, heightCm) {
  if (!(weightKg > 0) || !(heightCm > 0)) return 0
  const m = heightCm / 100
  return weightKg / (m * m)
}
export function bmiClass(value) {
  if (!(value > 0)) return 'unknown'
  if (value < 18.5) return 'under'
  if (value < 25) return 'normal'
  if (value < 30) return 'over'
  return 'obese'
}

/* ---------- BMR (Mifflin-St Jeor) / TDEE ---------- */
export function bmrMifflin({ sex, weightKg, heightCm, age }) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'female' ? -161 : 5)
}
// Katch-McArdle is only used when the user supplied a body-fat % and chose it.
export function bmrKatch({ weightKg, bodyFat }) {
  return 370 + 21.6 * weightKg * (1 - bodyFat / 100)
}
export function tdee(bmr, factor) { return bmr * factor }

/* ---------- eligibility ---------- */
// Returns reasons why no automatic weight-loss target should be generated.
export function eligibility({ age, pregnant, edConcern, medical, goalKind }) {
  const reasons = []
  if (age > 0 && age < 18) reasons.push('minor')
  if (pregnant) reasons.push('pregnant')
  if (edConcern) reasons.push('eating_disorder')
  if (medical) reasons.push('medical')
  const wantsLoss = goalKind === 'lose_fat' || goalKind === 'recomp'
  return { reasons, blockLoss: reasons.length > 0 && wantsLoss, anyFlag: reasons.length > 0 }
}

/* ---------- calorie goal ---------- */
export function calorieGoal({ tdeeKcal, sex, goalKind, rate = 'normal', settings = DEFAULT_SETTINGS, flags = {}, age }) {
  const elig = eligibility({ age, goalKind, ...flags })
  const notes = []
  let delta = 0
  const weekly = settings.rates[rate] ?? settings.rates.normal
  // ~7700 kcal per kg of body mass is a rough rule of thumb, shown as an estimate.
  const perDay = (weekly * 7700) / 7

  if (goalKind === 'lose_fat' && !elig.blockLoss) {
    delta = -Math.min(perDay, tdeeKcal * settings.maxDeficitPct)
  } else if (goalKind === 'build_muscle') {
    delta = Math.min(perDay * 0.5, tdeeKcal * settings.maxSurplusPct) // lean gain: half the rate
  } else if (goalKind === 'recomp' && !elig.blockLoss) {
    delta = -Math.min(250, tdeeKcal * 0.1)
  } else if (goalKind === 'strength') {
    delta = Math.min(150, tdeeKcal * 0.05)
  }

  let kcal = tdeeKcal + delta
  const floor = settings.minKcal[sex === 'female' ? 'female' : 'male']
  if (kcal < floor && delta < 0) {
    kcal = Math.max(kcal, floor)
    notes.push('floor')
  }
  if (elig.blockLoss) notes.push('blocked')
  return { kcal: Math.round(kcal), delta: Math.round(kcal - tdeeKcal), eligibility: elig, notes }
}

/* ---------- macros ---------- */
export function macros({ kcal, weightKg, goalKind, settings = DEFAULT_SETTINGS, overrides = {} }) {
  const k = settings.kcalPerG
  const pPerKg = overrides.proteinPerKg ?? settings.proteinPerKg[goalKind] ?? 1.6
  const fatPct = overrides.fatPercent ?? settings.fatPercent
  let proteinG = Math.round(weightKg * pPerKg)
  let fatG = Math.round((kcal * fatPct) / k.fat)
  fatG = Math.max(fatG, Math.round(weightKg * settings.minFatPerKg))
  let carbsG = Math.round((kcal - proteinG * k.protein - fatG * k.fat) / k.carbs)
  if (carbsG < 0) { // protein+fat exceed kcal: trim protein, keep carbs at 0
    carbsG = 0
    proteinG = Math.max(0, Math.round((kcal - fatG * k.fat) / k.protein))
  }
  const pk = proteinG * k.protein
  const ck = carbsG * k.carbs
  const fk = fatG * k.fat
  const total = pk + ck + fk || 1
  return {
    protein: { g: proteinG, kcal: pk, pct: round((pk / total) * 100) },
    carbs: { g: carbsG, kcal: ck, pct: round((ck / total) * 100) },
    fat: { g: fatG, kcal: fk, pct: round((fk / total) * 100) }
  }
}

/* ---------- water ---------- */
export function waterGoalMl(weightKg, settings = DEFAULT_SETTINGS, override) {
  if (override > 0) return Math.round(override)
  return Math.round((weightKg * settings.waterMlPerKg) / 50) * 50
}

/* ---------- weekly workout goal ---------- */
export function weeklyWorkoutGoal({ experience = 'beginner', daysAvailable = 3, goalKind }) {
  const cap = { beginner: 3, intermediate: 4, advanced: 5 }[experience] ?? 3
  const base = goalKind === 'maintain' || goalKind === 'fitness' ? Math.min(cap, 3) : cap
  return Math.max(1, Math.min(base, daysAvailable || base, 6))
}

/* ---------- everything together ---------- */
export function analyze(input, settings = DEFAULT_SETTINGS) {
  const weightKg = Number(input.weightKg) || 0
  const heightCm = Number(input.heightCm) || 0
  const age = Number(input.age) || 0
  const sex = input.sex === 'female' ? 'female' : 'male'
  const goalKind = input.goalKind || 'maintain'
  const factor = Number(input.activityFactor) || settings.activityFactors.light
  const bf = Number(input.bodyFat) > 0 ? Number(input.bodyFat) : null

  const useKatch = Boolean(input.useKatch && bf)
  const bmrVal = useKatch ? bmrKatch({ weightKg, bodyFat: bf }) : bmrMifflin({ sex, weightKg, heightCm, age })
  const tdeeVal = tdee(bmrVal, factor)
  const goal = calorieGoal({ tdeeKcal: tdeeVal, sex, goalKind, rate: input.rate, settings, flags: input.flags, age })
  const m = macros({ kcal: goal.kcal, weightKg, goalKind, settings, overrides: input.macroOverrides })
  const bmiVal = bmi(weightKg, heightCm)
  return {
    bmi: round(bmiVal, 1),
    bmiClass: bmiClass(bmiVal),
    bmr: Math.round(bmrVal),
    bmrFormula: useKatch ? 'katch' : 'mifflin',
    activityFactor: factor,
    tdee: Math.round(tdeeVal),
    kcal: goal.kcal,
    delta: goal.delta,
    eligibility: goal.eligibility,
    notes: goal.notes,
    macros: m,
    water: waterGoalMl(weightKg, settings, input.waterOverride),
    weeklyWorkouts: weeklyWorkoutGoal({ experience: input.experience, daysAvailable: input.daysPerWeek, goalKind })
  }
}
