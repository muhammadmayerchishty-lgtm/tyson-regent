const assert=require('node:assert/strict')
const orders=require('./api/orders')
const fs=require('node:fs')
const vm=require('node:vm')
const shop=fs.readFileSync('dist/public/images/shop.js','utf8')
assert(!/demo complete|demo checkout/i.test(shop))
assert(fs.readFileSync('dist/index.html','utf8').includes('pay.js'))
new vm.Script(shop+'\n'+fs.readFileSync('dist/public/images/pay.js','utf8'))
const catalog=require('./catalog.json')
assert.deepEqual(JSON.parse(JSON.stringify(vm.runInNewContext(shop.slice(shop.indexOf('const watches'),shop.indexOf('const family'))+'watches.map(([name,,,price])=>({name,price}))'))),catalog)
const rows=new Map()
process.env.OWNER_PASSWORD='test-only'
process.env.KV_REST_API_URL='https://storage.invalid'
process.env.KV_REST_API_TOKEN='test-only'
delete process.env.WA_TOKEN
global.fetch=async(_,opts)=>{
 const [cmd,key,id,val]=JSON.parse(opts.body)
 let result
 if(cmd==='HSETNX'||cmd==='HSET'){
 result=cmd==='HSET'||!rows.has(id)
 if(result)rows.set(id,val)
 }else if(cmd==='HGET')result=rows.get(id)
 else if(cmd==='GET')result=rows.get(key)
 else result=[...rows.values()]
 return {ok:true,json:async()=>({result})}
}
async function post(body,status=200){
 return orders({method:'POST',headers:{'content-type':'application/json'},body},{setHeader(){},status(n){assert.equal(n,status);return this},json:x=>x})
}
async function run(){
 const auth={email:'admin@tysonorion.pk',password:'test-only',action:'list'}
 await post({action:'list'},401)
 await post({...auth,password:'wrong'},401)
 delete process.env.KV_REST_API_TOKEN
 delete process.env.UPSTASH_REDIS_REST_TOKEN
 assert.match((await post(auth,503)).error,/storage/)
 process.env.KV_REST_API_TOKEN='test-only'
 assert.deepEqual(await post(auth),[])
 const cart=catalog.map(p=>Number(p.name==='Soleil'))
 const {id}=await post({cart,customer:'Test',email:'test@example.org',whatsapp:'+15555550123',phone:'15555550123',country:'United States',address:'Test address',method:'COD',amount:1})
 const [o]=await post(auth)
 assert.equal(o.amount,5295)
 assert.equal(o.id,id)
 assert.equal((await post({...auth,action:'status',id,status:'Packed'}))[0].status,'Packed')
 rows.set('pending:card',JSON.stringify({...o,id:'card',method:'Card'}))
 const session={metadata:{order:'card'},payment_status:'paid',currency:'usd',amount_total:529500}
 assert(!await orders.paid({...session,payment_status:'unpaid'}))
 await orders.paid(session)
 await orders.paid(session)
 assert.equal(rows.size,3)
 delete process.env.KV_REST_API_URL
 delete process.env.UPSTASH_REDIS_REST_URL
 delete process.env.STRIPE_SECRET_KEY
 delete process.env.OWNER_PASSWORD
 if(require('fs').existsSync('.tyson-local/login.env')){
  const password=require('node:util').parseEnv(require('fs').readFileSync('.tyson-local/login.env','utf8')).OWNER_PASSWORD
  assert.equal((await post({...auth,password})).preview,true)
 }
 await post({...auth,password:'wrong'},401)
 for(const method of ['COD','Apple Pay','Bank','Mastercard','Visa']){
  const result=await post({...o,method,cart:catalog.map(p=>p.name==='Pavé'?2:0)})
  assert.equal(result.previewOrder.amount,9790)
  assert.equal(result.previewOrder.paid,false)
  assert.equal(result.previewOrder.method,method)
 }
 assert(JSON.parse(rows.get('card')).paid)
 console.log('Storefront, catalog, login, COD, delivery and payment checks passed')
}
run()
