import React, { useEffect, useRef, useState } from 'react'
import { Card } from '../components/ui.jsx'
import { reply } from '../lib/bot.js'

const clean = (t) => String(t).replace(/\*\*(.+?)\*\*/gs, '$1').replace(/^\s*[*-] /gm, '• ').replace(/^#{1,6}\s*/gm, '').replace(/\*(\S[^*]*)\*/g, '$1')

export default function Chat({ lang, targets, profile }) {
  const ar = lang === 'ar'
  const key = 'pulse.chat'
  const [msgs, setMsgs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] }
  })
  const [text, setText] = useState('')
  const end = useRef(null)

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(msgs.slice(-60)))
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgs])

  const [busy, setBusy] = useState(false)

  const askServer = async (history) => {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 16000)
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        signal: ctl.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          lang,
          context: { kcal: targets.kcal, protein: targets.protein, carbs: targets.carbs, fat: targets.fat, water: targets.water },
          messages: history.map((m) => ({ role: m.r === 'u' ? 'user' : 'model', text: m.t }))
        })
      })
      if (!r.ok) return null
      const d = await r.json()
      return d && typeof d.reply === 'string' && d.reply ? d.reply : null
    } catch {
      return null
    } finally {
      clearTimeout(timer)
    }
  }

  const send = async (q) => {
    const m = (q ?? text).trim()
    if (!m || busy) return
    const ctx = {
      lang, targets, profile,
      wake: localStorage.getItem('pulse.wake') || '07:00',
      sleepNeed: Number(localStorage.getItem('pulse.sleepNeed')) || 8
    }
    const next = [...msgs, { r: 'u', t: m }]
    setMsgs(next)
    setText('')
    setBusy(true)
    const ai = await askServer(next.slice(-12))
    // Fall back to the offline coach if the AI service is unavailable, limited or slow.
    setMsgs((s) => [...s, ai ? { r: 'b', t: ai, ai: true } : { r: 'b', t: reply(m, ctx), off: true }])
    setBusy(false)
  }

  const chips = ar
    ? ['كام سعرات 3 بيض وعيش بلدي', 'تمارين صدر', 'جدول 4 أيام', 'سعراتي', 'انام امتى', 'ازاي أبني عضل', 'الكرياتين', 'كارديو']
    : ['calories in 3 eggs and baladi bread', 'chest exercises', '4 day plan', 'my calories', 'when to sleep', 'how to build muscle', 'creatine', 'cardio']

  return (
    <>
      <Card>
        {msgs.length === 0 ? (
          <div className="tip" style={{ marginTop: 0 }}>
            {ar ? 'أنا مدربك الشخصي. اسألني عن أي أكل أو تمرين أو وظيفة في الجسم. بجاوب بالذكاء الاصطناعي، ولو الخدمة مش متاحة برجع لقاعدة بياناتي بدون إنترنت.' : 'I am your personal coach. Ask about any food, exercise or body function. I answer with AI, and fall back to my built-in offline database if the service is unavailable.'}
          </div>
        ) : null}
        <div className="chat">
          {msgs.map((m, i) => (
            <div key={i} className={'bub ' + m.r}>{m.ai ? clean(m.t) : m.t}{m.off ? <div className="li-sub" style={{ marginTop: 4 }}>{ar ? 'ردّ أوفلاين' : 'offline reply'}</div> : null}</div>
          ))}
          {busy ? <div className="bub b">…</div> : null}
          <div ref={end} />
        </div>
        <div className="chips-row">
          {chips.map((c) => (
            <button key={c} type="button" className="chip-q" onClick={() => send(c)}>{c}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send() }} className="chat-in">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={ar ? 'اسأل أي حاجة...' : 'Ask anything...'} />
          <button className="btn" type="submit" disabled={busy}>{ar ? 'إرسال' : 'Send'}</button>
        </form>
        {msgs.length ? (
          <button type="button" className="btn ghost small block" style={{ marginTop: 8 }} onClick={() => setMsgs([])}>{ar ? 'مسح المحادثة' : 'Clear chat'}</button>
        ) : null}
      </Card>
      <div className="tip" style={{ textAlign: 'center' }}>{ar ? 'معلومات عامة وتقديرية، مش بديل لدكتور.' : 'General estimates, not a substitute for a doctor.'}</div>
    </>
  )
}
