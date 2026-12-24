import http from 'node:http'
import {readFile} from 'node:fs/promises'
const prod=process.argv.includes('--preview')
const port=Number(process.env.PORT||(prod?4173:3000))
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',glb:'model/gltf-binary',jpg:'image/jpeg',jpeg:'image/jpeg',avif:'image/avif',png:'image/png'}
http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 const file=path==='/'?'store.html':path.slice(1)
 if(file!=='index.html'&&file!=='store.html'&&!/^frames\/\d+\.(webp|jpg|jpeg|avif|png)$/i.test(file)&&!/^models\/[a-z0-9_-]+\.glb$/i.test(file)&&!/^public\/images\/[a-zA-Z0-9_-]+\.(webp|svg|woff2|css|js)$/.test(file)){res.writeHead(404).end();return}
 try{
 const data=await readFile((prod?'dist/':'')+file)
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-cache'})
 res.end(data)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('TYSON http://localhost:'+port))

