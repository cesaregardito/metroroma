import {lastCar,carCenter,nearestCar,nearestDoor,doorDistance,seatRows,concertCar,speaker} from './carriage.js?v=pulizia'
import {platformFamilies} from './famiglie.js?v=edicola'
import {platformWidth,gateObstacles,stationArea,isArcade,bayLength} from './access.js?v=pulizia'
import {clamp,rand} from './engine.js?v=pulizia'
import {riders} from './passengers.js?v=edicola'
import {makeWalkers} from './banchina.js?v=pulizia'
import {platformCats} from './gatti.js?v=roma'

// Metres in track coordinates. Each island is made from two back-to-back halves.
// The renderer and the collision model share the same furniture placements.
function fixtures(route,stop,i,d,seed,other){
 const f=stop.features.join(' '),island=stop.layout==='island'
 const side=other?-stop.side:stop.side
 const originX=other?route.separation(stop.s):0,edge=originX+side*1.52,back=edge+side*platformWidth(route,stop)
 const out=[]
 function add(kind,x,z,w,depth=w){out.push({kind,x,z,w,depth})}
 const gate=(other?stop.farGates:stop.gates)?.find(e=>e.i===i)
 const eur=stop.code==='B20'||stop.code==='B21'
 const useBay=!gate&&!eur&&(!island||!stop.gates?.some(e=>Math.abs(e.i-i)<=1))
 const pillars=!['B101','A06','A07'].includes(stop.code)&&!/center-columns|dark-piers|centre-pillars|navy-mosaic/.test(f)
 if(useBay&&(island||(pillars&&/columns|pillars|piers|mosaic|light-boxes|twin-canopies|surface|orange/.test(f)))){
  const px=back-side*(island?.73:1.25)
  add('pillar',px,d*.81,/wide|mosaic|pillars/.test(f)?.69:.49)
  if(f.includes('blue')&&f.includes('orange'))add('blue',px,1,.47)
 }
 if((useBay||(!gate&&eur&&!isArcade(route,stop,other)))&&i%2===0){
  if(f.includes('stone-benches'))add('stone',back-side*.55,2.2,.51,2.54)
  else add('bench',back-side*.71,2.38,.6,1.69)
 }
 // Keep a continuous walking lane by the tactile strip and a clear corridor
 // across the platform at each door. At interchanges more people are waiting.
 if(gate)return out
 const busy=/^(A05|A12|A14|A15|A18|B08|B11|B13|B15|B19|B22)$/.test(stop.code)
 const arcade=isArcade(route,stop,other)
 const bench=out.find(b=>b.kind==='bench'||b.kind==='stone')
 if(bench&&rand(seed+771)<.6){
  const x=bench.x-side*.08,z=bench.z
  out.push({kind:'person',x,z,w:.6,depth:.6,k:seed+765,yaw:side*Math.PI/2,seated:true})
 }
 let wanted=(busy?3:2)+Math.floor(rand(seed+749)*2)
 for(let n=0;wanted&&n<20;n++){
  const k=seed+129*n+49,z=.72+rand(k)*(d-1.44),along=i*d-route.half+z
  if(Math.abs(along)>55.2)continue
  if(doorDistance(along)<1.02)continue
  if(island&&stop.gates.some(g=>Math.abs(along-g.z)<7.46))continue
  // Wait beyond the walkers. At the EUR arcades stand between piers.
  if(arcade&&(Math.abs(along)>53.8||Math.abs(along-Math.round(along/5)*5)<1.17))continue
  const x=edge+side*(2.02+rand(k+5)*(arcade?.21:Math.min(.94,Math.abs(back-edge)-3.36)))
  if(eur&&!arcade&&Math.abs(along-Math.round((along+5)/10)*10+5)<1.07&&Math.abs(x-originX)>4.1)continue
  if(out.some(b=>Math.abs(x-b.x)<b.w/2+.83&&Math.abs(z-b.z)<b.depth/2+.83))continue
  out.push({kind:'person',x,z,w:.52,depth:.52,k:k+17,yaw:side*(.4+rand(k+9)*2.34)})
  wanted--
 }
 return out
}
// Section geometry, pedestrian rendering and player collisions all refer
// to the same people, even when the station mesh is discarded and rebuilt.
const layouts=new WeakMap()
export function platformLayout(route,stop,other=false){
 let sides=layouts.get(stop)
 if(!sides){sides=[];layouts.set(stop,sides)}
 const id=+other
 if(!sides[id]){
  const bays=Array.from({length:2*route.half/bayLength},(_,i)=>{
   const seed=Math.round(stop.s+bayLength*(i+.5)-route.half)+711
   return fixtures(route,stop,i,bayLength,seed+(other?33:0),other)
  })
  const walkers=makeWalkers(route,stop,bays,other)
  sides[id]={bays:bays.map(b=>b.filter(item=>!item.moving)),walkers}
  platformFamilies(route,stop,sides[id],other)
  platformCats(route,stop,sides[id],other)
 }
 return sides[id]
}
const radius=.25, platformEdge=1.52+radius, carWall=1.03, gravity=9.81
function obstacles(route,stop){
 const blocks=[...gateObstacles(route,stop),{kind:'stop sign',x:stop.side*2.36,z:route.half-.6,w:.42,depth:.06}]
 for(const other of stop.layout==='island'?[false,true]:[false]){
  const {bays,walkers}=platformLayout(route,stop,other)
  for(const [i,bay] of bays.entries())for(const a of bay){
   blocks.push({...a,z:bayLength*i-route.half+a.z})
   if(a.child&&!a.child.seated)blocks.push({...a.child,z:bayLength*i-route.half+a.child.z})
  }
  blocks.push(...walkers)
  for(const p of walkers)if(p.child)blocks.push(p.child)
 }
 return blocks
}

