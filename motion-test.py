from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 for w,h in [(1180,740),(390,844),(820,1180)]:
  if w==820 and 'quick' in sys.argv:continue
  pg=b.new_page(viewport={'width':w,'height':h})
  pg.on('pageerror',lambda e:print('error',e))
  pg.on('console',lambda e:print(e.text[:350]) if e.type=='error' else None)
  pg.goto('http://127.0.0.1:3000/')
  pg.evaluate("""()=>{window.go=t=>{const r=document.getElementById('mechanism');scrollTo({top:r.offsetTop+(r.offsetHeight-innerHeight)*t,behavior:'instant'})};go(0)}""")
  pg.wait_for_timeout(3000)
  if 'bench' in sys.argv:
   print(w,pg.evaluate("""async()=>{let a=[],ts=performance.now();for(let i=0;i<=80;i++){go(i/80);await new Promise(requestAnimationFrame);let t=performance.now();a.push(t-ts);ts=t}a.sort((a,b)=>a-b);return [a[40],a[76],a[80]]}"""))
  if 'old' in sys.argv:break
  for i,t in enumerate([.012,.16,.39,.58,.765,.93,.35]):
   if 'quick' in sys.argv and i in [1,4,6]:continue
   pg.evaluate('t=>go(t)',t)
   pg.wait_for_timeout(650)
   print(w,t,pg.locator('.chapterNumber').inner_text())
   pg.screenshot(path=f'new{w}-{i}.jpg',quality=86,timeout=50000)
  assert pg.locator('.pin.ready').count()==1
  pg.evaluate('go(.96)')
  pg.wait_for_timeout(670)
  pg.locator('.finish button').click()
  assert 'Pav' in pg.locator('dialog h3').inner_text()
  pg.close()
 b.close()


