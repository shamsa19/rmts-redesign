import Patients from './Patients'
import PatientRecord from './PatientRecord'
import ReadingReport from './ReadingReport'
import AddPatient from './AddPatient'
import Appointments from './Appointments'
import AddAppointment from './AddAppointment'

export const screens = {
  Patients,
  PatientRecord,
  ReadingReport,
  AddPatient,
  Appointments,
  AddAppointment,
} as const

export type ScreenName = keyof typeof screens
