import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'
import {drawCab} from './cab.js?v=pulizia'

const data=name=>JSON.parse(readFileSync(name+'.json'))
const network=assemble(data('track'),data('styles'),data('access')),shapes=data('shapes')
// Capture the real mesh submissions. Drawing the instrument artwork needs
// the canvas API, but the pixel data are irrelevant to the pose checks.
const paint=new Proxy({}, {get:()=>()=>paint})
globalThis.document={createElement:()=>({getContext:()=>paint})}
const renderer={draw(mesh,loc){this.mesh=mesh;this.loc=loc}}
function render(u){
 renderer.cam=u.camera()
 drawCab(renderer,u)
 const panel=[...renderer.mesh.batches.keys()].find(t=>t?.revision)
 assert(panel)
 const face=renderer.mesh.batches.get(panel)
 assert(face[2]>0 && face[1]<0 && face[0]<0 && face[3]>0)
 return {mesh:renderer.mesh,loc:renderer.loc,revision:panel.revision}
}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const route=new Route(network,shapes,line,reverse)
 const u=new Service(route,0,true,{announce(){},door(){}})
 for(const distance of [0,340,1435]){
  u.s=distance;u.pan=0;u.tilt=0;u.zoom=1
  const front=render(u)
  assert.equal(front.loc.yaw,renderer.cam.yaw)
  const {x,y,z}=renderer.cam
  assert.deepEqual(front.loc,{x,y,z,yaw:renderer.cam.yaw})
  for(const pan of [-1.4,.31,Math.PI,4*Math.PI]){
   u.pan=pan;u.tilt=-.32;u.zoom=1.28
   const other=render(u)
   assert.equal(other.mesh,front.mesh)
   assert.deepEqual(other.loc,front.loc)
   assert.equal(other.revision,front.revision)
   assert.equal(renderer.cam.yaw,front.loc.yaw+pan)
  }
  u.v=5;u.power=.5;u.door=0
  assert(render(u).revision>front.revision)
  u.v=u.power=0
  u.door=1
 }
}
console.log('Cab pose and live gauges verified in both directions on A, B and B1')
