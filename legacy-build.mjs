import {build} from 'esbuild'
import {mkdir,copyFile,readdir,readFile,access} from 'node:fs/promises'
const dir='public/images'
await build({entryPoints:['scene-source.js'],bundle:true,minify:true,outfile:dir+'/scene.js',target:'es2020'})
await mkdir('dist/'+dir,{recursive:true})
await copyFile('index.html','dist/index.html')
const files=(await readdir(dir)).filter(f=>/\.(woff2|webp|svg|txt)$/.test(f)||['style.css','scene.js','shop.js'].includes(f))
for(const file of files)await copyFile(dir+'/'+file,'dist/'+dir+'/'+file)
for (const n of ['profile','bezel','dial','housing','calibre','back','macro']) await access('dist/'+dir+'/'+n+'.webp')
for(const shape of ['wide','tall']) for(let i=0;i<18;i++) await access('dist/'+dir+'/'+shape+i+'.webp')
for(let i=0;i<30;i++)await access('dist/'+dir+'/'+i+'.webp')
for(const file of ['index.html',dir+'/style.css',dir+'/shop.js']){
 const src=await readFile(file,'utf8')
 if(src.includes('.png'))throw Error('Unoptimized asset in '+file)
}
console.log('Built dist with '+files.length+' assets')

