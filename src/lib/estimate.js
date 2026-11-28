// Ask the server-side estimator (Gemini) about foods that are not in the built-in database.
// Returns null when the service is unavailable so callers can fall back to manual entry.
export async function estimateFoods(text, lang) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 30000)
  try {
    const r = await fetch('/api/food', {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, lang })
    })
    if (!r.ok) return null
    const d = await r.json()
    return Array.isArray(d.items) && d.items.length ? d.items : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
