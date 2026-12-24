const fs=require('fs')
const edit=(file,fn)=>fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8').replaceAll('\r','')))
edit('index.html',s=>s.replaceAll('?v=4','?v=5').replace(/<div class="shot silhouette">[^]*?(?=<div class="filmbar">)/,`<div class="night"></div>
<div class="kinetic" aria-hidden="true">PAVÉ<br>TYSON<br>39 MM</div>
<img class="backup" src="public/images/profile.webp" loading="lazy" alt="Tyson Pavé">
<canvas class="turntable" aria-label="The Pavé rotating, opening into six components and reassembling"></canvas>
<div class="storyCopy intro on"><span class="kicker">Diamond collection</span><h2>The Pavé</h2><p>White gold &nbsp; / &nbsp; 39 mm</p></div>
<div class="storyCopy construction"><span class="kicker">From back to bezel</span><h2>Inside the Pavé</h2></div>
<div class="storyCopy motor"><span class="kicker">Automatic movement</span><h2>Mechanical<br> heart</h2></div>
<div class="storyCopy finish"><span class="kicker">White gold &nbsp; / &nbsp; 39 mm</span><h2>In detail</h2><button class="line" data-do="item4">View the Pavé ↗</button></div>
`))
edit('public/images/style.css',s=>s.slice(0,s.lastIndexOf('#mechanism{height:540svh'))+fs.readFileSync('motion.css','utf8'))
edit('public/images/shop.js',s=>s.replace('scene.js?v=4','scene.js?v=5').replace('900px 0px 900px','1800px 0px 1800px').replace('const next=new Image();','const next=new Image();').replace(/ const previous=feature.firstChild[^]*?(?= animate\(\$\('\.details'\))/,` feature.setAttribute('aria-label','View the '+name)
 if(reduce)feature.firstChild.src=pic(index)
`).replace('show()\nhero.onpointermove',`show()
const slides=[feature.firstChild]
if(!reduce){
 for(let i=1;i<6;i++){
 const img=new Image()
 img.alt='Tyson '+watches[i][0]
 img.style.opacity=0
 img.decoding='async';img.fetchPriority='low'
 slides.push(img);feature.append(img)
 }
 const warm=()=>slides.slice(1).forEach((img,i)=>{if(!img.hasAttribute('src'))img.src=pic(i+1)})
 addEventListener('load',()=>setTimeout(warm,500),{once:true})
 addEventListener('scroll',warm,{passive:true,once:true})
}
let travel=0,goal=0,pending=0,prevTime=0
function glide(ms){
 const dt=Math.min(ms-prevTime,64);prevTime=ms
 travel+= (goal-travel)*(1-Math.exp(-dt/74))
 if(Math.abs(travel-goal)<.001)travel=goal
 slides.forEach((img,i)=>{
 const d=travel-i,dist=Math.abs(d)
 if(dist>=1.01){if(img.style.opacity!=='0')img.style.opacity=0;return}
 const k=Math.max(0,Math.min(1,(dist-.22)/.56)),v=k*k*(3-2*k)
 img.style.opacity=1-v
 img.style.transform='translate3d('+(-Math.sign(d)*v*56)+'%,'+(-d*13)+'%,0) rotateZ('+(-d*22)+'deg) rotateY('+(-Math.sign(d)*v*72)+'deg)'
 })
 pending=goal===travel?0:requestAnimationFrame(glide)
}
hero.onpointermove`).replace(' if(n!==index)show(n-index)',` if(n!==index)show(n-index)
 if(!reduce){
  goal=Math.max(0,Math.min(5,scrollY/stepSize-.5))
  if(!pending&&goal!==travel)pending=requestAnimationFrame(glide)
 }`))
fs.copyFileSync('motion.js','scene-source.js')
