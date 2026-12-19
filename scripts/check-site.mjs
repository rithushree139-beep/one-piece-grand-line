import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { preview } from 'vite'

const server=await preview({preview:{port:4188,strictPort:true,host:'127.0.0.1'}})
let browser
try {
 browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:['--enable-unsafe-swiftshader']
 })
 for(const [width,height] of [[1366,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:width===390?'reduce':'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const capture=async name=>{
   if(process.env.CAPTURE_DIR)await page.screenshot({path:process.env.CAPTURE_DIR+'/'+name+width+'.jpg'})
  }
  const click=selector=>page.locator(selector).first().click()
  const jump=async id=>{
   await page.evaluate(id=>document.getElementById(id).scrollIntoView({behavior:'instant'}),id)
   await page.waitForTimeout(500)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  page.setDefaultTimeout(22000)
  await page.goto('http://127.0.0.1:4188/')
  await page.waitForSelector('.webgl')
  await page.addStyleTag({content:'html{scroll-behavior:auto!important}'})
  await page.waitForSelector('#intro',{state:'hidden'})
  await capture('home')
  await click('#play')
  await page.waitForSelector('#intro')
  await click('#skip')
  await click('#next')
  await click('#prev')
  assert.equal(await page.textContent('h1'),'One Piece')
  await click('#sound')
  await click('#search')
  await page.fill('#query','Blackbeard')
  await click('#matches button')
  assert.equal(await page.textContent('.profile h3'),'Marshall D. Teach')
  await click('.close')
  await jump('characters')
  await click('#spin')
  await page.waitForSelector('#modal[open] .profile')
  await click('.close')
  await click('[data-profile="luffy"]')
  await click('.profile [data-profile="fruit1"]')
  await page.waitForSelector('.profile h3:text("Gum-Gum Fruit")')
  await click('.close')
  await click('#dock')
  await page.waitForSelector('#earth canvas')
  await jump('map')
  await click('#sail')
  await page.waitForFunction(()=>document.querySelector('#island').value==='1')
  await click('#sail')
  await page.selectOption('#island','12')
  await click('[data-scale="1"]')
  await capture('globe')
  await click('#destination button')
  await page.waitForSelector('details[open]')
  await jump('arcs')
  await capture('arc')
  await jump('fruits')
  await page.locator('#fruitNext').evaluate(el=>el.scrollIntoView({block:'center'}))
  await click('#fruitNext')
  await click('#inspect')
  assert.equal(await page.textContent('.profile h3'),'Op-Op Fruit')
  await click('.close')
  await click('#types button:last-child')
  assert.equal(await page.locator('#powers button').count(),2)
  assert.match(await page.textContent('#inspect'),/Dark-Dark/)
  for(const [id,area] of [['map','#earth'],['arcs','#ship'],['fruits','#specimen']]){
   await jump(id)
   await page.locator(area).scrollIntoViewIfNeeded()
   const {x,y,width:w,height:h}=await page.locator(area).boundingBox()
   const start=await page.screenshot()
   await page.mouse.move(x+w*.37,y+h*.58)
   await page.mouse.down()
   await page.mouse.move(x+w*.7,y+h*.6,{steps:6})
   await page.mouse.up()
   await page.waitForTimeout(350)
   assert.ok(!start.equals(await page.screenshot()),area+' did not redraw')
  }
  await capture('model')
  assert.deepEqual(errors,[])
  console.log(width+'px passed')
  await page.close()
 }
}finally{
 await browser?.close()
 await server.close()
}
