from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1120,'height':740})
 page.on('pageerror',lambda e:print('ERROR',e))
 page.on('console',lambda e:print(e.text[:240]) if e.type=='error' else None)
 page.set_default_timeout(45000)
 page.goto('http://localhost:3010/',timeout=10000)
 def scroll(y):
  page.evaluate('window.scrollTo({top:'+str(y)+',behavior:"instant"})')
  page.wait_for_timeout(500)
 def shot(n):
  page.screenshot(path=n+'.jpg',quality=85)
 for i in [1,2,3,4,5,4]:
  scroll(740*.55*(i+.15))
  print(page.locator('.details h3').inner_text())
 page.wait_for_timeout(550)
 shot('diamond')
 page.locator('.details button').click()
 page.wait_for_timeout(2400)
 shot('box')
 print(page.locator('.boxcontrol').inner_text())
 page.locator('.boxcontrol').click()
 page.locator('.close').click()
 page.set_viewport_size({'width':390,'height':844})
 for key in ['view','add','checkout','finish','close']:
  page.locator('[data-do="'+key+'"]').last.click()
 print('checkout OK')
 page.set_viewport_size({'width':1000,'height':680})
 scroll(page.locator('#house').evaluate('e=>e.offsetTop+200'))
 page.wait_for_timeout(1200)
 shot('house')
 scroll(page.locator('#mechanism').evaluate('e=>e.offsetTop+910'))
 page.wait_for_timeout(3600)
 shot('pave')
 b.close()
