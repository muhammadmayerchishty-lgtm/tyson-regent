const settings=fetch('/api/orders').then(r=>r.json()).catch(()=>({}))
async function orderRequest(data){
 const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Please check your details.')
 return result
}
async function receipt(id,bank=''){
 if(!id)throw Error('Payment verification pending. Contact TYSON before retrying.')
 cart.fill(0);update()
 panel('<h3>Order received</h3><p id="reference"></p><p>We’ll contact you on WhatsApp. Estimated delivery is 4–5 business days after confirmation.</p><p id="instructions"></p><a class="cta" id="inquiry">WhatsApp TYSON ↗</a>'+shop)
 $('#reference').textContent=id
 $('#instructions').textContent=bank
 $('#inquiry').href='https://wa.me/'+(await settings).phone+'?text='+encodeURIComponent('Hi TYSON, I have a question about '+id)
}
async function checkout(){
 const config=await settings
 panel(`<form id="purchase"><small>TYSON / SECURE CHECKOUT</small><h3>Delivery</h3>
 <p>${cart.map((q,i)=>q?q+' × '+watches[i][0]:'').filter(Boolean).join(' · ')} — ${total()} USD</p>
 <section>
 <label>Full name<input name="customer" autocomplete="name" required></label>
 <label>Email<input type="email" name="email" autocomplete="email" required></label>
 <label>Phone<input name="phone" type="tel" required pattern="[+]?[0-9]{8,15}"></label>
 <label>WhatsApp with country code<input name="whatsapp" type="tel" required placeholder="+92…" pattern="[+]?[1-9][0-9]{7,14}"></label>
 <label>Street, city, state and postal code<textarea name="address" required></textarea></label>
 <label>Country<select name="country"><option>Pakistan</option><option>United States</option></select></label>
 <button class="cta">Continue to payment →</button></section>
 <section hidden><label>Payment method<select name="method"><option value="COD">Cash on delivery</option><option value="Bank" ${config.bank?'':'disabled'}>Bank transfer ${config.bank?'':'— unavailable'}</option><option value="Card" ${config.card?'':'disabled'}>Visa / Mastercard / Apple Pay ${config.card?'':'— unavailable'}</option></select></label>
 <p id="terms"></p><button class="cta" id="place"></button><button type="button" class="line" id="edit">Edit delivery</button></section>
 <p role="alert"></p><a id="help">WhatsApp inquiry ↗</a></form>`)
 const f=$('#purchase'),[delivery,payment]=f.querySelectorAll('section'),method=f.elements.method,place=$('#place'),err=f.querySelector('[role=alert]')
 if(config.preview)f.querySelector('small').textContent='TYSON / Preview · Use sample details only. Saved in this browser.'
 if(config.local){
  method.parentElement.hidden=true
  method.parentElement.style.display='none'
  const choices=document.createElement('div')
  choices.className='methods'
  payment.prepend(choices)
  method.innerHTML=''
  for(const label of ['Cash on delivery','Apple Pay','Visa','Mastercard','Bank transfer']){
   const value=label==='Cash on delivery'?'COD':label==='Bank transfer'?'Bank':label
   method.add(new Option(label,value))
   const button=document.createElement('button')
   button.type='button'
   button.textContent=label
   button.setAttribute('aria-pressed',String(value==='COD'))
   button.onclick=()=>{
    for(const other of choices.children)other.setAttribute('aria-pressed',String(other===button))
    method.value=value
    method.onchange()
    animate($('#terms'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],300)
   }
   choices.append(button)
  }
 }
 $('#help').href='https://wa.me/'+config.phone
 method.onchange=()=>{
 if(config.local){
 const cod=method.value==='COD'
 $('#terms').textContent=cod?'Pay on delivery. This order stays on this computer.':'Local preview · '+method.selectedOptions[0].text+'. No money will be transferred. The order will be saved as awaiting payment.'
 place.textContent=(cod?'Place order':'Save unpaid order')+' · '+total()
 return
 }
 $('#terms').textContent=method.value==='Bank'?config.bank+' • Use your order ID as transfer reference.':method.value==='Card'?'Continue to Stripe. Apple Pay appears on eligible devices.':'Pay the courier upon delivery.'
 place.textContent=(method.value==='Card'?'Continue to Stripe':'Place order')+' · '+total()
 }
 method.onchange()
 $('#edit').onclick=()=>{delivery.hidden=false;payment.hidden=true;f.querySelector('h3').textContent='Delivery'}
 f.onsubmit=async e=>{
 e.preventDefault()
 if(payment.hidden){delivery.hidden=true;payment.hidden=false;f.querySelector('h3').textContent='Payment';dialog.scrollTop=0;return}
 if(place.disabled)return
 place.disabled=true
 try{
 const result=await orderRequest({...Object.fromEntries(new FormData(f)),cart})
 if(result.previewOrder){
  try{localStorage.setItem('tyson:preview:'+result.id,JSON.stringify(result.previewOrder))}
  catch{throw Error('Enable browser storage to save this preview order.')}
 }
 if(result.url)location.assign(result.url)
 else await receipt(result.id,config.local?'Local order · No payment collected.':method.value==='Bank'?config.bank:'')
 }catch(error){err.textContent=error.message;place.disabled=false}
 }
}
const returned=new URLSearchParams(location.search).get('session')
if(returned)orderRequest({action:'verify',session:returned}).then(r=>receipt(r.id)).then(()=>history.replaceState(null,'','/')).catch(()=>panel('<h3>Payment verification pending</h3><p>Please contact TYSON before retrying.</p>'))
if(!reduce){
 const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 reveal.unobserve(target)
 target.animate([{transform:'perspective(900px) translateY(65px) rotateX(16deg) rotateZ(-5deg)',opacity:0},{transform:'none',opacity:1}],{duration:760,delay:70*(Array.from(target.parentNode.children).indexOf(target)%4),easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})
 }))
 const observeCards=()=>document.querySelectorAll('.card:not([data-seen])').forEach(card=>{card.dataset.seen='1';reveal.observe(card)})
 observeCards()
 new MutationObserver(observeCards).observe($('#collection'),{childList:true,subtree:true})
}
