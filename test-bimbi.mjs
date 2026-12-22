import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {platformLayout} from './walking.js?v=pulizia'
import {riders} from './passengers.js?v=pulizia'
import {moveWalkers} from './banchina.js?v=pulizia'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const doors=[-6,-2,2,6]
const platformDoors=[-45,-27,-9,9,27,45].flatMap(x=>doors.map(z=>x+z))
let trains=0,platforms=0,onBoard=0,onPlatform=0,walking=0,girls=0

function families(adults,label){
 const parents=adults.filter(p=>p.child)
 assert.equal(parents.length,Math.round(adults.length/5),label)
 assert.equal(new Set(parents.map(p=>p.child)).size,parents.length,label)
 for(const p of parents){
  const c=p.child
  assert(!p.totti&&c.kind==='child'&&!c.child,label)
  assert([c.k,c.x,c.z,c.yaw,c.w,c.depth].every(Number.isFinite),label)
  assert(c.w>0&&c.depth>0&&typeof c.girl==='boolean',label)
  assert.equal(c.activity,p.activity==='walk'?'walk':'rest',label)
  assert(gap(c,p)>.35&&gap(c,p)<1,label)
  if(c.girl)girls++
 }
 return parents.length
}

function checkTrain(route,other){
 const cars=Array.from({length:6},(_,j)=>riders(route,j,other))
 const label=[route.line,route.reverse,other,route.totti].join('/')
 onBoard+=families(cars.flat(),label)
 trains++
 for(const [j,car] of cars.entries()){
  const passengers=car.concat(car.filter(p=>p.child).map(p=>p.child))
  for(const p of car)if(p.child){
   const c=p.child
   assert(c.activity==='rest'&&c.seated===!!p.seated,label)
   assert(doors.every(z=>Math.abs(z-c.z)>1)&&Math.abs(c.x)>.7,label)
   assert(passengers.every(q=>q===c||gap(q,c)>.44),label)
   if(c.seated){
    // The rear car is mirrored. Seat zero at each window has a handrail.
    const z=j===5?-c.z:c.z,centre=4*Math.round(z/4)
    assert(Math.abs(centre)<=4&&[1,2,3].some(n=>Math.abs(z-centre+.85-n*.566)<.001),label)
    assert(c.x===p.x&&Math.abs(gap(c,p)-.566)<.001,label)
   }else{
    assert(Math.abs(c.z)<8.46&&!(j===0&&c.z>7.25||j===5&&c.z< -7.25),label)
    if(!other&&j===2)assert(gap(c,{x:.805,z:-7.88})>.6,label)
   }
  }
 }
}

function checkPlatform(route,s,other){
 const label=[route.line,route.reverse,s.code,other].join('/')
 const {bays,walkers}=platformLayout(route,s,other)
 const side=other?-s.side:s.side,origin=other?route.separation(s.s):0
 const gates=other&&s.layout!=='island'?s.farGates:s.gates
 const fixed=bays.flat().filter(p=>p.kind==='person')
 onPlatform+=families([...fixed,...walkers],label)
 platforms++
 // Bay-local positions must be converted to platform metres. Walkers
 // already use that frame, and are free to cross a doorway temporarily.
 const bystanders=bays.flatMap((bay,i)=>bay.filter(p=>p.kind==='person')
  .flatMap(p=>p.child?[p,p.child]:[p])
  .map(p=>({...p,z:p.z+10*i-route.half})))
 for(const c of bystanders)if(c.kind==='child'){
  const {z}=c
  assert(bystanders.every(q=>q===c||gap(q,c)>.35),label)
  assert((c.x-origin)*side>2.42&&Math.abs(z)<route.half,label)
  assert(gates.every(g=>Math.abs(g.z-z)>g.span/2),label)
  if(!c.seated)assert(platformDoors.every(door=>Math.abs(z-door)>.65),label)
 }
 for(const p of walkers)if(p.child){
  walking++
  const c=p.child
  let forward=false,back=false
  // Follow a complete round trip, including deceleration and both turns.
  for(let t=.2;t<2*(p.track.leg+p.track.turn)+.4;t+=.2){
   const z=p.z,cz=c.z
   moveWalkers([p],t)
   const adult=p.z-z,child=c.z-cz
   assert(!c.seated&&gap(p,c)>.35&&gap(p,c)<1,label)
   assert((c.x-origin)*side>2.42&&Math.abs(c.z)<route.half,label)
   assert(Number.isFinite(c.stride)&&Number.isFinite(c.pace),label)
   assert(Math.abs(adult-child)<.05&&Math.cos(p.yaw-c.yaw)>.9,label)
   if(p.pace===0)assert(c.pace<.05,label)
   if(Math.abs(adult)>.15){
    assert(child*adult>0&&c.pace>0,label)
    if(child>0)forward=true
    else back=true
   }
  }
  assert(forward&&back,label)
  // Block just the child's side. The two must stop together even if the
  // adult's own path is clear, then resume without a catch-up jump.
  const mid=p.track.min+p.track.length/2
  const player={x:c.x+side*.24,z:mid}
  moveWalkers([p],0)
  let t=0
  while(t<60&&!(p.z<mid-2&&p.z>=mid-2.2&&Math.cos(p.yaw)<0))moveWalkers([p],t+=.1)
  assert(t<60&&Math.abs(player.x-p.x)>.61,label)
  for(let n=0;n<80;n++)moveWalkers([p],t+=.1,player)
  assert(p.pace<.01&&c.pace<.01&&mid-c.z>=.61&&mid-c.z<.64,label)
  for(let n=0;n<12;n++)moveWalkers([p],t+=.1)
  assert(c.z>mid&&c.z===p.z,label)
 }
}

for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 for(const guest of [false,true]){
  const route=new Route(network,shapes,line,reverse)
  route.totti=guest
  for(const other of [false,true])checkTrain(route,other)
  if(!guest)for(const s of route.stops)
   for(const other of s.layout==='stacked'?[false]:[false,true])checkPlatform(route,s,other)
 }
}
assert(walking>0&&walking<onPlatform&&girls>0&&girls<onBoard+onPlatform)
console.log({trains,platforms,onBoard,onPlatform,walking,girls})
