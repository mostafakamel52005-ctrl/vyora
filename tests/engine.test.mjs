import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/lib/engine.js'

test('unit conversions round trip', () => {
  assert.ok(Math.abs(E.lbToKg(E.kgToLb(80)) - 80) < 1e-9)
  assert.deepEqual(E.cmToFtIn(180), { ft: 5, in: 11 })
  assert.ok(Math.abs(E.ftInToCm(6, 0) - 182.88) < 1e-9)
})

test('BMI value and classes', () => {
  assert.equal(E.round(E.bmi(70, 175), 1), 22.9)
  assert.equal(E.bmi(0, 175), 0)
  assert.equal(E.bmiClass(18.4), 'under')
  assert.equal(E.bmiClass(18.5), 'normal')
  assert.equal(E.bmiClass(24.9), 'normal')
  assert.equal(E.bmiClass(25), 'over')
  assert.equal(E.bmiClass(30), 'obese')
  assert.equal(E.bmiClass(0), 'unknown')
})

test('Mifflin-St Jeor male and female', () => {
  assert.equal(E.bmrMifflin({ sex: 'male', weightKg: 80, heightCm: 180, age: 30 }), 800 + 1125 - 150 + 5)
  assert.equal(E.bmrMifflin({ sex: 'female', weightKg: 60, heightCm: 165, age: 25 }), 600 + 1031.25 - 125 - 161)
})

test('TDEE uses factor', () => {
  assert.equal(E.tdee(1700, 1.55), 2635)
  assert.deepEqual(Object.values(E.ACTIVITY_FACTORS), [1.2, 1.375, 1.55, 1.725, 1.9])
})

test('lose fat deficit is capped and floored', () => {
  const g = E.calorieGoal({ tdeeKcal: 2600, sex: 'male', goalKind: 'lose_fat', rate: 'fast', age: 30 })
  assert.ok(g.kcal >= 2600 * 0.75 - 1, 'never more than 25% below TDEE')
  const low = E.calorieGoal({ tdeeKcal: 1500, sex: 'female', goalKind: 'lose_fat', rate: 'normal', age: 30 })
  assert.ok(low.kcal >= 1200)
})

test('no automatic loss target for minors, pregnancy, ED concern, medical', () => {
  for (const flags of [{ pregnant: true }, { edConcern: true }, { medical: true }]) {
    const g = E.calorieGoal({ tdeeKcal: 2400, sex: 'female', goalKind: 'lose_fat', age: 30, flags })
    assert.equal(g.kcal, 2400)
    assert.ok(g.eligibility.blockLoss)
  }
  const minor = E.calorieGoal({ tdeeKcal: 2400, sex: 'male', goalKind: 'lose_fat', age: 16 })
  assert.equal(minor.delta, 0)
  assert.ok(minor.eligibility.reasons.includes('minor'))
})

test('muscle gain surplus is modest', () => {
  const g = E.calorieGoal({ tdeeKcal: 2500, sex: 'male', goalKind: 'build_muscle', rate: 'fast', age: 25 })
  assert.ok(g.delta > 0 && g.delta <= 2500 * 0.15)
})

test('macros add up and report percentages', () => {
  const m = E.macros({ kcal: 2400, weightKg: 75, goalKind: 'build_muscle' })
  const kcal = m.protein.g * 4 + m.carbs.g * 4 + m.fat.g * 9
  assert.ok(Math.abs(kcal - 2400) <= 8)
  assert.ok(Math.abs(m.protein.pct + m.carbs.pct + m.fat.pct - 100) <= 1)
  assert.equal(m.protein.g, 135)
})

test('macro overrides are respected and carbs never negative', () => {
  const m = E.macros({ kcal: 1200, weightKg: 100, goalKind: 'lose_fat', overrides: { proteinPerKg: 3 } })
  assert.ok(m.carbs.g >= 0)
  const m2 = E.macros({ kcal: 2000, weightKg: 70, goalKind: 'maintain', overrides: { proteinPerKg: 2, fatPercent: 0.3 } })
  assert.equal(m2.protein.g, 140)
  assert.equal(m2.fat.g, Math.round((2000 * 0.3) / 9))
})

test('water goal', () => {
  assert.equal(E.waterGoalMl(70), 2450)
  assert.equal(E.waterGoalMl(70, E.DEFAULT_SETTINGS, 3000), 3000)
})

test('analyze end to end', () => {
  const r = E.analyze({ sex: 'male', age: 21, heightCm: 175, weightKg: 70, activityFactor: 1.55, goalKind: 'maintain', experience: 'beginner', daysPerWeek: 4 })
  assert.equal(r.bmr, Math.round(10 * 70 + 6.25 * 175 - 105 + 5))
  assert.equal(r.tdee, Math.round((10 * 70 + 6.25 * 175 - 105 + 5) * 1.55))
  assert.equal(r.kcal, r.tdee)
  assert.equal(r.weeklyWorkouts, 3)
  assert.equal(r.bmiClass, 'normal')
})

test('Katch-McArdle only when chosen and body fat known', () => {
  const a = E.analyze({ sex: 'male', age: 30, heightCm: 180, weightKg: 80, bodyFat: 15, activityFactor: 1.2, useKatch: true })
  assert.equal(a.bmrFormula, 'katch')
  const b = E.analyze({ sex: 'male', age: 30, heightCm: 180, weightKg: 80, activityFactor: 1.2, useKatch: true })
  assert.equal(b.bmrFormula, 'mifflin')
})
