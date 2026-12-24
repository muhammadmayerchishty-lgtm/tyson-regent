from playwright.sync_api import sync_playwright
import base64, pathlib
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 for name,w,h in [('wide',864,540),('tall',400,768)]:
  pg=b.new_page(viewport=dict(width=w,height=h))
  pg.on('pageerror',lambda e:print(e))
  pg.goto('http://127.0.0.1:3000/?bake')
  pg.evaluate("document.querySelector('#mechanism').scrollIntoView({behavior:'instant'})")
  pg.wait_for_function('!!window.paintFrame',timeout=90000)
  pg.wait_for_timeout(800)
  for i in range(18):
   payload=pg.evaluate("""async ({w,h,i})=>{
   const sheet=document.createElement('canvas')
   sheet.width=w*4;sheet.height=h*2
   const ctx=sheet.getContext('2d')
   for(let j=0;j<8;j++){
    const n=i*8+j
    ctx.drawImage(window.paintFrame(n/143),j%4*w,Math.floor(j/4)*h,w,h)
   }
   return sheet.toDataURL('image/webp',.8).split(',')[1]
   }""",dict(w=w,h=h,i=i))
   path=pathlib.Path('public/images')/f'{name}{i}.webp'
   path.write_bytes(base64.b64decode(payload))
   print(name,i,path.stat().st_size,flush=True)
  pg.close()
 b.close()
