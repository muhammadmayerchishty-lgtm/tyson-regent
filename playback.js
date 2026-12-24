// Eight adjacent camera poses per sheet. Load the current range first and
// keep paintings synchronous with the very same timeline as the live model.
export function playback(pin,initial,requestFrame){
 const old=pin.querySelector('canvas')
 const canvas=old.cloneNode(false)
 old.replaceWith(canvas)
 const ctx=canvas.getContext('2d')
 let orientation,drawn=-1,sequence,latest=initial
 function load(tall){
  const sheets=Array(18).fill(null)
  const w=tall?400:864,h=tall?768:540
  const state={sheets,w,h,loading:0,started:new Set()}
  sequence?.sheets.forEach(s=>s?.close?.())
  sequence=state
  orientation=tall;drawn=-1
  canvas.width=w;canvas.height=h;canvas.style.objectFit='contain'
  function queue(){
   if(state!==sequence||state.started.size===18)return
   const current=Math.floor(Math.round(latest*143)/8)
   const order=Array.from({length:18},(_,i)=>i).sort((a,b)=>Math.abs(current-a)-Math.abs(current-b))
   while(state.loading<3){
    const index=order.find(i=>!state.started.has(i))
    if(index===undefined)return
    state.loading++
    state.started.add(index)
    const image=new Image()
    image.decoding='async'
    image.src='public/images/'+(tall?'tall':'wide')+index+'.webp'
    image.decode().then(()=>window.createImageBitmap?createImageBitmap(image).catch(()=>image):image).then(bitmap=>{
     if(state!==sequence)return
     sheets[index]=bitmap
     if(drawn===-1||index===Math.floor(Math.round(latest*143)/8))requestFrame()
    }).catch(()=>{}).finally(()=>{state.loading--;queue()})
   }
  }
  queue()
 }
 return (t,dark,refresh)=>{
  latest=t
  if(refresh||!sequence){
   const tall=pin.clientWidth<pin.clientHeight
   if(tall!==orientation)load(tall)
  }
  const frame=Math.round(t*143)
  const {sheets,w,h}=sequence
  if(frame===drawn)return
  const image=sheets[frame>>3]
  if(!image)return
  drawn=frame
  ctx.clearRect(0,0,w,h)
  ctx.drawImage(image,(frame%4)*w,((frame>>2)%2)*h,w,h,0,0,w,h)
  pin.classList.add('ready')
 }
}

