import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/chat.js'

const mk = (body, headers = {}) => new Request('https://x.dev/api/chat', { method: 'POST', headers: { 'cf-connecting-ip': headers.ip || '1.1.1.1', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
const env = { GEMINI_API_KEY: 'test-key' }

test('503 without key', async () => {
  const r = await onRequestPost({ request: mk({}), env: {} })
  assert.equal(r.status, 503)
})
test('rejects foreign origin', async () => {
  const r = await onRequestPost({ request: mk({}, { origin: 'https://evil.dev' }), env })
  assert.equal(r.status, 403)
})
test('validates body', async () => {
  assert.equal((await onRequestPost({ request: mk('nope', { ip: '2.2.2.2' }), env })).status, 400)
  assert.equal((await onRequestPost({ request: mk({ messages: [] }, { ip: '2.2.2.2' }), env })).status, 400)
})
test('emergency text short-circuits without calling upstream', async () => {
  globalThis.fetch = () => { throw new Error('should not be called') }
  const r = await onRequestPost({ request: mk({ lang: 'en', messages: [{ role: 'user', text: 'I have chest pain' }] }, { ip: '3.3.3.3' }), env })
  const d = await r.json()
  assert.equal(d.emergency, true)
})
test('returns reply and never leaks the key', async () => {
  let seen
  globalThis.fetch = async (u, o) => { seen = { u, o }; return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'hello' }] } }] })) }
  const r = await onRequestPost({ request: mk({ lang: 'en', messages: [{ role: 'user', text: 'hi' }] }, { ip: '4.4.4.4' }), env })
  const txt = await r.text()
  assert.ok(txt.includes('hello'))
  assert.ok(!txt.includes('test-key'))
  assert.equal(seen.o.headers['x-goog-api-key'], 'test-key')
  assert.ok(!seen.u.includes('test-key'))
})
test('upstream error maps to 502 so the client falls back', async () => {
  globalThis.fetch = async () => new Response('{}', { status: 500 })
  const r = await onRequestPost({ request: mk({ messages: [{ role: 'user', text: 'hi' }] }, { ip: '5.5.5.5' }), env })
  assert.equal(r.status, 502)
})
test('rate limits per IP', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }))
  let last
  for (let i = 0; i < 16; i++) last = await onRequestPost({ request: mk({ messages: [{ role: 'user', text: 'hi' }] }, { ip: '6.6.6.6' }), env })
  assert.equal(last.status, 429)
})

import { onRequestPost as food } from '../functions/api/food.js'
const gem = (obj) => async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }] }))
test('food: returns estimates and clamps numbers', async () => {
  globalThis.fetch = gem({ items: [{ name: 'x', edible: true, serving: '1', kcal: 99999, protein_g: -5, carbs_g: 10, fat_g: 2 }] })
  const r = await food({ request: mk({ text: 'x' }, { ip: '7.7.7.7' }), env })
  const d = await r.json()
  assert.equal(d.items[0].kcal, 3000); assert.equal(d.items[0].protein_g, 0)
})
test('food: non-food has no numbers', async () => {
  globalThis.fetch = gem({ items: [{ name: 'mud', edible: false, note: 'not food', kcal: 500 }] })
  const d = await (await food({ request: mk({ text: 'mud' }, { ip: '8.8.8.8' }), env })).json()
  assert.equal(d.items[0].edible, false); assert.equal(d.items[0].kcal, undefined)
})
test('food: validation and 503 without key', async () => {
  assert.equal((await food({ request: mk({ text: '' }, { ip: '9.9.9.9' }), env })).status, 400)
  assert.equal((await food({ request: mk({ text: 'a' }), env: {} })).status, 503)
})
