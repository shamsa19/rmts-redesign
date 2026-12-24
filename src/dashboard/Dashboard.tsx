import { useState } from 'react'
import { DEMO_DOCTOR_ID, useStore, type Metric, type MetricStatus } from '../shared/store'
import Schedule from './Schedule'
import logo from './assets/logo.png'
import './dashboard.css'

type Report={at:string;status:MetricStatus;metrics:Metric[]}
const archive:Record<string,Report>={
  p1:{at:'2026-11-16T09:10',status:'low',metrics:[
    {key:'fingerFlex',label:'Finger flex',value:'45°',status:'normal'},
    {key:'grip',label:'Grip strength',value:'12%',status:'low'},
    {key:'handMotion',label:'Wrist motion',value:'60°',status:'normal'},
    {key:'heartRate',label:'Heart rate',value:'72 bpm',status:'normal'}]},
  p2:{at:'2026-11-16T08:45',status:'low',metrics:[]},
  p3:{at:'2026-11-15T16:20',status:'normal',metrics:[]}
}
const labels={low:'Low',high:'Caution',normal:'Normal',none:'No reading'}
const badge=(s:MetricStatus)=><span className={'reading-status '+s}>{labels[s]}</span>
const stamp=(at:string)=>new Date(at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const digits=(v:string)=>v.replace(/\D/g,'').replace(/^0090|^90|^0/,'')
export default function Dashboard(){
  const {state,addPatient}=useStore()
  const [page,go]=useState('Patients'),[id,select]=useState('p1'),[when,setWhen]=useState('')
  const [query,search]=useState(''),[name,setName]=useState(''),[phone,setPhone]=useState(''),[error,setError]=useState('')
  const people=state.patients.filter(p=>p.doctorId===DEMO_DOCTOR_ID)
  const open_requests=state.appointments.filter(a=>a.doctorId===DEMO_DOCTOR_ID && a.status==='pending' && a.note==='Booked from the patient app').length
  const person=people.find(p=>p.id===id)
  function reports(pid:string){
    const list:Report[]=state.readings.filter(r=>r.patientId===pid).map(r=>({at:r.takenAt,metrics:r.metrics,status:r.metrics.find(m=>m.status==='low'||m.status==='high')?.status ?? r.metrics.find(m=>m.status==='normal')?.status ?? 'none'}))
    if(archive[pid])list.push(archive[pid])
    return list.sort((a,b)=>b.at.localeCompare(a.at))
  }
  const rows=reports(id), active=page==='Reading report'?rows.find(r=>r.at===when):rows[0]
  const open=(pid:string)=>{select(pid);go('Patient record')}
  const matches=people.filter(p=>p.name.toLowerCase().includes(query.trim().toLowerCase()))
  const duplicate=people.find(p=>p.phone && digits(p.phone)===digits(phone))
  return <div className="clinic"><aside><img alt="RMTS" src={logo}/><small>Clinician workspace</small><nav>{['Patients','Appointments'].map(item=><button aria-current={(page==='Appointments'?item==='Appointments':page!=='My profile'&&item==='Patients')?'page':undefined} key={item} onClick={()=>go(item)}>{item}{item==='Appointments' && open_requests>0 && <span className="nav-count" aria-label={open_requests+' new requests'}>{open_requests}</span>}</button>)}</nav></aside><main><header>Rheumatology clinic<button onClick={()=>go('My profile')}>SS　 Dr. Sarah Saleh</button></header><section>
  {page==='Patients' && <><h1>Patients</h1><div className="tools"><input placeholder="Search patients by name" aria-label="Search patients by name" value={query} onChange={e=>search(e.target.value)}/><button onClick={()=>{setName('');setPhone('');setError('');go('Add patient')}}>+ Add patient</button></div><h2>Patient directory · {matches.length}</h2><div className="cards">{matches.map(p=>{const latest=reports(p.id)[0];return <article key={p.id}>{badge(latest?.status??'none')}<h3>{p.name}</h3><p>{latest?'Last reading · '+stamp(latest.at):'No measurements yet'}</p><button onClick={()=>open(p.id)}>Open record →</button></article>})}</div>{!matches.length && <p>No matching patients.</p>}</>}
  {(page==='Patient record'||page==='Reading report') && <><h1>{page==='Patient record'?person?.name:'Reading report'}</h1><p>{page==='Reading report'?person?.name:'Patient record'} {active && ' · '+stamp(active.at)}</p>
  {active ? <>{badge(active.status)}<h2>Measurement summary</h2>{active.metrics.length?<div className="cards">{active.metrics.map(m=><article key={m.key}>{m.label}<h3>{m.value??'Unavailable'}</h3>{badge(m.status)}</article>)}</div>:<article>Individual measurement values are unavailable for this reading.</article>}</>:<article>No readings yet. The first glove measurement will appear here.</article>}
  {id==='p1' && page==='Patient record' && <article><h2>Grip strength readings</h2>{rows.slice().reverse().map(r=>{const m=r.metrics.find(x=>x.key==='grip');return m?.value && <p key={r.at}>{stamp(r.at)} · {m.value}<meter aria-label={'Grip strength '+m.value} min={0} max={100} value={parseFloat(m.value)}/></p>})}</article>}
  {page==='Patient record' && rows.length>0 && <><h2>Reading reports</h2>{rows.map(r=><article key={r.at}>{stamp(r.at)}　<button onClick={()=>{setWhen(r.at);go('Reading report')}}>Open reading report</button></article>)}</>}<button onClick={()=>go(page==='Reading report'?'Patient record':'Patients')}>← Back to {page==='Reading report'?'patient record':'patients'}</button></>}
  {page==='Appointments' && <Schedule/>}
  {page==='My profile' && <><h1>My profile</h1><article><h2>Dr. Sarah Saleh</h2><p>Signed in · Doctor</p><p>Rheumatology clinic</p></article></>}
  {page==='Add patient' && <><h1>Add patient</h1><form onSubmit={e=>{e.preventDefault();if(!name.trim()||digits(phone).length<7){setError('Enter a name and valid phone number.');return}if(duplicate){setError('This phone number is already linked to '+duplicate.name);return}open(addPatient({name:name.trim(),phone:phone.trim(),doctorId:DEMO_DOCTOR_ID,paired:false}).id)}}><label>Patient name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Phone number<input required type="tel" value={phone} onChange={e=>{setPhone(e.target.value);setError('')}}/></label>{error && <p role="alert">{error} {duplicate && <button type="button" onClick={()=>open(duplicate.id)}>Open existing record</button>}</p>}<button>Save patient</button> <button type="button" onClick={()=>go('Patients')}>Cancel</button></form></>}
  </section></main></div>
}
