import { useState } from 'react'
import { DEMO_DOCTOR_ID, useStore } from '../shared/store'

const slots = Array.from({length:16},(_,i)=>String(9+Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00'))
export default function Schedule(){
  const {state,addAppointment,updateAppointment}=useStore()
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
  // Requests booked by patients in the app: the doctor confirms or declines them.
  const requests=state.appointments.filter(a=>a.doctorId===DEMO_DOCTOR_ID && a.note==='Booked from the patient app').sort((a,b)=>a.start.localeCompare(b.start))
  const STATUS={pending:['high','Waiting for your answer'],confirmed:['normal','Confirmed'],cancelled:['low','Declined']} as const
  const when=(iso:string)=>new Date(iso).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
  return <><h1>Appointments</h1>
  {requests.length>0 && <><h2>Requests from the patient app</h2>{requests.map(a=><article key={a.id} style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:12}}>
    <div style={{flex:'1 1 220px'}}><h3 style={{margin:'0 0 2px'}}>{name(a.patientId)}</h3>{when(a.start)}</div>
    <span className={'reading-status '+STATUS[a.status][0]}>{STATUS[a.status][1]}</span>
    {a.status==='pending' && <><button onClick={()=>{updateAppointment(a.id,{status:'confirmed'});setMessage('Confirmed · '+name(a.patientId)+' · '+when(a.start)+'. The patient sees it in the app.')}}>Confirm</button><button onClick={()=>{updateAppointment(a.id,{status:'cancelled'});setMessage('Declined · '+name(a.patientId)+' · '+when(a.start)+'. The patient is asked to book another time.')}}>Decline</button></>}
    {a.status!=='cancelled' && <button onClick={()=>{setDay(a.start.slice(0,10));setWeek(false)}}>View in schedule</button>}
  </article>)}</>}
  <div className="tools"><label>Schedule date<input type="date" value={day} onChange={e=>{if(e.target.value)setDay(e.target.value)}}/></label><button onClick={()=>setWeek(!week)}>{week?'Day view':'Week view'}</button><button onClick={()=>{edit(true);setMessage('')}}>+ Add appointment</button></div>
  {editing && <form onSubmit={e=>{e.preventDefault();if(conflict)return;addAppointment({doctorId:DEMO_DOCTOR_ID,patientId:patient,start:day+'T'+time,status:'confirmed'});setMessage('Appointment confirmed · '+name(patient)+' · '+time);edit(false)}}>
  <h2>Add appointment</h2><label>Patient<select value={patient} onChange={e=>setPatient(e.target.value)}>{roster.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label>Start time · 30 minutes<select value={time} onChange={e=>setTime(e.target.value)}>{slots.map(t=><option key={t}>{t}</option>)}</select></label>
  {conflict && <p role="alert">Time conflict · {name(conflict.patientId)} is booked at {conflict.start.slice(11,16)}. {next && <button type="button" onClick={()=>setTime(next)}>Choose {next}</button>}</p>}<button disabled={!!conflict}>Save appointment</button> <button type="button" onClick={()=>edit(false)}>Cancel</button></form>}
  {message && <p role="status">{message}</p>}<h2>{week?'Weekly':'Daily'} schedule</h2>{rows.map(a=><article key={a.id}><strong>{a.start.replace('T',' · ')}</strong><h3>{name(a.patientId)}</h3><span className={'reading-status '+STATUS[a.status][0]}>{a.status==='pending'?'Pending':STATUS[a.status][1]}</span></article>)}{!rows.length && <p>No appointments scheduled.</p>}
  </>
}
