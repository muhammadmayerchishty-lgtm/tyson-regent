const fs=require('fs')
let s=fs.readFileSync('scene-source.js','utf8').replaceAll('\r','')
s=s.replace("import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'","const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches")
.replace("alt=\"Regent\" src=\"public/images/4.png","alt=\"Pavé\" src=\"public/images/4.webp")
.replace('antialias:true','antialias:innerWidth>820,powerPreference:"low-power"')
.replace('r,r,h,96','r,r,h,48').replace('r,t,12,128','r,t,6,56')
.replace('new T.DodecahedronGeometry(1)','new T.IcosahedronGeometry(1)')
.replace(' const links=group(frame)',' const links=group(frame), braceletStones=[]')
.replace(' setStones(link,stones,.067)',' link.updateMatrix();for(const coords of stones)braceletStones.push(new T.Vector3(...coords).applyMatrix4(link.matrix).toArray())')
.replace('for(const part of [...gears])','for(const part of [links,...gears])')
.replace(' const dust=', ' setStones(links,braceletStones,.067)\n const dust=')
.replace('Math.min(devicePixelRatio,1.5,1700/mount.clientWidth)','Math.min(devicePixelRatio,1.35,Math.sqrt(850000/(mount.clientWidth*mount.clientHeight)))')
.replace(" resize();addEventListener('resize',resize)"," resize();new ResizeObserver(resize).observe(mount)")
.replace(/let running=.*\n/,'let running=false,last=-1,queued=false,previous=-1,dirty=true\n')
.replace('function loop(ms){\n if(!running)return\n if(ms-lastTime>32){',`function schedule(){
 if(queued||!running)return
 queued=true
 requestAnimationFrame(loop)
}
function loop(){
 queued=false
 if(!running)return
`)
.replace(' const k=p<',' if(!dirty&&p===previous)return\n dirty=false;previous=p\n const k=p<')
.replace(/ if\(weight>0\)draw[^]*/,` if(weight>0)draw(p,p*12)
}
new IntersectionObserver(([entry])=>{
 running=entry.isIntersecting
 if(running)schedule()
}).observe(root)
addEventListener('scroll',schedule,{passive:true})
new ResizeObserver(()=>{dirty=true;schedule()}).observe(mount)
`)
fs.writeFileSync('scene-source.js',s)

