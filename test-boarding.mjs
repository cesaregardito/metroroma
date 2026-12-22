import assert from 'node:assert/strict'
import fs from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'

const load=name=>JSON.parse(fs.readFileSync(name+'.json'))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const silent={announce(){},door(){}}
const cameras=['outside','car','cab','front']
const body=u=>[u.index,u.s,u.walker.x,u.walker.z,u.walker.car,u.walker.bearing]
let previews=0,thresholds=0,exterior=0
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(network,shapes,line,reverse)
 for(const [index,stop] of r.stops.entries()){
  const u=new Service(r,index,false,silent),w=u.walker
  // A camera change and the skip shortcut must never count as boarding.
  w.x=stop.side*2.08;w.z=11;w.bearing=-stop.side*Math.PI/2
  u.pan=.18;u.tilt=.11;u.zoom=1.09
  const platform=body(u),look=u.camera()
  for(const view of cameras){
   u.select(view)
   assert(u.previewing&&!u.onFoot&&!u.onBoard&&!u.canSkip)
   assert.equal(u.soundView,'platform')
   const frame=u.camera()
   u.close();u.skip();u.update(25)
   assert.equal(u.state,'dwell');assert.equal(u.door,1)
   assert.deepEqual(body(u),platform);assert.deepEqual(u.camera(),frame)
   u.select('platform')
   assert(u.onFoot&&u.onPlatform);assert.deepEqual(u.camera(),look)
   previews++
  }
  if(!u.next)continue
  // Walk through a door of car 3. Stop on both sides of the gap.
  for(const target of [1.65,1.23]){
   for(let j=0;j<20&&Math.abs(w.x)>target;j++)w.step(u,-stop.side*.045,0)
   assert(u.inDoor&&!u.onBoard&&!u.canSkip)
   const threshold=body(u),view=u.view
   u.timer=6.99;u.select('outside');u.skip();u.close();u.update(14)
   assert.equal(u.view,view);assert.deepEqual(body(u),threshold)
   assert.equal(u.state,'dwell');assert.equal(u.door,1)
   thresholds++
  }
  for(let j=0;j<10;j++)w.step(u,-stop.side*.045,0)
  assert(u.onBoard&&u.canSkip&&w.car===2)
  u.holds=true
  const seat=body(u)
  for(const view of cameras){
   u.select(view);u.update(12)
   assert(u.holds&&u.onBoard&&u.state==='dwell')
   assert.deepEqual(body(u),seat)
  }
  u.select('car');u.holds=false;u.update(6.95)
  // Exit just before the countdown expires, then try changing views again.
  for(let j=0;j<28;j++){w.step(u,stop.side*.045,0);u.update(.001)}
  assert(u.onPlatform&&!u.inDoor)
  const off=body(u)
  u.select('outside');u.skip();u.update(18);u.select('platform')
  assert.deepEqual(body(u),off);assert.equal(u.state,'dwell')
  u.enter();assert(u.onBoard);u.select('outside');u.stepOff();u.update(18)
  assert(u.onPlatform&&u.view==='platform'&&u.s===stop.s)
  u.enter();u.select('outside');u.update(11)
  assert(u.s>stop.s&&u.state==='run')
  // An intentional exterior ride must not jump across the tracks at the portal.
  u.s=stop.s+r.half-60
  let prev=u.camera()
  for(let j=0;j<90;j++){
   u.s+=.05
   const c=u.camera(),center=r.pos(c.s)
   assert(Math.hypot(c.x-prev.x,c.z-prev.z)<.09,stop.code)
   assert(Math.hypot(c.x-center.x,c.z-center.z)<1.3,stop.code)
   prev=c
  }
  exterior++
 }
}
// A rider collision next to the end of the saloon must not make a new doorway.
const u=new Service(new Route(network,shapes,'A',false),0,false,silent)
u.enter()
const w=u.walker
w.x=-1.03;w.z=-6.85
for(let i=0;i<12;i++){
 const before=w.z
 w.step(u,0,-.05)
 assert(!u.inDoor&&Math.abs(w.x)<=1.03&&Math.abs(w.z-before)<.09)
}
console.log({previews,thresholds,exterior})
