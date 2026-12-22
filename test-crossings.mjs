import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js'
import {centralPassage,currentExit} from './access.js'
import {Service} from './service.js'

const load=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const network=assemble(load('track'),load('styles'),load('access'))
const shapes=load('shapes'),audio={door(){},announce(){}}
const expected=new Set('A02 A03 A08 A09 A10 A11 A12 A13 A14 A15 A16 A17 A18 B09 B10'.split(' '))
const ids=new Set()
let mouths=0,probes=0,trains=0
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
  const u=new Service(r,index,false,audio),w=u.walker
  for(const g of s.gates){
   const far=s.farGates.find(e=>e.i===g.i)
   assert(far&&far.z===g.z&&far.span===g.span,id)
   if(g.lift){assert(s.back+g.end<half,id); continue}
   assert(g.cross&&far.cross&&!g.rise&&!far.rise,id)
   assert(Math.abs(s.back+g.end-half)<1e-6,id)
   assert(Math.abs(s.back+far.end-half)<1e-6,id)
   mouths++
   // Aim between the cones, then push diagonally into each jamb.
   for(const across of [-.49,-.44,-.35,-.18,0,.18,.35,.44,.49]){
    w.x=s.side*2.35;w.z=g.z+g.span*across
    for(let n=0;n<150;n++)w.step(u,s.side*.05,0)
    if(Math.abs(across)===.49){
     assert(!currentExit(u)&&s.side*w.x<s.back,id)
     continue
    }
    assert.equal(currentExit(u),g,id)
    assert(Math.abs(w.x*s.side-half+.29)<1e-6,id)
    for(const dir of [-1,1])for(let n=0;n<180;n++){
     w.step(u,s.side*.03,dir*.037)
     assert(w.x*s.side<half-.28&&Math.abs(w.z-g.z)<g.span/2-.28,id)
    }
    assert.equal(u.camera().y,2.58,id)
    for(let n=0;n<110;n++)w.step(u,-s.side*.05,0)
    assert(!currentExit(u)&&u.onPlatform,id)
    probes++
   }
  }
  // Cover two cycles without boarding. A reset is safe only offstage.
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
console.log({stations:ids.size,mouths,probes,trains})
