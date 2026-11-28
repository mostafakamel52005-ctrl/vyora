import React, { useEffect } from 'react'

const PATHS = {
  home: 'M3 10.6 12 3l9 7.6V21a1 1 0 0 1-1 1h-5.2v-6.6H9.2V22H4a1 1 0 0 1-1-1z',
  plus: 'M12 5v14M5 12h14',
  chart: 'M4 20V10M10 20V4M16 20v-6M22 20H2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.4 8-6.4S20 17 20 21',
  flame: 'M12 2.5s5.5 4.8 5.5 9.2a5.5 5.5 0 0 1-11 0c0-1.9.9-3.3.9-3.3s.3 2.8 2.2 2.8 1-5.6 2.4-8.7z',
  drop: 'M12 3.2s6.2 6.6 6.2 11a6.2 6.2 0 0 1-12.4 0c0-4.4 6.2-11 6.2-11z',
  moon: 'M21 12.9A9 9 0 1 1 11.1 3a7 7 0 0 0 9.9 9.9z',
  heart: 'M12 20.3S4.6 15.7 4.6 10.7A4.2 4.2 0 0 1 12 8.2a4.2 4.2 0 0 1 7.4 2.5c0 5-7.4 9.6-7.4 9.6z',
  steps: 'M8.2 3.6c1.6 0 2.1 1.6 2.1 3.2s-.5 4.1-2.1 4.1S6 9.4 6 7.8s.6-4.2 2.2-4.2zM16.1 13c1.6 0 2.1 1.6 2.1 3.2s-.5 4.1-2.1 4.1-2.2-1.5-2.2-3.1.6-4.2 2.2-4.2z',
  dumbbell: 'M4 9v6M7.2 6.8v10.4M16.8 6.8v10.4M20 9v6M7.2 12h9.6',
  back: 'M15 5l-7 7 7 7',
  forward: 'M9 5l7 7-7 7',
  logout: 'M14.5 12H3.5m0 0 4-4m-4 4 4 4M13 4h5.5A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5H13',
  trash: 'M4 7h16M9.5 7V4.8h5V7M6.4 7l.9 13.2h9.4L17.6 7',
  bolt: 'M13.4 2 4.8 13.4h5.6L9.9 22l8.9-11.6h-5.7z',
  check: 'M4 12.5 9 17.5 20 6.5',
  close: 'M6 6l12 12M18 6 6 18',
  calendar: 'M4 7.5h16M7 3.5v4M17 3.5v4M4 5.5h16v15H4z',
  scale: 'M12 4v3M6 20h12M5 20a7 7 0 0 1 14 0M12 7a2 2 0 1 0 0 .01'
}

export function Icon({ name, size = 20, stroke = 1.9, fill = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name] || ''} />
    </svg>
  )
}

export function Card({ children, className = '', style }) {
  return (
    <div className={'card ' + className} style={style}>
      {children}
    </div>
  )
}

export function CardHead({ icon, title, right }) {
  return (
    <div className="card-head">
      <div className="card-title">
        {icon ? <Icon name={icon} size={16} /> : null}
        <span>{title}</span>
      </div>
      {right}
    </div>
  )
}

export function Bar({ value, max, color = 'var(--lime)' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="bar">
      <i style={{ width: pct + '%', background: color }} />
    </div>
  )
}

export function Ring({ value, max, size = 208, stroke = 13, label, sub }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const over = max > 0 && value > max
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--lime)" }} />
            <stop offset="100%" style={{ stopColor: "var(--green)" }} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="ring-track" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="ring-arc"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="ring-in">
        <div className="ring-num num" style={over ? { color: 'var(--orange)' } : undefined}>
          {label}
        </div>
        <div className="ring-sub">{sub}</div>
      </div>
    </div>
  )
}

export function Stat({ icon, label, value, unit, color = 'var(--lime)' }) {
  return (
    <div className="stat">
      <div className="stat-ic" style={{ background: color + '22', color }}>
        <Icon name={icon} size={15} />
      </div>
      <div className="stat-val">
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      <div className="stat-lbl">{label}</div>
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <em>{hint}</em> : null}
    </label>
  )
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o.value)} type="button" className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Sheet({ title, onClose, children, closeLabel }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label={closeLabel}>
            <Icon name="close" size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function TabBar({ tab, setTab, t }) {
  const items = [
    ['today', 'home', t('tabHome')],
    ['log', 'flame', t('tabNutrition')],
    ['coach', 'dumbbell', t('tabWorkout')],
    ['progress', 'chart', t('tabProgress')],
    ['me', 'user', t('tabProfile')]
  ]
  return (
    <div className="tabbar">
      <div className="tabbar-in">
        {items.map(([key, icon, label]) => (
          <button key={key} className={'tab' + (tab === key ? ' on' : '')} onClick={() => setTab(key)} type="button">
            <Icon name={icon} size={19} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function LangToggle({ lang, setLang }) {
  return (
    <div className="lang-toggle">
      <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')} type="button">
        عربي
      </button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} type="button">
        EN
      </button>
    </div>
  )
}
