import { useNav, type ScreenName } from '../nav'
import { TopBar } from '../components/ui'

/** A3 Couldn't find your glove — recovery checklist, then Try again returns to pairing. */
export default function PairFailed() {
  const nav = useNav()
  const returnTo = nav.route.params?.returnTo as ScreenName | undefined
  return (
    <div className="screen" style={{ gap: 24 }}>
      <TopBar title="Couldn't find your glove" onBack={() => nav.replace('Pair', returnTo ? { returnTo } : undefined)} />

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7l10 10-5 5V2l5 5L7 17" /></svg>
          <div style={{ position: 'absolute', right: 2, bottom: 2, width: 36, height: 36, borderRadius: 18, background: '#B91C1C', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700 }}>!</div>
        </div>
      </div>

      <div className="center" style={{ fontSize: 19, color: '#334155', lineHeight: 1.45 }}>
        The app searched for 10 seconds and did not get an answer from the glove.
      </div>

      <div className="card" style={{ padding: '18px 18px 18px 8px' }}>
        <div style={{ fontWeight: 600, paddingLeft: 10, marginBottom: 4 }}>Please check:</div>
        <ol className="steps" style={{ paddingLeft: 34, gap: 10, fontSize: 17 }}>
          <li>Is the light on the cuff <strong>blinking blue</strong>? If not, hold the cuff button for 3 seconds.</li>
          <li>Is Bluetooth turned on in your phone settings?</li>
          <li>Is the glove within arm's reach of the phone?</li>
        </ol>
      </div>

      <button className="btn btn--primary" onClick={() => nav.replace('Pair', returnTo ? { returnTo } : undefined)}>Try again</button>
      <div className="push center">
        <button className="linkbtn" onClick={() => nav.reset('Home')}>Skip for now</button>
      </div>
    </div>
  )
}
