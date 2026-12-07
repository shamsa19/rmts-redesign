import { useState } from 'react'
import { DEMO_DOCTOR_ID, useStore } from '../shared/store'

const slots = Array.from({length:16},(_,i)=>String(9+Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00'))
export default function Schedule(){
  const {state,addAppointment}=useStore()
  const [day,setDay]=useState('2026-11-18')
  const [week,setWeek]=useState(false)
  const [editing,edit]=useState(false)
  const [time,setTime]=useState('10:00')
  const [patient,setPatient]=useState('p3')
  const [message,setMessage]=useState('')
  const roster=state.patients.filter(p=>p.doctorId===DEMO_DOCTOR_ID)
  const bookings=state.appointments.filter(a=>a.doctorId===DEMO_DOCTOR_ID && a.status!=='cancelled')
  const name=(id:string)=>roster.find(p=>p.id===id)?.name
  const conflictAt=(t:string)=>bookings.find(a=>Math.abs(Date.parse(day+'T'+t)-Date.parse(a.start))<1800000)
  const conflict=conflictAt(time)
  const next=slots.find(s=>s>time && !conflictAt(s))
  const start=new Date(day+'T00:00')
  if(week)start.setDate(start.getDate()-(start.getDay()+6)%7)
  const end=new Date(start);end.setDate(end.getDate()+(week?7:1))
  const rows=bookings.filter(a=>new Date(a.start)>=start && new Date(a.start)<end).sort((a,b)=>a.start.localeCompare(b.start))
  return <><h1>Appointments</h1><div className="tools"><label>Schedule date<input type="date" value={day} onChange={e=>{if(e.target.value)setDay(e.target.value)}}/></label><button onClick={()=>setWeek(!week)}>{week?'Day view':'Week view'}</button><button onClick={()=>{edit(true);setMessage('')}}>+ Add appointment</button></div>
  {editing && <form onSubmit={e=>{e.preventDefault();if(conflict)return;addAppointment({doctorId:DEMO_DOCTOR_ID,patientId:patient,start:day+'T'+time,status:'confirmed'});setMessage('Appointment confirmed · '+name(patient)+' · '+time);edit(false)}}>
  <h2>Add appointment</h2><label>Patient<select value={patient} onChange={e=>setPatient(e.target.value)}>{roster.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label>Start time · 30 minutes<select value={time} onChange={e=>setTime(e.target.value)}>{slots.map(t=><option key={t}>{t}</option>)}</select></label>
  {conflict && <p role="alert">Time conflict · {name(conflict.patientId)} is booked at {conflict.start.slice(11,16)}. {next && <button type="button" onClick={()=>setTime(next)}>Choose {next}</button>}</p>}<button disabled={!!conflict}>Save appointment</button> <button type="button" onClick={()=>edit(false)}>Cancel</button></form>}
  {message && <p role="status">{message}</p>}<h2>{week?'Weekly':'Daily'} schedule</h2>{rows.map(a=><article key={a.id}><strong>{a.start.replace('T',' · ')}</strong><h3>{name(a.patientId)}</h3>{a.status}</article>)}{!rows.length && <p>No appointments scheduled.</p>}
  <h2>Patient app bookings</h2>{bookings.filter(a=>a.note==='Booked from the patient app').map(a=><article key={a.id}>{name(a.patientId)} · {a.start.replace('T',' ')} <button onClick={()=>{setDay(a.start.slice(0,10));setWeek(false)}}>View in schedule</button></article>)}</>
}
