/**
 * In-app navigation for the patient app.
 * A simple history stack kept in React state: go(), back(), replace().
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type ScreenName =
  | 'Login'
  | 'GetAccount'
  | 'Pair'
  | 'PairFailed'
  | 'Home'
  | 'HowTo'
  | 'Result'
  | 'Trend'
  | 'Book'
  | 'Upcoming'
  | 'Vibration'
  | 'UnderDevelopment'

export interface Route {
  name: ScreenName
  /** Free-form params, e.g. { returnTo: 'HowTo' } for the reconnect flow. */
  params?: Record<string, string>
}

interface Nav {
  route: Route
  go: (name: ScreenName, params?: Record<string, string>) => void
  replace: (name: ScreenName, params?: Record<string, string>) => void
  back: () => void
  reset: (name: ScreenName) => void
}

const NavContext = createContext<Nav | null>(null)

/** Where the back arrow goes when the history is empty. */
const PARENT: Partial<Record<ScreenName, ScreenName>> = {
  Pair: 'Login',
  PairFailed: 'Pair',
  GetAccount: 'Login',
  UnderDevelopment: 'Home',
  HowTo: 'Home',
  Result: 'Home',
  Trend: 'Result',
  Book: 'Home',
  Upcoming: 'Home',
  Vibration: 'Home',
}

export function NavProvider({ children, initial = 'Login' }: { children: ReactNode; initial?: ScreenName }) {
  const [stack, setStack] = useState<Route[]>([{ name: initial }])

  const go = useCallback((name: ScreenName, params?: Record<string, string>) => {
    setStack((s) => [...s, { name, params }])
  }, [])
  const replace = useCallback((name: ScreenName, params?: Record<string, string>) => {
    setStack((s) => [...s.slice(0, -1), { name, params }])
  }, [])
  const back = useCallback(() => {
    setStack((s) => {
      if (s.length > 1) return s.slice(0, -1)
      // Nothing to go back to (e.g. Pair right after Log in, or a bottom-tab screen):
      // go to the screen's natural parent instead of doing nothing.
      const parent = PARENT[s[0].name]
      return parent ? [{ name: parent }] : s
    })
  }, [])
  const reset = useCallback((name: ScreenName) => setStack([{ name }]), [])

  const value = useMemo<Nav>(
    () => ({ route: stack[stack.length - 1], go, replace, back, reset }),
    [stack, go, replace, back, reset],
  )
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>
}

export function useNav(): Nav {
  const nav = useContext(NavContext)
  if (!nav) throw new Error('useNav must be used inside <NavProvider>')
  return nav
}
