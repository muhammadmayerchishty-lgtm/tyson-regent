const root=document.getElementById('mechanism')
const pin=root.querySelector('.pin')
const all=selector=>Array.from(pin.querySelectorAll(selector))
const shots=all('.shot'), nav=all('.chapters button'), components=all('.component')
const [profile,parts,heart,macro]=shots
const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=x=>Math.max(0,Math.min(1,x))
function ramp(p,a,b){
 const t=clamp((p-a)/(b-a))
 return t*t*(3-2*t)
}
const canvas=heart.querySelector('canvas'),ctx=canvas.getContext('2d')
let portrait,width,height,active=false,pending=false,chapter=-1,manual=0
const choose=[.035,.36,.636,.945]
const motes=Array.from({length:2300},(_,i)=>[i/2300,Math.random()-.5,Math.random()-.5,Math.random()])
function ribbon(p){
 if(!ctx)return
 ctx.clearRect(0,0,width,height)
 ctx.fillStyle='#ffe2ac'
 const radius=Math.min(width*.36,height*.34)
 const cx=width*(portrait?.5:.63),cy=height*(portrait?.64:.5)
 for(const [u,j,k,shine] of motes){
 const a=u*6.283185+p*6.5
 const r=radius*(1.22+.13*Math.sin(6*a+p*15)+j*.23)
 const z=Math.sin(a)*r
 const perspective=width*2/(width*2-z)
 const x=cx+r*Math.cos(a)*perspective*1.28
 const y=cy+(r*Math.sin(a)*.71+radius*(.3*Math.cos(a*3-p*10)+k*.14))*perspective
 const size=(.45+shine)*perspective
 ctx.globalAlpha=.12+shine*.56
 ctx.fillRect(x,y,size,size)
 }
}
function size(){
 width=pin.clientWidth;height=pin.clientHeight;portrait=width<=height
 const ratio=Math.min(devicePixelRatio,1.4,1300/width)
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
 ctx?.setTransform(ratio,0,0,ratio,0,0)
 request()
}
function request(){
 if(!pending&&active){pending=true;requestAnimationFrame(render)}
}
function render(){
 pending=false
 const reduced=reduceMotion.matches
 const p=reduced?choose[manual]:clamp(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-height))
 const transitions=[1,ramp(p,.155,.24),ramp(p,.445,.546),ramp(p,.745,.843),0]
 const current=transitions.findLastIndex(f=>f>=.5)
 if(current!==chapter){
 chapter=current
 nav.forEach((n,i)=>n.setAttribute('aria-current',String(i===current)))
 pin.querySelector('.chapterNumber').textContent='0'+(current+1)+' / 04'
 pin.classList.toggle('dark',current>=2)
 }
 // Each opaque shot reveals the next with a travelling cut, never a ghosted dissolve.
 shots.forEach((el,i)=>{
 const visible=transitions[i]>0&&transitions[i+1]<1
 el.style.visibility=visible?'visible':'hidden'
 el.inert=current!==i
 el.style.clipPath=transitions[i]===1?'none':'inset('+(100-transitions[i]*100)+'% 0 0)'
 })
 if(p<.24){
 const shift=ramp(p,.02,.235)
 profile.querySelector('img').style.transform='translate3d('+(-shift*(portrait?0:17))+'%,'+(-shift*9)+'%,0) rotate('+(-12*shift)+'deg)'
 profile.querySelector('.filmcopy').style.transform='translateY('+(-shift*28)+'%)'
 }
 if(p>.155&&p<.546){
 const open=ramp(p,.18,.33)
 const depart=ramp(p,.405,.54)
 components.forEach((el,i)=>{
 const offset=(2-i)*((1-open)*95-depart*72)
 el.style.transform=portrait?'translate3d(0,'+offset+'%,0)':'translate3d('+offset+'%,0,0)'
 el.querySelector('figcaption').style.opacity=String(open*(1-depart))
 })
 }
 if(p>.445&&p<.843){
 const rot=-32+58*ramp(p,.46,.82)
 heart.querySelector('img').style.transform='rotate('+rot+'deg)'
 ribbon(p)
 }
 if(p>.745){
 const t=ramp(p,.745,1)
 macro.querySelector('img').style.transform='scale('+(1.16-.16*t)+')'
 macro.querySelector('.filmcopy').style.transform='translateY('+(22-28*t)+'%)'
 }
}
nav.forEach((el,i)=>el.onclick=()=>{
 manual=i
 if(reduceMotion.matches)render()
 else scrollTo({top:scrollY+root.getBoundingClientRect().top+choose[i]*(root.offsetHeight-height),behavior:'smooth'})
})
new ResizeObserver(size).observe(pin)
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;request()},{rootMargin:'220px'}).observe(root)
addEventListener('scroll',request,{passive:true})
reduceMotion.addEventListener('change',size)
size()

