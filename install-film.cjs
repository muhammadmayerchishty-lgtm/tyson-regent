const fs=require('fs')
const write=(f,s)=>fs.writeFileSync(f,s)
const read=f=>fs.readFileSync(f,'utf8')
let html=read('index.html')
const fragment=`<section id="mechanism" aria-label="Pavé design story"><div class="pin">
<div class="shot silhouette">
<img loading="lazy" decoding="async" src="public/images/profile.webp" alt="Diamond bracelet and white gold case in profile">
<div class="filmcopy"><span class="kicker">The diamond collection</span><h2>The Pavé</h2><p>White gold, set with diamonds from the edge of the dial to the last link.</p></div>
<span class="measure">39 mm &nbsp; / &nbsp; White gold</span>
</div>
<div class="shot assembly">
<h2>Inside the Pavé</h2>
<div class="rail">${['bezel','dial','housing','calibre','back'].map((file,i)=>'<figure class="component"><img loading="lazy" decoding="async" src="public/images/'+file+'.webp" alt=""><figcaption>'+['Bezel','Dial','Case','Movement','Case back'][i]+'</figcaption></figure>').join('')}</div>
</div>
<div class="shot heartshot">
<canvas aria-hidden="true"></canvas>
<img loading="lazy" decoding="async" src="public/images/calibre.webp" alt="Tyson movement with a striped rotor, gold gears and ruby bearings">
<div class="filmcopy"><span class="kicker">Automatic movement</span><h2>Mechanical <br>heart</h2><p>Each turn of the wrist swings the rotor and winds the mainspring.</p></div>
</div>
<div class="shot macro">
<img loading="lazy" decoding="async" src="public/images/macro.webp" alt="Close up of the diamond settings and polished hands">
<div class="filmcopy"><span class="kicker">The finishing touch</span><h2>In detail</h2><button class="line" data-do="item4">View the Pavé &nbsp; ↗</button></div>
</div>
<div class="filmbar"><span>Tyson &nbsp; / &nbsp; Pavé</span><span class="chapterNumber">01 / 04</span></div>
<div class="filmfoot"><div class="chapters" role="group" aria-label="Design chapters">${['Profile','Components','Movement','Dial'].map((label,i)=>'<button aria-label="'+label+'" aria-current="'+(i===0)+'"></button>').join('')}</div><a href="#collection">Collection ↓</a></div>
</div></section>
`
html=html.slice(0,html.indexOf('<section id="mechanism"'))+fragment+html.slice(html.indexOf('<section id="collection"'))
write('index.html',html.replaceAll('?v=3','?v=4'))
write('public/images/style.css',read('public/images/style.css')+'\n'+read('film.css'))
write('public/images/shop.js',read('public/images/shop.js').replace('scene.js?v=3','scene.js?v=4').replace("const script=document.createElement", "document.querySelectorAll('#mechanism img').forEach(img=>img.loading='eager')\n  const script=document.createElement").replace("const movement=i=>","const movement=i=>i===4?'Automatic':"))
write('scene-source.js',read('film-source.js'))
write('build.mjs',read('build.mjs').replace("for(let i=0;i<30;i++)","for (const n of ['profile','bezel','dial','housing','calibre','back','macro']) await access('dist/'+dir+'/'+n+'.webp')\nfor(let i=0;i<30;i++)"))

