import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
mkdirSync('.tyson-local',{recursive:true})
const local=new DatabaseSync('.tyson-local/orders.sqlite')
local.exec('CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, data TEXT)')
function storage(cmd,key,id,data){
 if(cmd==='HVALS')return local.prepare('SELECT data FROM orders').all().map(row=>row.data)
 if(cmd==='HGET')return local.prepare('SELECT data FROM orders WHERE id=?').get(id)?.data
 if(cmd==='HSETNX'||cmd==='HSET')return local.prepare(cmd==='HSETNX'?'INSERT OR IGNORE INTO orders VALUES (?,?)':'UPDATE orders SET data=? WHERE id=?').run(...(cmd==='HSETNX'?[id,data]:[data,id])).changes
 throw Error('Unsupported local operation')
}
if(process.getBuiltinModule('fs').existsSync('.tyson-local/login.env'))process.loadEnvFile('.tyson-local/login.env')
import {readFile} from 'node:fs/promises'
const prod=process.argv.includes('--preview')
const port=Number(process.argv.includes('--meeting')?3127:process.env.PORT||(prod?4173:3000))
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',glb:'model/gltf-binary',jpg:'image/jpeg',jpeg:'image/jpeg',avif:'image/avif',png:'image/png'}
http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/api/orders'){
  if(!/^((localhost|127\.0\.0\.1):\d+)$/.test(req.headers.host))return res.writeHead(403).end()
  req.localStorageAdapter=storage
  const chunks=[]
  for await(const chunk of req)chunks.push(chunk)
  try{req.body=JSON.parse(Buffer.concat(chunks).toString()||'{}')}catch{return res.writeHead(400).end()}
  res.status=n=>{res.statusCode=n;return res}
  res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
  return (await import('./api/orders.js')).default(req,res)
 }
 const file=path==='/'?'store.html':path==='/owner.html'&&!prod?'index.html':prod&&path==='/owner.html'?'owner.html':path.slice(1)
 if(!['index.html','owner.html','store.html'].includes(file)&&!/^frames\/\d+\.(webp|jpg|jpeg|avif|png)$/i.test(file)&&!/^models\/[a-z0-9_-]+\.glb$/i.test(file)&&!/^public\/images\/[a-zA-Z0-9_-]+\.(webp|svg|woff2|css|js)$/.test(file)){res.writeHead(404).end();return}
 try{
 const data=await readFile((prod?'dist/':'')+file)
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-cache'})
 res.end(data)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('TYSON http://localhost:'+port))

