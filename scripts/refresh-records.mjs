// Refresh with node scripts/refresh-records.mjs after reviewing upstream changes.
import {writeFile} from 'node:fs/promises'
import {records} from '../src/records.js'
import {people} from '../src/data.js'
import {mates} from '../src/crews.js'
const revision='a1d047b038266f4953b2dc47d7e0295b7a05ad03'
const root='https://raw.githubusercontent.com/sujalgawas/odadle/'+revision+'/onepiecedle-db/exports/'
async function get(name){
 const res=await fetch(root+name+'.json')
 if(!res.ok)throw Error(name+' '+res.status)
 return res.json()
}
const [cast,groups]=await Promise.all([get('onepiecedle_characters'),get('organizations')])
const locals=[...people,...Object.entries(mates).map(([id,[name]])=>[id,name])]
const data=records(cast,groups,locals)
for(const name of ['people','crews']){
 await writeFile('public/'+name+'.json',JSON.stringify(data[name])+'\n')
 console.log(name,data[name].length)
}