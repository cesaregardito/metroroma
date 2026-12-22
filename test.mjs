import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const load=f=>JSON.parse(fs.readFileSync('./'+f+'.json'))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes'),gallery=load('gallery/index')
const audio={announce(){},door(){}}
for(let key of ['A','B','B1'])for(let rev of [false,true]){
 let r=new Route(network,shapes,key,rev),game=new Service(r,0,false,audio)
 for(let s of r.stops){
  if(gallery.find(a=>a.file==s.code+'.webp')?.name!==s.name)throw Error(s.name)
  if(!s.refs.length)throw Error('Missing reference')
  assert(fs.statSync('gallery/'+s.code+'.webp').size>1000)
  assert(Number.isFinite(r.pos(s.s).yaw))
 }
 assert.equal(r.boundaries.length,new Set(r.boundaries).size)
 game.enter()
 while(game.elapsed<3900&&!game.ended)game.update(.2)
 console.log(key,rev,game.at.name,game.performance.length,game.state,game.elapsed.toFixed(1),Math.max(...game.performance.map(s=>s.limit)).toFixed(2))
 assert(game.ended)
 assert.equal(game.performance.length,r.stops.length-1)
 assert(game.performance.every(stop=>stop.error<.1&&stop.limit===0))
 const u=new Service(r,0,true,audio)
 u.adjust(1)
 assert.equal(u.power,0)
 u.enter()
 u.update(2.2)
 u.adjust(1)
 u.update(10)
 assert(u.v>8&&u.door===0)
 u.skip()
 u.update(23)
 assert.equal(u.state,'missed')
 u.retry()
 u.assist=true
 u.update(30)
 assert.equal(u.index,1)
 assert.equal(u.at.code,r.stops[1].code)
}

// Walk every open passenger door in both directions. Check that the camera
// crosses the gap without jumping and the doors cannot close on the walker.
let passages=0
for(const key of ['A','B','B1'])for(const reverse of [false,true]){
 const route=new Route(network,shapes,key,reverse)
 for(let i=0;i<route.stops.length;i++){
  const u=new Service(route,i,false,audio),w=u.walker,side=u.at.side
  const {x,z}=w
  w.step(u,0,0)
  assert.equal(w.x,x);assert.equal(w.z,z)
  w.bearing=0
  for(let n=0;n<40;n++)w.move(u,0,1,.05)
  assert(w.z<=route.half-.5&&w.z>=z)
  w.x=side*2;w.z=0
  for(let n=0;n<10;n++)w.move(u,-side,0,.05)
  assert.equal(u.view,'platform')
  assert(Math.abs(w.x)>=1.77)
  if(u.ended)continue
  for(let car=0;car<6;car++)for(const dz of [-6,-2,2,6]){
   const platformZ=45-18*car+dz
   w.x=side*2.08;w.z=platformZ
   for(const direction of [-1,1]){
    for(let n=0;n<30;n++){
     const a=u.camera()
     w.step(u,side*direction*.04,0)
     const b=u.camera()
     assert(Math.hypot(a.x-b.x,a.z-b.z)<.06)
     assert(Math.cos(a.yaw-b.yaw)>.99999)
     if(u.inDoor){
      u.timer=8;u.update(.02)
      assert.equal(u.state,'dwell')
     }
    }
    assert.equal(u.view,direction===-1?'car':'platform')
    assert.equal(w.car,car)
    assert.equal(w.z,direction===-1?dz:platformZ)
   }
   passages++
  }
 }
}
console.log('Open doors tested in both directions:',passages)
