import {halfTrain,concertCar} from './carriage.js?v=pulizia'
import {trafficRange} from './route.js?v=binari'
import {Walker} from './walking.js?v=vagoni'
import {riders} from './passengers.js?v=vagoni'
import {moveSeller,roseCar} from './rose.js?v=vagoni'
import {clamp} from './engine.js?v=pulizia'
const opensec=1.15,closesec=2
// Both ends of the cycle are beyond the far portal, including the trailing car.
const approachTime=16,dwellTime=12,cycle=2*approachTime+dwellTime
export class Service{
 constructor(route,start,driver,sound){
  this.r=route;this.index=start;this.s=route.stops[start].s
  this.start=start;this.driver=driver;this.audio=sound;this.v=0;this.a=0;this.power=0
  this.state='dwell';this.door=1;this.timer=0;this.elapsed=0;this.holds=false
  this.faceSide=this.at.side;this.walker=new Walker();this.rate=1;this.lineTraffic=this.s+688;this.hint='';this.hintEnd=0
  this.concert=route.concert
  this.preferRoses=route.previewRoses
  const car=roseCar(route.roses)
  if(car!=null)this.seller=riders(route,car).find(p=>p.activity==='roses')
  this.view=driver?'cab':'platform';this.performance=[];this.pan=0;this.tilt=0;this.zoom=1;this.walker.reset(this,!driver)
  this.traffic(0)
 }
 get at(){return this.r.stops[this.index]}
 get next(){return this.r.stops[this.index+1]}
 get target(){return this.next||this.at}
 get dist(){return this.target.s-this.s}
 get limit(){return this.r.limit(this.s+halfTrain)}
 get stopTolerance(){return this.r.line==='A'?5:10}
 get secondsToDeparture(){return 7-this.timer}
 // Only the walker's physical location grants permission to depart.
 get onPlatform(){return this.walker.onPlatform}
 get inDoor(){return this.walker.threshold}
 get onBoard(){return !this.onPlatform&&!this.inDoor}
 get previewing(){return this.onPlatform&&this.view!=='platform'}
 get soundView(){return this.onPlatform?'platform':this.view}
 get onFoot(){return this.onPlatform?this.view==='platform':this.view==='car'&&!this.driver&&!this.ended}
 get canSkip(){return !!this.next&&this.onBoard&&this.state!=='missed'}
 get stopped(){return this.v<.014}
 get auto(){return !this.driver||this.assist}
 get ended(){return !this.next&&this.state=='dwell'}
 get brakeAt(){return this.v*this.v/(2*1.04)+this.v*.63}
 get passing(){
  const volume=this.farStop ? .48*this.farSpeed/13 : this.r.single(this.s)?0:1
  return volume*clamp(1-Math.max(0,Math.abs(this.s-this.opposite)-52)/78)
 }
 traffic(dt){
  this.lineTraffic-=dt*15.3
  if(this.lineTraffic<this.s-trafficRange)this.lineTraffic=this.s+1700-trafficRange
  const k=this.next&&this.dist<155?this.next:this.at
  if(k.layout!=='split'||Math.abs(k.s-this.s)>155){
   this.farStop=null;this.opposite=this.lineTraffic;this.farDoor=0
   return
  }
  if(this.farStop!==k){
   this.farStop=k
   this.farTime=k===this.at?7:0
  }
  this.farTime=(this.farTime+dt)%cycle
  const t=this.farTime-approachTime
  const moving=Math.max(-t,t-dwellTime,0)
  this.farSpeed=Math.min(13,1.25*moving)
  const distance=this.farSpeed*(moving-this.farSpeed/2.5)
  this.opposite=k.s-Math.sign(t)*distance
  this.farDoor=clamp(Math.min(t-.35,dwellTime-t-.65)/opensec)
 }
 get tunnel(){return this.r.open(this.s+44)?0:1}
 get overspeed(){return this.v*3.6-this.limit>1}
 select(view){
  if(this.inDoor){this.note('Step clear of the doorway');return}
  if(view===this.view||view==='platform'&&!this.onPlatform)return
  if(this.onFoot)this.savedLook={pan:this.pan,tilt:this.tilt,zoom:this.zoom}
  this.view=view;this.pan=0;this.tilt=0;this.zoom=1
  if(this.driver&&view==='car'&&!this.onPlatform)this.carriageView()
  if(this.onFoot&&this.savedLook){Object.assign(this,this.savedLook);this.savedLook=null}
 }
 carriageView(){
  const guest=this.r.totti,third=this.concert||guest,both=this.concert&&guest
  // The seller may have walked on while we waited on the platform.
  // Stand across the aisle and look towards him, clear of the end seats.
  if(this.seller&&(!third||this.preferRoses)){
   this.walker.car=this.seller.car
   this.walker.x=-Math.sign(this.seller.x)*.31
   this.walker.z=Math.min(6.7,this.seller.z+2.4)
   this.walker.bearing=Math.PI+this.walker.x*.42
   this.pan=0;this.tilt=-.10;this.zoom=1
   return
  }
  this.walker.car=third?concertCar:0
  this.walker.x=0;this.walker.z=both?-5.22:third?-5.85:2
  this.walker.bearing=Math.PI+(both?0:guest?.39:this.concert?-.367:0)
  this.pan=0;this.tilt=third?-.175:-.026;this.zoom=1
 }
 stepOff(){
  if(this.onPlatform||this.state!=='dwell'||this.door!==1||this.driver&&!this.ended)return
  // When both carriages have a visitor, reboarding reaches the other
  // one. Neither the seller nor the musician changes cars.
  this.preferRoses=this.walker.car===concertCar
  this.view='platform';this.walker.reset(this,true);this.savedLook=null
  this.pan=0;this.tilt=0;this.zoom=1;this.holds=true;this.timer=0;this.hintEnd=0
 }
 note(t,d=2.9){this.hint=t;this.hintEnd=this.elapsed+d}
 space(){
  if(this.onFoot)this.walker.jump(this)
  else if(this.driver&&this.onBoard&&!this.ended)this.enter()
 }
 enter(){
  if(this.ended)return
  if(this.state=='dwell'){
   if(this.onPlatform){
    if(this.door!==1||this.inDoor)return
    // Board train is the only shortcut. Walking keeps the actual carriage.
    this.view='car';this.walker.reset(this,false);this.savedLook=null
    this.carriageView()
    this.hintEnd=0;this.timer=0;this.holds=false;return
   }
   this.close()
  }else if(this.state=='run'&&this.stopped&&this.dist<=this.stopTolerance){this.arrive()}
  else if(this.state=='run'&&this.stopped&&Math.abs(this.s-this.at.s)<=3){this.state='opening';this.timer=0;this.power=0;this.audio.door(true)}
  else if(this.state=='run')this.note(this.stopped?'Stop closer to the platform marker':'Stop the train to open doors')
 }
 close(){
  if(!this.next||this.state!=='dwell'||!this.onBoard)return
  this.hintEnd=0;this.state='closing';this.holds=false;this.timer=0;this.power=0;this.audio.door(false)
 }
 arrive(){
  let diff=this.dist
  this.performance.push({name:this.next.name,error:Math.abs(diff),limit:this.excess||0,assisted:this.auto||this.skipUsed})
  this.excess=0;this.skipUsed=false
  this.index++;this.faceSide=this.at.side;this.v=0;this.a=0;this.timer=0;this.power=0;this.holds=false
  this.state='opening';this.audio.door(true)
  this.audio.announce((this.next?'':'Capolinea. ')+this.at.name+'. Uscita lato '+(this.at.side>0?'destro.':'sinistro.'))
  if(this.driver&&!this.assist)this.note('Stop accuracy  '+Math.abs(diff).toFixed(1)+' m',4)
 }
 adjust(n){
  if(!this.driver||this.assist)return
  if(this.state!='run'){this.note('Close doors before departure');return}
  this.power=clamp(Math.round((this.power+n)*4)/4,-1,1)
 }
 skip(){
  if(!this.canSkip){
   if(this.onPlatform&&!this.ended)this.note('Board the train before skipping')
   return
  }
  this.s=this.next.s-Math.min(this.dist,148);this.faceSide=this.next.side
  this.door=0;this.state='run';this.v=Math.min(13.5,Math.sqrt(Math.max(0,this.dist)*1.44))
  this.power=0;this.timer=0;this.a=0;this.skipUsed=true;this.holds=false
  this.audio.announce('Prossima fermata, '+this.next.name)
 }
 retry(){this.s=this.next.s-180;this.v=12;this.power=0;this.a=0;this.state='run';this.timer=0;this.door=0}
 update(dt,walkingTime=dt){
  // The train clock can be accelerated. Keep jumps and walking in real time.
  this.walker.fall(walkingTime)
  if(this.seller)moveSeller(this.seller,walkingTime,this.walker)
  while(dt>.000001){let step=Math.min(.04,dt);this.step(step);dt-=step}
 }
 step(dt){
  this.elapsed+=dt;this.timer+=dt
  let side=this.state==='run'&&this.dist<184?this.target.side:this.at.side
  this.faceSide+=clamp(side-this.faceSide,-dt*.62,dt*.62)
  this.traffic(dt)
  if(this.state==='opening'){
   this.door=clamp(this.timer/opensec)
   if(this.door>=1){this.state='dwell';this.timer=0}
  }else if(this.state==='dwell'){
   if(!this.onBoard||this.holds)this.timer=0
   else if(this.auto&&this.secondsToDeparture<0&&this.next)this.close()
  }else if(this.state==='closing'){
   this.door=clamp((closesec-this.timer)/1.07)
   if(this.timer>=closesec){this.state='run';this.timer=0;this.door=0;this.audio.announce('Prossima fermata. '+this.next.name)}
  }else if(this.state==='run'){
   let d=this.dist
   if(this.auto){
    let top=(this.limit-2)/3.6
    for(let d=5;d<=180;d+=5){
     let cap=(this.r.limit(this.s+halfTrain+d)-3)/3.6
     top=Math.min(top,Math.sqrt(cap*cap+Math.max(0,d-17)*1.77))
    }
    let goal=Math.min(top,Math.sqrt(Math.max(0,1.66*d)))
    this.power=clamp((goal-this.v)*2,-1,1)
    if(d<=this.v*this.v/1.66+1.5)this.power=clamp(-(this.v*this.v/Math.max(.15,2*d)-.036)/1.116,-1,0)
    if(this.v<.21&&d>.08)this.power=.2
   }
   let force=this.power>0?this.power*(1.17-.016*this.v):this.power*1.116
   let drag=.027+this.v*this.v*.00018
   this.a=this.v<=.001&&force<drag?0:force-drag
   let v0=this.v
   this.v=clamp(this.v+dt*this.a,0,23.33)
   if(this.v<.014&&this.power<=0)this.v=0
   this.s+=.5*(this.v+v0)*dt
   if(this.overspeed)this.excess=(this.excess||0)+dt
   if(this.auto&&this.dist<=.09){this.s=this.next.s;this.arrive()}
   else if(!this.auto&&this.dist<-this.stopTolerance){this.v=0;this.power=0;this.state='missed'}
  }
 }
 camera(){
  let {s,r,view,at,walker}=this,angle=0,pitch=-.071,focal=.86
  let lateral=0,z=s+53.54,y=2.43
  let p
  if(view==='car'&&this.onPlatform){
   // A stationary preview, independent of the platform walker's coordinates.
   z=at.s+47;y=2.58;angle=Math.PI;focal=.82
  }else if(view==='platform'||view==='car'){
   p=walker.pose(this);z=p.s;angle=walker.heading(this)
   pitch=-.074;focal=.82
   if(walker.airborne)p.y+=walker.height
   else if(walker.speed>0)p.y+=.012*Math.sin(walker.travel*8.6)
  }else if(view=='outside'){
   // Look back from inside the track clearance. Platform sides, columns
   // and tunnel portals must never change the lateral offset in motion.
   lateral=-1.12;z=s+58.42
   y=2.54;angle=Math.PI-.235;pitch=-.033;focal=.89
  }else if(view=='cab'){
   // The driver's eyes are a metre behind the front glass.
   z=s+52.77;focal=.83;pitch=-.078
  }
  if(this.v>0&&!p){
   y+=.008*Math.sin(s*1.21)*this.v/18;lateral+=.013*Math.sin(s*.42)
  }
  p=p||r.pos(z,lateral,y);p.yaw+=angle+this.pan;p.pitch=clamp(pitch+this.tilt,-1.23,1.23);p.focal=focal;p.zoom=this.zoom;p.s=z
  if(view==='cab')p.widthFocal=1.27
  return p
 }
}
