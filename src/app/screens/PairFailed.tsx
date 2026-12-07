import { useNav, type ScreenName } from '../nav'
import { Sheet } from '../components/sheet'
import Pair from './Pair'

/**
 * A3 Couldn't find your glove — a bottom sheet over the pairing screen (Project 2 design)
 * with a recovery checklist. Try again returns to pairing.
 */
export default function PairFailed() {
  const nav = useNav()
  const returnTo = nav.route.params?.returnTo as ScreenName | undefined

  return (
    <>
      <Pair />
      <Sheet label="Couldn't find your glove">
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', flexShrink: 0 }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7l10 10-5 5V2l5 5L7 17" /></svg>
            <div aria-hidden="true" style={{ position: 'absolute', right: -5, bottom: -5, width: 22, height: 22, borderRadius: 11, background: '#B91C1C', border: '2px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>!</div>
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}>Couldn't find your glove</h2>
            <p style={{ margin: '4px 0 0', fontSize: 17, lineHeight: 1.4, color: '#475569' }}>The app searched for 10 seconds and did not get an answer.</p>
          </div>
        </div>

        <div style={{ background: '#F1F5F9', borderRadius: 14, padding: '14px 16px' }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Please check:</div>
          <ol className="steps" style={{ paddingLeft: 22, gap: 10, fontSize: 17 }}>
            <li>Is the light on the cuff <strong>blinking blue</strong>? If not, hold the cuff button for 3 seconds.</li>
            <li>Is Bluetooth turned on in your phone settings?</li>
            <li>Is the glove within arm's reach of the phone?</li>
          </ol>
        </div>

        <button className="btn btn--primary" onClick={() => nav.replace('Pair', returnTo ? { returnTo } : undefined)} autoFocus>Try again</button>
        <button className="linkbtn" style={{ alignSelf: 'center' }} onClick={() => nav.reset('Home')}>Skip for now</button>
      </Sheet>
    </>
  )
}
