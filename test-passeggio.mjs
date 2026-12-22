import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'
import {moveWalkers} from './banchina.js?v=pulizia'
import {platformLayout} from './walking.js?v=pulizia'
import {riders} from './passengers.js?v=pulizia'
import {shirts} from './maglie.js?v=pulizia'

const data=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const network=assemble(data('track'),data('styles'),data('access')),shapes=data('shapes')
let platforms=0,people=0,moving=0,seated=0,minGap=Infinity,checks=0
assert.equal(shirts[4].text,'SCENDE? CE PROVO!')
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const route=new Route(network,shapes,line,reverse)
 const aboard=Array.from({length:12},(_,i)=>riders(route,i%6,i>=6)).flat()
 assert(aboard.every(p=>!p.track&&p.activity!=='walk'))
 const saved=JSON.stringify(aboard)
 for(const [index,s] of route.stops.entries()){
  const u=new Service(route,index,false,{}),w=u.walker
  for(const other of s.layout==='stacked'?[false]:[false,true]){
   const {bays,walkers}=platformLayout(route,s,other)
   const fixed=bays.flatMap((bay,i)=>bay.map(p=>({...p,z:p.z+i*10-route.half})))
   const waiting=fixed.filter(p=>p.kind==='person'),total=waiting.length+walkers.length
   assert.equal(walkers.length,Math.round(total/5))
   platforms++;people+=total;moving+=walkers.length;seated+=waiting.filter(p=>p.seated).length
   const edge=other?route.separation(s.s):0,side=other?-s.side:s.side
   for(const p of walkers){
    assert(!p.seated&&p.activity==='walk'&&p.track.length>7)
    assert((p.x-edge)*side>2.5&&Math.abs(p.z)<55)
    if(!other||s.layout==='island')assert(w.blocks.includes(p))
    // Test the whole swept path, not just snapshots of the trajectory.
    for(const obj of fixed){
     const x=Math.max(0,Math.abs(p.x-obj.x)-obj.w/2)
     const z=Math.max(0,p.track.min-obj.z-obj.depth/2,obj.z-obj.depth/2-p.track.min-p.track.length)
     minGap=Math.min(minGap,Math.hypot(x,z))
    }
   }
   for(let j=1;j<walkers.length;j++){
    const a=walkers[j-1].track,b=walkers[j].track
    assert(b.min-a.min-a.length>=1.99)
   }
   const seen=walkers.map(p=>({p,low:p.z,high:p.z,last:p.z,turns:0}))
   for(let i=1;i<=800;i++){
    moveWalkers(walkers,i*.1)
    for(const a of seen){
     const p=a.p,d=p.z-a.last
     assert(Math.abs(d)<.15&&p.stride>=0&&p.stride<1&&p.pace>=0&&p.pace<=1)
     if(Math.abs(d)>.002)assert(-Math.cos(p.yaw)*d>0)
     if(p.pace===0)a.turns++
     a.high=Math.max(p.z,a.high);a.low=Math.min(p.z,a.low);a.last=p.z
     checks++
    }
   }
   for(const a of seen){
    assert(a.turns>=2&&Math.abs(a.high-a.low-a.p.track.length)<.001)
   }
   // A stationary player cannot get pushed along or into the train.
   const p=walkers[0],mid=p.track.min+p.track.length/2
   const player={x:p.x,z:mid}
   moveWalkers([p],0)
   let t=0
   while(t<60&&!(p.z<mid-2&&p.z>=mid-2.2&&Math.cos(p.yaw)<0))moveWalkers([p],t+=.1)
   assert(t<60)
   for(let j=0;j<64;j++)moveWalkers([p],t+=.13,player)
   assert(player.x===p.x&&player.z===mid&&mid-p.z>=.61&&mid-p.z<.64&&p.pace<.01)
   for(let j=0;j<13;j++)moveWalkers([p],t+=.1)
   assert(p.z>mid)
  }
 }
 assert.equal(JSON.stringify(aboard),saved)
}
console.log({platforms,people,moving,seated,minGap,checks})
assert(Math.abs(moving/people-.2)<.01&&minGap>.4)
