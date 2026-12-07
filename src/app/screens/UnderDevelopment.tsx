import { useNav } from '../nav'
import { Icon, TopBar } from '../components/ui'

/** Shown for every feature outside the four supported tasks (Account, Forgot password). */
export default function UnderDevelopment() {
  const nav = useNav()
  return (
    <div className="screen" style={{ gap: 28 }}>
      <TopBar title="Under development" />
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
        <div className="badge" style={{ width: 120, height: 120, borderRadius: 60 }}><Icon.tools size={56} /></div>
      </div>
      <div className="center" style={{ fontSize: 19, color: '#334155', lineHeight: 1.45 }}>
        This part of the app is not ready yet.<br />
        <span className="muted">It is not needed for today's tasks.</span>
      </div>
      <button className="btn btn--primary push" onClick={() => nav.back()}>Go back</button>
    </div>
  )
}
