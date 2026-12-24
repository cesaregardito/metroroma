import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Service} from './service.js?v=rose'
import {Achievements} from './traguardi.js?v=roma'
import {assemble,Route} from './route.js?v=binari'
import {carCount,carCenter,lastCar,concertCar} from './carriage.js?v=pulizia'
import {roseDraw} from './rose.js?v=rose'
import {riders,drawRiders,drawPassenger} from './passengers.js?v=rose'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const net=assemble(load('track'),load('styles'),load('access'))
assert.equal(roseDraw(()=>0),0)
assert.equal(roseDraw(()=>.49),.98)
assert.equal(roseDraw(()=>.5),null)
assert.equal(Array.from({length:3000},(_,i)=>roseDraw(()=>i/3000)).filter(v=>v!=null).length,1500)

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

// Use the real boarding camera, including B towards Rebibbia. The
// rare guest keeps his usual close-up when the two appear together.
function checkView(u){
 const route=u.r,j=u.walker.car
 const cam=u.camera(),{yaw,pitch}=cam
 const g={cam,sa:Math.sin(yaw),ca:Math.cos(yaw),sb:Math.sin(pitch),cb:Math.cos(pitch),rx:.57,ry:.60,draw(){}}
 drawRiders(g,route,j,route.pos(u.s+carCenter(j)),1)
 const book=new Achievements(net,null)
 book.look(u,g)
 assert.equal(book.byId.get('rose').count,1)
}

let trips=0,sightings=0,offers=0
const shapes=load('shapes'),silent={door(){},announce(){}}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const base=new Route(net,shapes,line,reverse)
 for(const concert of [false,true])for(const totti of [false,true]){
  const observed=new Set()
  for(let i=0;i<30;i++){
   const route=Object.assign(Object.create(base),{concert,totti,roses:roseDraw(()=>i/30)})
   const load=other=>Array.from({length:carCount},(_,j)=>riders(route,j,other)).flat()
   assert(!load(true).some(p=>p.activity==='roses'))
   const adults=load(false),sellers=adults.filter(p=>p.activity==='roses')
   assert.equal(sellers.length,i<15?1:0)
   assert.equal(adults.filter(p=>p.totti).length,+totti)
   assert.equal(adults.filter(p=>p.child).length,Math.round(adults.length/5))
   trips++
   if(i===0&&totti)look(route,concertCar,adults.find(p=>p.totti),'near')
   const p=sellers[0]
   if(!p||observed.has(p.k))continue
   observed.add(p.k)
   assert(!p.child&&!p.totti&&!p.seated)
   const u=new Service(route,0,false,silent),w=u.walker
   u.enter()
   const j=w.car
   assert.equal(j,concert||totti?concertCar:0)
   assert.equal(u.seller,p)
   assert(riders(route,j).includes(p))
   for(const mode of ['near','away','distant','outside','adjacent'])look(route,j,p,mode)
   if(!totti)checkView(u)
   sightings++
   // Run a full circuit, including turns at both ends and a pass
   // alongside the stationary player. Check the hand points at a rider.
   const seen=new Set(),x=w.x,z=w.z
   let forward=false,backward=false
   for(let n=0;n<1000;n++){
    const prev=p.z
    u.update(.05)
    assert(Math.abs(p.z-prev)<=.04&&Math.abs(p.z)<5.2)
    assert(w.x===x&&w.z===z&&Math.hypot(w.x-p.x,w.z-p.z)>=.50)
    if(prev!==p.z){
     assert((p.pace>0||p.pause===0)&&p.offer===0&&(prev-p.z)*Math.cos(p.yaw)>0)
     if(p.z>prev)forward=true
     else backward=true
    }
    if(p.offer===1){
     assert.equal(p.pace,0)
     assert(Math.sin(p.yaw)*p.x<0)
     assert(riders(route,j).some(q=>q.seated&&q.x*p.x>0&&Math.abs(p.z-q.z)<.2))
     seen.add(p.z)
    }
   }
   assert(forward&&backward&&seen.size===3)
   offers+=seen.size
   if(!totti&&i===0){
    // Board at different points in the seller's circuit after a wait.
    const late=new Service(Object.assign(Object.create(base),{concert,roses:0}),0,false,silent)
    for(let n=0;n<40;n++){
     for(let step=0;step<10;step++)late.update(.1)
     late.enter()
     assert(late.onBoard)
     checkView(late)
     late.stepOff()
    }
   }
  }
 }
}

// No pushing, even when the train runs at 8x. Moving to the other side
// lets the seller resume without jumping ahead to catch up.
const route=new Route(net,shapes,'B',true)
route.roses=0
const u=new Service(route,0,false,silent),w=u.walker,p=u.seller
u.enter()
w.x=p.x;w.z=p.z+1.5
const start=p.z
u.holds=true
for(let n=0;n<120;n++)u.update(.8,.1)
assert.equal(w.z,start+1.5)
assert(Math.abs(w.z-p.z-.63)<.001&&p.pace===0)
for(let n=0;n<11;n++)w.step(u,-Math.sign(p.x)*.05,0)
for(let n=0;n<30;n++)u.update(.8,.1)
assert(p.z>w.z)
for(let n=0;n<40;n++)w.step(u,0,.05)
assert(w.z>p.z)
u.stepOff();u.enter()
assert.equal(u.seller,p)

// Count both moving legs and the torso, comparing against another walker.
function mesh(activity,z,offer=0,stride=0,pace=0){
 const vertices=[]
 const g={cam:{x:0,y:1,z:0},ca:1,sa:0,cb:1,sb:0,rx:1,ry:1,draw:m=>{
  vertices.push(...m.batches.get(null))
 }}
 drawPassenger(g,{x:0,y:0,z,yaw:0},18466,false,1,{activity,offer,stride,pace})
 assert(vertices.every(Number.isFinite))
 return vertices
}
const near=mesh('roses',2),far=mesh('roses',13)
const extra=(near.length-mesh('walk',2).length)/17
console.log({trips,sightings,offers,extra,far:far.length/17})
assert(extra>0&&extra<450)
assert(far.length/17<170)
assert.notDeepEqual(near,mesh('roses',2,1))
assert.notDeepEqual(mesh('roses',2,0,0,1),mesh('roses',2,0,.33,1))
