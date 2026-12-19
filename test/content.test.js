import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {groups, people, facts, types, fruits, sagas, places} from '../src/data.js'
import {specimens} from '../src/models.js'

test('All character profiles have artwork, facts and valid connections',()=>{
 assert.equal(new Set(people.map(p=>p[0])).size,people.length)
 for(const [key,name,g,,,desc,fruit] of people){
  assert.ok(existsSync('public/art/'+key+'.webp'),name)
  assert.ok(groups[g] && facts[key] && desc,name)
  if(fruit)assert.ok(fruits.some(f=>f[0]===fruit),name)
 }
})
test('Every power and 3D specimen has a valid fruit record',()=>{
 for(const [key,name,type] of fruits){
  assert.ok(existsSync('public/art/fruit'+key+'.webp'),name)
  assert.ok(types[type])
 }
 for(const [id] of specimens)assert.ok(fruits.some(f=>f[0]===id))
})
test('Each story opens a valid destination',()=>{
 for(const [i] of sagas.entries())assert.ok(places.some(p=>p[1]===i))
 for(const [place,index,,x,y] of places)assert.ok(sagas[index]&&Math.abs(x)<=360&&Math.abs(y)<=90,place)
})
test('Extended directory uses numeric IDs and readable names',()=>{
 const list=JSON.parse(readFileSync('public/index-data.json'))
 assert.ok(list.length>=1400)
 for(const [name,id] of list)assert.ok(name&&/^\d+$/.test(id))
})

import {crews,mates} from '../src/crews.js'
import {fruitNotes} from '../src/fruits.js'
const cast=new Set([...people.map(p=>p[0]),...Object.keys(mates)])
test('Crews have unique rosters, working map links and named portraits',()=>{
 assert.ok(crews.length>=15)
 assert.equal(new Set(crews.map(c=>c.id)).size,crews.length)
 for(const {name,members,ship,place} of crews){
  assert.ok(ship && places.some(p=>p[0]===place),name)
  assert.ok(members.length>=3,name)
  assert.equal(new Set(members.map(m=>m[0])).size,members.length)
  for(const [id] of members)assert.ok(cast.has(id),id)
 }
 for(const [id,row] of Object.entries(mates)){
  assert.ok(row.length===3 && row.every(Boolean),id)
  assert.ok(existsSync('public/art/'+id+'.webp'),id)
 }
})
test('Each fruit has a unique study, technique, limitation and story location',()=>{
 assert.ok(fruits.length>=50)
 const ids=new Set(fruits.map(f=>f[0]))
 assert.equal(ids.size,fruits.length)
 assert.equal(specimens.length,ids.size)
 assert.deepEqual(new Set(specimens.map(s=>s[0])),ids)
 for(const id of ids){
  const [move,limit,place,users]=fruitNotes[id]
  assert.ok(move && limit && places.some(p=>p[0]===place),place)
  assert.ok(users.length,id)
  for(const key of users)assert.ok(cast.has(key),key)
 }
 for(const [id,,,,,,power] of people)if(power)assert.ok(fruitNotes[power][3].includes(id),id)
 assert.deepEqual(fruitNotes[35][3],['newgate','teach'])
 assert.deepEqual(fruitNotes[82][3],['ace','sabo'])
})
