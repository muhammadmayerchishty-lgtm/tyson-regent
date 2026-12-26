import React,{useLayoutEffect,useRef} from 'react'

export const hero='/public/images/0.webp'
export type Progress={current:any}

export function framePair(progress:number,count:number){
 const x=Math.min(1,Math.max(0,progress))*Math.max(0,count-1)
 return {a:Math.floor(x),b:Math.ceil(x),mix:x-Math.floor(x)}
}

// Only decoded images reach the compositor. The DOM poster is present even
// before the first animation frame and remains available on a cache miss.
export function Sequence({urls,progress}:{urls:readonly string[],progress:Progress}){
 const surface=useRef<HTMLCanvasElement>(null)
 const poster=useRef<HTMLImageElement>(null)
 useLayoutEffect(()=>{
  const el=surface.current!, still=poster.current!
  const ctx=el.getContext('2d')
  if(!ctx||!urls.length)return
  const images=new Map<number,HTMLImageElement>()
  const requested=new Set<number>()
  let cancelled=false,active=0,id=0,previous=-1,dirty=true
  function pump(){
   if(cancelled)return
   const center=Math.round(progress.current*(urls.length-1))
   const priority=urls.map((_,i)=>i).filter(i=>urls[i]&&!requested.has(i))
   priority.sort((a,b)=>Math.abs(a-center)-Math.abs(b-center))
   while(active<4&&priority.length){
    const index=priority.shift()!
    active++;requested.add(index)
    const image=new Image()
    image.decoding='async'; image.src=urls[index]
    image.decode().then(()=>{
     if(cancelled)return
     images.set(index,image)
     const pair=framePair(progress.current,urls.length)
     if(index===pair.a||index===pair.b)invalidate()
    }).catch(()=>{}).finally(()=>{active--;pump()})
   }
  }
  function invalidate(){dirty=true;schedule()}
  function schedule(){if(!id&&!cancelled)id=requestAnimationFrame(paint)}
  function paint(){
   id=0
   if(!ctx||(!dirty&&previous===progress.current))return
   dirty=false;previous=progress.current
   const {a,b,mix}=framePair(previous,urls.length)
   const left=images.get(a),right=images.get(b)
   if(!left||!right){
    still.style.opacity='1';el.style.opacity='0'
    return
   }
   const w=el.width,h=el.height
   ctx.clearRect(0,0,w,h)
   const draw=(source:HTMLImageElement,alpha:number)=>{
    const scale=Math.min(w/source.naturalWidth,h/source.naturalHeight)
    const dw=source.naturalWidth*scale,dh=source.naturalHeight*scale
    ctx.globalAlpha=alpha
    ctx.drawImage(source,(w-dw)/2,(h-dh)/2,dw,dh)
   }
   ctx.globalCompositeOperation='source-over'
   draw(left,1-mix)
   if(mix>0){
    ctx.globalCompositeOperation='lighter'
    draw(right,mix)
   }
   ctx.globalAlpha=1
   still.style.opacity='0';el.style.opacity='1'
  }
  const resize=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect
   const scale=Math.min(devicePixelRatio,2,1500/Math.max(width,height,1))
   el.width=Math.round(width*scale);el.height=Math.round(height*scale)
   invalidate()
  })
  resize.observe(el)
  const onScrub=()=>{pump();schedule()}
  document.addEventListener('tyson-scrub',onScrub)
  pump()
  return ()=>{cancelled=true;resize.disconnect();cancelAnimationFrame(id);document.removeEventListener('tyson-scrub',onScrub);images.clear()}
 },[urls,progress])
 return <div className="sequence">
  <img ref={poster} src={hero} fetchPriority="high" alt="The Regent with a burgundy dial and stainless steel bracelet"/>
  <canvas aria-hidden ref={surface}/>
 </div>
}
