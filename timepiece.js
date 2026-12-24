import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Analytic strip lighting in camera space. Diamond facets reflect different
// portions of the softboxes as the object moves past them.
function finish(color,stones=0){
 return new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(color)},density:{value:stones}},
  vertexShader:`
  varying vec3 n; varying vec3 p; varying vec2 surface;
  attribute vec2 localFace;
  void main(){
    n=normalMatrix*normal;
    surface=localFace;
    vec4 q=modelViewMatrix*vec4(position,1.);
    p=q.xyz;gl_Position=projectionMatrix*q;
  }`,
  fragmentShader:`
  uniform vec3 tint;uniform float density;
  varying vec3 n;varying vec3 p;varying vec2 surface;
  float hash(vec2 v){vec3 p3=fract(vec3(v.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  float studio(vec3 v){
   float x=v.x+.34*v.y+.1*v.z;
   float a=abs(sin(x*5.3+.55));
   float b=abs(cos(4.*v.y-1.9*v.x));
   return .036+.45*smoothstep(.13,.79,b)+.62*smoothstep(.42,.45,a)+1.2*smoothstep(.925,.97,b)-.3*smoothstep(.83,.9,a);
  }
  void main(){
   vec3 N=normalize(n), V=normalize(-p);
   vec3 r=reflect(-V,N);
   float shine=studio(r); shine=.014+.63*shine*shine;
   vec3 col=tint*shine*(.72+.24*sin(p.y*2.+p.x*3.));
   if(density>0.){
    vec2 cell=surface*density;
    float seed=hash(floor(cell));
    vec2 d=fract(cell)-.5;
    float rad=length(d);
    float arc=floor(atan(d.y,d.x)*1.91+seed*10.);
    float facet=hash(vec2(arc+step(.255,rad)*17.,seed));
    float cut=fract(facet*13.6);
    vec3 ray=normalize(r+vec3(facet-.5,cut-.5,seed-.5)*1.7);
    float f=studio(ray)*(.27+.68*cut)+.028;
    f=mix(f,.024+.35*shine,smoothstep(.43,.47,rad));
    f+=.34*(1.-smoothstep(.0,.026,abs(rad-.412)));
    f+=2.8*smoothstep(.975,.998,ray.y);
    vec3 gem=vec3(f*(.55+.63*seed))*mix(vec3(.78,.88,1.07),vec3(1.05,.94,.81),seed);
    col=mix(gem,vec3(.49,.50,.52)*(.48+.37*shine),smoothstep(.16,.58,fwidth(cell.x)+fwidth(cell.y)));
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 })
}
const steel=finish(0xe3e1de), gun=finish(0x393938), gold=finish(0xffc967),pave=finish(0xffffff,8.6),ice=finish(0xffffff,11.5)
function part(parent){const g=new T.Group();parent.add(g);return g}
function mesh(parent,geo,mat,z=0,x=0,y=0){
 if(mat.isShaderMaterial){
  const attr=geo.attributes.position,arr=new Float32Array(attr.count*2)
  for(let i=0;i<attr.count;i++){arr[2*i]=attr.getX(i);arr[2*i+1]=attr.getY(i)}
  geo.setAttribute('localFace',new T.BufferAttribute(arr,2))
 }
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
function slab(g,w,h,d,m,z,x=0,y=0){return mesh(g,new RoundedBoxGeometry(w,h,d,1,Math.min(.05,d*.24)),m,z,x,y)}
function disc(g,r,h,m,z){return mesh(g,new T.CylinderGeometry(r,r,h,80).rotateX(Math.PI/2),m,z)}
function edge(g,r,t,m,z){return mesh(g,new T.TorusGeometry(r,t,6,88),m,z)}
function rim(g,r,width,h,m,z,corner=.265){
 const s=new T.Shape()
 function profile(path,v){
 const c=corner
 path.moveTo(-v+c,v);path.lineTo(v-c,v);path.lineTo(v,v-c);path.lineTo(v,-v+c);path.lineTo(v-c,-v);path.lineTo(-v+c,-v);path.lineTo(-v,-v+c);path.lineTo(-v,v-c);path.closePath()
 }
 profile(s,r)
 if(width<r){const hole=new T.Path();profile(hole,r-width);s.holes.push(hole)}
 mesh(g,new T.ExtrudeGeometry(s,{depth:h,bevelThickness:.015,bevelSize:.015,bevelSegments:2}),m,z)
}
function batch(g){
 const groups=new Map()
 for(const o of [...g.children]){
  o.updateMatrix()
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
  geo.applyMatrix4(o.matrix)
  if(!groups.has(o.material))groups.set(o.material,[])
  groups.get(o.material).push(geo)
 }
 g.clear()
 for(const [mat,geos] of groups)g.add(new T.Mesh(mergeGeometries(geos),mat))
}
function dialPrint(){
 const cv=document.createElement('canvas');cv.width=cv.height=1024
 const c=cv.getContext('2d');c.translate(512,512)
 c.fillStyle='#110e0c';c.strokeStyle='#ffffffcf';c.lineWidth=3;c.textAlign='center'
 c.font='bold 76px Georgia,serif'
 function type(s,y){c.strokeText(s,0,y);c.fillText(s,0,y)}
 type('TYSON',-185)
 c.font='32px Georgia,serif';type('A U T O M A T I C',191)
 for(let i=0;i<60;i++){
 c.save();c.rotate(i*Math.PI/30)
 const r=1/Math.max(Math.abs(Math.cos(i*Math.PI/30)),Math.abs(Math.sin(i*Math.PI/30)))
 c.fillRect(-2,-466*r,4,11)
 if(i%5===0){
 c.font='bold 94px Times New Roman,serif'
 type(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],-339*r)
 }
 c.restore()
 }
 const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false})
}
export function createWatch(scene,texture){
 const rig=part(scene),watch=part(rig)
 const groups=Array.from({length:6},()=>part(watch))
 const [back,engine,body,dial,hands,bezel]=groups
 rim(back,1.43,2,.1,steel,-.09)
 disc(back,1.25,.04,gun,-.11)
 edge(back,1.25,.043,steel,-.14)
 mesh(back,new T.CircleGeometry(1.18,80),new T.MeshBasicMaterial({map:texture}),-.15).rotation.y=Math.PI
 disc(engine,1.25,.18,gun,-.025)
 edge(engine,1.235,.035,steel,.066);edge(engine,1.18,.013,gold,.071)
 mesh(engine,new T.CircleGeometry(1.21,96),new T.MeshBasicMaterial({map:texture}),.076)
 rim(body,1.59,.29,.4,steel,-.24)
 rim(body,1.597,.013,.025,gun,-.18)
 rim(body,1.55,.22,.03,pave,.17)
 rim(body,1.57,.035,.027,steel,.18)
 for(let i=0;i<13;i++){
 const crown=disc(body,i===0?.16:.203,.032,i%2?steel:gun,0)
 crown.rotation.y=Math.PI/2;crown.position.x=1.58+i*.019
 }
 
 const tip=disc(body,.135,.05,pave,0);tip.rotation.y=Math.PI/2;tip.position.x=1.83
 for(const y of [-1,1]){
 slab(body,2.13,.26,.36,steel,-.074,0,1.61*y)
 slab(body,2.04,.21,.04,pave,.108,0,1.61*y)
 }
 batch(body)
 const band=part(body)
 // Constant-pitch solid links articulate around a closed elliptical bracelet.
 for(let i=0;i<34;i++){
 const a=(i+.5)*2*Math.PI/34
 if(Math.cos(a)>.724)continue
 const y=2.51*Math.sin(a),z=2.37*Math.cos(a)-1.73
 const pitch=Math.hypot(2.51*Math.cos(a),2.37*Math.sin(a))*2*Math.PI/34
 const angle=-Math.atan2(2.37*Math.sin(a),2.51*Math.cos(a))
 const w=1.94+.17*Math.cos(a)
 const plate=slab(band,w,pitch-.012,.19,steel,z,0,y)
 plate.rotation.x=angle
 const face=slab(band,w-.055,pitch-.065,.029,pave,z+.099*Math.cos(angle),0,y-.099*Math.sin(angle))
 face.rotation.x=angle
 }
 batch(band)
 rim(dial,1.315,2,.036,ice,-.036,.19)
 mesh(dial,new T.PlaneGeometry(2.52,2.52),dialPrint(),.019)
 rim(dial,1.31,.042,.035,steel,.008,.19)
 for(const [a,l,w,z] of [[1.02,.85,.099,0],[-1.05,1.17,.076,.04]]){
 const g=part(hands);g.rotation.z=a
 slab(g,w,l,.028,gun,z,0,l*.48)
 slab(g,w*.47,l*.91,.009,steel,z+.02,0,l*.48)
 }
 const second=part(hands)
 slab(second,.014,1.48,.012,gold,.08,0,.48)
 disc(hands,.087,.11,steel,.057);disc(hands,.042,.03,gun,.12)
 rim(bezel,1.518,.263,.105,steel,-.074,.24)
 rim(bezel,1.49,.206,.013,pave,.036,.24)
 rim(bezel,1.263,.028,.019,steel,.04,.235)
 batch(bezel)
 return {rig,watch,groups,band,second}
}

