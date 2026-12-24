from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(args=['--enable-unsafe-swiftshader'])
 for w,h in [(390,844),(820,1180),(1440,900)]:
  pg=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=w<1000,device_scale_factor=1)
  pg.on('pageerror',lambda e:print('ERROR',e))
  pg.on('response',lambda r:print('HTTP',r.status,r.url) if r.status>399 else None)
  pg.add_init_script("""window.lcp=0;new PerformanceObserver(list=>{for(const entry of list.getEntries())window.lcp=entry.startTime}).observe({type:'largest-contentful-paint',buffered:true})""")
  c=pg.context.new_cdp_session(pg)
  if w==390:
   c.send('Network.enable')
   c.send('Network.setCacheDisabled',{'cacheDisabled':True})
   c.send('Network.emulateNetworkConditions',dict(offline=False,latency=120,downloadThroughput=500000,uploadThroughput=125000))
   c.send('Emulation.setCPUThrottlingRate',{'rate':4})
  pg.goto('http://127.0.0.1:4173/')
  pg.wait_for_timeout(1800)
  print(w,pg.evaluate("""()=>({lcp,load:performance.getEntriesByType('navigation')[0].loadEventEnd,bytes:performance.getEntriesByType('resource').reduce((a,b)=>a+b.transferSize,0),width:document.body.scrollWidth})"""))
  if w==390:
   c.send('Network.emulateNetworkConditions',dict(offline=False,latency=0,downloadThroughput=-1,uploadThroughput=-1))
   c.send('Emulation.setCPUThrottlingRate',{'rate':1})
  def shot(name):
   pg.wait_for_timeout(650)
   pg.screenshot(path=name+str(w)+'.jpg',quality=78)
  def jump(sel):
   pg.evaluate("sel=>document.querySelector(sel).scrollIntoView({behavior:'instant'})",sel)
  shot('home')
  jump('#collection')
  shot('grid')
  for f in ['Bracelets','Leather straps','Diamonds']:
   pg.get_by_text(f,exact=True).first.click()
   assert pg.locator('.card').count()==10
  pg.locator('[data-do="item29"]').click()
  assert pg.locator('#content h3').inner_text()=='The Opal'
  pg.locator('dialog [data-do="love29"]').click()
  pg.locator('[data-do="add"]').click()
  assert '4,795' in pg.locator('#content').inner_text()
  pg.locator('.close').click()
  pg.locator('.filters button').first.click()
  for _ in range(2):pg.locator('#more').click()
  assert pg.locator('.card').count()==30
  jump('#compare')
  pg.locator('.pair select').first.select_option('24')
  shot('pair')
  print('OK',w,pg.evaluate('document.body.scrollWidth'))
  if w==1440:
   pg.evaluate("scrollTo({top:document.querySelector('#mechanism').offsetTop+1180,behavior:'instant'})")
   pg.wait_for_timeout(2300)
   shot('scene')
  pg.close()
 b.close()
