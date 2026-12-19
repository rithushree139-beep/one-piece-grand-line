const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let timer
export function intro(full){
 const layer=document.getElementById('intro')
 if(reduced.matches&&!full)return
 layer.classList.toggle('full',full)
 layer.hidden=false
 document.querySelector('main').inert=true
 document.querySelector('header').inert=true
 const skip=document.getElementById('skip')
 const duration=full?5000:1650
 layer.dataset.duration=duration
 layer.dataset.start=performance.now()
 const stopSea=seaPassage(duration)
 const end=()=>{
  stopSea()
  clearTimeout(timer)
  layer.hidden=true
  document.querySelector('main').inert=false
  document.querySelector('header').inert=false
  document.removeEventListener('keydown',dismiss)
  if(full)document.getElementById('play').focus({preventScroll:true})
 }
 const dismiss=e=>{if(e.key==='Escape')end()}
 document.addEventListener('keydown',dismiss)
 skip.onclick=end
 if(full){skip.focus({preventScroll:true});chime()}
 timer=setTimeout(end,duration)
}
export function atmosphere(){
 const canvas=document.getElementById('sparks'),ctx=canvas.getContext('2d')
 if(reduced.matches)return
 let w,h,x=0,y=0,dx=0,dy=0,raf=0
 new ResizeObserver(()=>{
  w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight
 }).observe(canvas)
 document.addEventListener('pointermove',e=>{
  x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5
 })
 const particles=Array.from({length:75},()=>({x:Math.random(),y:Math.random(),z:Math.random()**2,phase:Math.random()*10}))
 function frame(now){
  raf=requestAnimationFrame(frame)
  const s=now*.001
  dx+=(x-dx)*.04;dy+=(y-dy)*.04
  ctx.clearRect(0,0,w,h)
  for(const p of particles){
   let size=.7+2.5*p.z
   const px=(p.x*w+s*(2+9*p.z)+dx*70*p.z)%w
   const py=h-((p.y*h+s*(4+12*p.z))%h)+dy*60*p.z+Math.sin(p.phase+s)*6
   ctx.fillStyle='rgba(255,209,118,'+(.36+.33*Math.sin(s+p.phase))+')'
   ctx.beginPath();ctx.ellipse(px,py,size,size*.46,-.8+.4*Math.sin(p.phase+s),0,Math.PI*2);ctx.fill()
  }
 }
 new IntersectionObserver(([e])=>{
  cancelAnimationFrame(raf)
  if(e.isIntersecting)raf=requestAnimationFrame(frame)
 }).observe(canvas)
}
let audio,gain,on=false
export function toggleSound(button){
 if(!audio){
  audio=new AudioContext()
  gain=audio.createGain()
  gain.gain.value=0
  gain.connect(audio.destination)
  const buffer=audio.createBuffer(2,audio.sampleRate*8,audio.sampleRate)
  for(let side=0;side<2;side++){
   const samples=buffer.getChannelData(side)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  const sea=audio.createBufferSource(),foam=audio.createBiquadFilter()
  foam.type='lowpass';foam.frequency.value=650
  sea.buffer=buffer;sea.loop=true
  sea.connect(foam).connect(gain);sea.start()
  const swell=audio.createOscillator(),depth=audio.createGain()
  depth.gain.value=420;swell.frequency.value=.125
  swell.connect(depth).connect(foam.frequency);swell.start()
 }
 audio.resume()
 on=!on
 gain.gain.setTargetAtTime(on ? .29 : 0,audio.currentTime,.2)
 button.setAttribute('aria-pressed',on)
 button.lastElementChild.textContent=on?'Sound On':'Sound Off'
 chime()
}
export function chime(){
 if(!on)return
 for(const [i,n] of [293.66,440,587.33,739.99].entries()){
  const tone=audio.createOscillator(),envelope=audio.createGain(),t=audio.currentTime+i*.13
  tone.frequency.value=n
  envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(.11,t+.025);envelope.gain.exponentialRampToValueAtTime(.0001,t+2)
  tone.connect(envelope).connect(gain);tone.start(t);tone.stop(t+2)
 }
}

// A moving camera over a height field. Each row of ripples is projected at
// its own depth, with a narrowing band of warm reflections at the horizon.
function seaPassage(duration){
 const c=document.querySelector('#tide'),ctx=c.getContext('2d')
 const start=performance.now(),w=c.width=Math.min(innerWidth,1700),h=c.height=Math.round(w*innerHeight/innerWidth)
 const horizon=h*.56
 const stars=Array.from({length:180},()=>[Math.random()*w,Math.random()*horizon,Math.random()])
 const glow=ctx.createRadialGradient(w/2,horizon,1,w/2,horizon,w*.58)
 glow.addColorStop(0,'#ffb04fc9');glow.addColorStop(.3,'#ea733d40');glow.addColorStop(1,'#28193200')
 let frame
 function paint(time){
  const t=(time-start)/duration
  const phase=t*3+t**6*14
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#ffe4a2'
  for(const [x,y,k] of stars){
   ctx.globalAlpha=.55+.44*Math.sin(k*40+phase*3)
   ctx.fillRect(x,y,k*2,k*2)
  }
  ctx.globalAlpha=1
  const sea=ctx.createLinearGradient(0,horizon,0,h)
  sea.addColorStop(0,'#153454');sea.addColorStop(.7,'#081629');sea.addColorStop(1,'#020a16')
  ctx.fillStyle=sea;ctx.fillRect(0,horizon,w,h)
  ctx.lineWidth=1
  for(let j=100;j>0;j--){
   const z=j*.25+.9-phase%.25,scale=h*.46/z
   const y=horizon+scale
   const crest=x=>y+scale*(.046*Math.sin(x*4+z*3+phase)+.022*Math.cos(z*7-x*10+phase*2)+.016*Math.cos(z*12+x*8-phase*4))
   const light=ctx.createLinearGradient(0,0,w,0)
   const spread=.024+.14/z
   light.addColorStop(0,'#23648d20');light.addColorStop(.5-spread,'#52a6bb60')
   light.addColorStop(.5,'#ffce7ee0');light.addColorStop(.5+spread,'#52a6bb60');light.addColorStop(1,'#23648d20')
   ctx.strokeStyle=light;ctx.beginPath()
   for(let i=0;i<=130;i++){
    const px=i*w/130
    ctx.lineTo(px,crest((px-w*.5)/scale))
   }
   ctx.stroke()
  }
  if(t<1)frame=requestAnimationFrame(paint)
 }
 frame=requestAnimationFrame(paint)
 return ()=>{cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h)}
}
