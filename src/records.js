// Normalize the One Piece Wiki snapshot. Page IDs stay stable across name changes.
const localPages={marco:2240,kaidou:10603,mikita:2547,gem:2548,zala:1830,izou:35456,lafitte:2088,oden:283205,hogback:5163,daz:1829}
const folds=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
function clean(s){
 return String(s??'').replace(/[\u200e\u200f]/g,'').replace(/\s+/g,' ').trim()
}
const field=s=>/[{}<>|\[\]]/.test(s)?'':clean(s)
// Short descriptions for incomplete template fragments in the export.
const notes={
 "Nasu Minato": "Nasu Minato seeks out strong Miracle Battle Carddass players to challenge.",
 "King (Giant Squid)": "A giant squid from Natsuyasumi Island, King ends up on the grill at a summer barbecue.",
 "BEZ": "BEZ is a freestyle rapper in the One Piece in Love spin-off.",
 "RENmaru": "A freestyle rapper in One Piece in Love, RENmaru has a reputation as the most talented in his circle.",
 "RYU-HEY": "RYU-HEY appears in One Piece in Love as a freestyle rapper.",
 "Medaka Mermaid Quintuplets": "Five young mermaid sisters who are friends of Camie.",
 "Zururin": "As a child, this fish-man met Queen Otohime.",
 "Daidalos": "Daidalos was a close friend of Ikaros Much.",
 "Ryunosuke": "Kanjuro brings this drawing of a dragon to life to carry the party up Zunesha’s leg on the way to Zou.",
 "Renona Topakka": "A mermaid and the mother of Kawamatsu.",
 "Dark Phantoms": "A group of beings from the Dark Abyss.",
 "Donki Tsuyoshi": "Donki Tsuyoshi is part of a gang of delinquents who play competitive card games.",
 "Sigurd": "A Sea King found around Rainbow Island. Ryuumonkou can drive it away.",
 "Bilibilero": "Bilibilero is one of Waford’s second-generation Colossi, tasked with maintaining the barrier around the Tower of Heaven.",
 "Cibalero": "Cibalero is one of Waford’s second-generation Colossi, tasked with maintaining the barrier around the Tower of Heaven.",
 "Susaburo": "Susaburo is one of Waford’s second-generation Colossi, tasked with maintaining the barrier around the Tower of Heaven.",
 "Yakedoro": "Yakedoro is one of Waford’s second-generation Colossi, tasked with maintaining the barrier around the Tower of Heaven."
}
function excerpt(value){
 const s=clean(value).split(/[{}<>|\[\]]/)[0]
 if(s.length<360&&s===clean(value)&&!s.endsWith('...'))return s
 const end=s.slice(0,360).replace(/\.\.\.$/,'').match(/^(.+[.!?])(?: |$)/)
 return end&&end[1].length>28?end[1]:''
}
function image(url){
 return url?.match(/^https:\/\/static\.wikia\.nocookie\.net\/onepiece\/images\/([^?#]+?)\/revision\//)?.[1]||''
}
function article(url){
 return url?.match(/^https:\/\/onepiece\.fandom\.com\/wiki\/(.+)$/)?.[1]||''
}
function compact(row){
 return Object.fromEntries(Object.entries(row).filter(([,x])=>x!==undefined&&x!==null&&x!==''&&(!Array.isArray(x)||x.length)))
}
export function records(raw,groups,locals){
 const featured=new Map()
 for(const [key,name] of locals){
  const match=raw.filter(p=>localPages[key]?p.page_id===localPages[key]:folds(p.name)===folds(name))
  if(match.length!==1)throw Error('Check featured link for '+key)
  featured.set(match[0].page_id,key)
 }
 const people=raw.map(p=>compact({
  id:p.page_id,local:featured.get(p.page_id),name:clean(p.name),canon:p.is_canon,
  jp:field(p.japanese_name),roman:field(p.romanized_name),epithet:field(p.epithet),
  aliases:[...new Set([p.english_name,...p.aliases].map(field).filter(a=>a&&a!==p.name&&a!=='N/A'))],
  art:image(p.thumb_url),wiki:article(p.wiki_url),bio:excerpt(p.summary)||notes[p.name],
  role:p.occupations.map(field).filter(Boolean).join(' · '),
  ties:[...new Set(p.affiliations.flatMap(a=>a.split(/,\s+/)).map(field).filter(Boolean))],
  origin:field(p.origin),home:field(p.residence),gender:field(p.gender),species:p.species.join(' · '),
  status:field(p.status),birth:field(p.birthday),age:field(p.age_raw)||p.age,
  height:field(p.height_raw)||(p.height_cm?p.height_cm+' cm':''),blood:field(p.blood_type),
  fruit:field(p.devil_fruit_name),type:p.devil_fruit_types.join(' · '),haki:p.haki_types.join(' · '),
  bounty:field(p.bounty_raw),first:field(p.debut_raw),arc:field(p.debut_arc),saga:field(p.debut_saga)
 }))
 const leaders={'Red Hair Pirates':'Shanks','Blackbeard Pirates':'Marshall D. Teach','Beasts Pirates':'Kaidou','Baroque Works':'Crocodile','Revolutionary Army':'Monkey D. Dragon','Golden Lion Pirates':'Shiki','Krieg Pirates':'Krieg','Sun Pirates':'Fisher Tiger, then Jinbe','Yonta Maria Grand Fleet':'Orlumbus'}
 const crews=groups.map(g=>compact({
  id:g.page_id,name:clean(g.name),kind:g.kind,canon:g.is_canon,art:image(g.image_url),wiki:article(g.wiki_url),
  jp:field(g.jname),roman:field(g.rname),en:field(g.ename),lead:leaders[g.name]||field(g.captain_or_leader),
  ship:field(g.ship),status:field(g.status),bounty:field(g.total_bounty_raw),
  first:[g.debut_chapter&&'Chapter '+g.debut_chapter,g.debut_episode&&'Episode '+g.debut_episode].filter(Boolean).join(' · ')
 }))
 // Crews named by character affiliations but absent from the organization table.
 for(const [i,name] of ['Straw Hat','Halsey','Kimmel','Jump','Meryl'].entries()){
  const member=people.find(p=>p.ties?.includes(name+' Pirates'))
  if(!member)throw Error('Check missing roster '+name)
  crews.push(compact({id:-1-i,name:name+' Pirates',kind:'crew',canon:i===0,
   lead:i===0?'Monkey D. Luffy':i===3?'':name,ship:i===0?'Going Merry · Thousand Sunny':'',
   wiki:i===0?'Straw_Hat_Pirates':member.wiki,derived:true}))
 }
 return {people,crews}
}