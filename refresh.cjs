const fs=require('fs')
function edit(file,fn){fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8').replaceAll('\r','')))}
edit('package.json',s=>{
 const pkg=JSON.parse(s)
 pkg.scripts={dev:'node serve.mjs',start:'node serve.mjs',build:'node build.mjs',preview:'node serve.mjs --preview',test:'node --check public/images/shop.js && npm run build'}
 return JSON.stringify(pkg,null,2)
})
edit('index.html',s=>s.replaceAll('.png','.webp').replaceAll('?v=2','?v=3')
.replace('<link rel="icon"', '<link rel="preload" href="public/images/0.webp" as="image" fetchpriority="high"><link rel="icon"')
.replace('Tyson Pavé in silver','Tyson Regent in silver').replace('class="jewel"','loading="lazy" decoding="async" class="jewel"')
.replace('<img src="public/images/wrist','<img loading="lazy" decoding="async" src="public/images/wrist')
.replace('<div class="grid"></div>',`<div class="catalogBar"><span id="result" aria-live="polite"></span><select id="sort" aria-label="Sort watches"><option value="featured">Featured</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="size">Case size</option></select></div>
<div class="grid"></div><button id="more" class="line">Show more watches</button>`)
.replace('</main>',`<section id="compare"><small>Side by side</small><h2>Find your fit</h2><div class="pair"></div></section>
<section id="presentation"><picture><img src="public/images/closed.webp" loading="lazy" alt="Tyson leather case"></picture><div><small>The presentation case</small><h2>Under the lid</h2><p>A burgundy leather case. Ivory lining. A gold clasp that opens to reveal your choice of watch.</p><button class="line" data-do="item1">Unbox the Verdant ↗</button></div></section>
</main>`)
.replace('<button data-do="guide">','<a href="#compare">Compare watches</a><button data-do="guide">'))
edit('public/images/shop.js',s=>s.replaceAll('.png','.webp').replace('?v=2','?v=3')
.replace("805326',39]",`805326',39],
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
 ['Opal','Pearl pink','Rose gold',4795,null,36]`)
.replace('const money=',`const family=i=>i<6?1+Math.floor(i/2):i<14?1:i<22?2:3
const movement=i=>[3,7,17,27].includes(i)?'Quartz chronograph':family(i)===3?'Quartz':'Automatic'
const thumb=i=>i<6?'public/images/card'+i+'.webp':pic(i)
const money=`)
.replace(' const outgoing=previous.cloneNode()',` feature.querySelector('.outgoing')?.remove()
 const outgoing=previous.cloneNode()`)
.replace('duration:520','duration:350').replace('animate(previous,','if(direction)animate(previous,').replace('}],850)','}],510)')
.replace(' previous.src=pic(index)',` if(direction)previous.src=pic(index)
 if(index<5&&!navigator.connection?.saveData){
 const next=new Image();next.fetchPriority='low';next.src=pic(index+1)
 }`)
.replace(/function step\(\)[^]*?(?=function advance)/,`let stepSize=1,houseTop=0,houseRange=1,queued=false,lastProgress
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
 const progress=Math.max(0,Math.min(1,(scrollY-houseTop)/houseRange))
 if(!reduce&&progress!==lastProgress){house.style.setProperty('--story',progress);lastProgress=progress}
 })
}
addEventListener('scroll',queueTrack,{passive:true})
new ResizeObserver(measure).observe(document.body)
addEventListener('resize',measure);measure()
new IntersectionObserver(([e])=>hero.classList.toggle('rest',!e.isIntersecting)).observe(hero)
`)
.replace(/ \$\('\.grid'\).innerHTML=watches[^]*?(?=const btn=)/,` document.querySelectorAll('.save').forEach(button=>{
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
 return '<div class="card"><button data-do="item'+i+'"><div class="product"><img loading="lazy" decoding="async" src="'+thumb(i)+'" alt="'+name+'"></div><div class="between"><h3>'+name+'</h3>'+money(price)+'</div><p>'+dial+' · '+band+' · '+mm+' mm</p></button><button aria-label="Save '+name+'" class="save" data-do="love'+i+'">'+icon('heart')+'</button></div>'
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
`)
.replace("i<2||i>=4?'bracelet'","family(i)!==2?'bracelet'").replace("i===3?'Quartz chronograph':i>=4?'Quartz · Diamond pavé':'Automatic movement'","movement(i)+(family(i)===3?' · Diamond pavé':'')")
.replace('class="boxed"','class="boxed" style="rotate:${i<6?-16:0}deg"')
.replace('Number(action.slice(-1))','Number(action.match(/\\d+$/)?.[0])').replace('action.replace(/\\d$/','action.replace(/\\d+$/')
.replace('<a href="#house">Our house</a>','<a href="#house">Our house</a><a href="#compare">Compare</a>')
.replace(/38 mm · Solace.*?Nocturne/,'32–36 mm · Compact<br>37–40 mm · Classic<br>41–42 mm · Large')
.replace('#collection h2,.grid,article,footer img','#collection h2,article,footer img,#presentation div,#compare h2')
.replace('400px 0px 400px','900px 0px 900px'))
edit('public/images/style.css',s=>s.replace('closed.png','closed.webp').replace(/\.hero:after,\.pin:after\{.*\}/,'').replace('backdrop-filter:blur(5px)','').replace('filter:drop-shadow(4px 12px 8px #50290930)','').replace('animation:turn 160s linear infinite','').replace('filter:drop-shadow(8px 18px 10px #34170629);',''))

