import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api, cleanProfile, mode } from './lib/backend.js'
import { makeT } from './i18n.js'
import { computeTargets, num, todayISO } from './lib/calc.js'
import Auth from './screens/Auth.jsx'
import Onboarding from './screens/Onboarding.jsx'
import Today from './screens/Today.jsx'
import LogScreen from './screens/Nutrition.jsx'
import Workout from './screens/Workout.jsx'
import Progress from './screens/Progress.jsx'
import Profile from './screens/Profile.jsx'
import Coach from './screens/Coach.jsx'
import Chat from './screens/Chat.jsx'
import Library from './screens/Library.jsx'
import SmartLog from './components/SmartLog.jsx'
import { Icon, LangToggle, Segmented, TabBar } from './components/ui.jsx'
import { Logo } from './components/Logo.jsx'

export default function App() {
  const [lang, setLangState] = useState(() => localStorage.getItem('vyora.lang') || localStorage.getItem('pulse.lang') || 'ar')
  const t = useMemo(() => makeT(lang), [lang])

  const [theme, setThemeState] = useState(() => localStorage.getItem('vyora.theme') || 'dark')
  const [units, setUnitsState] = useState(() => localStorage.getItem('vyora.units') || 'metric')
  const [splash, setSplash] = useState(true)
  const [coachOpen, setCoachOpen] = useState(false)
  const setTheme = useCallback((v) => { setThemeState(v); localStorage.setItem('vyora.theme', v) }, [])
  const setUnits = useCallback((v) => { setUnitsState(v); localStorage.setItem('vyora.units', v) }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const m = document.querySelector('meta[name="theme-color"]')
    if (m) m.setAttribute('content', theme === 'light' ? '#F4F6F4' : '#0B0D0F')
  }, [theme])
  useEffect(() => {
    const id = setTimeout(() => setSplash(false), 1100)
    return () => clearTimeout(id)
  }, [])
  const [booting, setBooting] = useState(true)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [days, setDays] = useState({})
  const [foods, setFoods] = useState([])
  const [workouts, setWorkouts] = useState([])

  const [tab, setTab] = useState('today')
  const [coachTab, setCoachTab] = useState('lib')
  const [date, setDate] = useState(todayISO())
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  const setLang = useCallback((l) => {
    setLangState(l)
    localStorage.setItem('vyora.lang', l)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const notify = useCallback((msg) => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 1900)
  }, [])

  const loadData = useCallback(async () => {
    const d = await api.loadAll()
    setProfile(d.profile || null)
    setDays(Object.fromEntries((d.days || []).map((r) => [r.date, r])))
    setFoods(d.foods || [])
    setWorkouts(d.workouts || [])
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const u = await api.getUser()
        if (!alive) return
        setUser(u)
        if (u) await loadData()
      } catch {
        /* stay on auth screen */
      }
      if (alive) setBooting(false)
    })()
    return () => {
      alive = false
    }
  }, [loadData])

  const onSignedIn = useCallback(
    async (u) => {
      setUser(u)
      await loadData()
      setBooting(false)
      setTab('today')
    },
    [loadData]
  )

  const signOut = useCallback(async () => {
    await api.signOut()
    setUser(null)
    setProfile(null)
    setDays({})
    setFoods([])
    setWorkouts([])
    setTab('today')
  }, [])

  const saveProfile = useCallback(
    async (p) => {
      const clean = cleanProfile({ ...p, lang })
      const saved = await api.saveProfile(clean)
      const firstTime = !profile
      setProfile({ ...clean, ...(saved || {}) })
      if (firstTime) {
        // Seed today's real entries from onboarding so history starts with the user's own numbers.
        const d = todayISO()
        const m = Object.fromEntries(Object.entries((clean.prefs && clean.prefs.measures) || {}).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)]))
        const patch = { weight_kg: clean.weight_kg }
        if (Object.keys(m).length) patch.measures = m
        try {
          const row = { ...patch, date: d }
          const r = await api.saveDay(row)
          setDays((s) => ({ ...s, [d]: { ...row, ...(r || {}) } }))
        } catch { /* non-fatal */ }
      }
      if (profile) notify(t('saved'))
    },
    [lang, notify, t, profile]
  )

  const saveDay = useCallback(
    async (patch) => {
      const row = { ...(days[date] || {}), ...patch, date }
      setDays((s) => ({ ...s, [date]: row }))
      try {
        const saved = await api.saveDay(row)
        if (saved) setDays((s) => ({ ...s, [date]: { ...row, ...saved } }))
      } catch {
        notify(t('errGeneric'))
      }
    },
    [date, days, notify, t]
  )

  const saveDayOn = useCallback(
    async (d, patch) => {
      const row = { ...(days[d] || {}), ...patch, date: d }
      setDays((s) => ({ ...s, [d]: row }))
      try {
        const saved = await api.saveDay(row)
        if (saved) setDays((s) => ({ ...s, [d]: { ...row, ...saved } }))
        notify(t('saved'))
      } catch {
        notify(t('errGeneric'))
      }
    },
    [days, notify, t]
  )

  const addFood = useCallback(
    async (food) => {
      try {
        const row = await api.addFood({ ...food, date })
        setFoods((s) => [row, ...s])
        notify(t('saved'))
      } catch {
        notify(t('errGeneric'))
      }
    },
    [date, notify, t]
  )

  const deleteFood = useCallback(
    async (id) => {
      setFoods((s) => s.filter((f) => f.id !== id))
      try {
        await api.deleteFood(id)
      } catch {
        notify(t('errGeneric'))
      }
    },
    [notify, t]
  )

  const addWorkout = useCallback(
    async (w) => {
      try {
        const row = await api.addWorkout({ ...w, date })
        setWorkouts((s) => [row, ...s])
        notify(t('saved'))
      } catch {
        notify(t('errGeneric'))
      }
    },
    [date, notify, t]
  )

  const deleteWorkout = useCallback(
    async (id) => {
      setWorkouts((s) => s.filter((x) => x.id !== id))
      try {
        await api.deleteWorkout(id)
      } catch {
        notify(t('errGeneric'))
      }
    },
    [notify, t]
  )

  /* ---------- boot / auth / onboarding ---------- */
  if (booting || splash) {
    return (
      <div className="splash">
        <div>
          <div className="logo-mark">
            <Logo size={112} />
          </div>
          <h1>VYORA</h1>
          <div className="tag">{t('tagline')}</div>
        </div>
      </div>
    )
  }

  if (!user) return <Auth t={t} lang={lang} setLang={setLang} onSignedIn={onSignedIn} />

  if (!profile) {
    return <Onboarding t={t} lang={lang} setLang={setLang} units={units} setUnits={setUnits} onDone={saveProfile} />
  }

  const targets = computeTargets(profile)
  const day = days[date] || { date }
  const dayFoods = foods.filter((f) => f.date === date)
  const dayWorkouts = workouts.filter((w) => w.date === date)

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Logo size={30} />
          </div>
          <div className="brand-txt">
            <span className="brand-name">VYORA</span>
            <span className="brand-sub">{t('tagline')}</span>
          </div>
        </div>
        <LangToggle lang={lang} setLang={setLang} />
      </header>

      {tab === 'today' && (
        <Today
          t={t}
          lang={lang}
          profile={profile}
          targets={targets}
          date={date}
          day={day}
          foods={dayFoods}
          workouts={dayWorkouts}
          onAddFood={addFood}
          onAddWorkout={addWorkout}
          onSaveDay={saveDay}
          onDeleteFood={deleteFood}
          onOpenLog={() => setTab('log')}
          name={profile.name || (user.email || '').split('@')[0]}
          go={(k) => { if (k === 'workout') { setTab('coach'); setCoachTab('lib') } else setTab(k) }}
          onCoach={() => setCoachOpen(true)}
        />
      )}

      {tab === 'log' && (
        <LogScreen
          lang={lang}
          t={t}
          date={date}
          setDate={setDate}
          day={day}
          foods={dayFoods}
          workouts={dayWorkouts}
          onSaveDay={saveDay}
          onAddFood={addFood}
          onDeleteFood={deleteFood}
          onAddWorkout={addWorkout}
          onDeleteWorkout={deleteWorkout}
        />
      )}

      {tab === 'coach' && (
        <Workout lang={lang} profile={profile} targets={targets} days={days} onAddWorkout={addWorkout} notify={notify} />
      )}

      {tab === 'progress' && (
        <Progress t={t} lang={lang} days={days} foods={foods} workouts={workouts} targets={targets} profile={profile} onSaveDayOn={saveDayOn} />
      )}

      {tab === 'me' && (
        <Profile
          t={t}
          lang={lang}
          setLang={setLang}
          theme={theme}
          setTheme={setTheme}
          units={units}
          setUnits={(u) => { setUnits(u); saveProfile({ ...profile, units: u }) }}
          profile={profile}
          targets={targets}
          user={user}
          mode={mode}
          days={days}
          foods={foods}
          workouts={workouts}
          onSaveProfile={saveProfile}
          onSignOut={signOut}
        />
      )}

      <button className="fab" type="button" onClick={() => setCoachOpen(true)}>
        <Icon name="bolt" size={17} fill />
        {t('coachFab')}
      </button>
      {coachOpen && (
        <div className="overlay-page">
          <div className="inner">
            <div className="row-between" style={{ marginBottom: 10 }}>
              <b style={{ fontSize: 18 }}>{t('coachFab')}</b>
              <button className="btn ghost small" type="button" onClick={() => setCoachOpen(false)}>{t('close')}</button>
            </div>
            <Chat lang={lang} targets={targets} profile={profile} />
          </div>
        </div>
      )}
      <TabBar tab={tab} setTab={setTab} t={t} />
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}
