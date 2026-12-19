import { createElement, Search, Menu, Play, ArrowLeft, ArrowRight, ChevronsDown, Compass, Pause, Plus, Minus, X, SkipForward } from 'lucide'
import { groups, people, types, fruits, explanations, sagas, places, facts, aliases } from './data'
import { atmosphere, intro, toggleSound, chime } from './motion'

const $ = s=>document.querySelector(s)
const $$ = s=>[...document.querySelectorAll(s)]
const icons={Search,Menu,Play,ArrowLeft,ArrowRight,ChevronsDown,Compass,Plus,Minus,X,SkipForward}
const pad=n=>String(n).padStart(2,'0')
const scenes=[
 ['dawn','ワンピース','One Piece','Set sail with Monkey D. Luffy and the Straw Hat Pirates on a journey across the Grand Line in search of the ultimate treasure.','Explore World','map',0,'Luffy watches the sunset from the bow of a boat'],
 ['sea0','麦わらの一味','Straw Hats','A captain with a straw hat, a crew with ten dreams, and a promise to reach the end of the sea. Meet the pirates aboard the Thousand Sunny.','Meet the Crew','characters',14,'The Thousand Sunny beneath towering clouds'],
 ['sea1','空島','Skypiea','Ride the Knock Up Stream to a sea of clouds, where a golden bell has waited four centuries to ring again.','Explore Skypiea','map',12,'A pirate ship on a sea of clouds'],
 ['sea2','新世界','New World','Beyond the Red Line, the Emperors rule the seas. Trace the alliances and battles that change the course of the pirate era.','See Story Arcs','arcs',21,'The Straw Hat flag on the open sea'],
 ['sea4','悪魔の実','Devil Fruits','A single bite can turn a person into flame, a beast, or even a living fortress. Discover the powers that come at the price of swimming.','Discover Fruits','fruits',27,'A tall ship at sunrise']
]
const brush='<svg class="brush" viewBox="0 0 600 50" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="ink" x="-10%" width="120%"><feTurbulence type="fractalNoise" baseFrequency=".06 .45" numOctaves="3" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="6"/></filter></defs><g fill="#f33724" filter="url(#ink)"><path d="M3 29Q187 -9 553 13L488 14L594 22Q244 11 34 41l22 -7L12 37l23 -7Z"/><path d="M30 44Q240 10 530 23Q290 17 30 44M67 21Q236 -5 473 10Q247 1 67 21"/></g></svg>'
let scene=0
$('.track').innerHTML=scenes.map((s,i)=>'<button data-slide="'+i+'" aria-label="Show '+s[2]+'"></button>').join('')
function displayScene(n){
 scene=(n+scenes.length)%scenes.length
 const [file,tag,title,text,cta,target,point,alt]=scenes[scene]
 const image=$('#scene img')
 image.src='/art/'+file+'.webp'
 image.alt=alt
 $('#headline').innerHTML=`<div class="tag" lang="ja">${tag}</div><h1 class="${title.length>9?'long':''}">${title}${brush}</h1><p>${text}</p>`
 $('#start span').textContent=cta
 $('#start').href='#'+target
 $('#num').textContent=pad(scene+1)
 $$('.track button').forEach((b,i)=>{b.classList.toggle('active',i===scene);b.setAttribute('aria-pressed',i===scene)})
 $('.bearing strong').textContent=point===0?'East Blue':places[point][0]
 $('.bearing').style.setProperty('--angle',12+scene*68+'deg')
 $('.bearing').onclick=()=>choose(point)
 $('#start').onclick=e=>{
  if(target==='map')choose(point)
  if(target==='characters')filterCast(0)
  if(target==='arcs'){e.preventDefault();jumpToSaga(6)}
 }
}
function slide(n){displayScene(n);chime()}
$('#next').onclick=()=>slide(scene+1)
$('#prev').onclick=()=>slide(scene-1)
$$('[data-slide]').forEach((b,i)=>b.onclick=()=>slide(i))
displayScene(0)
let swipe
$('#home').addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true})
$('#home').addEventListener('touchend',e=>{
 if(!swipe)return
 const p=e.changedTouches[0],dx=p.clientX-swipe.clientX
 if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(p.clientY-swipe.clientY)) slide(scene-Math.sign(dx))
},{passive:true})

const header=$('header'),links=$$('nav a'),sections=$$('main>section')
function onScroll(){
 header.classList.toggle('solid',scrollY>48)
 $('#dock').disabled=scrollY<innerHeight*.71
 header.style.setProperty('--progress',scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))
 const current=sections.findLastIndex(section=>section.getBoundingClientRect().top<innerHeight*.36)
 links.forEach((a,i)=>a.classList.toggle('active',current===i))
}
onScroll()
addEventListener('scroll',onScroll,{passive:true})
function menu(show){
 header.classList.toggle('open',show)
 $('#menu').setAttribute('aria-expanded',show)
}
$('#menu').onclick=()=>menu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
$('#sound').onclick=()=>toggleSound($('#sound'))
$('#play').onclick=()=>intro(true)
atmosphere()
import('./voyage').then(({voyage})=>voyage()).catch(e=>console.warn('3D unavailable',e))
if(!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches)intro(false)

