const fs=require('fs')
let s=fs.readFileSync('scene-source.js','utf8').split("if(!reduce)addEventListener('scroll'")[0]
s=s.replace(/ disk\(back,.*/, ' bar(back,2.95,2.95,.15,0,brushed)')
.replace(/ ring\(frame,.*[\s\S]*?(?= for\(let \[angle)/,`
 function rim(part,r,w,h,z){
 const shape=new T.Shape()
 function outline(path,v){
 let c=.25
 path.moveTo(-v+c,v);path.lineTo(v-c,v);path.lineTo(v,v-c);path.lineTo(v,-v+c);path.lineTo(v-c,-v);path.lineTo(-v+c,-v);path.lineTo(-v,-v+c);path.lineTo(-v,v-c);path.closePath()
 }
 outline(shape,r)
 const hole=new T.Path();outline(hole,r-w);shape.holes.push(hole)
 add(part,new T.ExtrudeGeometry(shape,{depth:h,bevelSize:.026,bevelThickness:.028,bevelSegments:3}),steel,z)
 }
 rim(frame,1.54,.24,.32,-.27)
 rim(bezel,1.51,.3,.11,-.05)
 const crystal=metal(0xdfeaff,.09)
 const cut=new T.DodecahedronGeometry(1)
 function setStones(parent,positions,size){
 const batch=new T.InstancedMesh(cut,crystal,positions.length)
 const obj=new T.Object3D()
 positions.forEach(([x,y,z],i)=>{
 obj.position.set(x,y,z);obj.scale.setScalar(size);obj.rotation.set(i*.87,i*3,i*4);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix)
 })
 parent.add(batch)
 }
 let edge=[]
 for(let side=0;side<4;side++)for(let r of [1.29,1.43]){
 for(let j=-9;j<=9;j++){
 let x=j*(r-.25)/9,y=r,a=side*Math.PI/2
 edge.push([x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),.09])
 }
 for(const k of [.33,.66])edge.push(new T.Vector3(r-.25*k,r-.25*(1-k),.09).applyAxisAngle(new T.Vector3(0,0,1),side*Math.PI/2).toArray())
 }
 setStones(bezel,edge,.078)
 disk(frame,.215,.24,0,steel,1.66).rotation.y=Math.PI/2
 for(let i=0;i<10;i++)disk(frame,.22,.01,0,brushed,1.56+i*.024).rotation.y=Math.PI/2
 const links=group(frame)
 for(let i=0;i<32;i++){
 let a=(i+.5)*tau/32
 if(Math.cos(a)>.79)continue
 let link=group(links)
 link.position.set(0,2.24*Math.sin(a),2.24*Math.cos(a)-1.78)
 link.rotation.x=-a
 bar(link,1.94,.43,.17,0,steel)
 let stones=[]
 for(let x=-7;x<=7;x++)for(let y=-1;y<=1;y++)stones.push([x*.124,y*.125,.09])
 setStones(link,stones,.067)
 }
 bar(dial,2.62,2.62,.065,0,brushed)
 const label=document.createElement('canvas');label.width=label.height=768
 const ctx=label.getContext('2d');ctx.translate(384,384)
 for(let x=-384;x<384;x+=32)for(let y=-384;y<384;y+=32){
 const gradient=ctx.createConicGradient(x*y, x,y)
 for(let j=0;j<=12;j++)gradient.addColorStop(j/12,['#fafafa','#92959e','#eae6dd','#fff'][j%4])
 ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,15,0,tau);ctx.fill()
 }
 ctx.fillStyle='#131417';ctx.textAlign='center';ctx.font='bold 59px Georgia';ctx.fillText('TYSON',0,-141)
 ctx.font='bold 67px Georgia'
 for(const num of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
 let a=ctx.getTransform()
 ctx.fillText(num,0,-263/Math.max(Math.abs(a.a),Math.abs(a.b)))
 ctx.rotate(tau/12)
 }
 add(dial,new T.PlaneGeometry(2.51,2.51),new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true}),.049)
`)
.replace('for(const part of [links,...gears,bezel])','for(const part of [...gears])')
.replace(/const labels=.*/, "const labels=[['In motion','White gold · Diamond pavé · 39 mm'],['Inside the Pavé','Seven layers, from case back to bezel.'],['In detail','Round stones frame a square dial.']]")
.replaceAll('The Regent','The Pavé').replaceAll('images/0.png','images/4.png')
.replace(' draw(p,reduce?0:ms*.001);',` const weight=reduce?1:ease((p-.09)/.09)-ease((p-.86)/.1)
 const jewel=root.querySelector('.jewel')
 jewel.style.opacity=1-weight
 jewel.style.transform=p<.5?'rotate('+(-24*p/.18)+'deg)':'scale('+(1+ease((p-.89)/.11)*.22)+')'
 mount.style.opacity=weight
 if(weight>0)draw(p,reduce?0:ms*.001);`)
.replace('spin=ease(p/.36)','spin=ease((p-.13)/.24)')
.replace('end*1.02','end*.87').replace('1+end*.34','1+end*.09')
fs.writeFileSync('scene-source.js',s)

