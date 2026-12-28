import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
type Order={id:string,customer:string,email:string,phone:string,whatsapp:string,address:string,country:string,created:number,status:string,amount:number,watch:string,method:string,paid:boolean}
function Studio(){
 const [preview,setPreview]=useState(false)
 function readPreview():Order[]{
  return Object.keys(localStorage).filter(k=>k.startsWith('tyson:preview:')).map(k=>JSON.parse(localStorage.getItem(k)!)).filter(Boolean).sort((a,b)=>b.created-a.created)
 }
 const [auth,setAuth]=useState<Record<string,string>>({}),[orders,setOrders]=useState<Order[]|null>(null),[error,setError]=useState(''),[copied,copy]=useState('')
 useEffect(()=>{
 if(!auth.email)return
 let active=true
 let browserOnly=false
 const sync=()=>{if(browserOnly&&active)setOrders(readPreview())}
 async function refresh(){
 if(browserOnly){sync();return}
 try{
 const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth,action:'list'})})
 if(!active)return
 if(r.status===503){
  const data=await r.json()
  if(!active)return
  if(!data.error?.startsWith('Signed in'))throw Error('Order service unavailable.')
  setOrders([])
  setError('Signed in. Connect order storage to load orders and revenue.')
  return
 }
 if(!r.ok)throw Error(r.status===401?'Check owner credentials.':'Order service unavailable.')
 const data=await r.json()
 if(active){
  browserOnly=data.preview===true
  setPreview(browserOnly)
  setOrders(browserOnly?readPreview():data)
  setError('')
 }
 }catch(e){if(active){setOrders(null);setError(String(e));setAuth({})}}
 }
 refresh()
 const timer=setInterval(refresh,5000)
 window.addEventListener('storage',sync)
 return()=>{active=false;clearInterval(timer);window.removeEventListener('storage',sync)}
 },[auth])
 async function update(o:Order,status:string,paid=o.paid){
 try{
 if(preview){
  localStorage.setItem('tyson:preview:'+o.id,JSON.stringify({...o,status,paid}))
  setOrders(readPreview())
  return
 }
 const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth,action:'status',id:o.id,status,paid})})
 if(!r.ok)throw Error()
 setOrders(await r.json())
 }catch{setError('Update failed. Please sign in again.')}
 }
 if(!orders)return <main className="loginPage"><div className="loginPanel"><a href="/" className="wordmark">TYSON</a><h1>Owner studio</h1><form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;setAuth({email:f.email.value,password:f.password.value})}}><label>Email<input required name="email" type="email"/></label><label>Password<input required name="password" type="password"/></label><button className="primaryButton">Sign in ↗</button>{error}</form></div><div className="loginVisual"><img src="/public/images/0.webp" alt="Regent"/></div></main>
 if(orders&&error.startsWith('Signed in'))return <main className="loginPage"><div className="loginPanel"><a href="/" className="wordmark">TYSON</a><h1>Order desk</h1><p role="status">{error}</p><button className="primaryButton" onClick={()=>location.reload()}>Log out</button></div></main>
 const sum=(rows:Order[])=>'$'+rows.reduce((n,o)=>n+o.amount,0).toLocaleString()
 return <main style={{padding:'5vw',background:'#faf3e7',minHeight:'100vh'}}><div className="cardHead"><a href="/" className="wordmark">TYSON</a><button onClick={()=>location.reload()}>Log out</button></div><h1>Order desk</h1><p role="alert">{error}</p><div className="statGrid">{[['Order value',sum(orders)],['Received',sum(orders.filter(o=>o.paid))],['Orders',orders.length],['In progress',orders.filter(o=>o.status!=='Delivered').length]].map(([k,v])=><div className="statCard" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>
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
