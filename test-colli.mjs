import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=colli'
import {World} from './world.js?v=colli'
import {Train} from './train.js?v=colli'

// Exercise the actual mesh builder and visibility checks without WebGL.
const ctx=new Proxy({getImageData:()=>({data:[]}),measureText:()=>({width:50})},{get:(t,k)=>t[k]??(()=>ctx)})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const data=name=>JSON.parse(readFileSync(name+'.json'))
const network=assemble(data('track'),data('styles'),data('access')),shapes=data('shapes')
let sections=0,cars=0
for(const reverse of [false,true]){
 const r=new Route(network,shapes,'A',reverse)
 const station=r.stops.find(s=>s.code==='A19')
 const world=new World(r),train=new Train(r,world.a)
 for(const sign of [-1,1]){
  const mouth=station.s+sign*r.half
  const bore=world.sections.filter(k=>sign*(k.mid-mouth)>0&&sign*(k.mid-mouth)<60)
  assert(bore.length>=5)
  for(const k of bore){
   const m=world.build(k),p=r.pos(k.mid,r.separation(k.mid))
   const a=Math.sin(p.yaw),b=Math.cos(p.yaw)
   // Project every quad onto the local cross-section of the return
   // track. Require a track bed below and a clear carriage envelope.
   let bed=false
   for(const [texture,buf] of m.batches)for(let i=0;i<buf.length;i+=17){
    let lo=Infinity,hi=-Infinity,bottom=Infinity,top=-Infinity
    for(let n=i;n<i+12;n+=3){
     const x=(buf[n]-p.x)*b-(buf[n+2]-p.z)*a,y=buf[n+1]
     lo=Math.min(lo,x);hi=Math.max(hi,x)
     bottom=Math.min(bottom,y);top=Math.max(top,y)
    }
    if(texture===world.a.bed&&lo<0&&hi>0)bed=true
    assert(top<.5||bottom>3.9||lo>1.45||hi< -1.45,'Obstruction at '+k.mid)
   }
   assert(bed,'Missing return rails at '+k.mid)
   sections++
  }
  // Follow the leading or trailing cab even after its centre crosses
  // the platform end. A car extends another nine metres past its centre.
  const cam=r.pos(mouth-sign*15,r.separation(mouth),2.58)
  cam.s=station.s
  for(const depth of [-8,0,6,12,25,48,60]){
   const d=mouth+sign*depth,expected=r.pos(d,r.separation(d))
   let cab
   const g={cam,rx:1,ry:1,ca:sign*Math.cos(cam.yaw),sa:sign*Math.sin(cam.yaw),cb:1,sb:0,
    draw(mesh,p){if(mesh===train.opposite&&Math.hypot(p.x-expected.x,p.z-expected.z)<.01)cab=p}}
   train.drawOpposite(g,station.s,d+sign*45)
   assert(cab,'Car vanished at '+d)
   for(const end of [-9,9]){
    const q=r.pos(d+end,r.separation(d+end))
    const offset=(q.x-cab.x)*Math.cos(cab.yaw)-(q.z-cab.z)*Math.sin(cab.yaw)
    assert(Math.abs(offset)<.3,'Car off rail at '+d)
   }
   cars++
  }
 }
}
console.log({sections,cars})
