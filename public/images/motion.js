(()=>{
const colors=['#681622','#103d3a','#864326','#232432','#46374f','#78451c']
const tones=['#ecd2b8','#96c6b4','#ecc29b','#a2b2c5','#cab9db','#e8b55f']
const mount=(anchor,id,html)=>{
 const section=document.createElement('div')
 section.id=id
 section.innerHTML=html
 anchor.after(section)
 return section
}
const wash=document.createElement('div')
wash.className='wash'
hero.prepend(wash)
const title=document.createElement('div')
title.className='edition'
stage.append(title)
const refresh=()=>{
 wash.style.background='radial-gradient(ellipse at 65% 43%,#fff9eb,'+tones[index]+' 85%)'
 title.innerHTML='<small>TYSON  /  N° 0'+(index+1)+'</small><br>'+watches[index][0]
 if(!reduce&&index!==0){
 wash.animate([{transform:'translateY(75%) scale(1.6)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:'ease-out'})
 title.animate([{opacity:0,transform:'translateX(-40%) rotate(-12deg)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
}
new MutationObserver(refresh).observe(rail,{attributes:true,attributeFilter:['data-active']})
refresh()
ribbon.innerHTML='<svg aria-hidden="true" viewBox="0 0 1200 160"><path id="tyArc" d="M-20 136 Q600 -37 1220 136" stroke="#681622" stroke-width="76"/><text fill="#ffe9c9" font-size="32" letter-spacing="4"><textPath href="#tyArc" startOffset="-1060" dominant-baseline="middle" textLength="3180" lengthAdjust="spacingAndGlyphs">'+('TYSON   ✦   AUTOMATIC   ✦   THE REGENT   ✦   DIAMOND PAVÉ   ✦   ').repeat(3)+'</textPath></text></svg>'
if(!reduce){
 const move=document.createElementNS('http://www.w3.org/2000/svg','animate')
 for(const [k,v] of Object.entries({attributeName:'startOffset',from:'-1060',to:'0',dur:'19s',repeatCount:'indefinite'}))move.setAttribute(k,v)
 ribbon.querySelector('textPath').append(move)
}
const picks=[0,1,3,5]
const story=mount(ribbon,'editions','<div class="editPin"><svg viewBox="0 0 1800 440" preserveAspectRatio="none"><path d="M-10 250 Q150 -90 300 220 T600 220 T900 220 T1200 220 T1500 220 T1800 220" stroke="#c49a60" stroke-width="16"/></svg>'+picks.map((i,j)=>'<div class="pairing"><button class="note" style="background:'+colors[i]+'" data-do="item'+i+'"><small>0'+(j+1)+' / 04 &nbsp; • &nbsp; '+watches[i][5]+' MM</small><strong>'+watches[i][0]+'</strong>'+watches[i][1]+' · '+watches[i][2]+'<br><br>'+money(watches[i][3])+' &nbsp; ↗</button><img src="'+pic(i)+'" alt="'+watches[i][0]+'"></div>').join('')+'</div>')
const panels=[...story.querySelectorAll('.pairing')]
const dial=mount($('#mechanism'),'dialRoom','<small>THE TYSON SELECTOR</small><h2>Find your piece</h2><div class="orbit"><div class="wheel">'+[0,1,2,3,4,5,6,7].map(i=>'<button aria-label="Select '+watches[i][0]+'" style="--i:'+i+';background:'+tones[i%6]+'"><img draggable="false" loading="lazy" src="'+pic(i)+'" alt="">'+watches[i][0]+'</button>').join('')+'</div></div><p>Drag to spin &nbsp; / &nbsp; <button id="shuffle">Surprise me ↻</button></p><h3></h3><div class="purchaseBar"><button aria-label="Decrease quantity">−</button><output>1</output><button aria-label="Increase quantity">+</button><button>Add to bag</button></div>')
const wheel=dial.querySelector('.wheel'), buttons=[...wheel.children], actions=dial.querySelectorAll('.purchaseBar button')
let turn=0,selected=0,qty=1,start=null,dragged=false
function spin(n){
 turn=n
 selected=((turn%8)+8)%8
 wheel.style.transform='rotateY('+(-45*n)+'deg)'
 dial.querySelector('h3').textContent=watches[selected][0]+' · '+money(watches[selected][3]*qty)
 dial.querySelector('output').textContent=qty
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
}
spin(0)
buttons.forEach((b,i)=>b.onclick=e=>{if(!dragged||!e.detail)spin(turn+(i-selected+12)%8-4)})
wheel.onpointerdown=e=>{start=e.clientX;dragged=false;e.target.setPointerCapture(e.pointerId)}
wheel.onpointermove=e=>{
 if(start===null||reduce)return
 const dx=e.clientX-start
 if(Math.abs(dx)>5){dragged=true;wheel.style.transition='none';wheel.style.transform='rotateY('+(-45*turn+dx*.38)+'deg)'}
}
wheel.onpointerup=e=>{
 wheel.style.transition=''
 if(dragged)spin(turn-Math.round((e.clientX-start)/118))
 start=null
}
wheel.onpointercancel=()=>{start=null;wheel.style.transition='';spin(turn)}
dial.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();spin(turn+(e.key==='ArrowLeft'?-1:1))}}
$('#shuffle').onclick=()=>spin(turn+9+Math.floor(Math.random()*7))
actions[0].onclick=()=>{qty=Math.max(1,qty-1);spin(turn)}
actions[1].onclick=()=>{qty=Math.min(99,qty+1);spin(turn)}
actions[2].onclick=()=>{cart[selected]=Math.min(99,cart[selected]+qty);update();list(false);qty=1;spin(turn)}
const finale=mount($('#presentation'),'finale','<img src="public/images/tyson.svg" alt="Tyson">'+picks.map(i=>'<button data-do="item'+i+'"><img loading="lazy" src="'+pic(i)+'" alt="'+watches[i][0]+'"></button>').join(''))
let scheduled=false
function render(){
 scheduled=false
 const rect=story.getBoundingClientRect(),end=finale.getBoundingClientRect()
 if(!reduce){
 const p=Math.min(1,Math.max(0,scrollY/step() * 1.8))
 stage.querySelector('h1').style.opacity=Math.max(0,1-p*2)
 title.style.opacity=Math.max(0,p*2-1)
 for(const el of [feature,stage.querySelector('.clock'),stage.querySelector('.shadow')])el.style.left=(50+p*(innerWidth<620?4:16))+'%'
 const progress=Math.min(3,Math.max(0,-rect.top/(rect.height-story.firstChild.offsetHeight)*3))
 story.querySelector('svg').style.transform='translateX('+(-progress*12)+'%)'
 panels.forEach((el,j)=>{
 const d=Math.sign(j-progress)*Math.max(0,Math.abs(j-progress)-.32)/.36,sign=j%2?-1:1
 el.style.visibility=Math.abs(d)>=.98?'hidden':'visible'
 el.inert=Math.abs(d)>.5
 el.style.opacity=Math.max(0,1-Math.abs(d)*1.25)
 el.firstChild.style.transform='translateY('+(-110*d)+'%) rotate('+(d*20-4)*sign+'deg)'
 el.lastChild.style.transform='translateY('+(d*100)+'%) rotate('+(d*85+7)*sign+'deg)'
 })
 Array.from(finale.querySelectorAll('button')).forEach((el,i)=>{
 const t=Math.min(1,Math.max(0,(innerHeight-end.top)/innerHeight*2-i*.16))
 el.style.transform='translateY('+(110*(1-t))+'%) rotate('+((i-1.5)*(55-40*t))+'deg)'
 })
 }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
measure();render()
})()
