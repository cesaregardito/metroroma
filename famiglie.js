import {lastCar,doorDistance,rowCenter,seatIndex,seatPosition,concertCar} from './carriage.js?v=pulizia'
import {appearance,skinTone} from './profili.js?v=pulizia'
import {platformWidth,isArcade,bayLength} from './access.js?v=pulizia'
import {rand} from './engine.js?v=pulizia'
import {activityFor} from './azioni.js?v=pulizia'

// Use the original saloon coordinates, including the reversed rear car.
// Each window has just three usable seats (the first is by a handrail),
// so at most one adult and child can sit together in each row.
export function trainFamilies(cars,opposite=false){
 const choices=[]
 let adults=0
 cars.forEach((people,j)=>{
  adults+=people.length
  const flip=j===lastCar?-1:1,rows=new Map()
  for(const p of people){
   if(p.totti)continue
   const action=p.activity||activityFor(p.k,p.seated)
   if(action==='beer'||action==='couple'||action==='chat')continue
   const {x,yaw}=p
   if(!p.seated){
    // Standing riders are by the end windows. Keep to the wall on
    // the gangway side of the adult, clear of the performer's area.
    if(action==='paper'||(j===concertCar&&!opposite&&p.z<0))continue
    const z=p.z+Math.sign(p.z)*.55
    rows.set(p,{p,child:{x,z,yaw,seated:false},score:2+rand(p.k+81)})
    continue
   }
   const centre=rowCenter(flip*p.z),row=x+':'+centre
   const seat=seatIndex(centre,flip*p.z)
   for(const direction of [-1,1]){
    const next=seat+direction
    if(next<1||next>3)continue
    const z=flip*seatPosition(centre,next)
    if(people.some(q=>q.x===x&&Math.abs(q.z-z)<.01))continue
    const score=(action==='paper'?6.5:0)+rand(p.k+38.5*direction)
    if(!rows.has(row)||score<rows.get(row).score)rows.set(row,{p,child:{x,z,yaw,seated:true},score})
   }
  }
  // Spread families through the train while favouring free seats.
  const local=[...rows.values()].sort((a,b)=>a.score-b.score)
  local.forEach((choice,index)=>{choice.score+=index*1.25})
  choices.push(...local)
 })
 choices.sort((a,b)=>a.score-b.score)
 for(const {p,child} of choices.slice(0,Math.round(adults/5)))accompany(p,child)
}

// A child has a separate appearance and pose, never an adult activity.
// Keep the two in the same frame (platform bay, walkway or saloon).
function accompany(p,place){
 const k=p.k+354.83,girl=rand(k)<.5
 const variant=Math.floor(rand(k+7.13)*24)+(girl?24:0)
 const skin=skinTone(appearance(p.k).palette)
 p.child={kind:'child',k,girl,variant,skin,w:.38,depth:.38,activity:'rest',...place}
}

export function platformFamilies(route,s,{walkers,bays},other){
 const side=other?-s.side:s.side,origin=other?route.separation(s.s):0
 const width=platformWidth(route,s),arcade=isArcade(route,s,other)
 const eur=s.code==='B20'||s.code==='B21'
 const waiting=[]
 bays.forEach((bay,i)=>{
  for(const p of bay)if(p.kind==='person'){
   const action=activityFor(p.k,p.seated)
   const priority=p.seated?-.2:action==='beer'||action==='paper'?2:0
   waiting.push({p,i,bay,score:rand(p.k+31.83)+priority})
  }
 })
 let left=Math.round((waiting.length+walkers.length)/5)
 // Keep to the wall side of the adult throughout a turn. Fit an integer
 // number of shorter steps to the distance so the feet stop together.
 const moving=[...walkers].sort((a,b)=>rand(a.k+52.1)-rand(b.k+52.1))
 for(const p of moving.slice(0,Math.round(moving.length/5))){
  const {length}=p.track,span=2*length/Math.round(length/.425)
  p.x=origin+side*2.615
  const {z,yaw,pace}=p
  const distance=Math.cos(yaw)<0?z-p.track.min:2*length-z+p.track.min
  accompany(p,{x:p.x+side*.46,z,yaw,activity:'walk',seated:false,pace,span,stride:distance/span%1})
  left--
 }
 waiting.sort((a,b)=>a.score-b.score)
 for(const {p,i,bay} of waiting){
  if(left<=0)break
  const sign=rand(p.k+39.71)<.5?-1:1,base=bayLength*i-route.half
  const offsets=p.seated?[[0,1]]:[[Math.cos(p.yaw),-Math.sin(p.yaw)],[0,1],[.65,.76],[.65,-.76],[1,0]]
  for(const [dx,dz] of offsets){
   for(const a of [sign,-sign]){
    const x=p.x+a*dx*.56,z=p.z+a*dz*.56,along=base+z
    if(z<.42||z>bayLength-.42)continue
    if(!p.seated){
     const across=(x-origin)*side
     if(across<3.55||across>1.52+width-.36||Math.abs(along)>55.2)continue
     if(doorDistance(along)<.96)continue
     if(s.layout==='island'&&s.gates.some(g=>Math.abs(along-g.z)<7.46))continue
     if(arcade&&(Math.abs(along)>53.8||Math.abs(along-Math.round(along/5)*5)<1.17||across>4))continue
     if(eur&&!arcade&&Math.abs(along-Math.round(along/10)*10)<1.07&&across>4.1)continue
    }
    const blocked=bay.some(q=>{
     if(q===p||p.seated&&(q.kind==='bench'||q.kind==='stone'))return false
     if(q.child&&Math.hypot(q.child.x-x,q.child.z-z)<.46)return true
     if(q.kind==='person')return Math.hypot(q.x-x,q.z-z)<.59
     return Math.abs(x-q.x)<q.w/2+.32&&Math.abs(z-q.z)<q.depth/2+.32
    })
    if(blocked)continue
    const yaw=p.yaw+Math.sign(a*(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw)))*.21
    accompany(p,{x,z,yaw,seated:!!p.seated})
    left--
    break
   }
   if(p.child)break
  }
 }
}
