import { useNav } from '../nav'
import { Icon, TopBar } from '../components/ui'

export default function GetAccount() {
  const nav = useNav()
  return (
    <div className="screen" style={{ gap: 28 }}>
      <TopBar title="Getting an account" />
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="badge" style={{ width: 96, height: 96, borderRadius: 48 }}><Icon.clinic /></div>
      </div>
      <ol className="steps" style={{ fontSize: 19, gap: 20 }}>
        <li>Your clinic creates your RMTS account.</li>
        <li>Ask at reception or at your next appointment. They will register you and give you a glove.</li>
        <li>You will get an SMS with a link to set your password.</li>
      </ol>
      <div className="card" style={{ gap: 6 }}>
        <div style={{ fontWeight: 600 }}>Having trouble?</div>
        <div style={{ color: '#334155' }}>Email <strong style={{ color: '#2E6DA4' }}>help@rmts.app</strong> or call your clinic.</div>
      </div>
      <button className="btn btn--primary push" onClick={() => nav.back()}>Back to login</button>
    </div>
  )
}
