import {Walker} from './walking.js?v=folla1'
import {clamp} from './engine.js'
const opensec=1.15,closesec=2
export class Service{
 constructor(route,start,driver,sound){
  this.r=route;this.index=start;this.s=route.stops[start].s
  this.start=start;this.driver=driver;this.audio=sound;this.v=0;this.a=0;this.power=0
  this.state='dwell';this.door=1;this.timer=0;this.elapsed=0;this.holds=false
  this.faceSide=this.at.side;this.walker=new Walker();this.rate=1;this.opposite=this.s+688;this.hint='';this.hintEnd=0
  this.view=driver?'cab':'platform';this.performance=[];this.pan=0;this.tilt=0;this.zoom=1;this.walker.reset(this)
 }
 get at(){return this.r.stops[this.index]}
 get next(){return this.r.stops[this.index+1]}
 get target(){return this.next||this.at}
 get dist(){return this.target.s-this.s}
 get limit(){return this.r.limit(this.s+54)}
 get onFoot(){return this.view==='platform'||(this.view==='car'&&!this.driver&&!this.ended)}
 get inDoor(){return this.view==='car'&&this.walker.threshold}
 get boarding(){return this.state=='dwell'||this.state=='opening'}
 get stopped(){return this.v<.014}
 get auto(){return !this.driver||this.assist}
 get ended(){return !this.next&&this.state=='dwell'}
 get brakeAt(){return this.v*this.v/(2*1.04)+this.v*.63}
 get passing(){return clamp(1-Math.max(0,Math.abs(this.s-this.opposite)-52)/78)*(this.r.single(this.s)?0:1)}
 get tunnel(){return this.r.open(this.s+44)?0:1}
 get overspeed(){return this.v*3.6-this.limit>1}
 select(view){
  this.view=view;this.pan=0;this.tilt=0;this.zoom=1;this.walker.reset(this)
  // Only the boarding shortcut or a camera selection changes carriage.
  // Walking through a door always keeps its real position and direction.
  if(view==='car'){
   if(this.concert)this.walker.car=2
   this.walker.x=0;this.walker.z=this.concert?-5.85:2
   this.walker.bearing=Math.PI-(this.concert?.367:0)
   this.tilt=this.concert?-.175:-.026
  }
 }
 note(t,d=2.9){this.hint=t;this.hintEnd=this.elapsed+d}
 enter(){
  if(this.ended)return
  if(this.state=='dwell'){
   if(this.view=='platform'){this.select('car');this.hintEnd=0;this.timer=0;this.holds=false;return}
   this.close()
  }else if(this.state=='run'&&this.stopped&&this.dist<=(this.r.line=='A'?5:10)){this.arrive()}
  else if(this.state=='run'&&this.stopped&&Math.abs(this.s-this.at.s)<=3){this.state='opening';this.timer=0;this.power=0;this.audio.door(true)}
  else if(this.state=='run')this.note(this.stopped?'Stop closer to the platform marker':'Stop the train to open doors')
 }
 close(){if(!this.next||this.state!='dwell'||this.view=='platform')return
  if(this.inDoor){this.note('Step clear of the doorway');return}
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
  if(!this.next||this.state=='missed')return
  if(this.view=='platform'||this.inDoor)this.select('car')
  this.s=this.next.s-Math.min(this.dist,148);this.faceSide=this.next.side
  this.door=0;this.state='run';this.v=Math.min(13.5,Math.sqrt(Math.max(0,this.dist)*1.44))
  this.power=0;this.timer=0;this.a=0;this.skipUsed=true;this.holds=false
  this.audio.announce('Prossima fermata, '+this.next.name)
 }
 retry(){this.s=this.next.s-180;this.v=12;this.power=0;this.a=0;this.state='run';this.timer=0;this.door=0}
 update(dt){
  while(dt>.000001){let step=Math.min(.04,dt);this.step(step);dt-=step}
 }
 step(dt){
  this.elapsed+=dt;this.timer+=dt
  let side=this.state==='run'&&this.dist<184?this.target.side:this.at.side
  this.faceSide+=clamp(side-this.faceSide,-dt*.62,dt*.62)
  this.opposite-=dt*15.3
  if(this.opposite<this.s-320)this.opposite=this.s+1380
  if(this.state==='opening'){
   this.door=clamp(this.timer/opensec)
   if(this.door>=1){this.state='dwell';this.timer=0}
  }else if(this.state==='dwell'){
   if(this.inDoor)this.timer=0
   if(this.auto&&this.timer>7&&!this.holds&&this.next&&this.view!='platform')this.close()
  }else if(this.state==='closing'){
   this.door=clamp((closesec-this.timer)/1.07)
   if(this.timer>=closesec){this.state='run';this.timer=0;this.door=0;this.audio.announce('Prossima fermata. '+this.next.name)}
  }else if(this.state==='run'){
   let d=this.dist
   if(this.auto){
    let top=(this.limit-2)/3.6
    for(let d=5;d<=180;d+=5){
     let cap=(this.r.limit(this.s+54+d)-3)/3.6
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
   else if(!this.auto&&this.dist<-(this.r.line=='A'?5:10)){this.v=0;this.power=0;this.state='missed'}
  }
 }
 camera(){
  let {s,r,view,at,walker}=this,angle=0,pitch=-.071,focal=.86
  let lateral=0,z=s+53.54,y=2.43
  let p
  if(view==='platform'||view==='car'){
   p=walker.pose(this);z=p.s;angle=walker.heading(this)
   pitch=-.074;focal=.82
   if(walker.speed>0)p.y+=.012*Math.sin(walker.travel*8.6)
  }else if(view=='outside'){
   let station=r.closest(s+59),on=Math.abs(station.s-s-59)<=r.half
   let side=on?station.side:-1
   lateral=(on?3.73:r.open(s+59)?2.84:1.885)*side;z=s+58.42
   y=on?2.54:2.16;angle=Math.PI+side*(on?.414:.238);pitch=-.033;focal=.89
  }else if(view=='cab'){focal=.83;pitch=-.078}
  if(this.v>0&&!p){
   y+=.008*Math.sin(s*1.21)*this.v/18;lateral+=.013*Math.sin(s*.42)
  }
  p=p||r.pos(z,lateral,y);p.yaw+=angle+this.pan;p.pitch=clamp(pitch+this.tilt,-1.23,1.23);p.focal=focal;p.zoom=this.zoom;p.s=z
  return p
 }
}
