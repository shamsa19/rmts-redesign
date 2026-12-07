import type { ReactNode } from 'react'
import { useNav, type ScreenName } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'

/* ------------------------------------------------------------------ icons */

type IconProps = { size?: number; stroke?: string }
const base = (size: number, stroke: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke,
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export const Icon = {
  back: ({ size = 22, stroke = '#1B2430' }: IconProps) => (
    <svg {...base(size, stroke)} strokeWidth={2.2}><path d="M15 18l-6-6 6-6" /></svg>
  ),
  tick: ({ size = 24, stroke = '#166534' }: IconProps) => (
    <svg {...base(size, stroke)} strokeWidth={2.6}><path d="M20 6L9 17l-5-5" /></svg>
  ),
  hand: ({ size = 20, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)}>
      <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6.5a1.5 1.5 0 0 1 3 0V13M17 12.5V9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.5a7 7 0 0 1-5.6-2.8L3.2 15.6a1.6 1.6 0 0 1 2.5-2L8 16" />
    </svg>
  ),
  grip: ({ size = 20, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)}><path d="M6 12a6 6 0 0 1 12 0v4a6 6 0 0 1-12 0z" /><path d="M9 10h6M9 14h6" /></svg>
  ),
  motion: ({ size = 20, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)}><path d="M4 14c3-6 13-6 16 0" /><path d="M12 4v6" /><circle cx="12" cy="18" r="2" /></svg>
  ),
  heart: ({ size = 20, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z" /></svg>
  ),
  vibrate: ({ size = 24, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)}><path d="M8 7a6 6 0 0 0 0 10M16 7a6 6 0 0 1 0 10M5 4a10 10 0 0 0 0 16M19 4a10 10 0 0 1 0 16" /><circle cx="12" cy="12" r="1.5" /></svg>
  ),
  bluetooth: ({ size = 34, stroke = '#FFFFFF' }: IconProps) => (
    <svg {...base(size, stroke)}><path d="M7 7l10 10-5 5V2l5 5L7 17" /></svg>
  ),
  home: ({ size = 26, stroke = '#64748B' }: IconProps) => (
    <svg {...base(size, stroke)}><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg>
  ),
  calendar: ({ size = 26, stroke = '#64748B' }: IconProps) => (
    <svg {...base(size, stroke)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
  ),
  user: ({ size = 26, stroke = '#64748B' }: IconProps) => (
    <svg {...base(size, stroke)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
  ),
  info: ({ size = 24, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></svg>
  ),
  spinner: ({ size = 24, stroke = '#92400E' }: IconProps) => (
    <svg {...base(size, stroke)} strokeWidth={2.5} style={{ animation: 'spin 1s linear infinite' }}><path d="M12 3a9 9 0 1 0 9 9" /></svg>
  ),
  chevron: ({ size = 22, stroke = '#94A3B8' }: IconProps) => (
    <svg {...base(size, stroke)} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></svg>
  ),
  clinic: ({ size = 48, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)} strokeWidth={1.8}><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M12 9v6M9 12h6" /></svg>
  ),
  tools: ({ size = 48, stroke = '#2E6DA4' }: IconProps) => (
    <svg {...base(size, stroke)} strokeWidth={1.8}><path d="M14.7 6.3a4 4 0 0 0 5 5L22 9l-3-3-2.3 2.3" /><path d="M3 21l9.5-9.5" /><path d="M9.3 17.7a4 4 0 0 1-5-5L2 15l3 3 2.3-2.3" /></svg>
  ),
}

/* -------------------------------------------------------------- top bar */

export function TopBar({ title, onBack }: { title: string; onBack?: () => void }) {
  const nav = useNav()
  return (
    <div className="topbar">
      <button className="iconbtn" aria-label="Back" onClick={onBack ?? nav.back}>
        <Icon.back />
      </button>
      <h1>{title}</h1>
    </div>
  )
}

/* ----------------------------------------------------------- bottom nav */

export function BottomNav({ active }: { active: 'home' | 'appointments' | 'account' }) {
  const nav = useNav()
  const item = (key: typeof active, label: string, icon: ReactNode, target: ScreenName) => (
    <button className={active === key ? 'on' : ''} onClick={() => nav.reset(target)} aria-current={active === key ? 'page' : undefined}>
      {icon}
      {label}
    </button>
  )
  const c = (k: typeof active) => (active === k ? '#2E6DA4' : '#64748B')
  return (
    <nav className="bottomnav" aria-label="Main">
      {item('home', 'Home', <Icon.home stroke={c('home')} />, 'Home')}
      {item('appointments', 'Appointments', <Icon.calendar stroke={c('appointments')} />, 'Upcoming')}
      {item('account', 'Account', <Icon.user stroke={c('account')} />, 'UnderDevelopment')}
    </nav>
  )
}

/* ----------------------------------------------------------- glove pill */

/**
 * Project 3 change: the connection status is shown on every screen that needs the glove
 * (Home, measurement, vibration), not only on the pairing screen. Tapping it opens pairing.
 */
export function GlovePill({ returnTo }: { returnTo?: ScreenName }) {
  const nav = useNav()
  const { state } = useStore()
  const paired = state.patients.find((p) => p.id === DEMO_PATIENT_ID)?.paired ?? false
  return (
    <button
      className={`pill glovepill ${paired ? 'pill--ok' : 'pill--bad'}`}
      onClick={() => nav.go('Pair', returnTo ? { returnTo } : undefined)}
      aria-label={paired ? 'Glove connected. Tap to manage connection' : 'Glove not connected. Tap to connect'}
    >
      <span className="dot" aria-hidden="true" />
      {paired ? 'Glove connected' : 'Glove not connected'}
    </button>
  )
}

/* --------------------------------------------------------- date helpers */

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function parseLocal(iso: string): Date {
  // "2026-12-02T09:30" → local Date
  const [d, t = '00:00'] = iso.split('T')
  const [y, m, day] = d.split('-').map(Number)
  const [hh, mm] = t.split(':').map(Number)
  return new Date(y, m - 1, day, hh, mm)
}

export function toLocalIso(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

/** "Wed 2 Dec · 09:30" */
export function fmtDateTime(iso: string): string {
  const d = parseLocal(iso)
  return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
/** "19 Nov, 09:10" */
export function fmtShort(iso: string): string {
  const d = parseLocal(iso)
  return `${d.getDate()} ${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
/** "Wed 2 Dec" */
export function fmtDay(d: Date): string {
  return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`
}
export const dowShort = (d: Date) => DOW[d.getDay()]
