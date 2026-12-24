import {build,context} from "esbuild"
import {mkdir,copyFile,readdir,writeFile} from "node:fs/promises"
const dev=process.argv.includes("--dev")
const dir="public/images"
const names=(await readdir("frames").catch(()=>[])).filter(s=>/^\d+\.(webp|avif|png|jpe?g)$/i.test(s))
const numbered=new Map(names.map(n=>[parseInt(n),"/frames/"+n]))
const first=numbered.has(0)?0:1
const frames=Array.from({length:Math.max(0,...numbered.keys())-first+1},(_,i)=>numbered.get(i+first)||"")
const models=await readdir("models").catch(()=>[])
const model=models.includes("regent.glb")?"/models/regent.glb":""
const config={entryPoints:{regent:"src/main.tsx"},bundle:true,minify:true,splitting:true,format:"esm",outdir:dir,target:"es2020",chunkNames:"regent-[hash]",metafile:true,define:{"__FRAMES__":JSON.stringify(frames),"__GLB__":JSON.stringify(process.env.REGENT_GLB||model),"process.env.NODE_ENV":'"production"'}}
if(dev){
 const bundler=await context(config)
 await bundler.watch()
 await import("./serve.mjs")
}else{
 const result=await build(config)
 await mkdir("dist/"+dir,{recursive:true})
 const files=await readdir(dir)
 for(const n of files){
  if(/^regent/.test(n)?!result.metafile.outputs[dir+"/"+n]:!/\.(webp|woff2|txt|svg)$/.test(n)&&!["style.css","scene.js","shop.js"].includes(n))continue
  await copyFile(dir+"/"+n,"dist/"+dir+"/"+n)
 }
 for(const file of ["index.html","store.html"])await copyFile(file,"dist/"+file)
 for(const [folder,assets] of [["frames",names],["models",models.filter(f=>f.endsWith(".glb"))]]){
  await mkdir("dist/"+folder,{recursive:true})
  for(const n of assets)await copyFile(folder+"/"+n,"dist/"+folder+"/"+n)
 }
 console.log("Built Regent and TYSON store.",names.length,"frames.",model||process.env.REGENT_GLB||"Hero fallback enabled.")
}
