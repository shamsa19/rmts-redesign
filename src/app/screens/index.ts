import Login from './Login'
import GetAccount from './GetAccount'
import Pair from './Pair'
import PairFailed from './PairFailed'
import Home from './Home'
import HowTo from './HowTo'
import Result from './Result'
import Trend from './Trend'
import Book from './Book'
import Upcoming from './Upcoming'
import Vibration from './Vibration'
import UnderDevelopment from './UnderDevelopment'
import type { ScreenName } from '../nav'

export const screens: Record<ScreenName, () => React.ReactElement> = {
  Login,
  GetAccount,
  Pair,
  PairFailed,
  Home,
  HowTo,
  Result,
  Trend,
  Book,
  Upcoming,
  Vibration,
  UnderDevelopment,
}
export type { ScreenName }
