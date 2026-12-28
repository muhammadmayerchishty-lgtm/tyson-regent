const inquiry='https://wa.me/92370492614?text='
function checkout(){
 const id='TY-'+crypto.randomUUID().slice(0,8).toUpperCase()
 const items=cart.flatMap((quantity,i)=>quantity?[{name:watches[i][0],quantity,price:watches[i][3]}]:[])
 const watch=items.map(x=>x.quantity+' × '+x.name).join(' · ')
 const amount=items.reduce((n,x)=>n+x.quantity*x.price,0)
 panel(`<form id="purchase"><small>TYSON / CHECKOUT · Use sample details only</small><h3>Delivery</h3>
 <p>${cart.map((q,i)=>q?q+' × '+watches[i][0]:'').filter(Boolean).join(' · ')} — ${total()} USD</p>
 <section>
 <label>Full name<input name="customer" autocomplete="name" required></label>
 <label>Email<input type="email" name="email" autocomplete="email" required></label>
 <label>Phone<input name="phone" type="tel" required pattern="[+]?[0-9]{8,15}"></label>
 <label>WhatsApp with country code<input name="whatsapp" type="tel" required placeholder="+92…" pattern="[+]?[1-9][0-9]{7,14}"></label>
 <label>Street, city, state and postal code<textarea name="address" required></textarea></label>
 <label>Country<select name="country"><option>Pakistan</option><option>United States</option></select></label>
 <button class="cta">Continue to payment →</button></section>
 <section hidden><label>Payment method<select name="method"><option>Cash on delivery</option><option>Bank transfer</option><option>Visa / Mastercard / Apple Pay</option></select></label>
 <div id="terms" style="background:#efe3d3;padding:18px;border-radius:12px;line-height:1.6"></div>
 <button class="cta" id="place">Place order · ${total()}</button>
 <button type="button" class="line" id="edit">Edit delivery</button></section>
 <p role="alert"></p><a id="help">WhatsApp inquiry ↗</a></form>`)
 const form=$('#purchase'),[delivery,payment]=form.querySelectorAll('section'),method=form.elements.method
 $('#help').href=inquiry+encodeURIComponent('TYSON inquiry — '+watch)
 method.onchange=()=>{
  $('#terms').innerHTML=[
   'Cash on delivery · Pay when your order arrives.',
   '<strong>TYSON · Bank transfer</strong><br>Reference <b>'+id+'</b><br>Use this reference for '+total()+' USD. No funds should be sent for this preview.',
   '<label>Confirm payment with<select name="network"><option>Visa</option><option>Mastercard</option><option>Apple Pay</option></select></label><label style="display:flex;align-items:center"><input style="width:auto" type="checkbox" required> Confirm simulated payment of '+total()+' USD</label>No charge will be made.'
  ][method.selectedIndex]
 }
 method.onchange()
 $('#edit').onclick=()=>{delivery.hidden=false;payment.hidden=true;form.querySelector('h3').textContent='Delivery';$('#terms').replaceChildren()}
 form.onsubmit=e=>{
  e.preventDefault()
  if(payment.hidden){delivery.hidden=true;payment.hidden=false;method.onchange();form.querySelector('h3').textContent='Payment';dialog.scrollTop=0;return}
  const details=Object.fromEntries(new FormData(form))
  const order={...details,id,watch,items,amount,total:amount,method:details.network||method.value,created:Date.now(),status:'Confirmed',paid:false}
  try{localStorage.setItem('tyson:preview:'+id,JSON.stringify(order))}
  catch{form.querySelector('[role=alert]').textContent='Allow browser storage and try again. Your bag is saved.';return}
  cart.fill(0)
  update()
  panel(`<small>TYSON / ${id}</small><h3>Order confirmed</h3><div style="padding:22px;background:#efe3d3;border-radius:14px;margin:22px 0"><strong>${watch}</strong><p>${money(amount)} USD · ${order.method}</p><small>Saved in this browser · No payment collected</small></div><a class="cta" id="inquiry">WhatsApp inquiry ↗</a>${shop}`)
  $('#inquiry').href=inquiry+encodeURIComponent('Hi TYSON, I have a question about '+id+' — '+watch)
 }
}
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
