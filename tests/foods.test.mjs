import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMeal, itemMacros } from '../src/lib/foods.js'

for (const [txt, key] of [['بسكويت', 'biscuit'], ['شيبسي', 'chips'], ['2 biscuits', 'biscuit'], ['chips', 'chips'], ['شوكولاتة', 'chocolate'], ['فرايز', 'fries'], ['3 بيض', 'egg']]) {
  test('known: ' + txt, () => {
    const r = parseMeal(txt, 'ar')
    assert.equal(r.unknown.length, 0)
    assert.equal(r.items[0].key, key)
    assert.ok(itemMacros(r.items[0]).kcal > 0)
  })
}
test('packaged and unusual items go to the estimator instead of being dropped', () => {
  for (const t of ['اندومي', 'oreo', 'طين', 'تويكس', 'بيبسي']) {
    const r = parseMeal(t, 'ar')
    assert.equal(r.items.length + r.unknown.length >= 1, true)
  }
  assert.deepEqual(parseMeal('اندومي', 'ar').unknown, ['اندومي'])
})
test('mixed meal: known items resolve and unknown ones are returned separately', () => {
  const r = parseMeal('2 بيض و اندومي و بسكويت', 'ar')
  assert.equal(r.items.length, 2)
  assert.equal(r.unknown.length, 1)
})
test('estimated items scale by quantity', () => {
  const m = itemMacros({ est: true, mult: 2, kcal: 100, protein_g: 3, carbs_g: 10, fat_g: 2 })
  assert.equal(m.kcal, 200); assert.equal(m.protein_g, 6)
})

test('multi-food with + separators and quantities (user phrases)', () => {
  const r = parseMeal('3 معالق فول + نص رغيف+خيارة', 'ar')
  assert.equal(r.unknown.length, 0)
  assert.deepEqual(r.items.map((i) => i.key), ['ful', 'eish', 'cucumber'])
  assert.equal(r.items[0].grams, 60)
  assert.equal(r.items[0].mult, 0.3)
  assert.equal(itemMacros(r.items[0]).kcal, 66)
  assert.equal(r.items[1].mult, 0.5)
  assert.equal(r.items[2].mult, 1)
  assert.match(r.items[0].desc, /3 معالق/)
})
test('separators: comma, arabic comma, newline, و', () => {
  for (const t of ['بيض, عيش، رز', 'بيض\nعيش\nرز', 'بيض و عيش و رز', 'بيض+عيش+رز']) assert.equal(parseMeal(t, 'ar').items.length, 3, t)
})
test('quantities: spoon, cup, piece, half, quarter, grams', () => {
  assert.equal(parseMeal('معلقتين فول', 'ar').items[0].grams, 40)
  assert.equal(parseMeal('كوب رز', 'ar').items[0].mult, 1)
  assert.equal(parseMeal('2 قطعة بسكويت', 'ar').items[0].mult, 2)
  assert.equal(parseMeal('ربع رغيف', 'ar').items[0].mult, 0.25)
  assert.equal(parseMeal('نص رغيف', 'ar').items[0].mult, 0.5)
  assert.equal(parseMeal('150 جرام رز', 'ar').items[0].grams, 150)
  assert.equal(parseMeal('3 spoons ful + half bread', 'en').items.length, 2)
})
