import {carCenter,nearestCar,doorPitch} from './carriage.js?v=pulizia'
import {clamp,rand} from './engine.js?v=pulizia'

// One lane per platform, just inside the safety strip. Disjoint stretches
// let walkers go at different speeds without walking through one another.
const ramp=.46,step=.64
export function makeWalkers(route,s,bays,other){
 const waiting=bays.flat().filter(p=>p.kind==='person')
 const choices=waiting.filter(p=>!p.seated)
 const count=Math.min(choices.length,Math.round(waiting.length/5))
 const side=other?-s.side:s.side,origin=other?route.separation(s.s):0
 if(!count)return []
 const span=110/count,people=[]
 const gates=s.layout==='island'||!other?s.gates:s.farGates
 for(let j=0;j<count;j++){
  const index=Math.floor((j+.5)*choices.length/count)
  const person=choices[index],k=person.k
  // Leave the complete step cycle intact around the two turns.
  const length=step*Math.floor((span-2.6-rand(k+152)*2)/step)
  const min=-55+j*span+1+(span-length-2)*rand(k+151)
  const speed=1.04+rand(k+230)*.43,leg=length/speed+ramp
  const p={...person,activity:'walk',side:0,x:origin+side*(2.61+.106*rand(k+295)),
   track:{min,length,speed,leg,turn:.64+.41*rand(k+14),side},delay:0,stamp:0}
  // Start walking between the doorways and clear of the player's spawn.
  const back=rand(k+179)<.5
  let best=-Infinity
  for(let n=0;n<36;n++){
   const t=(.08+.84*rand(k+312.2+n))*leg+(back?leg+p.track.turn:0)
   position(p,t,1)
   const z=p.z
   const local=Math.abs(z-carCenter(nearestCar(z)))
   const clear=Math.min(...gates.map(g=>Math.abs(z-g.z)-(s.layout==='island'?6.25:g.span/2)))
   const room=Math.min(clear,Math.abs(local%doorPitch-doorPitch/2))
   if(room>best){best=room;p.offset=t}
   if(best>1.16)break
  }
  position(p,p.offset,1)
  people.push(p)
  person.moving=true
 }
 return people
}

// Integrate a trapezoidal speed profile. The soles and the body use the
// same distance, including the deceleration just before a half turn.
function position(p,time,rate){
 const {min,length,speed,leg,turn,side}=p.track
 const half=leg+turn,t=time%(half*2),back=t>=half,u=back?t-half:t
 const edge=Math.max(0,Math.min(u,leg-u)),v=clamp(edge/ramp)
 const d=edge<ramp?edge*v*.5:edge-ramp*.5
 const along=u<leg*.5?speed*d:length-speed*d
 const f=clamp((u-leg)/turn),angle=Math.PI*f*f*(3-2*f)
 p.z=min+(back?length-along:along)
 p.yaw=back?side*angle:side*(Math.PI-angle)
 p.stride=((back?length:0)+along)/(step*2)%1
 p.pace=v*rate
 if(p.child){
  const c=p.child
  c.z=p.z;c.yaw=p.yaw;c.pace=p.pace
  c.stride=(((back?length:0)+along)/c.span)%1
 }
}

// Yield to someone standing in the way. Only postpone the pedestrian's
// clock, never move the player or wait for time to catch up afterwards.
export function moveWalkers(people,time,player){
 for(const p of people){
  const dt=time-p.stamp
  if(!dt)continue
  if(dt<0)p.delay=0
  let rate=1
  if(player&&dt>0&&(Math.abs(player.x-p.x)<.61||p.child&&Math.abs(player.x-p.child.x)<.52)){
   const ahead=(player.z-p.z)*(-Math.cos(p.yaw))
   if(ahead>0&&ahead<1.38&&(p.pace!==0||p.waiting)){
    rate=clamp((ahead-.62)/.76)
   }
   p.delay+=dt*(1-rate)
  }
  p.waiting=rate<1;p.stamp=time
  position(p,time+p.offset-p.delay,rate)
 }
}