// Apply the shortest separating displacement so a glancing contact slides
// along a bench or around a person instead of cancelling the entire step.
function separate(p,b){
 const dx=p.x-b.x,dz=p.z-b.z
 if(Math.abs(dx)>=b.w/2+radius||Math.abs(dz)>=b.depth/2+radius)return
 const round=b.kind==='person'||b.kind==='child'||b.kind==='cat',r=radius+(round?b.w/2:0)
 const ax=round?dx:dx-clamp(dx,-b.w/2,b.w/2)
 const az=round?dz:dz-clamp(dz,-b.depth/2,b.depth/2)
 const len=Math.hypot(ax,az)
 if(len>0&&len<r){p.x+=ax*(r/len-1);p.z+=az*(r/len-1)}
}
const seats=[],busker={x:.805,z:-7.88,w:.68,depth:.65}
for(const side of [-1,1])for(const z of seatRows)seats.push({x:side*.97,z,w:.8,depth:2.30})
export class Walker{
 constructor(){
  this.x=0;this.z=0;this.car=0;this.travel=0;this.speed=0
 }
 reset(u,onPlatform){
  this.onPlatform=onPlatform
  this.speed=0;this.travel=0;this.car=0;this.bearing=null
  this.height=0;this.verticalSpeed=0
  if(onPlatform){
   this.x=u.at.side*(isArcade(u.r,u.at,false)?2.84:u.r.line==='A'?3.74:3.88);this.z=59
   this.prepare(u)
  }else{
   this.x=.18*u.faceSide;this.z=.17
  }
 }
 prepare(u){
  if(this.stop===u.at)return
  this.stop=u.at
  this.blocks=obstacles(u.r,u.at)
 }
 heading(u){
  if(this.bearing!==null)return this.bearing
  if(u.view==='car')return 1.34*u.faceSide
  return Math.PI+u.at.side*(globalThis.innerWidth<globalThis.innerHeight?.397:.265)
 }
 get airborne(){return this.verticalSpeed!==0||this.height>0}
 jump(u){
  if(!u.onFoot||this.airborne)return
  // Leave headroom under the hanging straps in the carriage.
  this.verticalSpeed=this.onPlatform&&!u.inDoor?2.55:1.9
 }
 fall(dt){
  if(!this.airborne||dt<=0)return
  this.height+=dt*(this.verticalSpeed-.5*gravity*dt)
  this.verticalSpeed-=gravity*dt
  if(this.height<=0){this.height=0;this.verticalSpeed=0}
 }
 // On the platform z is relative to the stop. In a car it is relative to
 // that car's centre. Keep the same world pose on crossing an open doorway.
 step(u,dx,dz){
  if(!u.onFoot)return
  const platform=this.onPlatform,side=u.at.side,offset=u.s-u.at.s
  const p={x:this.x+dx,z:this.z+dz}
  const j=platform?nearestCar(p.z-offset):this.car,center=carCenter(j)+offset
  const localZ=platform?p.z-center:p.z
  const door=nearestDoor(localZ)
  const open=!u.driver&&!u.ended&&u.state==='dwell'&&u.door===1
  const between=side*this.x>carWall+.0001&&side*this.x<platformEdge-.0001&&
   Math.abs(this.z-(platform?center:0)-door)<=.46001
  // Only intentional movement towards an opening crosses the tactile edge.
  const allowed=open&&(between||(Math.abs(localZ-door)<.46&&Math.abs(dx)>.55*Math.abs(dz)))
  let x=side*p.x
  if(allowed&&x<platformEdge&&x>carWall){
   p.z=clamp(localZ,door-.46,door+.46)+(platform?center:0)
  }
  if(platform){
   p.x=side*Math.max(x,allowed?carWall:platformEdge)
   stationArea(u,p,this)
   p.z=clamp(p.z,-u.r.half+.5,u.r.half-.5)
   for(const b of this.blocks)separate(p,b)
   p.x=side*Math.max(side*p.x,allowed?carWall:platformEdge)
   stationArea(u,p,this)
   p.z=clamp(p.z,-u.r.half+.5,u.r.half-.5)
   if(allowed&&side*p.x<1.46){
    p.z-=center;this.car=j;this.onPlatform=false;u.view='car';u.timer=0;u.holds=false;u.hintEnd=0
   }
  }else{
   p.x=side*clamp(x,-carWall,allowed?platformEdge:carWall)
   p.z=clamp(p.z,-8.32,j===0?7.14:8.32)
   if(j===lastCar)p.z=Math.max(p.z,-7.14)
   for(const b of seats)separate(p,b)
   for(const b of riders(u.r,j))if(!b.seated){
    separate(p,b)
    if(b.child)separate(p,b.child)
   }
   if(u.concert&&j===concertCar){separate(p,speaker);separate(p,busker)}
   // A passenger or a seat can push us back towards the wall. Only a
   // genuine doorway can extend the walking area beyond the saloon.
   p.x=side*clamp(side*p.x,-carWall,allowed?platformEdge:carWall)
   if(allowed&&side*p.x>=1.46){
    p.z+=center;this.onPlatform=true;u.view='platform';this.prepare(u);u.holds=true;u.timer=0;u.hintEnd=0
   }
  }
  this.x=p.x;this.z=p.z
 }
 move(u,right,forward,dt,running=false){
  const length=Math.hypot(right,forward)
  if(!length||dt<=0){this.speed=0;return false}
  if(this.bearing===null)this.bearing=this.heading(u)
  const angle=this.bearing+u.pan,c=Math.cos(angle),s=Math.sin(angle)
  const speed=(this.onPlatform?3.8:2.35)*(running?1.7:1)*Math.min(1,length)
  const prev=this.speed;this.speed=Math.min(speed,this.speed+dt*19)
  const distance=(this.speed+Math.min(prev,speed))*.5*dt
  const steps=Math.max(1,Math.ceil(distance/.055)),scale=distance/steps/length
  const dx=(right*c+forward*s)*scale,dz=(forward*c-right*s)*scale
  for(let i=0;i<steps;i++){
   let x=this.x,z=this.z,view=u.view
   this.step(u,dx,dz)
   if(view===u.view)this.travel+=Math.hypot(this.x-x,this.z-z)
  }
  return true
 }
 get threshold(){return this.onPlatform?Math.abs(this.x)<platformEdge-.0001:Math.abs(this.x)>carWall+.0001}
 // Rigid carriage coordinates keep the aisle aligned even on tight curves.
 pose(u){
  if(this.onPlatform){
   const s=u.at.s+this.z
   return {...u.r.pos(s,this.x,2.58),s}
  }
  const center=u.s+carCenter(this.car),p=u.r.pos(center,0,2.58)
  const a=Math.sin(p.yaw),b=Math.cos(p.yaw)
  p.x+=b*this.x+a*this.z;p.z+=b*this.z-a*this.x;p.s=center+this.z
  return p
 }
}
