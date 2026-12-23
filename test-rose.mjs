import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble} from './route.js?v=binari'
import {carCount,lastCar,concertCar} from './carriage.js?v=pulizia'
import {roseDraw} from './rose.js?v=roma'
import {riders,drawRiders,drawPassenger} from './passengers.js?v=edicola'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const net=assemble(load('track'),load('styles'),load('access'))
assert.equal(roseDraw(()=>0),0)
assert.equal(roseDraw(()=>1/3),null)
assert.equal(Array.from({length:3000},(_,i)=>roseDraw(()=>i/3000)).filter(v=>v!=null).length,1000)

// Inspect the real render path without requiring an HTML canvas.
const paint=new Proxy({measureText:()=>({width:50})},{get:(t,k)=>t[k]??(()=>paint)})
globalThis.document={createElement:()=>({getContext:()=>paint})}
globalThis.Path2D=class {}
function look(route,j,p,mode){
 const car={x:0,z:0,yaw:j===lastCar?Math.PI:0}
 const cam={x:mode==='outside'?Math.sign(p.x)*2.1:0,y:2.55,z:p.z-Math.sign(p.z)*.91}
 if(mode==='distant')cam.z=p.z-Math.sign(p.z)*4.5
 if(mode==='adjacent')cam.z=Math.sign(p.z)*10
 const yaw=Math.atan2(p.x-cam.x,p.z-cam.z)+(mode==='away'?Math.PI:0)
 const g={cam,sa:Math.sin(yaw),ca:Math.cos(yaw),cb:1,sb:0,rx:1,ry:.7,draw(){}}
 drawRiders(g,route,j,car,1)
 assert.equal(!!g[p.totti?'sawTen':'sawRoses'],mode==='near',mode)
}

let trips=0,sightings=0
const cars=new Set()
for(const line of ['A','B','B1'])for(const reverse of [false,true])for(const totti of [false,true]){
 const observed=new Set()
 for(let i=0;i<30;i++){
  const route={line,reverse,totti,len:net[line].at(-1).s,roses:roseDraw(()=>i/30)}
  const load=other=>Array.from({length:carCount},(_,j)=>riders(route,j,other)).flat()
  assert(!load(true).some(p=>p.activity==='roses'))
  const adults=load(false),sellers=adults.filter(p=>p.activity==='roses')
  assert.equal(sellers.length,i<10?1:0)
  assert.equal(adults.filter(p=>p.totti).length,+totti)
  assert.equal(adults.filter(p=>p.child).length,Math.round(adults.length/5))
  trips++
  if(i===0&&totti)look(route,concertCar,adults.find(p=>p.totti),'near')
  for(const p of sellers){
   assert(!p.child&&!p.totti&&!p.seated&&Math.abs(p.z)>7.5)
   assert(Math.abs(p.x)-p.w/2>.53)
   const j=Array.from({length:carCount},(_,n)=>n).find(n=>riders(route,n).includes(p))
   assert(j!==undefined&&!(j===concertCar&&p.z<0))
   if(observed.has(p.k))continue
   observed.add(p.k)
   cars.add(j)
   for(const mode of ['near','away','distant','outside','adjacent'])look(route,j,p,mode)
   sightings++
  }
 }
}
assert(cars.size>=4)

// Bound the cost of the bouquet and verify that the offering hand moves.
function mesh(activity,z,time){
 let model
 const g={peopleTime:time,cam:{x:0,y:1,z:0},ca:1,sa:0,cb:1,sb:0,rx:1,ry:1,draw:m=>{model=m}}
 drawPassenger(g,{x:0,y:0,z},18466,false,1,{activity})
 const vertices=model.batches.get(null)
 assert(vertices.every(Number.isFinite))
 return vertices
}
const near=mesh('roses',2,0),far=mesh('roses',13,0)
const extra=(near.length-mesh('rest',2,0).length)/17
assert(extra>0&&extra<450)
assert(far.length/17<150)
assert.notDeepEqual(near,mesh('roses',2,1.3))
console.log({trips,sightings,cars:cars.size,extra,far:far.length/17})
