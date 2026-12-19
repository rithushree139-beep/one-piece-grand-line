// Regenerate the illustrative thumbnails from the same meshes used in the gallery.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import {existsSync,writeFileSync} from 'node:fs'
import {extraFruits} from '../src/fruits.js'

const server=await createServer({server:{host:'127.0.0.1',port:4192,strictPort:true}})
await server.listen()
let browser
try {
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:4192/src/models.js')
 await page.evaluate(async()=>{
  const {spiralFruit,specimens}=await import('/src/models.js')
  const T=await import('/node_modules/three/build/three.module.js')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(256,256)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=4
  const sun=new T.DirectionalLight(0xfff2d8,2.5),rim=new T.DirectionalLight(0xffc393,3)
  sun.position.set(-3,5,6)
  rim.position.set(2,1,-3)
  const fruit=spiralFruit()
  scene.add(new T.HemisphereLight(0xfff5ef,0x9383c7,1.7),sun,rim,fruit.body)
  window.renderStudy=id=>{
   const i=specimens.findIndex(row=>row[0]===id)
   fruit.set(i)
   fruit.body.position.y=-.16
   fruit.body.rotation.set(.1,-1.13*i,-.18)
   renderer.render(scene,camera)
   return renderer.domElement.toDataURL('image/webp',.88).split(',')[1]
  }
 })
 for(const [id] of extraFruits){
  const data=await page.evaluate(key=>window.renderStudy(key),id)
  writeFileSync('public/art/fruit'+id+'.webp',Buffer.from(data,'base64'))
 }
}finally{
 await browser?.close()
 await server.close()
}
