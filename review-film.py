from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for w,h in [(1366,768),(390,844),(820,1180)]:
  p=b.new_page(viewport={'width':w,'height':h}, device_scale_factor=.6 if w>400 else 1)
  p.on('pageerror',lambda e:print('error',e))
  p.goto(Path('dist/index.html').resolve().as_uri())
  for n,t in enumerate([.05,.36,.635,.93,.36]):
   p.evaluate("""t=>{const r=document.getElementById('mechanism');scrollTo({top:r.offsetTop+(r.offsetHeight-innerHeight)*t,behavior:'instant'})}""",t)
   p.wait_for_timeout(800 if not n else 200)
   print(w,n,p.locator('.chapterNumber').text_content(),p.locator('.shot:visible').count())
   assert p.locator('.shot:visible').count()==1
   if n<4:p.screenshot(path=f'chapter-{w}-{n}.jpg',quality=88)
   if n==3:
    p.locator('.macro button').click()
    assert p.locator('dialog h3').inner_text()=='The Pavé'
    p.locator('.close').click()
  p.close()
 b.close()
