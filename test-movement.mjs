import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'

const load=name=>JSON.parse(readFileSync(name+'.json'))
const network=assemble(load('track'),load('styles'),load('access'))
const shapes=load('shapes'),silent={announce(){},door(){}}
let jumps=0,barriers=0
function standingJump(u){
 const initial=u.camera(),wasPlatform=u.onPlatform
 assert(u.onFoot&&!u.walker.airborne)
 u.space()
 u.update(.15)
 const ascent=u.camera().y
 assert(ascent>initial.y+.16&&ascent<initial.y+.34)
 // Pressing a second time in the air cannot reset the arc.
 u.space()
 u.update(.22)
 assert(u.camera().y>=initial.y&&u.camera().y<initial.y+.34)
 u.update(.16)
 assert(!u.walker.airborne)
 assert.equal(u.onPlatform,wasPlatform)
 assert.equal(u.state,'dwell')
 assert.deepEqual(u.camera(),initial)
 jumps++
}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(network,shapes,line,reverse)
 for(const [index,s] of r.stops.entries()){
  const u=new Service(r,index,false,silent),w=u.walker
  w.x=s.side*1.77;w.z=11;w.bearing=-s.side*Math.PI/2
  standingJump(u)
  u.select('car');u.space();u.update(1)
  assert(u.previewing&&!w.airborne&&u.onPlatform)
  u.select('platform')
  if(!u.next)continue
  // Both halves of a doorway and the inside of a carriage.
  for(const distance of [1.65,1.23,.99]){
   for(let i=0;i<20&&Math.abs(w.x)>distance;i++)w.step(u,-s.side*.04,0)
   assert.equal(u.inDoor,distance>1)
   standingJump(u)
  }
  assert(u.onBoard)
  u.stepOff()
  // A sprint against the body of the train cannot bypass the platform edge.
  w.x=s.side*2;w.z=9;w.bearing=-s.side*Math.PI/2
  u.space()
  for(let n=0;n<6;n++){w.move(u,0,1,.13,true);u.update(.13)}
  assert(u.onPlatform&&!u.inDoor&&s.side*w.x>=1.77)
  for(const g of s.gates.filter(g=>g.cross)){
   w.x=s.side*2;w.z=g.z;w.bearing=s.side*Math.PI/2
   for(let n=0;n<12;n++){
    if(n===6)u.space()
    w.move(u,0,1,.13,true);u.update(.13)
    const farWall=r.separation(s.s)-s.back-s.access.pier
    assert(w.x*s.side<=farWall-.289&&u.onPlatform)
   }
   barriers++
  }
 }
 const start=new Service(r,0,false,silent)
 const w=start.walker
 // The clock speed does not affect a passenger's jump.
 start.space();start.update(4*.2,.2)
 assert(w.airborne&&w.height>.3)
 start.update(4*.4,.4)
 assert(!w.airborne)
 for(const platform of [true,false]){
  if(!platform)start.enter()
  const walkSpeed=platform?3.8:2.35
  w.x=platform?start.at.side*1.99:0;w.z=0;w.bearing=0
  for(let i=0;i<25;i++)w.move(start,0,1,.01)
  assert.equal(w.speed,walkSpeed)
  const z=w.z
  for(let i=0;i<25;i++)w.move(start,0,1,.01,true)
  assert(w.z-z>walkSpeed*.25*1.35)
  w.move(start,0,1,.01,false)
  assert.equal(w.speed,walkSpeed)
  w.move(start,0,0,.01,true)
  assert.equal(w.speed,0)
 }
 const driver=new Service(r,0,true,silent)
 driver.space()
 assert.equal(driver.state,'closing')
 assert(!driver.walker.airborne)
}
console.log({jumps,barriers})
