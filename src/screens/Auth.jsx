import React, { useState } from 'react'
import { api, mode, resetPassword } from '../lib/backend.js'
import { Logo } from '../components/Logo.jsx'
import { Field, Icon, LangToggle } from '../components/ui.jsx'

const ERR_KEYS = {
  wrongCreds: 'errWrongCreds',
  userExists: 'errUserExists',
  passwordShort: 'errPasswordShort',
  invalidEmail: 'errInvalidEmail',
  network: 'errNetwork'
}

export default function Auth({ t, lang, setLang, onSignedIn }) {
  const [view, setView] = useState('welcome')
  const tab = view === 'up' ? 'up' : 'in'
  const setTab = (v) => setView(v)
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  const submitReset = async (e) => {
    e.preventDefault()
    setErr('')
    setOk('')
    const mail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return setErr(t('errInvalidEmail'))
    setBusy(true)
    try {
      await resetPassword(mail)
      setOk(t('resetSent'))
    } catch (e2) {
      setErr(e2 && e2.message === 'localReset' ? t('resetLocal') : t(ERR_KEYS[e2 && e2.message] || 'errGeneric'))
    }
    setBusy(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setOk('')
    const mail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return setErr(t('errInvalidEmail'))
    if (pass.length < 6) return setErr(t('errPasswordShort'))
    setBusy(true)
    try {
      if (tab === 'in') {
        const u = await api.signIn(mail, pass)
        await onSignedIn(u)
      } else {
        const r = await api.signUp(mail, pass)
        if (r.needsConfirm) setOk(t('confirmEmail'))
        else await onSignedIn(r.user)
      }
    } catch (e2) {
      setErr(t(ERR_KEYS[e2 && e2.message] || 'errGeneric'))
    }
    setBusy(false)
  }

  if (view === 'welcome') {
    return (
      <div className="welcome">
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <LangToggle lang={lang} setLang={setLang} />
        </div>
        <div className="hero-c">
          <div className="logo-mark"><Logo size={88} /></div>
          <h1>VYORA</h1>
          <div className="muted">{t('tagline')}</div>
          <div className="pts">
            {['w1', 'w2', 'w3'].map((k) => (
              <div className="pt" key={k}><Icon name="check" size={18} />{t(k)}</div>
            ))}
          </div>
        </div>
        <button className="btn block" type="button" onClick={() => setView('up')}>{t('getStarted')}</button>
        <button className="btn ghost block" style={{ marginTop: 8 }} type="button" onClick={() => setView('in')}>{t('logIn')}</button>
        <p className="foot-note">{t('welcomeNote')}</p>
      </div>
    )
  }

  if (view === 'forgot') {
    return (
      <div className="auth">
        <div className="auth-hero"><div className="logo-mark"><Logo size={72} /></div><h1>VYORA</h1></div>
        <div className="card">
          <form onSubmit={submitReset}>
            <Field label={t('email')}>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" inputMode="email" dir="ltr" />
            </Field>
            {err ? <p className="err">{err}</p> : null}
            {ok ? <p className="ok">{ok}</p> : null}
            <button className="btn block" type="submit" disabled={busy}>{busy ? t('working') : t('resetSend')}</button>
          </form>
          <div className="switch-line"><button type="button" onClick={() => { setView('in'); setErr(''); setOk('') }}>{t('backToLogin')}</button></div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth">
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="auth-hero">
        <div className="logo-mark">
          <Logo size={72} />
        </div>
        <h1>VYORA</h1>
        <div className="tag">{t('tagline')}</div>
        <div className="mode">
          <span className="chip">
            <Icon name={mode === 'cloud' ? 'check' : 'user'} size={12} />
            {mode === 'cloud' ? t('modeCloud') : t('modeLocal')}
          </span>
        </div>
      </div>

      <div className="card">
        <form onSubmit={submit}>
          <Field label={t('email')}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              dir="ltr"
            />
          </Field>
          <Field label={t('password')}>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="••••••"
              autoComplete={tab === 'in' ? 'current-password' : 'new-password'}
              dir="ltr"
            />
          </Field>

          {err ? <p className="err">{err}</p> : null}
          {ok ? <p className="ok">{ok}</p> : null}

          <button className="btn block" type="submit" disabled={busy} style={{ marginTop: 6 }}>
            {busy ? t('working') : tab === 'in' ? t('signIn') : t('signUp')}
          </button>
        </form>

        {tab === 'in' && (
          <div className="switch-line"><button type="button" onClick={() => { setView('forgot'); setErr(''); setOk('') }}>{t('forgot')}</button></div>
        )}
        <div className="switch-line">
          {tab === 'in' ? t('noAccount') : t('haveAccount')}{' '}
          <button type="button" onClick={() => { setView(tab === 'in' ? 'up' : 'in'); setErr(''); setOk('') }}>
            {tab === 'in' ? t('signUp') : t('signIn')}
          </button>
        </div>
      </div>

      <p className="foot-note">{mode === 'cloud' ? t('cloudNote') : t('localNote')}</p>
    </div>
  )
}
