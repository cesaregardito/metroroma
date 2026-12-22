import {clamp} from './engine.js'

// Exit positions are measured in metres from the platform midpoint in the
// published route direction. Keep them attached to the fabric on a return run.
export const bayLength=10
export const level=1.07
export function platformWidth(route,stop){
 if(stop.layout==='island')return (route.separation(stop.s)-3.04)*.5
 if(stop.code==='B20'||stop.code==='B21')return 6.85
 if(stop.code==='A22')return 6.35
 if(stop.access?.width)return stop.access.width
 return /wide|open-hall/.test(stop.features.join(' '))?6.7:stop.layout==='split'?4.35:4.7
}
export function approach(r,s,other=false){
 const reverse=!!r.reverse!==other, data=s.access
 const list=reverse&&data?.reverse?.length?data.reverse:data?.exits
 const out=[]
 for(const item of list||[]){
  const at=clamp(item.at*(r.reverse?-1:1),-r.half+5,r.half-5)
  const i=Math.floor((at+r.half)/bayLength)
  // In twin bores the street destinations are reached off a level link.
  // Each mouth ends at the same centre line, including on the return run.
  const type=item.type,twin=type==='twin',lift=type==='lift'
  const hall=type==='passage'||(type==='interchange'&&!(s.code==='B13'&&!reverse))
  const split=s.layout==='split',cross=split&&hall
  const wide=twin||s.code==='A22'||s.code==='B20'||s.code==='B21'||(s.code==='A05'&&reverse&&!lift)
  const span=cross?(s.code[0]==='B'?5.2:type==='interchange'?5.8:5.4):wide?7.84:lift?2.45:type==='bank'?6.96:type==='escalator'||type==='mixed'?4.96:type==='interchange'?5.38:3.88
  const rise=type==='down'?-3.24:hall||lift||twin?0:type==='ramp'?1.16:3.24
  const start=3.12,run=type==='ramp'?9.6:6.48
  const end=split?r.separation(s.s)/2-s.back-(lift?.12:0):twin?7.28:lift?2.32:hall?9.66:start+run+3.04
  out.push({...item,cross,i,twin,hall,lift,wide,span,rise,start,run,end,z:i*bayLength-r.half+5})
 }
 // At Cipro and Numidio Quadrato several bays lead to one open ticket hall.
 for(const g of out)if(g.wide&&g.type==='passage'){
  const adjacent=step=>out.some(k=>k.i===g.i+step&&k.type==='passage'&&k.wide)
  g.left=adjacent(-1);g.right=adjacent(1)
 }
 return out
}
export function planStation(r,s){
 const island=s.layout==='island'
 s.back=1.52+platformWidth(r,s)
 s.gates=approach(r,s)
 s.farGates=island?[]:approach(r,s,true)
 if(island){
  s.gates=s.gates.map(e=>({...e,z:clamp(e.z,-r.half+8,r.half-8),run:6.48,span:3.2}))
 }
}
export function isArcade(r,s,other){
 return (s.code==='B20'||s.code==='B21')&&(!r.reverse!==other)
}
export function centralPassage(s){
 return s.gates.filter(g=>g.cross).sort((a,b)=>Math.abs(a.z)-Math.abs(b.z))[0]
}
export function arcadeEnd(r,z){
 const distance=r.reverse?-z:z
 return distance< -55||distance>65
}
// Stair geometry continues past the part of the station that can be walked.
// The first riser is solid, just like a wall. A glancing approach slides along it.
export const twinStart=2.12,islandStart=-4.4
const margin=.29
export function stationArea(u,p,old){
 const s=u.at,side=s.side
 if(s.layout==='island'){
  p.x=Math.min(p.x,u.r.separation(s.s)-1.77)
  return
 }
 const x=side*p.x-s.back,lastX=side*old.x-s.back
 if(x<=-.56)return
 const g=currentBay(s,lastX>-.56?old.z:p.z,lastX)
 if(!g){p.x=side*(s.back-.56);return}
 // At a cross-passage g.end is the entire line of cones, including the
 // spaces between them. The other platform is scenery only.
 let t=Math.min((g.rise?g.start:g.end)-margin,x),v=p.z-g.z
 const before=old.z-g.z
 const w=g.span/2-margin
 if(g.left||g.right){
  if(lastX>=1.15&&Math.abs(before)>w)t=Math.max(t,1.15)
  v=clamp(v,t>=1.15&&g.left?-5.1:-w,t>=1.15&&g.right?5.1:w)
 }else if(g.twin){
  // The two street stairs at the EUR stops run along Viale America, off
  // opposite ends of the same vestibule beyond the bank of ticket gates.
  if(t>3.52&&Math.abs(before)>twinStart-margin)t=3.52
  const limit=t>3.52?twinStart-margin:w
  v=clamp(v,-limit,limit)
 }else v=clamp(v,-w,w)
 p.x=side*(s.back+t);p.z=g.z+v
}
function currentBay(s,z,x){
 return s.gates?.find(g=>{
  const v=z-g.z
  if(x>=1.15&&(v<0?g.left:g.right))return Math.abs(v)<=5
  return Math.abs(v)<g.span/2-.23
 })
}
export function currentExit(u){
 if(u.view!=='platform')return null
 const s=u.at,w=u.walker
 if(s.layout==='island'){
  return s.gates?.find(g=>Math.abs(w.x-s.back)<g.span/2&&Math.abs(w.z-g.z)<5.05)
 }
 const t=s.side*w.x-s.back
 return t>-.55?currentBay(s,w.z,t):null
}
export function gateObstacles(r,s){
 const out=[]
 function add(x,z,w,depth){out.push({kind:'structure',x:s.side*x,z,w,depth})}
 const n=r.half,back=s.back
 if(s.layout==='island'){
  for(const g of s.gates||[]){
   for(const b of [-1,1])add(back+b*g.span/2,g.z,.13,9.92)
   add(back,g.z+(islandStart+5)/2,g.span,5-islandStart)
  }
  return out
 }
 if(isArcade(r,s,false)){
  for(let i=-n;i<=n;i+=5)add(3.84,i,1.08,1.53)
  for(let i=5-n;i<n;i+=10)if(arcadeEnd(r,i))add((3.3+back)/2,i,back-3.3,10)
 }else if(s.code==='B20'||s.code==='B21'){
  for(let i=-n;i<=n;i+=10)add(4.96,i,.94,1.06)
 }
 for(const g of s.gates||[]){
  if(g.cross)continue
  if(g.twin||g.type==='passage'){
   for(const dz of gatePositions(g))add(back+(g.twin?1.77:4.75),g.z+dz,1.32,.24)
  }
  if(g.type==='escalator'||g.type==='mixed')add(back+g.start-.08,g.z,.16,.15)
  if(g.type==='bank')for(const b of [-1,1])add(back+g.start-.08,g.z+b*g.span/6,.16,.15)
 }
 return out
}
export function gatePositions(g){return g.wide?[-3,-1.5,0,1.5,3]:[-1.28,1.28]}

