import {playback} from './playback.js'
import * as T from 'three'
import {createWatch} from './timepiece.js'
const root=document.getElementById('mechanism'),pin=root.querySelector('.pin')
const nav=Array.from(pin.querySelectorAll('.chapters button')),captions=Array.from(pin.querySelectorAll('.storyCopy'))
const stops=[.025,.39,.574,.925]
const limit=x=>Math.min(1,Math.max(0,x))
function ramp(t,a,b){const s=limit((t-a)/(b-a));return s*s*(3-2*s)}
const still=matchMedia('(prefers-reduced-motion: reduce)')
let target=0,position=0,frame=0,last=0,chapter=-1,active=false,dirty=true,manual=0
let w,h,mobile,aspect,render=()=>{}
function update(){

 target=still.matches?stops[manual]:limit(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-h))
 if(active&&!frame)frame=requestAnimationFrame(tick)
}
function tick(ms){
 frame=0
 if(!active)return
 const dt=Math.min(60,ms-last||16);last=ms
 const d=target-position
 position=still.matches||Math.abs(d)<.00018?target:position+d*(1-Math.exp(-dt/78))
 const t=position
 const k=t<.292?0:t<.488?1:t<.697?2:3
 if(k!==chapter){
 chapter=k
 pin.querySelector('.chapterNumber').textContent='0'+(k+1)+' / 04'
 nav.forEach((n,i)=>n.setAttribute('aria-current',String(i===k)))
 captions.forEach((el,i)=>{el.inert=i!==k;el.classList.toggle('on',i===k)})
 }
 const dark=ramp(t,.437,.526)-ramp(t,.628,.724)
 pin.querySelector('.night').style.opacity=dark
 pin.classList.toggle('dark',dark>.53)
 captions[0].style.opacity=1-ramp(t,.045,.105)+ramp(t,.206,.25)-ramp(t,.262,.29)
 const type=pin.querySelector('.kinetic')
 type.style.opacity=(ramp(t,.02,.083)-ramp(t,.209,.28))*.185
 type.style.transform='translate3d(0,'+(50-350*t)+'%,0)'
 render(t,dark,dirty)
 dirty=false
 if(position!==target)frame=requestAnimationFrame(tick)
}
function resize(){
 w=pin.clientWidth;h=pin.clientHeight;aspect=w/h;mobile=aspect<1;dirty=true;update()
}
function particles(scene){
 const coords=[]
 for(let i=0;i<4600;i++){
 const a=i/4600*6.2832,r=3.8+.52*Math.sin(a*7)+Math.random()*.26
 coords.push(Math.cos(a)*r*1.55,Math.sin(a)*r*.68+(Math.random()-.5)*.27,1.4*Math.sin(3*a)+Math.random()*.3)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const stream=new T.Points(geom,new T.PointsMaterial({color:0xffdeb0,transparent:true,size:.019,depthWrite:false}))
 scene.add(stream);return stream
}
async function start(){
 const canvas=pin.querySelector('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 const gpu=context?.getExtension('WEBGL_debug_renderer_info')
 const software=gpu&&/SwiftShader|llvmpipe|software|basic render/i.test(context.getParameter(gpu.UNMASKED_RENDERER_WEBGL))
 if(!context||location.protocol==='file:'||((software||location.search==='?frames')&&!['?live','?bake'].includes(location.search))){
  render=playback(pin,position,update)
  render(position,0,true)
  return
 }
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.1,80)
 camera.position.z=22
 const img=new Image();img.src='public/images/calibre.webp'
 await img.decode()
 const texture=new T.Texture(img);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true
 const {rig,watch,groups,band,second}=createWatch(scene,texture)
 const trail=particles(scene)
 let low=false
 const debug=context.getExtension('WEBGL_debug_renderer_info')
 if(debug)low=/SwiftShader|llvmpipe|software/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 function pose(p,dark,refresh){
 if(refresh){
 const ratio=location.search==="?bake"?1.15:Math.min(1.7,devicePixelRatio,Math.sqrt((low?480000:1550000)/(w*h)))
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
 camera.aspect=aspect;camera.updateProjectionMatrix()
 }
 const spin=ramp(p,.012,.225),side=ramp(p,.219,.343)
 const open=ramp(p,.28,.397),focus=ramp(p,.422,.552),returning=ramp(p,.605,.765)
 const spread=open*(1-returning)
 const detail=ramp(p,.727,.843),level=ramp(p,.83,.928)
 const yaw=-.59+spin*(Math.PI*2+.59)-side*.99+focus*1.00-returning*.27-level*.27
 const pitch=.16+.21*Math.sin(spin*Math.PI*2)-.15*side-.21*focus+.35*returning+.87*detail-.92*level
 const bank=-.235+.30*spin+.04*side-.19*focus+.03*(mobile?1:0)*spread*(1-focus)-.095*returning
 const upright=mobile?(Math.PI/2-.16)*spread*(1-focus):0
 rig.rotation.set(0,0,upright)
 watch.rotation.set(pitch,yaw,bank,'YXZ')
 // Rotate the complete bracelet around its own centre, then pivot about the calibre.
 watch.position.set(0,0,1.73*(1-side)*(1-returning)+.13*focus).applyQuaternion(watch.quaternion)
 const spreadScale=mobile?Math.min(.48,aspect*1.13):Math.min(.93,aspect*.60)
 let scale=Math.min(1.14,aspect*1.64)*(1-open)+spreadScale*open
 scale+=(Math.min(1.7,aspect*3.05)-spreadScale)*focus
 scale+=(Math.min(1.12,aspect*1.5)-Math.min(1.7,aspect*3.05))*returning
 scale+=(mobile?Math.min(.48,aspect*.59):Math.min(.74,aspect*.58))*detail
 rig.scale.setScalar(scale)
 rig.position.x=mobile?0:aspect*(1.64*(1-ramp(p,.055,.185))+1.46*(focus-returning)+1.54*level)
 rig.position.y=mobile?-.94+.26*spread-.54*detail+.43*level:-.05-.32*spread-.92*detail+.8*level
 const bases=[-.37,-.11,0,.234,.324,.48]
 const dist=[-6.75,-3.56,-.36,2.15,4.01,5.95]
 groups.forEach((g,i)=>{
 const z=bases[i]+spread*(dist[i]-bases[i])
 // The winding unit advances to the lens as the outer components clear the frame.
 g.position.z=i===1?z+(focus-returning)*(-.13-dist[i]):z
 g.position.x=(i===1?0:(i<2?1:-1)*(11+i))*(focus-returning)
 g.position.y=i===1?0:(focus-returning)*(i-2.4)*2.4
 g.rotation.y=spread*(1-focus)*(.018*i-.082);g.rotation.z=(focus-returning)*(i===1?-.65:1.6)+spread*(i===4?.8:0)
 g.visible=i===1||focus-returning<.963
 })
 band.scale.setScalar(1-.999*ramp(spread,.04,.83));band.visible=spread<.83
 second.rotation.z=-2.6-p*5
 trail.visible=dark>.01;trail.material.opacity=dark*.64
 trail.rotation.set(.88*Math.sin(p*19),.42,p*8)
 renderer.render(scene,camera)
 }
 pose(position,0,true)
 if(location.search==="?bake")window.paintFrame=t=>{pose(t,ramp(t,.437,.526)-ramp(t,.628,.724),false);return canvas}
 render=pose
 pin.classList.add('ready')
 canvas.addEventListener('webglcontextlost',()=>{pin.classList.remove('ready')})
 dirty=true;update()
}
nav.forEach((n,i)=>n.onclick=()=>{
 manual=i
 if(!still.matches)scrollTo({top:scrollY+root.getBoundingClientRect().top+stops[i]*(root.offsetHeight-h),behavior:'smooth'})
 else update()
})
resize()
new ResizeObserver(resize).observe(pin)
new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active){update();position=target}},{rootMargin:'180px'}).observe(root)
addEventListener('scroll',()=>{if(active)update()},{passive:true})
still.addEventListener('change',resize)
start().catch(e=>console.warn('3D unavailable',e))




