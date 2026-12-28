import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
type Order={id:string,customer:string,email:string,phone:string,whatsapp:string,address:string,country:string,created:number,status:string,amount:number,watch:string,method:string,paid:boolean}
const samples:Order[]=['Regent','Soleil'].map((watch,i)=>({id:'Sample '+(i+1),watch,customer:['Alex','Sam'][i],email:'sample@example.com',phone:'—',whatsapp:'',address:'Sample address',country:'United States',status:'Confirmed',created:Date.now()-i*3600000,amount:[895,5295][i],method:'Cash on delivery',paid:false}))
function readOrders():Order[]{
 const rows:Order[]=[]
 for(const key of Object.keys(localStorage)){
  if(!key.startsWith('tyson:preview:'))continue
  try{
   const o=JSON.parse(localStorage.getItem(key)||'null')
   if(o?.id&&typeof o.amount==='number'&&typeof o.whatsapp==='string')rows.push(o)
  }catch{}
 }
 return rows.length?rows.sort((a,b)=>b.created-a.created):samples
}
function Studio(){
 const [orders,setOrders]=useState<Order[]|null>(null),[error,setError]=useState(''),[copied,copy]=useState('')
 useEffect(()=>{
  const sync=()=>setOrders(current=>current?readOrders():null)
  window.addEventListener('storage',sync)
  window.addEventListener('focus',sync)
  return()=>{window.removeEventListener('storage',sync);window.removeEventListener('focus',sync)}
 },[])
 function update(o:Order,status:string,paid=o.paid){
  if(o.id.startsWith('Sample')){setOrders(rows=>rows?.map(x=>x.id===o.id?{...o,status,paid}:x)||null);return}
  try{localStorage.setItem('tyson:preview:'+o.id,JSON.stringify({...o,status,paid}));setOrders(readOrders())}
  catch{setError('Allow browser storage to update orders.')}
 }
 if(!orders)return <main className="loginPage"><div className="loginPanel"><a href="/" className="wordmark">TYSON</a><h1>Owner studio</h1><form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;if(f.email.value.trim().toLowerCase()==='admin@tysonorion.pk'&&f.password.value==='Tyson@owner2027'){setError('');setOrders(readOrders())}else setError('Incorrect email or password.')}}><label>Email<input required name="email" type="email"/></label><label>Password<input required name="password" type="password"/></label><button className="primaryButton">Sign in ↗</button>{error}</form></div><div className="loginVisual"><img src="/public/images/0.webp" alt="Regent"/></div></main>
 const sum=(rows:Order[])=>'$'+rows.reduce((n,o)=>n+o.amount,0).toLocaleString()
 return <main style={{padding:'5vw',background:'#faf3e7',minHeight:'100vh'}}><div className="cardHead"><a href="/" className="wordmark">TYSON</a><button onClick={()=>{setOrders(null);setError("");copy("")}}>Log out</button></div><h1>Order desk</h1><small>{orders[0]?.id.startsWith("Sample")?"Sample orders · replaced after first checkout":"Browser preview · USD"}</small><p role="alert">{error}</p><div className="statGrid">{[['Order value',sum(orders)],['Received',sum(orders.filter(o=>o.paid))],['Orders',orders.length],['In progress',orders.filter(o=>o.status!=='Delivered').length]].map(([k,v])=><div className="statCard" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>
 {!orders.length&&<p className="emptyOrders">No orders yet</p>}
 {orders.map(o=>{
 const msg='Hello '+o.customer+', your TYSON order '+o.id+' for '+o.watch+' ($'+o.amount+') '+(o.status==='Delivered'?'has been delivered.':o.status==='New'?'has been received. Estimated delivery is 4–5 business days after confirmation.':'is '+o.status.toLowerCase()+'. Estimated delivery is 4–5 business days from confirmation.')
 return <section className="ordersCard fullCard" key={o.id} style={{overflowWrap:'anywhere',lineHeight:1.8}}><small>{o.id} · {new Date(o.created).toLocaleString()}</small><h2>{o.customer}</h2><p>{o.email} · Phone {o.phone} · WhatsApp {o.whatsapp}</p><p>{o.address}, {o.country}</p><strong>{o.watch} · USD {o.amount} · {o.method} · {o.paid?'Paid':'Awaiting payment'}</strong>
 <div style={{display:'flex',flexWrap:'wrap',gap:15,marginBlock:16}}><label>Delivery <select value={o.status} onChange={e=>update(o,e.target.value)}>{['New','Confirmed','Packed','Shipped','Delivered'].map(s=><option key={s}>{s}</option>)}</select></label>
 {!o.paid&&<button onClick={()=>confirm('Payment received in full?')&&update(o,o.status,true)}>Mark paid</button>}</div>
 <p className="messageBox">{msg}</p><button className="primaryButton" onClick={async()=>{try{await navigator.clipboard.writeText(msg);copy(msg)}catch{copy('')}}}>{copied===msg?'Copied':'Copy message'}</button> <a target="_blank" rel="noreferrer" href={'https://wa.me/'+o.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(msg)}>WhatsApp ↗</a></section>
 })}</main>
}
createRoot(document.getElementById('root')!).render(<Studio/>)
