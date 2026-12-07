/**
 * Shared demo store for the patient app and the doctor dashboard.
 *
 * - React context: both halves of the demo page read the same state.
 * - localStorage: state survives a page reload.
 * - BroadcastChannel: "/app" and "/dashboard" opened in separate tabs stay in sync.
 *
 * No backend. "Reset demo" restores the seed data.
 */
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

/* ------------------------------------------------------------------ types */

export type MetricStatus = 'normal' | 'low' | 'high' | 'none'

export type MetricKey = 'fingerFlex' | 'grip' | 'handMotion' | 'heartRate'

export interface Metric {
  key: MetricKey
  label: string
  /** Display value, e.g. "45°", "72% of usual". Null when no data. */
  value: string | null
  status: MetricStatus
}

export interface Reading {
  id: string
  patientId: string
  /** Local date-time, ISO format without timezone: "2026-12-01T08:15" */
  takenAt: string
  metrics: Metric[]
}

export interface Patient {
  id: string
  name: string
  doctorId: string
  /** Wearable/glove pairing state in the patient app */
  phone?: string
  paired: boolean
}

export interface Doctor {
  id: string
  name: string
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  /** Local date-time, ISO format without timezone: "2026-12-02T09:30" */
  start: string
  status: AppointmentStatus
  note?: string
}

export interface StoreState {
  version: number
  doctors: Doctor[]
  patients: Patient[]
  readings: Reading[]
  appointments: Appointment[]
}

/* -------------------------------------------------------------- seed data */

const STATE_VERSION = 2

export const DEMO_DOCTOR_ID = 'd1'
export const DEMO_PATIENT_ID = 'p1'

export function seedState(): StoreState {
  return {
    version: STATE_VERSION,
    doctors: [{ id: DEMO_DOCTOR_ID, name: 'Dr Sarah Saleh' }],
    patients: [{ id: DEMO_PATIENT_ID, name: 'Sham A.', doctorId: DEMO_DOCTOR_ID, paired: true, phone: '+90 555 010 0010' },
      ...['Shams N.', 'Mariam S.', 'Leila N.'].map((name,i) => ({name, id:'p'+(i+2), doctorId: DEMO_DOCTOR_ID, paired:i<2})),
    ],
    readings: [
      {
        id: 'r1',
        patientId: DEMO_PATIENT_ID,
        takenAt: '2026-12-01T08:15',
        metrics: [
          { key: 'fingerFlex', label: 'Finger flex', value: '45°', status: 'normal' },
          { key: 'grip', label: 'Grip strength', value: '72% of usual', status: 'low' },
          { key: 'handMotion', label: 'Hand motion', value: '60° / 30°', status: 'normal' },
          { key: 'heartRate', label: 'Heart rate', value: null, status: 'none' },
        ],
      },
    ],
    appointments: [
      ...['09:00','10:00'].map((time,i) => ({id:'nov'+i,patientId:'p'+(i+1),doctorId:DEMO_DOCTOR_ID,start:'2026-11-18T'+time,status:'confirmed' as const})),
      {
        id: 'a1',
        patientId: DEMO_PATIENT_ID,
        doctorId: DEMO_DOCTOR_ID,
        start: '2026-12-16T11:00', // Wed 16 Dec 11:00
        status: 'confirmed',
      },
    ],
  }
}

/* ------------------------------------------------------------ persistence */

const STORAGE_KEY = 'rmts-demo-state'
const CHANNEL_NAME = 'rmts-demo'

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState
      if (parsed.version === 1) {
        const seed = seedState()
        return { ...parsed, version: STATE_VERSION,
          patients: [...parsed.patients.map(p=>p.id==='p1'?{phone:'+90 555 010 0010',...p}:p), ...seed.patients.filter(p=>!parsed.patients.some(old=>old.id===p.id))],
          appointments: [...parsed.appointments,...seed.appointments.filter(a=>a.id.startsWith('nov') && !parsed.appointments.some(old=>old.start===a.start && old.doctorId===a.doctorId))],
        }
      }
      if (parsed.version === STATE_VERSION) return parsed
    }
  } catch {
    // Storage blocked or corrupt: fall back to seed data.
  }
  return seedState()
}

function saveState(state: StoreState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore: demo still works in memory.
  }
}

export function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/* ---------------------------------------------------------------- context */

export interface Store {
  state: StoreState
  addPatient: (p: Omit<Patient, 'id'>) => Patient
  updatePatient: (id: string, changes: Partial<Omit<Patient, 'id'>>) => void
  addReading: (r: Omit<Reading, 'id'>) => Reading
  addAppointment: (a: Omit<Appointment, 'id'>) => Appointment
  updateAppointment: (id: string, changes: Partial<Omit<Appointment, 'id'>>) => void
  resetDemo: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(loadState)
  const channelRef = useRef<BroadcastChannel | null>(null)
  // True when the latest state came from another tab, so we don't echo it back.
  const fromRemote = useRef(false)

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const channel = new BroadcastChannel(CHANNEL_NAME)
    channel.onmessage = (e: MessageEvent<StoreState>) => {
      fromRemote.current = true
      setState(e.data)
    }
    channelRef.current = channel
    return () => {
      channel.close()
      channelRef.current = null
    }
  }, [])

  useEffect(() => {
    saveState(state)
    if (fromRemote.current) {
      fromRemote.current = false
      return
    }
    channelRef.current?.postMessage(state)
  }, [state])

  const addPatient = useCallback((p: Omit<Patient, 'id'>) => {
    const patient = { ...p, id: newId('p') }
    setState((s) => ({ ...s, patients: [...s.patients, patient] }))
    return patient
  }, [])

  const updatePatient = useCallback((id: string, changes: Partial<Omit<Patient, 'id'>>) => {
    setState((s) => ({
      ...s,
      patients: s.patients.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    }))
  }, [])

  const addReading = useCallback((r: Omit<Reading, 'id'>) => {
    const reading = { ...r, id: newId('r') }
    setState((s) => ({ ...s, readings: [...s.readings, reading] }))
    return reading
  }, [])

  const addAppointment = useCallback((a: Omit<Appointment, 'id'>) => {
    const appointment = { ...a, id: newId('a') }
    setState((s) => ({ ...s, appointments: [...s.appointments, appointment] }))
    return appointment
  }, [])

  const updateAppointment = useCallback(
    (id: string, changes: Partial<Omit<Appointment, 'id'>>) => {
      setState((s) => ({
        ...s,
        appointments: s.appointments.map((a) => (a.id === id ? { ...a, ...changes } : a)),
      }))
    },
    [],
  )

  const resetDemo = useCallback(() => setState(seedState()), [])

  const value = useMemo<Store>(
    () => ({
      state,
      addPatient,
      updatePatient,
      addReading,
      addAppointment,
      updateAppointment,
      resetDemo,
    }),
    [state, addPatient, updatePatient, addReading, addAppointment, updateAppointment, resetDemo],
  )

  return createElement(StoreContext.Provider, { value }, children)
}

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside <StoreProvider>')
  return store
}
