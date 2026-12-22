import assert from 'node:assert/strict'
import fs from 'node:fs'
import {assemble,Route} from './route.js'
import {Service} from './service.js'
import {riders} from './passengers.js'
import {activityFor,gesture} from './azioni.js'
import {shirts,shirtNumber} from './maglie.js'
import {duration,playing,verseAt} from './rhythm.js'

const load=name=>JSON.parse(fs.readFileSync(name+'.json'))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const counts={},prints=Array(10).fill(0)
let total=0,aboard=0,tees=0
const passPoses=new Set()
assert.equal(shirts.length,10)
assert.equal(new Set(shirts.map(s=>s.text)).size,10)
function inspect(r,train){
 const action=r.activity||activityFor(r.k,r.seated)
 counts[action]=(counts[action]||0)+1
 if(action==='pass')passPoses.add(!!r.seated)
 if(action==='sleep')assert(r.seated)
 if(r.side){
  const partner=train.find(p=>p!==r&&p.sync===r.sync)
  assert(r.seated&&partner.seated&&partner.activity===action)
  assert.equal(partner.x,r.x)
  assert.equal(partner.side,-r.side)
  const dz=partner.z-r.z
  assert(Math.abs(Math.abs(dz)-.566)<1e-6&&dz*Math.sin(r.yaw)*r.side<0)
  if(action==='chat')assert.equal(gesture(action,r.sync,r.side,2)+gesture(action,r.sync,-r.side,2),1)
 }
 const shirt=shirtNumber(r.k)
 if(shirt>=0)prints[shirt]++
 if(train){aboard++;if(shirt>=0)tees++}
 total++
}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const route=new Route(network,shapes,line,reverse)
 for(const other of [false,true])for(let car=0;car<6;car++){
  const train=riders(route,car,other)
  for(const r of train)inspect(r,train)
 }
 for(let i=0;i<route.stops.length;i++){
  const {walker}=new Service(route,i,false,{door(){},announce(){}})
  for(const r of walker.blocks)if(r.kind==='person')inspect(r)
 }
}
const printed=prints.reduce((a,b)=>a+b)
console.log({counts,prints,total,printed,aboard,tees})
assert(Math.abs(printed/total-.4)<.02)
assert(Math.abs(tees/aboard-.4)<.04)
assert(prints.every(n=>n>0))
assert.equal(passPoses.size,2)
for(const name of ['rest','phone','paper','book','beer','sleep','chat','couple','pass','music','fan','watch']){
 assert(counts[name]>0,name)
 if(name==='rest')continue
 const samples=Array.from({length:300},(_,i)=>gesture(name,53,1,i/24))
 assert(new Set(samples).size>=12,name)
}
for(let t=0;t<duration;t+=.25)assert.deepEqual(playing(t),playing(t+duration))
assert.equal(new Set(Array.from({length:8},(_,i)=>verseAt(i*4))).size,8)
assert.equal(verseAt(0),verseAt(duration))