const modal=$('#modal')
function show(html){
 $('#details').innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
function card(id,image,title,subtitle){
 return `<button class="card" data-profile="${id}"><img loading="lazy" src="/art/${image}.webp" alt=""><strong>${title}</strong><small>${subtitle}</small></button>`
}
function stats(id){
 const [age,height,bounty]=facts[id]
 return `<div class="stats"><span><b>Age</b>${age}</span><span><b>Height</b>${height} cm</span>${bounty?`<span><b>Recorded bounty</b>${bounty.toLocaleString('en-US')} berries</span>`:''}</div>`
}
function profile(id){
 const person=people.find(p=>p[0]===id)
 const item=person || fruits.find(f=>'fruit'+f[0]===id)
 const [,name,category,role,origin,desc,power]=item
 const related=person?fruits.filter(f=>f[0]===power):people.filter(p=>p[6]===item[0])
 show(`<div class="profile"><img src="/art/${id}.webp" alt="${name}"><div><div class="kicker">${person?groups[category]:types[category]}</div><h3>${name}${person?'':' Fruit'}</h3><small>${role} · ${origin}</small><p>${desc}</p>${person?stats(id):''}
 ${related.map(([key,label])=>`<button class="link" data-profile="${person?'fruit':''}${key}">${label}${person?' Fruit':''} →</button>`).join('')}
 ${places.map(([place],i)=>place===origin?`<button class="link" data-point="${i}">View ${place} on map →</button>`:'').join('')}</div></div>`)
}
function buttons(selector,labels,chosen,fn){
 $(selector).innerHTML=labels.map((label,i)=>`<button class="${chosen===i?'active':''}" aria-pressed="${chosen===i}">${label}</button>`).join('')
 $$(selector+' button').forEach((b,i)=>b.onclick=()=>{fn(i);$$(selector+' button')[i].focus({preventScroll:true})})
}
function filterCast(n){
 buttons('#groups',groups,n,filterCast)
 $('#people').innerHTML=people.filter(p=>p[2]===n).map(([id,name,,job])=>card(id,id,name,job)).join('')
}
function filterFruits(n){
 buttons('#types',types,n,filterFruits)
 $('#typeInfo').textContent=explanations[n]
 $('#powers').innerHTML=fruits.filter(f=>n===0||f[2]===n).map(([key,name,type])=>card('fruit'+key,'fruit'+key,name+' Fruit',types[type])).join('')
}
filterCast(0)
filterFruits(0)

let stop=0,globe,sailing=false,advance
function sail(value){
 clearInterval(advance)
 sailing=value
 $('#sail span').textContent=value?'Pause voyage':'Sail the route'
 $('#sail svg').replaceWith(createElement(value?Pause:Play))
 if(!value)return
 if(stop===places.length-1)choose(0)
 advance=setInterval(()=>{
  choose(stop+1)
  if(stop===places.length-1)sail(false)
 },5000)
}
$('#sail').onclick=()=>sail(!sailing)
$('#dock').onclick=()=>{choose(stop);$('#map').scrollIntoView()}
$('#atlas').addEventListener('pointerdown',()=>{if(sailing)sail(false)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sailing)sail(false)})
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&sailing)sail(false)}).observe($('#atlas'))
$('#island').innerHTML=places.map(([name],i)=>`<option value="${i}">${pad(i+1)} · ${name}</option>`).join('')
function choose(i){
 stop=(i+places.length)%places.length
 const [name,saga,episodes,longitude,,description]=places[stop]
 $('#dock').title='World Map · '+name
 $('#dock').dataset.longitude=longitude
 $('#island').value=stop
 $('#destination').innerHTML=`<div class="kicker">${sagas[saga][0]} · Ep. ${episodes}</div><h3>${name}</h3><p>${description}</p><button data-saga="${saga}" class="link">View story arc →</button>`
 $('.paging span').textContent=pad(stop+1)+' / '+places.length
 globe?.select(stop)
}
choose(0)
$('#island').onchange=e=>choose(+e.target.value)
$('#back').onclick=()=>choose(stop-1)
$('#forward').onclick=()=>choose(stop+1)
const observer=new IntersectionObserver(async ([entry],o)=>{
 if(!entry.isIntersecting)return
 o.disconnect()
 const {world}=await import('./world')
 globe=world($('#earth'),places,choose)
 globe.select(stop)
},{rootMargin:'350px'})
observer.observe($('#map'))
$('#stories').innerHTML=sagas.map(([name,episodes,story],i)=>`<details><summary><b>${pad(i+1)}</b>${name}<small>Ep. ${episodes}</small><i data-icon="Plus"></i></summary><article><p>${story}</p><div class="route">${places.map(([label,saga,ep],j)=>saga===i?`<button data-point="${j}">${label} <span>Ep. ${ep} ↗</span></button>`:'').join('')}</div></article></details>`).join('')
function jumpToSaga(index){
 choose(places.findIndex(p=>p[1]===index))
 $$('details').forEach((item,i)=>item.open=i===index)
 if(index<1)$('#arcs').scrollIntoView()
 else $$('details')[index].scrollIntoView({block:'center'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {profile:key,point,saga}=b.dataset
 if(key)profile(key)
 if(point!==undefined){modal.close();choose(+point);$('#map').scrollIntoView()}
 if(saga!==undefined){modal.close();jumpToSaga(+saga)}
})
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
let directory
async function search(castOnly=false){
 const local=people.map(([key,name,,role])=>[name,'Character',role+' '+(aliases[key]||''),{profile:key}])
 if(!castOnly)local.push(...fruits.map(([id,name,,jp])=>[name+' Fruit','Devil Fruit',jp,{profile:'fruit'+id}]),...places.map(([name],i)=>[name,'Map','',{point:i}]),...sagas.map(([name],i)=>[name,'Story arc','',{saga:i}]))
 show(`<div class="kicker">${castOnly?'Character index':'Search the Grand Line'}</div><input id="query" aria-label="Search guide" placeholder="${castOnly?'Find a character…':'Characters, islands, arcs, fruits…'}" autocomplete="off"><div id="matches"></div>`)
 const field=$('#query'),results=$('#matches')
 field.focus()
 function render(){
  const q=normalize(field.value)
  results.replaceChildren()
  function result(name,category,action,link,info){
   const row=document.createElement(link?'a':'button'),label=document.createElement('small')
   const title=document.createElement('span')
   title.className='index-name'
   title.textContent=name
   if(info){
    const data=document.createElement('span')
    data.className='index-facts'
    data.textContent=info
    title.append(data)
   }
   row.append(title)
   label.textContent=category
   row.append(label)
   if(link){row.href='https://myanimelist.net/character/'+link;row.target='_blank';row.rel='noopener noreferrer'}
   else Object.assign(row.dataset,action)
   results.append(row)
  }
  const seen=new Set()
  for(const [name,category,alias,action] of local){
   if(!normalize(name+' '+alias).includes(q))continue
   result(name,category,action)
   seen.add(normalize(name))
  }
  if(directory&&(q||castOnly))for(const [name,id,info] of directory){
   const clean=name.replaceAll(',','')
   if(!normalize(clean).includes(q)||seen.has(normalize(clean)))continue
   seen.add(normalize(clean))
   result(clean,'MyAnimeList ↗',null,id,info)
  }
  if(!results.childElementCount)results.textContent=directory?'No matches. Try another name.':'Searching…'
  results.scrollTop=0
 }
 field.oninput=render
 field.onkeydown=e=>{if(e.key==='Enter')results.firstElementChild?.click()}
 render()
 if(!directory){
  try{directory=await fetch('/index-data.json').then(r=>r.json());render()}
  catch{results.append('The extended character index could not load. Reopen search to retry.')}
 }
}
$('#search').onclick=()=>search()
$('#all').onclick=()=>search(true)
addEventListener('keydown',e=>{
 if(modal.open||!$('#intro').hidden)return
 if(e.key==='Escape')menu(false)
 if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k')){e.preventDefault();search();return}
 if(scrollY<100&&['ArrowLeft','ArrowRight'].includes(e.key))slide(scene+(e.key==='ArrowLeft'?-1:1))
})
$('#credits').onclick=()=>show(`<h3>Sources & credits</h3><p>Unofficial, noncommercial fan guide. One Piece was created by Eiichiro Oda. Characters, artwork and marks belong to their respective owners. The guide includes story spoilers. Episode ranges group the major sagas and may include anime-only episodes.</p>
<a href="https://one-piece.com/" target="_blank" rel="noopener">ONE PIECE official site ↗</a>
<a href="https://myanimelist.net/anime/21/One_Piece/characters" target="_blank" rel="noopener">Character directory & portraits · MyAnimeList ↗</a>
<a href="https://api-onepiece.com/" target="_blank" rel="noopener">Reference data & fruit images · API One Piece ↗</a>
<a href="https://en.wikipedia.org/wiki/One_Piece_(1999_TV_series)" target="_blank" rel="noopener">Anime logo · Wikipedia ↗</a>
<a href="https://wall.alphacoders.com/big.php?i=1401182" target="_blank" rel="noopener">Sunset artwork · Alpha Coders ↗</a>
<a href="/art/credits.json" target="_blank">All illustration sources ↗</a>
<a href="https://www.dafont.com/edo.font" target="_blank" rel="noopener">Edo SZ lettering · Vic Fieger ↗</a>`)
$$('[data-icon]').forEach(el=>el.replaceWith(createElement(icons[el.dataset.icon],{'aria-hidden':'true'})))
