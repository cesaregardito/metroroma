import {platformWidth,gateObstacles,heightAt,stationArea,isArcade} from './access.js'
import {clamp,rand} from './engine.js'

// Metres in track coordinates. Each island is made from two back-to-back halves.
// The renderer and the collision model share the same furniture placements.
export function fixtures(route,stop,i,d,seed,other=false){
 const f=stop.features.join(' '),island=stop.layout==='island'
 const side=other?-stop.side:stop.side
 const edge=(other?route.separation(stop.s):0)+side*1.52,back=edge+side*platformWidth(route,stop)
 const out=[]
 function add(kind,x,z,w,depth=w){out.push({kind,x,z,w,depth})}
 const gate=(other?stop.farGates:stop.gates)?.find(e=>e.i===i)
 const eur=stop.code==='B20'||stop.code==='B21'
 const useBay=!gate&&!eur&&(!island||!stop.gates?.some(e=>Math.abs(e.i-i)<=1))
 const pillars=stop.code!=='B101'&&!/center-columns|dark-piers|centre-pillars|navy-mosaic/.test(f)
 if(useBay&&(island||(pillars&&/columns|pillars|piers|mosaic|light-boxes|twin-canopies|surface|orange/.test(f)))){
  const px=back-side*(island?.73:1.25)
  add('pillar',px,d*.81,/wide|mosaic|pillars/.test(f)?.69:.49)
  if(f.includes('blue')&&f.includes('orange'))add('blue',px,1,.47)
 }
 if((useBay||(!gate&&eur&&!isArcade(route,stop,other)))&&i%2===0){
  if(f.includes('stone-benches'))add('stone',back-side*.55,2.2,.51,2.54)
  else add('bench',back-side*.71,2.38,.6,1.69)
 }
 const n=rand(seed+990)
 if(!gate&&i<route.half*2/d-(route.line==='A'?1:3)){
  if(n>.25)out.push({kind:'person',x:edge+side*(1.04+rand(seed+3)*.65),z:d*.35,w:.44,depth:.44,k:seed+7})
  if(n>.73)out.push({kind:'person',x:edge+side*1.87,z:d*.14,w:.44,depth:.44,k:seed+1})
 }
 return out
}
const radius=.25, platformEdge=1.52+radius, carWall=1.03
const carCenter=j=>45-18*j
export const nearestCar=z=>clamp(Math.round((45-z)/18),0,5)
function obstacles(route,stop){
 const blocks=[...gateObstacles(route,stop),{kind:'stop sign',x:stop.side*2.36,z:route.half-.6,w:.42,depth:.06}]
 for(let i=0;i<route.half/5;i++){
  const start=10*i-route.half,seed=Math.round(stop.s+start+5)+711
  for(const other of stop.layout==='island'?[false,true]:[false]){
   for(const a of fixtures(route,stop,i,10,seed+(other?33:0),other)){
    blocks.push({...a,z:start+a.z})
   }
  }
 }
 return blocks
}

// Apply the shortest separating displacement so a glancing contact slides
// along a bench or around a person instead of cancelling the entire step.
function separate(p,b){
 const dx=p.x-b.x,dz=p.z-b.z
 if(Math.abs(dx)>=b.w/2+radius||Math.abs(dz)>=b.depth/2+radius)return
 const round=b.kind==='person',r=radius+(round?b.w/2:0)
 const ax=round?dx:dx-clamp(dx,-b.w/2,b.w/2)
 const az=round?dz:dz-clamp(dz,-b.depth/2,b.depth/2)
 const len=Math.hypot(ax,az)
 if(len>0&&len<r){p.x+=ax*(r/len-1);p.z+=az*(r/len-1)}
}
const seats=[]
for(const side of [-1,1])for(const z of [-4,0,4])seats.push({x:side*1.03,z,w:.68,depth:2.30})
export class Walker{
 constructor(){
  this.x=0;this.z=0;this.car=0;this.travel=0;this.speed=0
 }
 reset(u){
  this.speed=0;this.travel=0;this.car=0;this.bearing=null
  if(u.view==='platform'){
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
 // On the platform z is relative to the stop. In a car it is relative to
 // that car's centre. Keep the same world pose on crossing an open doorway.
 step(u,dx,dz){
  const platform=u.view==='platform',side=u.at.side,offset=u.s-u.at.s
  const p={x:this.x+dx,z:this.z+dz}
  const j=platform?nearestCar(p.z-offset):this.car,center=carCenter(j)+offset
  const localZ=platform?p.z-center:p.z
  const door=clamp(Math.round((localZ+6)/4),0,3)*4-6
  const open=!u.driver&&!u.ended&&u.state==='dwell'&&u.door===1
  const between=side*this.x>carWall+.0001&&side*this.x<platformEdge-.0001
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
    p.z-=center;this.car=j;u.view='car';u.timer=0;u.holds=false;u.hintEnd=0
   }
  }else{
   p.x=side*clamp(x,-carWall,allowed?platformEdge:carWall)
   p.z=clamp(p.z,-8.32,j===0?7.14:8.32)
   if(j===5)p.z=Math.max(p.z,-7.14)
   for(const b of seats)separate(p,b)
   if(allowed&&side*p.x>=1.46){
    p.z+=center;u.view='platform';this.prepare(u);u.holds=true;u.hintEnd=0
   }
  }
  this.x=p.x;this.z=p.z
 }
 move(u,right,forward,dt){
  const length=Math.hypot(right,forward)
  if(!length||dt<=0){this.speed=0;return false}
  if(this.bearing===null)this.bearing=this.heading(u)
  const angle=this.bearing+u.pan,c=Math.cos(angle),s=Math.sin(angle)
  const speed=(u.view==='platform'?3.8:2.35)*Math.min(1,length)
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
 get threshold(){return Math.abs(this.x)>carWall+.0001&&Math.abs(this.x)<platformEdge-.0001}
 // Rigid carriage coordinates keep the aisle aligned even on tight curves.
 pose(u){
  if(u.view==='platform'){
   const s=u.at.s+this.z
   return {...u.r.pos(s,this.x,2.58+heightAt(u)),s}
  }
  const center=u.s+carCenter(this.car),p=u.r.pos(center,0,2.58)
  const a=Math.sin(p.yaw),b=Math.cos(p.yaw)
  p.x+=b*this.x+a*this.z;p.z+=b*this.z-a*this.x;p.s=center+this.z
  return p
 }
}
