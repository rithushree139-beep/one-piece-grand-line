import { Vector3, Matrix4, Euler } from 'three'

// Orthographic projection keeps the chart interactive even on devices without WebGL.
export function world(host,places,choose){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.setAttribute('aria-label','Rotating world globe with the Red Line and the Grand Line')
 host.prepend(canvas)
 const rad=Math.PI/180, tau=2*Math.PI
 const rot=new Matrix4(),tmp=new Vector3()
 const sphere=(lon,lat,r=1)=>new Vector3(Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)).multiplyScalar(r)
 const locations=places.map(([,,,lon,lat])=>sphere(lon,lat))
 const pins=locations.map((v,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',places[i][0])
  const span=document.createElement('span')
  span.textContent=places[i][0]
  b.append(span)
  b.onclick=()=>choose(i)
  host.querySelector('#pins').append(b)
  return b
 })
 let seed=127
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const grid=[],strips=[],islands=[],labels=[]
 const line=(fn,n=121)=>Array.from({length:n},(_,i)=>fn(i/(n-1)))
 for(let i=-75;i<=75;i+=15)grid.push(line(t=>sphere(t*360,i)))
 for(let i=0;i<360;i+=15)grid.push(line(t=>sphere(i,t*180-90),61))
 const parallels=[-12,12,0].map(lat=>line(t=>sphere(t*360,lat)))
 for(const lon of [0,180]){
  const ridge=Array.from({length:121},(_,i)=>{
   const lat=i*1.5-90,d=lon+Math.sin(lat*.24)*2.1,wide=2+random()*2
   return [sphere(d-wide,lat),sphere(d,lat,1.012+random()*.02),sphere(d+wide,lat)]
  })
  ridge.slice(1).forEach((b,k)=>{
   const a=ridge[k]
   for(let i=0;i<2;i++)strips.push({points:[a[i],b[i],b[i+1],a[i+1]],color:i?['#a34b37','#a95e40','#9c3c2a'][k%3]:['#e98759','#faad72','#e49862'][k%3]})
  })
 }
 function island(lon,lat,size){
  const points=line(t=>{
   const width=(.72+random()*.6)*size
   return sphere(lon+Math.cos(t*tau)*width,lat+Math.sin(t*tau)*width*.68,1.002)
  },15)
  const center=sphere(lon,lat,1.012)
  islands.push({center,points,ridge:points.map(p=>p.clone().lerp(center,.3))})
 }
 for(let i=0;i<190;i++){
  const lon=random()*360,lat=random()*138-69
  if(Math.abs(lat)>14&&Math.abs(Math.sin(lon*rad))>.16)island(lon,lat,.5+random()*2.2)
 }
 places.forEach(([,,,lon,lat])=>island(lon,lat,2.4))
 for(const [name,lon,lat] of [['EAST BLUE',-54,54],['SOUTH BLUE',-52,-34],['NORTH BLUE',55,38],['WEST BLUE',54,-34],['GRAND LINE',39,0],['NEW WORLD',245,0]]){
  labels.push({name,point:sphere(lon,lat),right:sphere(lon+2,lat)})
 }
 const voyage=locations.slice(1).map((p,i)=>line(t=>locations[i].clone().lerp(p,t).normalize().multiplyScalar(1.006),10))
 let w=0,h=0,lng=0,lat=0,zoom=1,toLng=0,toLat=0,toZoom=1,selected=0,frame,drag
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function draw(){
  if(!w||!h)return
  const r=Math.min(w,h)*.423*zoom
  rot.makeRotationFromEuler(new Euler(lat*rad,-lng*rad,0,'XYZ'))
  const project=p=>tmp.copy(p).applyMatrix4(rot)
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2,h/2)
  function path(points,stroke,width,fill){
   ctx.beginPath()
   let down=false
   for(const p of points){
    const v=project(p)
    if(v.z<0){down=false;continue}
    if(!down)ctx.moveTo(v.x*r,-v.y*r)
    else ctx.lineTo(v.x*r,-v.y*r)
    down=true
   }
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function circle(radius,stroke,width,fill){
   ctx.beginPath();ctx.arc(0,0,radius,0,tau)
   if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
   if(fill){ctx.fillStyle=fill;ctx.fill()}
  }
  circle(r*1.12,'#ffd39560',.8)
  ctx.setLineDash([1,Math.PI*2*r*1.085/144-1])
  circle(r*1.085,'#ffd3959e',r*.037)
  ctx.setLineDash([])
  const ocean=ctx.createRadialGradient(-r*.25,-r*.39,0,0,0,r)
  ocean.addColorStop(0,'#237d9b');ocean.addColorStop(.79,'#125071');ocean.addColorStop(1,'#062544')
  ctx.shadowColor='#61daff80';ctx.shadowBlur=24
  circle(r,'#8ae9f8',1.8,ocean)
  ctx.shadowBlur=0
  for(const g of grid)path(g,'#a1fff942',.75)
  for(const p of parallels)path(p,'#9cd2bd88',1)
  for(const strip of strips)path(strip.points,strip.color,.5,strip.color)
  for(const i of islands){
   if(project(i.center).z<.04)continue
   path(i.points,'#f6d595',1,'#c2b66d')
   path(i.ridge,null,0,'#599669')
  }
  ctx.font='bold '+Math.max(10,r*.049)+'px Georgia,serif'
  ctx.fillStyle='#d3f6f8ac'
  for(const {name,point,right} of labels){
   const {x,y,z}=project(point)
   if(z<.48)continue
   const q=project(right)
   ctx.save()
   ctx.translate(x*r,-y*r)
   ctx.rotate(Math.atan2(y-q.y,q.x-x));ctx.textAlign='center'
   ctx.fillText(name,0,4)
   ctx.restore()
  }
  ctx.setLineDash([4,4])
  voyage.forEach((p,i)=>path(p,i<selected?'#ffcd62':'#fff3c5c4',1.7))
  ctx.setLineDash([])
  ctx.restore()
  pins.forEach((b,i)=>{
   const {x,y,z}=project(locations[i])
   const px=w/2+x*r,py=h/2-y*r
   b.style.display=z>.15&&px>10&&px<w-10&&py>14&&py<h-12?'flex':'none'
   b.style.left=px+'px';b.style.top=py+'px'
   b.classList.toggle('active',i===selected)
  })
 }
 function animate(){
  const speed=reduced.matches?1:.12
  lng+=(toLng-lng)*speed
  lat+=(toLat-lat)*speed
  zoom+=(toZoom-zoom)*speed
  draw()
  if(Math.abs(lng-toLng)+Math.abs(lat-toLat)+Math.abs(zoom-toZoom)>.001)frame=requestAnimationFrame(animate)
 }
 function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(animate)}
 new ResizeObserver(()=>{
  w=host.clientWidth;h=host.clientHeight
  const dpr=Math.min(2,devicePixelRatio)
  canvas.width=w*dpr;canvas.height=h*dpr
  canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.scale(dpr,dpr)
  update()
 }).observe(host)
 host.onpointerdown=e=>{
  if(e.target.closest('button'))return
  host.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,lng,lat}
 }
 host.onpointermove=e=>{
  if(!drag)return
  const f=145/Math.min(w,h)/zoom
  toLng=drag.lng+(drag.x-e.clientX)*f
  toLat=Math.max(-76,Math.min(76,drag.lat+(e.clientY-drag.y)*f))
  update()
 }
 host.onlostpointercapture=()=>drag=null
 host.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>{
  toZoom=Math.max(.7,Math.min(2.2,toZoom+Number(b.dataset.scale)*.3))
  update()
 })
 return {select(i){
  selected=i
  const [,,,lon,latitude]=places[i]
  toLng=lon+Math.round((lng-lon)/360)*360
  toLat=latitude
  update()
 }}
}
