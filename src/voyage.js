import {fruitTitle} from './fruits'
import * as T from 'three'
import {compass,wheel,sailingShip,spiralFruit,specimens} from './models'
import {chime} from './motion'
import {fruits} from './data'

const $=s=>document.querySelector(s)
const tau=2*Math.PI,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
const moving=matchMedia('(prefers-reduced-motion: no-preference)')

// Coordinates are CSS pixels. One camera places the models on the same stage,
// following their document anchors as the visitor moves down the page.
export function voyage(){
 const stage=$('#voyage')
 const context=stage.getContext('webgl2',{alpha:true,antialias:false})
 if(!context)return
 const renderer=new T.WebGLRenderer({canvas:stage,context,alpha:true,antialias:true})
 renderer.setClearColor(0x000000,0)
 const gpu=context.getExtension('WEBGL_debug_renderer_info')
 const software=gpu&&/swiftshader|llvmpipe|software/i.test(context.getParameter(gpu.UNMASKED_RENDERER_WEBGL))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,1,4000)
 camera.position.z=1800
 const sky=new T.HemisphereLight(0xfff5ef,0x8da9d6,1.7)
 const sun=new T.DirectionalLight(0xffefc8,2.45)
 sun.position.set(-3,5,6)
 const rim=new T.DirectionalLight(0xffc072,2.4)
 rim.position.set(2,-1,-3)
 scene.add(sky,sun,rim)
 const dial=compass(),helm=wheel(),ship=sailingShip(),fruit=spiralFruit()
 scene.add(dial.body,helm,ship.body,fruit.body)
 dial.body.traverse(object=>object.layers.set(1))
 for(const light of [sky,sun,rim])light.layers.enable(1)
 renderer.autoClear=false
 const helmButton=$('#spin'),boat=$('#ship'),exhibit=$('#specimen')
 let width=0,height=0,mx=0,my=0,px=0,py=0,raf=0,last=0
 let spinAt=-10000,rotation=0,turn=0,spinTimer
 let fruitIndex=0,fruitAt=-10000,saga=0,dialAngle=0
 function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
 function resize(){
  width=innerWidth;height=innerHeight
  renderer.setPixelRatio(Math.min(software ? .83 : 1.5,devicePixelRatio,Math.sqrt(2100000/(width*height))))
  renderer.setSize(width,height,false)
  camera.right=width;camera.bottom=-height;camera.top=0
  camera.updateProjectionMatrix()
  schedule()
 }
 // Paper gulls in three depth planes, clear of the character art.
 const flight=new T.Group()
 flight.name='Sea birds'
 const birds=[]
 const wingMaterial=new T.MeshBasicMaterial({color:0x392634,side:T.DoubleSide,transparent:true,opacity:.84})
 for(let i=0;i<7;i++){
  const gull=new T.Group()
  for(let side of [-1,1]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.42*side,.39,.12,side,.17,0,.45*side,.22,-.05],3))
   geo.setIndex([0,1,3,1,2,3])
   gull.add(new T.Mesh(geo,wingMaterial))
  }
  birds.push(gull);flight.add(gull)
 }
 scene.add(flight)
 function dragModel(el){
  const state={yaw:0,pitch:0,grab:null}
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId)
   state.grab=[e.clientX,e.clientY,state.yaw,state.pitch]
  }
  el.onlostpointercapture=()=>state.grab=null
  el.onpointermove=e=>{
   if(!state.grab)return
   const [x,y,ry,rx]=state.grab
   state.yaw=ry+(e.clientX-x)*.014
   state.pitch=clamp(rx+(e.clientY-y)*.008,-.6,.6)
   schedule()
  }
  el.onkeydown=e=>{
   if(['ArrowRight','ArrowLeft','Home'].includes(e.key)){
    e.preventDefault()
    if(e.key==='Home')state.yaw=state.pitch=0
    else state.yaw+=e.key==='ArrowRight' ? .3 : -.3
    schedule()
   }
  }
  el.ondblclick=()=>{state.yaw=state.pitch=0;schedule()}
  return state
 }
 const hullDrag=dragModel(boat),fruitDrag=dragModel(exhibit)
 helmButton.onclick=()=>{
  const cards=[...document.querySelectorAll('#people button')]
  const idx=Math.floor(Math.random()*cards.length)
  spinAt=performance.now()
  rotation=helm.rotation.z
  turn=tau*(2+idx/cards.length)
  chime()
  clearTimeout(spinTimer)
  spinTimer=setTimeout(()=>{
   if(!$('#modal').open&&cards[idx].isConnected&&helmButton.getBoundingClientRect().bottom>0)cards[idx].click()
  },moving.matches?970:0)
  schedule()
 }
 let options=[]
 function filterViewer(preferred){
  const ids=new Set($('#powers').dataset.ids.split(',').map(Number))
  options=specimens.flatMap(([id],i)=>ids.has(id)?[i]:[])
  $('#fruits .showcase').hidden=!options.length
  if(!options.length){schedule();return}
  for(const control of ['#fruitNext','#fruitPrev'])$(control).hidden=options.length<2
  if(preferred)fruitIndex=specimens.findIndex(([id])=>id===preferred)
  if(!options.includes(fruitIndex))fruitIndex=options[0]
  showFruit(0)
 }
 function showFruit(delta){
  fruitIndex=options[(options.indexOf(fruitIndex)+delta+options.length)%options.length]
  const id=specimens[fruitIndex][0]
  fruit.set(fruitIndex)
  const profile=$('#inspect')
  profile.dataset.profile='fruit'+id
  profile.textContent=fruitTitle(fruits.find(f=>f[0]===id)[1])+' →'
  fruitAt=performance.now()
  if(delta)chime()
  schedule()
 }
 filterViewer()
 new MutationObserver(()=>filterViewer()).observe($('#powers'),{attributeFilter:['data-ids']})
 exhibit.addEventListener('study',e=>filterViewer(e.detail))
 $('#fruitNext').onclick=()=>showFruit(1)
 $('#fruitPrev').onclick=()=>showFruit(-1)
 function setChapter(i){
  saga=i
  $('#sailing').textContent=document.querySelectorAll('#stories summary')[i].childNodes[1].textContent
  boat.style.setProperty('--light',['#27769a','#b36639','#5b84d7','#167894','#635487','#9f3633','#008996','#c6505f','#b74485','#9c4886','#385ad0'][i])
  sky.color.setHex([0xfff5ef,0xffd489,0xcce5ff,0xd5fafa,0xb99deb,0xff926f,0x64f1ff,0xffb9b7,0xffb7d3,0xec9cfd,0x81bbfe][i])
  schedule()
 }
 const entries=[...document.querySelectorAll('#stories details')]
 entries.forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open)setChapter(i)}))
 setChapter(0)
 const redock=()=>{$('#intro').hidden?stage.classList.remove('over'):stage.classList.add('over');schedule()}
 new MutationObserver(redock).observe($('#intro'),{attributes:true,attributeFilter:['hidden']})
 redock()
 document.addEventListener('pointermove',e=>{mx=e.clientX/width-.5;my=e.clientY/height-.5;if(moving.matches)schedule()})
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',resize)
 new MutationObserver(schedule).observe($('#dock'),{attributes:true,attributeFilter:['data-longitude']})
 moving.addEventListener('change',schedule)
 new ResizeObserver(schedule).observe(document.body)
 new MutationObserver(schedule).observe($('.bearing strong'),{childList:true})
 function anchor(model,el,ratio){
  const b=el.getBoundingClientRect()
  model.visible=b.top<height&&b.bottom>0&&b.width>0
  if(!model.visible)return false
  const y=b.top+b.height/2
  const reveal=moving.matches?smooth(-.18,.18,1-y/height):1
  model.position.set(b.left+b.width/2,-y,0)
  model.scale.setScalar(Math.min(b.width,b.height)*ratio*(.75+reveal*.25))
  return true
 }
 function paint(now){
  raf=0
  const active=moving.matches
  const dt=Math.min(.1,(now-last)/1000);last=now
  const t=active?now*.001:0
  const ease=active?1-Math.exp(-dt*9):1
  px=mix(px,active?mx:0,ease);py=mix(py,active?my:0,ease)
  const intro=$('#intro'),entering=!intro.hidden
  const target=$('.bearing img').getBoundingClientRect()
  const phase=entering?clamp((now-Number(intro.dataset.start))/Number(intro.dataset.duration),0,1):1
  const arrival=smooth(.64,1,phase)
  const dock=$('#dock'),port=dock.getBoundingClientRect()
  const transit=smooth(height*.12,height*.72,scrollY)
  const size=mix(Math.min(width,height)*.172,mix(target.width*.455,port.width*.49,transit),arrival)
  const loc=Number($('#num').textContent)
  const angle=mix(-.43-(loc-1)*1.28,-Number(dock.dataset.longitude)*Math.PI/180,transit)
  dialAngle=mix(dialAngle,angle,ease)
  dial.body.visible=true
  dial.body.position.set(mix(width*.5,mix(target.x+target.width/2,port.left+port.width/2,transit),arrival),-mix(height*.39,mix(target.top+target.height/2,port.top+port.height/2,transit),arrival),0)
  dial.body.scale.setScalar(size*(.4+.6*smooth(0,.25,phase)))
  dial.body.rotation.set(.18+1.1*(1-smooth(0,.36,phase))+py*.27,px*.35,-.17+3*(1-smooth(0,.55,phase)))
  dial.needle.rotation.z=dialAngle+tau*(1-smooth(.23,.8,phase))+.1*Math.sin(t*1.3)+($('.bearing').matches(':hover') ? .55 : 0)
  flight.visible=!entering&&target.bottom>0&&loc===1
  const compact=width<=height
  birds.forEach((g,i)=>{
   const depth=1-(i%3)*.16
   g.position.set(width*(.665+(i%4)*.051+Math.sin(.16*t+i)*.016+px*.04*depth),scrollY-height*((compact ? .16 : .225)+(i%3)*.028+.014*Math.sin(i+t*.4)),0)
   g.scale.setScalar(depth*clamp(width*.009,5,17))
   g.rotation.z=.22*Math.sin(i*5+t*.5)
   g.children[0].rotation.x=g.children[1].rotation.x=.95*Math.sin(t*2+i)
  })
  helm.visible=ship.body.visible=fruit.body.visible=false
  if(!entering){
   if(anchor(helm,$('#wheel'),.45)){
    helm.rotation.z=rotation+turn*(1-(1-clamp((now-spinAt)/1000,0,1))**4)
    helm.rotation.y=px*.5
   }
   if(anchor(ship.body,boat,.262)){
    const travel=clamp((scrollY-$('#arcs').offsetTop)/height,-1,1.5)
    ship.body.rotation.set(.16+hullDrag.pitch+.045*Math.cos(t*1.13),-.97+hullDrag.yaw+travel*.48-.096*saga+px*.45,.047*Math.sin(t*1.53))
    ship.body.position.y-=boat.offsetHeight*.06
    ship.sea.position.y=.025*Math.sin(t*2.2)
    ship.sails.forEach((s,i)=>s.scale.x=1+.013*Math.sin(t*2.7+i))
   }
   if(anchor(fruit.body,exhibit,.43)){
    const twirl=active?1-smooth(0,760,now-fruitAt):0
    fruit.body.rotation.set(fruitDrag.pitch+py*.34,fruitDrag.yaw+.25*t+twirl*tau,.12)
    fruit.body.position.y+=Math.sin(t*1.5)*7-exhibit.offsetHeight*.06
   }
  }
  renderer.setScissorTest(false)
  renderer.clear()
  if(helm.visible||ship.body.visible||fruit.body.visible||flight.visible){
   renderer.setScissor(0,0,width,Math.max(0,height-$('header').offsetHeight))
   renderer.setScissorTest(true)
   camera.layers.set(0)
   renderer.render(scene,camera)
  }
  renderer.setScissorTest(false)
  renderer.clearDepth()
  camera.layers.set(1)
  renderer.render(scene,camera)
  if(entering||(active&&(transit<1||ship.body.visible||fruit.body.visible||Math.abs(angle-dialAngle)>.003||now-spinAt<1100)))schedule()
 }
 resize()
 document.documentElement.classList.add('webgl')
 const network=new ResizeObserver(schedule)
 for(const el of [$('header'),$('#stories'),$('#characters'),$('#crews'),$('#powers')])network.observe(el)
 stage.addEventListener('webglcontextlost',()=>document.documentElement.classList.remove('webgl'))
}
