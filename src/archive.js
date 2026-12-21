import {crews as featured, mates} from './crews.js'
import {people as leads,aliases} from './data.js'

const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const key=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
const terms=(...items)=>items.flat().filter(Boolean).map(key).join('|')
const label=p=>p.canon?'Canon':'Non-canon'
const names=new Map([...leads,...Object.entries(mates).map(([id,[name]])=>[id,name])])
const named={'Beast Pirates':'Beasts Pirates'}
const linked={
 'Gorgon Sisters':['Boa Hancock','Boa Marigold','Boa Sandersonia'],
 'Monkey Family':['Monkey D. Luffy','Monkey D. Garp','Monkey D. Dragon'],
 'Numbers':['Inbi','Fuga','Zanki','Jaki','Goki','Rokki','Nangi','Hatcha','Kunyun','Juki']
}

export function connect(people,groups){
 const local=new Map(),byName=new Map(),byId=new Map(),byGroup=new Map()
 const byTitle=new Map(groups.map(g=>[g.name,g]))
 for(const p of people){
  p.groups=[]
  p.title=names.get(p.local)||p.name
  p.names=terms(p.name,p.title,p.aliases,aliases[p.local],p.jp,p.roman,p.epithet)
  p.search=p.names+'|'+terms(p.ties,p.role,p.fruit,p.haki,p.origin,p.arc,p.species)
  byId.set(p.id,p)
  byName.set(p.name,p)
  if(p.local)local.set(p.local,p)
 }
 for(const g of groups){
  g.members=[]
  g.roles=new Map()
  byGroup.set(g.id,g)
 }
 function associate(g,p,role){
  if(!g||!p)return
  if(!p.groups.includes(g)){
   p.groups.push(g)
   g.members.push(p)
  }
  if(role)g.roles.set(p.id,role)
 }
 const featuredMap=new Map()
 for(const c of featured){
  const g=byTitle.get(named[c.name]||c.name)
  if(!g)continue
  g.feature=c
  featuredMap.set(c.id,g)
  for(const [id,role] of c.members){
   const p=local.get(id)
   const job=leads.find(row=>row[0]===id)?.[3]||mates[id]?.[1]
   associate(g,p,role||job)
  }
 }
 for(const g of groups){
  if(!g.feature&&g.lead)associate(g,byName.get(g.lead),'Listed leader')
  for(const name of linked[g.name]||[])associate(g,byName.get(name))
 }
 for(const p of people){
  for(const name of p.ties||[])associate(byTitle.get(name),p)
 }
 for(const g of groups){
  g.search=terms(g.name,g.feature?.name,g.en,g.jp,g.roman,g.ship,g.feature?.ship,g.lead)+'|'+g.members.map(p=>p.names).join('|')
 }
 const sorted=[...people].sort((a,b)=>a.title.localeCompare(b.title,'en'))
 return {people:sorted,groups,byId,byGroup,local,featuredMap}
}

