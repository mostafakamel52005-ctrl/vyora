// Cloudflare Pages Function: POST /api/chat
// Server-side proxy for Google Gemini. The key lives only in the Pages secret GEMINI_API_KEY and never reaches the browser.
// Model names retire quickly. Try these in order; set GEMINI_MODEL to put another one first.
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
const MAX_MSGS = 16
const MAX_CHARS = 1200
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 15 // per IP per 10 minutes (per isolate; add a KV binding named RATE for a global limit)
const hits = new Map()

const EMERGENCY = /(chest pain|can'?t breathe|difficulty breathing|faint|suicid|kill myself|overdose|ألم في الصدر|وجع في الصدر|مش قادر اتنفس|ضيق نفس|اغم|انتحار|اموت نفسي)/i
const EMERGENCY_REPLY = {
  ar: 'الأعراض دي ممكن تكون خطيرة. وقّف أي مجهود واتصل بالإسعاف (123 في مصر) أو روح أقرب طوارئ دلوقتي. أنا مش بديل عن دكتور.',
  en: 'These symptoms can be serious. Stop any exercise and call your local emergency number or go to the nearest emergency room now. I cannot replace a doctor.'
}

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

function system(lang, ctx) {
  const t = ctx && typeof ctx === 'object' ? ctx : {}
  const facts = ['kcal', 'protein', 'carbs', 'fat', 'water'].filter((k) => Number(t[k]) > 0).map((k) => `${k}: ${Math.round(Number(t[k]))}`).join(', ')
  return [
    'You are the VYORA fitness coach inside a fitness and nutrition app. Tagline: Your Body. Your Evolution.',
    lang === 'ar' ? 'Reply in Egyptian-friendly Arabic, short and practical.' : 'Reply in clear, short English.',
    'Safety rules: give no medical diagnoses; no extreme calorie restriction or unsafe weight-loss advice; no supplement prescriptions; never claim to replace a doctor; if the user describes a possible emergency, tell them to contact emergency services; do not recommend exercising through concerning symptoms; say when you are unsure; never invent user data; use only the facts given below.',
    facts ? `The user's current daily targets: ${facts}.` : 'No personal targets were provided.',
    'Keep answers under 150 words unless asked for more. Numbers are estimates.'
  ].join('\n')
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url)
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== url.host) return json({ error: 'forbidden' }, 403)
  if (!env.GEMINI_API_KEY) return json({ error: 'not_configured' }, 503)
  const ip = request.headers.get('cf-connecting-ip') || 'unknown'
  if (limited(ip)) return json({ error: 'rate_limited' }, 429)
  if (env.RATE) {
    const key = 'd:' + new Date().toISOString().slice(0, 10)
    const n = Number(await env.RATE.get(key)) || 0
    if (n >= Number(env.DAILY_CAP || 500)) return json({ error: 'daily_cap' }, 429)
    await env.RATE.put(key, String(n + 1), { expirationTtl: 172800 })
  }
  let body
  try { body = await request.json() } catch { return json({ error: 'bad_json' }, 400) }
  const lang = body.lang === 'en' ? 'en' : 'ar'
  const msgs = Array.isArray(body.messages) ? body.messages.slice(-MAX_MSGS) : []
  const contents = msgs
    .filter((m) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .map((m) => ({ role: m.role, parts: [{ text: m.text.slice(0, MAX_CHARS) }] }))
  if (!contents.length || contents[contents.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400)
  const last = contents[contents.length - 1].parts[0].text
  if (EMERGENCY.test(last)) return json({ reply: EMERGENCY_REPLY[lang], emergency: true })

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: system(lang, body.context) }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 600 }
  })
  const order = [env.GEMINI_MODEL, ...MODELS].filter(Boolean)
  let status = 0
  for (const model of order) {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 12000)
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        signal: ctl.signal,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: payload
      })
      status = r.status
      if (!r.ok) { if (r.status === 404 || r.status === 503 || r.status === 429) continue; break }
      const data = await r.json()
      const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim()
      if (text) return json({ reply: text })
    } catch {
      status = 0
    } finally {
      clearTimeout(timer)
    }
  }
  return json({ error: 'upstream', status }, 502)
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405)
