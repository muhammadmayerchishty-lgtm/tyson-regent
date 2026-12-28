const Stripe=require('stripe')
const catalog=require('../catalog.json')
const {randomUUID,createHash,timingSafeEqual}=require('node:crypto')
const env=process.env
async function db(...args){
 const r=await fetch(env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+(env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN),'Content-Type':'application/json'},body:JSON.stringify(args)})
 const data=await r.json()
 if(!r.ok||data.error)throw Error('Storage unavailable')
 return data.result
}
const key='tyson:orders'
async function record(o,store=db){
 if(await store('HSETNX',key,o.id,JSON.stringify(o)) && store===db && env.WA_TOKEN){
 try{
 const response=await fetch('https://graph.facebook.com/'+env.WA_VERSION+'/'+env.WA_PHONE_ID+'/messages',{method:'POST',headers:{Authorization:'Bearer '+env.WA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:env.OWNER_WHATSAPP,type:'template',template:{name:env.WA_TEMPLATE,language:{code:'en_US'},components:[{type:'body',parameters:[o.customer,o.id,o.watch,'USD '+o.amount].map(text=>({type:'text',text}))}]}})})
 if(!response.ok)throw Error()
 }catch{console.warn('WhatsApp notification failed',o.id)}
 }
}
async function paid(session){
 const raw=await db('GET','pending:'+session.metadata?.order)
 if(!raw)return false
 const o=JSON.parse(raw)
 if(session.payment_status!=='paid'||session.currency!=='usd'||session.amount_total!==o.amount*100)return false
 await record({...o,paid:true})
 return true
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const send=(code,data)=>res.status(code).json(data)
 const store=req.localStorageAdapter||db
 const local=store!==db
 const preview=!local&&!(env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL)&&!env.STRIPE_SECRET_KEY
 try{
 if(preview&&req.method==='GET')return send(200,{local:true,preview:true,phone:env.OWNER_WHATSAPP||'92370492614'})
 if(local&&req.method==='GET')return send(200,{local:true,phone:env.OWNER_WHATSAPP||'92370492614'})
 if(req.method==='GET')return send(200,{card:!!(env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET&&env.STORE_URL),bank:env.BANK_DETAILS||'',phone:env.OWNER_WHATSAPP||'92370492614'})
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return send(400,{})
 const b=req.body
 if(b.action==='list'||b.action==='status'){
 const hash=x=>createHash('sha256').update(x).digest()
 if(String(b.email).trim().toLowerCase()!=='admin@tysonorion.pk'||typeof b.password!=='string'||b.password.length>512)return send(401,{})
 const valid=env.OWNER_PASSWORD
  ? timingSafeEqual(hash(b.password),hash(env.OWNER_PASSWORD))
  : timingSafeEqual(await require('node:util').promisify(require('node:crypto').scrypt)(b.password,'8c699f4d20273ae0cf42205bab0cd9ae',32),Buffer.from('7fdc024529d31f25952cb50afe2f1ef80ad0aabe63e9833583cc28da0c2def7a','hex'))
 if(preview){
  const demo=await require('node:util').promisify(require('node:crypto').scrypt)(b.password,'tyson-preview-only',32)
  if(!valid&&!timingSafeEqual(demo,Buffer.from('ca3c968b15c2e2b4bb700b790f991d6c49de6131df4f9c7af0ae6851ad67833e','hex')))return send(401,{})
  return send(200,{preview:true})
 }
 if(!valid)return send(401,{})
 if(!local&&(!(env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL)||!(env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN)))return send(503,{error:'Signed in. Order storage is not configured.'})
 if(b.action==='status'){
 const o=JSON.parse(await store('HGET',key,b.id))
 if(!o||!['New','Confirmed','Packed','Shipped','Delivered'].includes(b.status))return send(400,{})
 await store('HSET',key,o.id,JSON.stringify({...o,status:b.status,paid:o.paid||b.paid===true}))
 }
 return send(200,(await store('HVALS',key)).map(x=>JSON.parse(x)).sort((a,b)=>b.created-a.created))
 }
 if(b.action==='verify'){
 if(local)return send(400,{})
 const session=await new Stripe(env.STRIPE_SECRET_KEY).checkout.sessions.retrieve(b.session)
 return send(200,{id:await paid(session)?session.metadata.order:null})
 }
 const bad=()=>send(422,{error:'Check your shipping and contact details.'})
 if(!Array.isArray(b.cart)||b.cart.length!==catalog.length||b.cart.some(q=>!Number.isInteger(q)||q<0||q>99)||!b.cart.some(Boolean))return bad()
 const o={id:'TY-'+randomUUID(),created:Date.now(),status:'New',paid:false}
 for(const k of ['customer','phone','whatsapp','email','address','country','method']){
 if(typeof b[k]!=='string'||!b[k].trim()||b[k].length>300)return bad()
 o[k]=b[k].trim()
 }
 if(!/^\S+@\S+\.\S+$/.test(o.email)||!/^\+?[1-9]\d{7,14}$/.test(o.whatsapp)||!/^\+?\d{8,15}$/.test(o.phone))return bad()
 o.watch=catalog.map((p,i)=>b.cart[i]?p.name+' × '+b.cart[i]:'').filter(Boolean).join(', ')
 o.amount=catalog.reduce((s,p,i)=>s+p.price*b.cart[i],0)
 if(local||preview){
 if(!['COD','Bank','Apple Pay','Visa','Mastercard'].includes(o.method))return bad()
 if(preview)return send(200,{id:o.id,previewOrder:o})
 await record(o,store)
 return send(200,{id:o.id})
 }
 if(o.method==='Card'&&env.STRIPE_WEBHOOK_SECRET&&env.STORE_URL){
 await db('SET','pending:'+o.id,JSON.stringify(o),'EX',604800)
 const session=await new Stripe(env.STRIPE_SECRET_KEY).checkout.sessions.create({mode:'payment',payment_method_types:['card'],customer_email:o.email,metadata:{order:o.id},success_url:env.STORE_URL+'/?session={CHECKOUT_SESSION_ID}',cancel_url:env.STORE_URL+'/#collection',line_items:catalog.flatMap((p,i)=>b.cart[i]?[{quantity:b.cart[i],price_data:{currency:'usd',unit_amount:p.price*100,product_data:{name:'TYSON '+p.name}}}]:[])})
 return send(200,{url:session.url})
 }
 if(o.method!=='COD'&&!(o.method==='Bank'&&env.BANK_DETAILS))return bad()
 await record(o)
 return send(200,{id:o.id})
 }catch{return send(503,{error:'Checkout service unavailable. Please contact TYSON before retrying.'})}
}
module.exports.paid=paid
