import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const config=process.env.SERVERLESS_TEST?(await import('@sparticuz/chromium')).default:null
const server=await preview({preview:{port:4195,strictPort:true,host:'127.0.0.1'}})
let browser
try{
 browser=await chromium.launch({
  executablePath:config?await config.executablePath():process.env.CHROME_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:[...config?config.args:[],'--disable-webgl']
 })
 const page=await browser.newPage({reducedMotion:'reduce'})
 page.setDefaultTimeout(6500)
 const errors=[]
 page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)})
 await page.route('https://static.wikia.nocookie.net/**',route=>route.abort())
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:840})
  await page.goto('http://127.0.0.1:4195/?width='+width+'#crews')
  await page.click('#moreCrews')
  await page.waitForSelector('.registry')
  assert.equal(await page.locator('.registry').count(),12)
  await page.click('#crewPages [data-step="1"]')
  assert.match(await page.textContent('#crewPages'),/Page 2 /)
  await page.fill('#crewSearch','Polar Tang')
  await page.click('.registry')
  await page.click('.roster button:has-text("Hakugan")')
  assert.match(await page.textContent('.record h3'),/Hakugan/)
  await page.click('.return')
  assert.match(await page.textContent('.record h3'),/Heart Pirates/)
  await page.click('.close')
  await page.fill('#crewSearch','')
  await page.click('[data-mode="organization"]')
  await page.fill('#crewSearch','Revolutionary Army')
  await page.click('.registry:has-text("Revolutionary Army")')
  assert.ok(await page.locator('.roster button').count()>3)
  await page.click('.close')
  await page.click('[data-mode="featured"]')
  await page.click('#fleet [data-crew="straw"]')
  await page.click('.roster button:has-text("Luffy")')
  await page.click('.record [data-profile="luffy"]')
  await page.click('.profile [data-profile="fruit1"]')
  assert.equal(await page.textContent('.profile h3'),'Gum-Gum Fruit')
  await page.click('.close')
  await page.click('#all')
  assert.equal(await page.textContent('#found'),'2,436 results')
  await page.selectOption('#canon','yes')
  assert.equal(await page.textContent('#found'),'1,559 results')
  await page.fill('#query','ロロノア')
  await page.click('#castRows button:has-text("Zoro")')
  await page.click('.return')
  assert.equal(await page.inputValue('#query'),'ロロノア')
  await page.click('.close')
  await page.click('#search')
  await page.fill('#query','Rocks Pirates')
  await page.click('#matches [data-company]:has-text("Rocks Pirates")')
  assert.ok(await page.locator('.roster button').count()>3)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.ok(await page.evaluate(()=>document.querySelector('#details').scrollWidth<=document.querySelector('#details').clientWidth))
  console.log('Verified archive at '+width)
 }
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 await server.close()
}