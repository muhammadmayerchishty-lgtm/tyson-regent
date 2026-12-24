const fs=require('fs')
function edit(f,fn){fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8').replaceAll('\r','')))}
edit('public/images/shop.js',s=>s.replace("429',42]","429',42],\n ['Pavé','Diamond','White gold',4895,'#354854',39],\n ['Soleil','Diamond','Yellow gold',5295,'#805326',39]").replace("2429',42]","2429',42]")
.replace("282429',42]\n]","282429',42],\n ['Pavé','Diamond','White gold',4895,'#354854',39],\n ['Soleil','Diamond','Yellow gold',5295,'#805326',39]\n]")
.replace('function show(direction=0){','cart=watches.map((_,i)=>cart[i]||0)\nfunction show(direction=0){')
.replace('index=(index+direction+4)%4','index=Math.min(5,Math.max(0,index+direction))')
.replace('(index+1)*25','(index+1)*100/6')
.replace('feature.firstChild.src=pic(index)',`const previous=feature.firstChild
 if(direction&&!reduce){
 const outgoing=previous.cloneNode()
 outgoing.className='outgoing'
 feature.append(outgoing)
 outgoing.animate([{transform:'none'},{opacity:0,transform:'translateY('+(-32*Math.sign(direction))+'%) rotateY(-80deg) rotate(-24deg)'}],{duration:520,easing:'ease-in',fill:'forwards'}).onfinish=()=>outgoing.remove()
 }
 previous.src=pic(index)`)
.replace(/ animate\(feature,.*\n/,` animate(previous,[{opacity:0,transform:'translateY('+(28*Math.sign(direction))+'%) rotateY(75deg) rotate(26deg)'},{opacity:1,transform:'none'}],850)
`)
.replace(/let start\n[^]*?function update/, `const runway=$('#runway'),house=$('#house')
function step(){return (runway.offsetHeight-hero.offsetHeight)/6}
function track(){
 const n=Math.min(5,Math.floor(scrollY/step()))
 if(n!==index)show(n-index)
 if(reduce)return
 const progress=Math.max(0,Math.min(1, -house.getBoundingClientRect().top / (house.offsetHeight-innerHeight||1)))
 house.style.setProperty('--story',progress)
}
addEventListener('scroll',track,{passive:true});addEventListener('resize',track);track()
function advance(dir){scrollTo({top:Math.max(0,(index+dir+.08)*step()),behavior:reduce?'instant':'smooth'})}
$('.scroll').onclick=e=>{e.preventDefault();if(index===5)location.hash='mechanism';else advance(1)}
document.onkeydown=e=>{if(!dialog.open&&scrollY<step()*6&&['ArrowLeft','ArrowRight'].includes(e.key))advance(e.key==='ArrowLeft'?-1:1)}
function update`)
.replace("case 'prev':show(-1);break","").replace("case 'next':show(1);break","")
.replace("case 'love':","case 'box':toggleBox();break\n case 'love':")
.replace('function item(i){','function item(i,reveal=true){')
.replace('<div class="product"><img src="${pic(i)}" alt="${name}"></div><div class="between">','<div class="showcase"><div class="mirrors"><div></div><div></div></div><button class="case" data-do="box" aria-label="Toggle watch box"><img class="inside" src="public/images/open.png" alt="Open Tyson presentation case"><img class="boxed" src="${pic(i)}" alt="${name}"><img class="lid" src="public/images/closed.png" alt="Closed Tyson presentation case"></button></div><button class="boxcontrol" data-do="box">Open box</button><div class="between">')
.replace("i<2?'bracelet'","i<2||i>=4?'bracelet'").replace("i===3?'Quartz chronograph':'Automatic movement'","i===3?'Quartz chronograph':i>=4?'Quartz · Diamond pavé':'Automatic movement'")
.replace("btn('add','Add to bag','cta')}\`)\n}", "btn('add','Add to bag','cta')}\`)\n const box=$('.showcase')\n if(reveal&&!reduce){box.classList.add('reveal');setTimeout(()=>{if(box.isConnected&&!box.dataset.touched)toggleBox()},1150)}else toggleBox()\n}\nfunction toggleBox(){const box=$('.showcase');box.dataset.touched=1;$('.boxcontrol').textContent=box.classList.toggle('opened')?'Close box':'Open box'}")
.replace('list(true):item(i)','list(true):item(i,false)')
.replace('40 mm · Regent','39 mm · Pavé and Soleil<br>40 mm · Regent')
.replace('images/scene.js','images/scene.js?v=2')
.replace('0px 0px -1px','400px 0px 400px'))


