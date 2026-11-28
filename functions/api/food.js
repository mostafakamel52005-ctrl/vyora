// Cloudflare Pages Function: POST /api/food
// Estimates calories and macros for foods that are not in the built-in database. Key stays server-side (GEMINI_API_KEY).
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 30
const hits = new Map()

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

function limited(ip) {
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  if (arr.length >= MAX_PER_WINDOW) { hits.set(ip, arr); return true }
  arr.push(now); hits.set(ip, arr)
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k)
  return false
}

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          edible: { type: 'BOOLEAN' },
          serving: { type: 'STRING' },
          kcal: { type: 'NUMBER' },
          protein_g: { type: 'NUMBER' },
          carbs_g: { type: 'NUMBER' },
          fat_g: { type: 'NUMBER' },
          note: { type: 'STRING' }
        },
        required: ['name', 'edible']
      }
    }
  },
  required: ['items']
}

const PROMPT = (lang) => [
  'You estimate nutrition for a food-logging app. The user typed one or more foods (Arabic or English, often Egyptian dishes).',
  'The text may describe everything the user ate in a whole day (several meals, spoken-style Egyptian Arabic, separators like +, و, commas or new lines). Split it into separate foods and return one item per food; never merge several foods into one item.',
  'Return one item per food. Use the quantity the user wrote (for example "200 g", "2 pieces"); spoon (معلقة) is about 15-20 g, half (نص) and quarter (ربع) scale one typical serving; if none, use one typical serving and say which in "serving".',
  'Values must be realistic estimates for that exact serving: kcal, protein_g, carbs_g, fat_g.',
  'If the thing is not food or not safe to eat (for example mud, soap, paper, plastic), set edible=false, leave the numbers out, and put a short honest note saying it is not food and has no useful calories; if it is harmful, say it can be harmful and suggest asking a doctor if the craving is frequent.',
  'Never invent precise numbers for non-food. Keep "name" short and in the language of the user.',
  lang === 'ar' ? 'Write "serving" and "note" in simple Egyptian-friendly Arabic.' : 'Write "serving" and "note" in simple English.'
].join('\n')

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url)
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== url.host) return json({ error: 'forbidden' }, 403)
  if (!env.GEMINI_API_KEY) return json({ error: 'not_configured' }, 503)
  if (limited(request.headers.get('cf-connecting-ip') || 'unknown')) return json({ error: 'rate_limited' }, 429)
  let body
  try { body = await request.json() } catch { return json({ error: 'bad_json' }, 400) }
  const lang = body.lang === 'en' ? 'en' : 'ar'
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 1500) : ''
  if (!text) return json({ error: 'bad_request' }, 400)

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: PROMPT(lang) }] },
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 4000, responseMimeType: 'application/json', responseSchema: SCHEMA }
  })
  let status = 0
  for (const model of [env.GEMINI_MODEL, ...MODELS].filter(Boolean)) {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 25000)
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: payload
      })
      status = r.status
      if (!r.ok) { if (r.status === 404 || r.status === 503 || r.status === 429) continue; break }
      const data = await r.json()
      const raw = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('')
      const parsed = JSON.parse(raw)
      const items = (Array.isArray(parsed.items) ? parsed.items : []).slice(0, 40).map((i) => {
        const edible = i.edible !== false
        const n = (v, max) => Math.max(0, Math.min(max, Math.round((Number(v) || 0) * 10) / 10))
        return edible
          ? { name: String(i.name || text).slice(0, 80), edible: true, serving: String(i.serving || '').slice(0, 80), kcal: Math.round(n(i.kcal, 3000)), protein_g: n(i.protein_g, 300), carbs_g: n(i.carbs_g, 500), fat_g: n(i.fat_g, 300) }
          : { name: String(i.name || text).slice(0, 80), edible: false, note: String(i.note || '').slice(0, 240) }
      })
      if (items.length) return json({ items })
    } catch {
      status = 0
    } finally {
      clearTimeout(timer)
    }
  }
  return json({ error: 'upstream', status }, 502)
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405)