let pending
export function archive(){
 if(!pending)pending=Promise.all(['people','crews'].map(async file=>{
  const res=await fetch('/'+file+'.json')
  if(!res.ok)throw Error('Cannot load '+file)
  return res.json()
 })).then(([people,groups])=>connect(people,groups)).catch(error=>{pending=null;throw error})
 return pending
}
export function portrait(p){
 const initials=p.title||p.name
 const src=p.local?'/art/'+p.local+'.webp':p.art?'https://static.wikia.nocookie.net/onepiece/images/'+p.art+'/revision/latest/scale-to-width-down/240':''
 return `<span class="medallion" aria-hidden="true"><b>${esc(initials.slice(0,1).toUpperCase())}</b>${src?`<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}</span>`
}
function entry(p,role){
 return `<button data-record="${p.id}">${portrait(p)}<span>${esc(p.title)}<small>${esc(role||p.ties?.[0]||p.arc||label(p))}</small></span></button>`
}
function facts(rows){
 return '<dl class="ledger">'+rows.filter(([,s])=>s&&s!=='N/A').map(([title,s])=>`<div><dt>${title}</dt><dd>${esc(s)}</dd></div>`).join('')+'</dl>'
}
function citation(item){
 return `<div class="attribution"><a target="_blank" rel="noopener noreferrer" href="https://onepiece.fandom.com/wiki/${esc(item.wiki)}">${item.derived?'Related wiki article':'Full article & history'} ↗</a>
 <span>Adapted from One Piece Wiki contributors · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></span></div>`
}
export function dossier(p){
 const unattached=(p.ties||[]).filter(name=>!p.groups.some(g=>g.name===name))
 return `<div class="record">
  <div class="record-head">${portrait(p)}<div><div class="kicker">Character · ${label(p)}</div><h3>${esc(p.title)}</h3>
   <small>${esc([p.jp,p.epithet].filter(Boolean).join(' · '))}</small></div></div>
  ${p.bio?`<p>${esc(p.bio)}</p>`:''}
  ${p.local?`<button class="link" data-profile="${p.local}">Featured profile & connections →</button>`:''}
  ${p.groups.length?`<h4>Crews & affiliations</h4><div class="route">${p.groups.map(g=>`<button data-company="${g.id}">${esc(g.name)} <span>→</span></button>`).join('')}</div>`:''}
  ${facts([['Other ties',unattached.join(' · ')],['Occupations',p.role],['First appearance',p.first],['Story', [p.arc,p.saga].filter(Boolean).join(' · ')],
   ['Names',[...new Set([p.title!==p.name?p.name:'',p.roman,...p.aliases||[]].filter(Boolean))].join(' · ')],
   ['Devil Fruit',p.fruit],['Fruit type',p.type],['Haki',p.haki],['Recorded bounties',p.bounty],
   ['Origin',p.origin],['Residence',p.home],['Status',p.status],['Species',p.species],['Gender',p.gender],['Age',p.age],
   ['Birthday',p.birth],['Height',p.height],['Blood type',p.blood]])}
  ${citation(p)}</div>`
}
export function company(g,mapLink){
 const c=g.feature
 const roster=c?g.members.slice(0,c.members.length):[]
 const more=g.members.slice(roster.length)
 return `<div class="record">
  <div class="record-head">${portrait(g)}<div><div class="kicker">${g.kind==='crew'?'Crew log':'Organization'} · ${label(g)}</div><h3>${esc(g.name)}</h3>
  <small>${esc(g.ship||c?.ship||g.jp||'')}</small></div></div>
  ${c?`<p>${esc(c.story)}</p>`:''}
  ${facts([['Leadership',g.lead],['First appearance',g.first],['Japanese',g.jp],['Romanization',g.roman],['Known bounties',g.bounty],['Status',g.status]])}
  ${roster.length?`<h4>Featured roster · ${roster.length}</h4><div class="roster">${roster.map(p=>entry(p,g.roles.get(p.id))).join('')}</div>`:''}
  ${more.length?`<h4>${roster.length?'More connections':'Associated characters'} · ${more.length}</h4>
   <p class="context">Includes past affiliations, allies and non-canon appearances where recorded.</p>
   <div class="roster">${more.map(p=>entry(p,[g.roles.get(p.id)||p.role?.split(' · ')[0],label(p)].filter(Boolean).join(' · '))).join('')}</div>`:''}
  ${!g.members.length?'<p>No named member is linked in this edition. See the source for more information.</p>':''}
  ${c?mapLink(c.place):''}${citation(g)}</div>`
}
export const canonOptions='<option value="all">All stories</option><option value="yes">Canon only</option><option value="no">Non-canon only</option>'
export const inScope=(p,value)=>value==='all'||p.canon===(value==='yes')
export function pages(page,length,size){
 const total=Math.ceil(length/size)
 return total<=1?'':`<button aria-label="Previous page" data-step="-1" ${page===0?'disabled':''}>←</button><span>Page ${page+1} of ${total}</span><button aria-label="Next page" data-step="1" ${page+1===total?'disabled':''}>→</button>`
}
export function browse(db,show){
 show(`<div class="kicker">Character index</div><h3>All characters</h3>
  <input id="query" type="search" autocomplete="off" aria-label="Search characters" placeholder="Name, crew, fruit, island or role">
  <div class="scopes"><select id="canon" aria-label="Story continuity">${canonOptions}</select>
  <select id="groupFilter" aria-label="Filter by crew or organization"><option value="">All affiliations</option>
  ${[...db.groups].sort((a,b)=>a.name.localeCompare(b.name)).filter(g=>g.members.length).map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></div>
  <div class="archive-bar"><span id="found" role="status"></span><div class="page-buttons" id="resultsPage"></div></div>
  <div class="roster" id="castRows"></div>`)
 const el=id=>document.getElementById(id)
 let page=0
 function render(){
  const q=key(el('query').value),g=el('groupFilter').value
  const list=db.people.filter(p=>inScope(p,el('canon').value)&&(!g||p.groups.includes(db.byGroup.get(+g)))&&
   (!q||p.search.includes(q)||p.groups.some(group=>key(group.name).includes(q))))
  if(q)list.sort((a,b)=>Number(b.names.includes(q))-Number(a.names.includes(q)))
  el('found').textContent=list.length.toLocaleString('en-US')+' results'
  el('castRows').innerHTML=list.slice(page*20,page*20+20).map(p=>entry(p)).join('')||'<p>No matches. Try clearing a filter.</p>'
  el('resultsPage').innerHTML=pages(page,list.length,20)
 }
 for(const id of ['query','canon','groupFilter'])el(id).oninput=()=>{page=0;render()}
 el('resultsPage').onclick=e=>{if(e.target.dataset.step){page+=Number(e.target.dataset.step);render()}}
 el('query').onkeydown=e=>{if(e.key==='Enter')el('castRows').querySelector('button')?.click()}
 render()
 el('query').focus({preventScroll:true})
}
export function groupCard(g){
 return `<button class="registry" data-company="${g.id}">
  ${portrait(g)}<span><small>${label(g)} · ${g.members.length?g.members.length+' linked':'Crew log'}</small>
  <strong>${esc(g.name)}</strong><span>${esc(g.ship||g.lead||g.first||g.jp||'View record')}</span></span></button>`
}