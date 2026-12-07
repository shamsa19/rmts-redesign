import { useNav } from '../nav'
import glove from '../assets/glove.png'

export default function Login() {
  const nav = useNav()
  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 40 }}>
        <img src={glove} alt="RMTS glove logo" style={{ height: 84, width: 'auto' }} />
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: 2 }}>
            RM<span style={{ color: '#2D5F83' }}>T</span>S
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 0.4, marginTop: 2 }}>
            YOUR HEALTH, OUR <span style={{ color: '#2D5F83' }}>TECHNOLOGY</span>
          </div>
        </div>
      </div>
      <div className="center" style={{ fontSize: 22, fontWeight: 700 }}>Welcome back!</div>

      <form
        style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
        onSubmit={(e) => {
          e.preventDefault()
          nav.reset('Pair')
        }}
      >
        <div className="field">
          <label htmlFor="email">Email or Phone Number</label>
          <input id="email" type="text" defaultValue="sham@example.com" autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="pw">Password</label>
          <input id="pw" type="password" defaultValue="••••••••" autoComplete="current-password" />
        </div>
        <button type="submit" className="btn btn--primary" style={{ marginTop: 8 }}>Log in</button>
        <button type="button" className="linkbtn" style={{ textDecoration: 'none' }} onClick={() => nav.go('UnderDevelopment')}>
          Forgot password?
        </button>
      </form>

      <div className="push center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="muted" style={{ fontSize: 16 }}>Your clinic creates your account.</div>
        <button className="linkbtn" onClick={() => nav.go('GetAccount')}>No account yet? Tap here</button>
      </div>
    </div>
  )
}