// Guide the player around the masonry and onto the correct side of the
// handrail. All coordinates remain relative to this platform's track.
export function exitVector(u,g){
 const s=u.at,w=u.walker,x=s.side*w.x,z=w.z-g.z
 const direction=z<0?-1:1,arcade=isArcade(u.r,s,false)
 const target=(tx,tz)=>({dx:s.side*(tx-x),dz:tz-z})
 if(s.layout==='island'){
  if(z<-5.03&&Math.abs(x-s.back)<.9)return target(s.back,-4.55)
  if(z< -5.15&&Math.abs(z+6.1)<1.12)return target(s.back,-6.1)
  if(z> -5.15&&x>s.back-1.9)return target(s.back-2.3,z)
  return target(2.12,-6.1)
 }
 if(arcade&&x<4.87){
  if(Math.abs(z)>3.7)return target(2.32,2.5*direction)
  if(x<=3.05&&Math.abs(Math.abs(z)-2.5)>.96)return target(2.42,2.5*direction)
  return target(5.35,2.5*direction)
 }
 if(Math.abs(z)>g.span/2+.24)return target(arcade?5.42:2.08,direction*(g.span/2-.62))
 const lane=g.type==='escalator'||g.type==='mixed'?1.1:g.wide?.75:0
 return target(s.back+.35,direction*lane)
}
