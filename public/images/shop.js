const $=q=>document.querySelector(q),pic=i=>'public/images/'+i+'.webp'
const watches=[
 ['Regent','Burgundy','Stainless steel',895,'#6c151e',40],
 ['Verdant','Emerald','Gold-tone steel',995,'#0f3d3a',40],
 ['Solace','Ivory','Cognac leather',745,'#814227',38],
 ['Nocturne','Onyx','Black leather',850,'#282429',42],
 ['Pavé','Diamond','White gold',4895,'#354854',39],
 ['Soleil','Diamond','Yellow gold',5295,'#805326',39],
 ['Pacific','Navy','Stainless steel',925,null,42],
 ['Carbon','Black','Black steel',1195,null,42],
 ['Glacier','Ice blue','Brushed steel',1095,null,40],
 ['Royale','Champagne','Two-tone steel',1050,null,39],
 ['Dawn','Salmon','Polished steel',795,null,38],
 ['Cypress','Forest','Brushed steel',975,null,42],
 ['Marais','Cream','Gold mesh',895,null,36],
 ['Slate','Charcoal','Titanium',1295,null,40],
 ['Harbour','Navy','Tan leather',695,null,40],
 ['Héritage','Porcelain','Black leather',825,null,32],
 ['Grove','Emerald','Chestnut leather',795,null,39],
 ['Riviera','Ivory','Navy leather',875,null,41],
 ['Petal','Rose','Burgundy leather',725,null,36],
 ['Mist','Silver','Grey suede',645,null,38],
 ['Monterey','Obsidian','Orange leather',845,null,42],
 ['Opera','Black','Espresso leather',795,null,39],
 ['Celeste','Midnight','White gold',4850,null,40],
 ['Blush','Apricot','Rose gold',5250,null,37],
 ['Eden','Emerald','Yellow gold',5795,null,41],
 ['Halo','Diamond','White gold',6495,null,38],
 ['Gala','Champagne','Yellow gold',4995,null,33],
 ['Eclipse','Onyx','White gold',5995,null,42],
 ['Rouge','Ruby','White gold',5095,null,39],
 ['Opal','Pearl pink','Rose gold',4795,null,36]
]
const family=i=>i<6?1+Math.floor(i/2):i<14?1:i<22?2:3
const movement=i=>i===4?'Automatic':[3,7,17,27].includes(i)?'Quartz chronograph':family(i)===3?'Quartz':'Automatic'
const thumb=i=>i<6?'public/images/card'+i+'.webp':pic(i)
const money=n=>'$'+n.toLocaleString('en-US'),icon=id=>'<svg><use href="#'+id+'"/></svg>'
const stage=$('.stage'),hero=$('.hero'),feature=$('.feature'),dialog=$('dialog'),content=$('#content')
let index=0,filter=0,cart=[0,0,0,0],saved=[],current=0
try{[cart,saved]=JSON.parse(localStorage.tyson)}catch{}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function animate(el,frames,duration=700){
 if(!reduce)el.animate(frames,{duration,easing:'cubic-bezier(.2,.72,.22,1)'})
}
cart=watches.map((_,i)=>cart[i]||0)
function show(direction=0){
 index=Math.min(5,Math.max(0,index+direction))
 let [name,dial,band,price,tone]=watches[index]
 hero.style.setProperty('--tone',tone)
 $('.progress span').textContent='0'+(index+1)
 $('.progress div').style.setProperty('--progress',(index+1)*100/6+'%')
 $('.details').innerHTML='<h3>The '+name+'</h3><p>'+dial+' · '+band+'</p><button class="cta" data-do="view">View watch '+icon('arrow')+'</button>'
 feature.setAttribute('aria-label','View the '+name)
 if(reduce)feature.firstChild.src=pic(index)
 animate($('.details'),[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}])
}
show()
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
hero.onpointermove=e=>{
 if(e.pointerType!='mouse'||reduce)return
 feature.style.setProperty('--ry',(e.clientX/innerWidth-.5)*20+'deg')
 feature.style.setProperty('--rx',(e.clientY/innerHeight-.5)*-18+'deg')
}
const runway=$('#runway'),house=$('#house')
let stepSize=1,houseTop=0,houseRange=1,queued=false,lastProgress
function step(){return stepSize}
function measure(){
 stepSize=Math.max(1,(runway.offsetHeight-hero.offsetHeight)/6)
 houseTop=house.offsetTop
 houseRange=Math.max(1,house.offsetHeight-innerHeight)
 queueTrack()
}
function queueTrack(){
 if(queued)return
 queued=true
 requestAnimationFrame(()=>{
 queued=false
 const n=Math.min(5,Math.floor(Math.max(scrollY,0)/stepSize))
 if(n!==index)show(n-index)
 if(typeof syncRail==='function')syncRail()
 if(!reduce){
  goal=Math.max(0,Math.min(5,scrollY/stepSize-.5))
  if(!pending&&goal!==travel)pending=requestAnimationFrame(glide)
 }
 const progress=Math.max(0,Math.min(1,(scrollY-houseTop)/houseRange))
 if(!reduce&&progress!==lastProgress){house.style.setProperty('--story',progress);lastProgress=progress}
 })
}
addEventListener('scroll',queueTrack,{passive:true})
new ResizeObserver(measure).observe(document.body)
addEventListener('resize',measure);measure()
new IntersectionObserver(([e])=>hero.classList.toggle('rest',!e.isIntersecting)).observe(hero)
function advance(dir){scrollTo({top:Math.max(0,(index+dir+.08)*step()),behavior:reduce?'instant':'smooth'})}
$('.scroll').onclick=e=>{e.preventDefault();if(index===5)location.hash='mechanism';else advance(1)}
document.onkeydown=e=>{if(!dialog.open&&scrollY<step()*6&&['ArrowLeft','ArrowRight'].includes(e.key))advance(e.key==='ArrowLeft'?-1:1)}
function update(){
 try{localStorage.tyson=JSON.stringify([cart,saved])}catch{}
 $('#count').innerText='Bag ('+cart.reduce((a,b)=>a+b,0)+')'
 $('#loved').innerText=saved.length||''
 document.querySelectorAll('.save').forEach(button=>{
 const loved=saved.includes(Number(button.dataset.do.slice(4)))
 button.classList.toggle('chosen',loved);button.setAttribute('aria-pressed',loved)
 })
}
let limit=12
function catalog(){
 const ids=watches.map((_,i)=>i).filter(i=>!filter||family(i)===filter)
 const order=$('#sort').value
 if(order!=='featured')ids.sort((a,b)=>{
 const key=order==='size'?5:3
 return (watches[a][key]-watches[b][key])*(order==='high'?-1:1)
 })
 $('.grid').innerHTML=ids.slice(0,limit).map(i=>{
 const [name,dial,band,price,,mm]=watches[i]
 return '<div class="card"><button data-do="item'+i+'"><div class="product"><img loading="lazy" decoding="async" src="'+thumb(i)+'" alt="'+name+'"></div><div class="between"><h3>'+name+'</h3>'+money(price)+'</div><p>'+dial+' · '+band+' · '+mm+'&nbsp;mm</p></button><button aria-label="Save '+name+'" class="save" data-do="love'+i+'">'+icon('heart')+'</button></div>'
 }).join('')
 $('#more').hidden=limit>=ids.length
 $('#result').textContent=Math.min(limit,ids.length)+' of '+ids.length+' watches'
 update()
}
catalog()
$('#more').onclick=()=>{limit+=9;catalog()}
$('#sort').onchange=catalog
document.querySelectorAll('.filters button').forEach((el,i)=>el.onclick=()=>{
 $('.filters .active').classList.remove('active');el.classList.add('active');filter=i;limit=12;catalog()
})
const choices=[0,4]
function compare(slot){
 const i=choices[slot]
 const [name,dial,band,price,,mm]=watches[i]
 const pane=$('.pair').children[slot]
 pane.innerHTML='<select aria-label="Watch '+(slot+1)+'">'+watches.map(([label],id)=>'<option value="'+id+'" '+(i===id?'selected':'')+' '+(choices[1-slot]===id?'disabled':'')+'>'+label+'</option>').join('')+'</select><button class="sample" data-do="item'+i+'"><img loading="lazy" decoding="async" alt="'+name+'" src="'+thumb(i)+'"></button><h3>'+money(price)+'</h3><p>'+mm+' mm · '+dial+'</p><p>'+band+'</p><p>'+movement(i)+'</p><button data-do="item'+i+'" class="line">View watch ↗</button>'
 pane.firstChild.onchange=e=>{
 choices[slot]=Number(e.target.value)
 compare(slot)
 for(const opt of $('.pair').children[1-slot].firstChild.options)opt.disabled=+opt.value===choices[slot]
 pane.firstChild.focus({preventScroll:true})
 animate(pane.querySelector('img'),[{opacity:0,transform:'rotate(-14deg)'},{opacity:1,transform:'none'}],450)
 }
}
$('.pair').innerHTML='<div></div><div></div>'
compare(0);compare(1)
const btn=(id,label,style='')=>'<button class="'+style+'" data-do="'+id+'">'+label+'</button>'
function panel(html){
 content.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function item(i,reveal=true){
 current=i
 const [name,dial,band,price,,mm]=watches[i]
 panel(`<div class="showcase"><div class="mirrors"><div></div><div></div></div><button class="case" data-do="box" aria-label="Toggle watch box"><img class="inside" src="public/images/open.webp" alt="Open Tyson presentation case"><img class="boxed" style="rotate:${i<6?-16:0}deg" src="${pic(i)}" alt="${name}"><img class="lid" src="public/images/closed.webp" alt="Closed Tyson presentation case"></button></div><button class="boxcontrol" data-do="box">Open box</button><div class="between"><h3>The ${name}</h3>${btn('love'+i,saved.includes(i)?'♥ Saved':'♡ Save')}</div><small>${money(price)} USD</small><p>${dial} dial · ${mm} mm<br>${band} ${family(i)!==2?'bracelet':'strap'}<br>${movement(i)+(family(i)===3?' · Diamond pavé':'')}</p>${btn('guide','Size guide ↗','line')}${btn('add','Add to bag','cta')}`)
 const box=$('.showcase')
 if(reveal&&!reduce){box.classList.add('reveal');setTimeout(()=>{if(box.isConnected&&!box.dataset.touched)toggleBox()},1150)}else toggleBox()
}
function toggleBox(){const box=$('.showcase');box.dataset.touched=1;$('.boxcontrol').textContent=box.classList.toggle('opened')?'Close box':'Open box'}
const total=()=>money(cart.reduce((s,q,i)=>s+q*watches[i][3],0))
const shop='<a href="#collection" class="cta">Explore collection</a>'
function list(wish){
 let rows=watches.map(([name,,,price],i)=>(wish?saved.includes(i):cart[i])?`<div class="row"><img alt="" src="${pic(i)}"><div>${btn('item'+i,name)}<p>${money(price)}</p></div>${wish?btn('love'+i,'Remove'):btn('minus'+i,'−')+cart[i]+btn('plus'+i,'+')}</div>`:'').join('')
 panel('<h3>'+(wish?'Wishlist':'Shopping bag')+'</h3>'+(rows?rows+(wish?'':'<p class="between">Subtotal <span>'+total()+' USD</span></p>'+btn('checkout','Checkout','cta')):'<p>'+(wish?'Save a watch with the heart icon.':'Your bag is empty.')+'</p>'+shop))
}
document.addEventListener('click',e=>{
 if(e.target.closest('a')&&dialog.open)dialog.close()
 if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()
 let action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 let i=Number(action.match(/\d+$/)?.[0])
 switch(action.replace(/\d+$/,'')){
 case 'close':dialog.close();break
 
 
 case 'view':item(index);break
 case 'item':item(i);break
 case 'box':toggleBox();break
 case 'love':
 saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i)
 update()
 if(dialog.open)content.querySelector('.row')?list(true):item(i,false)
 break
 case 'menu':panel('<small>Tyson</small><nav><a href="#top">Timepieces</a><a href="#mechanism">The movement</a><a href="#collection">Collection</a><a href="#house">Our house</a><a href="#compare">Compare</a></nav>');break
 case 'saved':list(true);break
 case 'add':cart[current]++;update();list(false);break
 case 'minus':case 'plus':cart[i]+=action.startsWith('minus')?-1:1;update();list(false);break
 case 'cart':list(false);break
 case 'guide':panel('<h3>Size guide</h3><p>Case size is measured across the dial, excluding the crown.</p><p>32–36 mm · Compact<br>37–40 mm · Classic<br>41–42 mm · Large</p><p>For a close fit, choose a case whose lugs sit inside the edges of your wrist. Bracelet links can be removed for a shorter fit.</p>'+shop);break
 case 'delivery':panel('<h3>Delivery & returns</h3><p>Estimated delivery in 4–5 business days after confirmation. Contact TYSON for returns.</p>'+shop);break
 case 'checkout':checkout();break
 }
})
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){animate(target,[{opacity:0,translate:'0 50px'},{opacity:1,translate:'0 0'}],950);observer.unobserve(target)}
}))
document.querySelectorAll('#collection h2,article,footer img,#presentation div,#compare h2').forEach(el=>observer.observe(el))
const loadScene=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting){
  loadScene.disconnect()
  document.querySelectorAll('#mechanism img').forEach(img=>img.loading='eager')
  const script=document.createElement("script")
  script.src="public/images/scene.js?v=6"
  document.body.append(script)
 }
},{rootMargin:"2600px 0px 2600px"})
loadScene.observe($("#mechanism"))

const rail=document.createElement('div')
rail.className='watchRail'
hero.append(rail)
for(let i=0;i<6;i++){
 const swatch=document.createElement('button')
 swatch.innerHTML='<img alt="" src="'+thumb(i)+'">'
 swatch.setAttribute('aria-label','Show '+watches[i][0])
 swatch.onclick=()=>advance(i-index)
 rail.append(swatch)
}
function syncRail(){
 if(rail.dataset.active===String(index))return
 rail.dataset.active=index
 Array.from(rail.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
 if(!reduce)animate($('.details h3'),[{transform:'translateY(65%) rotate(4deg)',opacity:0},{transform:'none',opacity:1}],440)
}
syncRail()
const ribbon=document.createElement('div')
ribbon.className='ribbon'
runway.after(ribbon)



