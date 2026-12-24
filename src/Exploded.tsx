import {useEffect,useRef,useState} from 'react'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import type {Progress} from './Sequence'

const parts=[/movement|calib|rotor/,/case|housing/,/dial|face/,/hand|second|minute|hour/,/bezel|crystal/]
const depth=[-1.5,-.75,0,.65,1.45]

export default function Exploded({url,progress}:{url:string,progress:Progress}){
 const ref=useRef<HTMLCanvasElement>(null)
 const [status,set]=useState<'loading'|'ready'|'failed'>('loading')
 useEffect(()=>{
  const canvas=ref.current!
  let disposed=false,release=()=>{}
  async function load(){
   const {scene:model}=await new GLTFLoader().loadAsync(url)
   const cleanup=()=>{
    model.traverse(node=>{
     if(!(node instanceof T.Mesh))return
     node.geometry.dispose()
     for(const mat of [node.material].flat()){
      for(const prop of Object.values(mat))if(prop instanceof T.Texture)prop.dispose()
      mat.dispose()
     }
    })
   }
   if(disposed){cleanup();return}
   release=cleanup
   const bounds=new T.Box3().setFromObject(model)
   const center=bounds.getCenter(new T.Vector3())
   const size=Math.max(...bounds.getSize(new T.Vector3()).toArray())
   const layerList:{node:T.Object3D,rest:T.Vector3,offset:T.Vector3}[]=[]
   model.updateMatrixWorld(true)
   function collect(node:T.Object3D,parentDepth=0){
    const index=parts.findIndex(re=>re.test(node.name.toLowerCase()))
    const z=index===-1?parentDepth:depth[index]
    if(z!==parentDepth&&node.parent){
     const inverse=new T.Matrix3().setFromMatrix4(node.parent.matrixWorld).invert()
     layerList.push({node,rest:node.position.clone(),offset:new T.Vector3(0,0,(z-parentDepth)*size).applyMatrix3(inverse)})
    }
    node.children.forEach(child=>collect(child,z))
   }
   collect(model)
   if(!size||!layerList.length)throw Error('No matching watch parts')
   const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,100)
   const rig=new T.Group(),origin=new T.Group()
   origin.position.copy(center).multiplyScalar(-1/size)
   origin.scale.setScalar(1/size)
   origin.add(model);rig.add(origin);scene.add(rig)
   const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
   const target=pm.fromScene(env);scene.environment=target.texture
   env.dispose();pm.dispose()
   camera.position.z=3
   function draw(){
    const t=progress.current
    const spread=Math.sin(Math.PI*t)**2
    for(const {node,rest,offset} of layerList)node.position.copy(rest).addScaledVector(offset,spread)
    rig.rotation.set(.18,-.34-t*.8,.08)
    rig.scale.setScalar(Math.min(camera.aspect,1)*1.24/(1+spread*1.85))
    renderer.render(scene,camera)
   }
   const ro=new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()
   })
   ro.observe(canvas);canvas.addEventListener('scrub',draw)
   release=()=>{ro.disconnect();canvas.removeEventListener('scrub',draw);cleanup();target.dispose();renderer.dispose()}
   set('ready')
  }
  load().catch(()=>{if(!disposed)set('failed')})
  return ()=>{disposed=true;release()}
 },[url,progress])
 return <div className={'model '+status}>
 <canvas ref={ref} aria-label="The Regent in exploded view"/>
 {status!=='ready'&&<span role="status">{status==='failed'?'3D view unavailable. Showing the Regent.':'Loading 3D view…'}</span>}
 </div>
}
