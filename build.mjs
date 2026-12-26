import {build,context} from 'esbuild'
import {mkdir,copyFile,readdir,cp} from 'node:fs/promises'
import {resolve} from 'node:path'
const dev=process.argv.includes('--dev')
const root=process.cwd()
const dir=resolve(root,'public/images')
const frameFiles=(await readdir(resolve(root,'frames')).catch(()=>[])).filter(x=>/^\d+\.(webp|avif|png|jpe?g)$/i.test(x)).sort()
const frameUrls=frameFiles.map(x=>'/frames/'+x)
const modelFiles=await readdir(resolve(root,'models')).catch(()=>[])
const glb=modelFiles.find(x=>x.endsWith('.glb'))
const config={entryPoints:{regent:resolve(root,'src/main.tsx')},bundle:true,minify:!dev,splitting:true,format:'esm',outdir:dir,target:'es2020',define:{__FRAMES__:JSON.stringify(frameUrls),__GLB__:JSON.stringify(glb?'/models/'+glb:'')}}
if(dev){const watcher=await context(config);await watcher.watch();await import('./serve.mjs')}
else{await build(config);await mkdir('dist',{recursive:true});await cp('public/images','dist/public/images',{recursive:true});await copyFile('store.html','dist/index.html');await copyFile('index.html','dist/owner.html');await copyFile('store.html','dist/store.html');for(const folder of ['frames','models']){try{await cp(folder,'dist/'+folder,{recursive:true})}catch{}};console.log('Built TYSON customer homepage and owner dashboard.')}


