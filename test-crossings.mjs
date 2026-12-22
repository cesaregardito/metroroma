import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {centralPassage,currentExit,landingView} from './access.js?v=pulizia'
import {Service} from './service.js?v=pulizia'
import {drawEscalator} from './architecture.js?v=pulizia'

const load=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const network=assemble(load('track'),load('styles'),load('access'))
const shapes=load('shapes'),audio={door(){},announce(){}}
const expected=new Set('A02 A03 A08 A09 A10 A11 A12 A13 A14 A15 A16 A17 A18 B09 B10'.split(' '))
const ids=new Set()
let mouths=0,probes=0,trains=0,connections=0,flights=0
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(network,shapes,line,reverse)
 for(const [index,s] of r.stops.entries()){
  const id=line+' '+s.code+' '+reverse
  assert.equal(s.layout==='split',expected.has(s.code),id)
  if(!expected.has(s.code)){
   assert.equal(centralPassage(s),undefined,id)
   if(s.code==='B20')assert.equal(s.layout,'side')
   if(s.code==='A19')assert.equal(s.layout,'island')
   continue
  }
  ids.add(s.code)
  assert(centralPassage(s),id)
  const half=r.separation(s.s)/2
  const limit=2*half-s.back-s.access.pier
  const u=new Service(r,index,false,audio),w=u.walker
  const view=landingView(s,centralPassage(s))
  assert(view&&view.x*s.side>s.back&&view.x*s.side<limit,id)
  assert.equal(s.access.landings.length,s.code==='A08'?3:2,id)
  for(const g of s.gates){
   const far=s.farGates.find(e=>e.i===g.i)
   assert(far&&far.z===g.z&&far.span===g.span,id)
   if(g.lift){assert(s.back+g.end<half,id); continue}
   assert(g.cross&&far.cross&&!g.rise&&!far.rise,id)
   assert(Math.abs(s.back+g.end-limit)<1e-6,id)
   assert(Math.abs(s.back+far.end-limit)<1e-6,id)
   assert.deepEqual(g.ends,far.ends,id)
   assert(Math.abs(half-s.back-g.pier-s.access.aisle/2)<1e-6,id)
   for(const e of g.ends){
    if(e.flight){
     assert(e.run>=5&&Number.isFinite(e.run),id)
     if(s.code==='A02')assert.equal(e.flight,'fixed')
     if(line!=='A')assert.equal(e.flight,'bank')
     flights++
    }
    if(!e.join)continue
    const next=s.gates.find(k=>k.z===g.z+10*e.dir)
    assert(next?.cross&&next.minZ===g.minZ&&next.maxZ===g.maxZ,id)
    w.x=s.side*half;w.z=g.z
    for(let n=0;n<100;n++)w.step(u,0,e.dir*.05)
    // At the pier one cannot walk straight through the wall.
    for(let n=0;n<80;n++)w.step(u,-s.side*.05,0)
    assert(Math.abs(w.x*s.side-s.back-g.pier-.29)<1e-6,id)
    for(let n=0;n<100;n++)w.step(u,0,e.dir*.05)
    assert.equal(currentExit(u),next,id)
    for(let n=0;n<80;n++)w.step(u,-s.side*.05,0)
    assert(!currentExit(u)&&u.onPlatform,id)
    connections++
   }
   mouths++
   // Aim between the cones, then push diagonally into each jamb.
   for(const across of [-.49,-.44,-.35,-.18,0,.18,.35,.44,.49]){
    w.x=s.side*2.35;w.z=g.z+g.span*across
    for(let n=0;n<270;n++)w.step(u,s.side*.05,0)
    if(Math.abs(across)*g.span>=g.span/2-.23){
     assert(!currentExit(u)&&s.side*w.x<s.back,id)
     continue
    }
    assert.equal(currentExit(u),g,id)
    assert(Math.abs(w.x*s.side-limit+.29)<1e-6,id)
    for(const dir of [-1,1]){
     w.z=g.z
     for(let n=0;n<720;n++){
      if(n===60)u.space()
      w.step(u,s.side*.03,dir*.037);u.update(.012)
      assert(w.x*s.side<limit-.28&&w.z>g.minZ+.28&&w.z<g.maxZ-.28,id)
     }
     assert(Math.abs(w.z-(dir<0?g.minZ+.29:g.maxZ-.29))<1e-6,id)
    }
    w.z=g.z
    assert.equal(u.camera().y,2.58,id)
    for(let n=0;n<200;n++)w.step(u,-s.side*.05,0)
    assert(!currentExit(u)&&u.onPlatform,id)
    probes++
   }
  }
  // Cover two cycles without boarding. A reset is safe only offstage.
  u.farTime=7;u.traffic(0)
  const gate=centralPassage(s)
  w.x=s.side*(half-.29);w.z=gate.z
  const before=u.camera()
  let open=false,stops=0,wraps=0
  for(let n=0;n<880;n++){
   const prev=u.opposite-s.s
   u.update(.1)
   const pos=u.opposite-s.s
   if(pos>prev+1e-6){
    assert(prev< -r.half-55&&pos>r.half+55,id)
    wraps++
   }else assert(prev-pos<1.301,id)
   if(u.farDoor>0)assert(Math.abs(pos)<1e-6&&u.farSpeed===0,id)
   if(u.farDoor===1&&!open){stops++;open=true}
   if(u.farDoor===0)open=false
   assert.equal(u.s,s.s,id)
   assert(u.onPlatform&&u.farStop===s&&u.state==='dwell'&&u.door===1,id)
  }
  assert.deepEqual(u.camera(),before,id)
  assert.equal(stops,2,id);assert.equal(wraps,2,id)
  trains+=stops
 }
}
assert.deepEqual(ids,expected)
assert(connections>0&&flights>0)
// Treads move along the slope and remain within both landings.
for(const rise of [3.24,-3.24])for(const reverse of [false,true]){
 const f={w:.85,run:6.48,rise,reverse},poses=[]
 for(const time of [0,.15,.23]){
  drawEscalator({draw:m=>poses.push(m.batches.get(null))},f,time)
  const vertices=poses.at(-1)
  for(let i=0;i<vertices.length;i+=17)for(let j=i;j<i+12;j+=3){
   assert(vertices[j+2]>=0&&vertices[j+2]<f.run+.001)
   assert(vertices[j+1]>=Math.min(0,rise)-.01&&vertices[j+1]<=Math.max(0,rise)+.01)
  }
 }
 assert.notEqual(poses[1][1],poses[2][1])
}
console.log({stations:ids.size,mouths,connections,flights,probes,trains})
