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
