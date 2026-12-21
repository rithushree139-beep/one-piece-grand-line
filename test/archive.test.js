import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {connect, company, dossier, groupCard} from '../src/archive.js'
const read=name=>JSON.parse(readFileSync('public/'+name+'.json','utf8'))
const db=connect(read('people'),read('crews'))
test('All featured characters and crews link to their extended records',()=>{
 assert.equal(db.local.size,112)
 assert.equal(db.featuredMap.size,15)
 assert.equal(db.people.length,2436)
 assert.equal(db.byId.size,db.people.length)
 assert.equal(db.groups.filter(g=>g.kind==='crew').length,149)
 assert.equal(db.groups.filter(g=>g.kind==='organization').length,115)
 assert.equal(db.byGroup.size,db.groups.length)
 for(const g of db.featuredMap.values()){
  assert.deepEqual(g.members.slice(0,g.feature.members.length).map(p=>p.local),g.feature.members.map(m=>m[0]))
 }
})
test('All directory pages render, escape text and link back to related records',()=>{
 for(const p of db.people){
  assert.ok(p.bio||p.role||p.ties?.length,p.name)
  assert.ok(p.name&&p.wiki&&dossier(p).includes('Full article'))
  assert.ok(p.groups.every(g=>g.members.includes(p)),p.name)
 }
 for(const g of db.groups){
  assert.ok(g.name&&g.wiki&&company(g,()=>'').includes('record-head')&&groupCard(g).includes('data-company'))
  assert.ok(g.members.every(p=>p.groups.includes(g)),g.name)
  assert.equal(g.members.length,new Set(g.members).size)
 }
 assert.ok(!dossier({...db.people[0],bio:'<b>hi</b>'}).includes('<b>hi</b>'))
 assert.ok(db.local.get('shanks').groups.some(g=>g.name==='Roger Pirates'))
 assert.ok(db.featuredMap.get('heart').members.some(p=>p.name==='Hakugan'))
})