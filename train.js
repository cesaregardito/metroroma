import {returnBoreLength,trafficRange} from './route.js?v=binari'
import {carCount,lastCar,carCenter,doors,seatRows,seatPosition,concertCar} from './carriage.js?v=pulizia'
import {Mesh,clamp} from './engine.js?v=pulizia'
import {fleet} from './materials.js?v=pulizia'
import {drawRiders} from './passengers.js?v=edicola'
import {amplifier} from './amplifier.js?v=pulizia'
import {drawMusician} from './musician.js?v=pulizia'
const black='#1e2228',silver='#d5d5cf',edge='#636e76',red='#bc1822'
const sides=[-1,1]

// Keep the painted metal, seals, livery and fleet numbers. The glazing is a
// cutout, so the very same seats and handrails are visible from either side.
function stock(line,dest,number){
 const t=fleet(line,dest,number)
 for(const [texture,x,y,w,h,r] of [[t.window,42,76,428,194,10],[t.door,18,28,92,208,8]]){
  const c=texture.c.getContext('2d')
  c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();c.clearRect(x,y,w,h);c.restore()
 }
 // The door begins above the lower body panel; line up its red band in metres.
 const door=t.door.c,c=door.getContext('2d')
 c.drawImage(door,0,350,128,56,0,264,128,56)
 c.fillStyle=t.stripe;c.fillRect(4,309,120,60)
 return t
}
function upright(m,x,z,y,h,w,col){
 // Narrow rails have two crossing profiles in the horizontal plane.
 m.side(x,y,z-w/2,z+w/2,h,col)
 m.front(z,y,x-w/2,x+w/2,h,col,.87)
}
function seats(m,side,z,line){
 const x=side*1.03,seat=line==='A'?'#ad2634':'#1986a6'
 m.side(side*.89,1.07,z-1.11,z+1.11,.39,'#636569')
 m.flat(1.45,side*.77,side*1.32,z-1.13,z+1.13,'#552a30')
 for(let j=0;j<4;j++){
  const t=seatPosition(z,j),col=j===0&&z===4?'#4d84ab':seat
  m.flat(1.554,side*.77,side*1.27,t-.275,t+.275,col,1.13)
  m.side(side*.77,1.45,t-.275,t+.275,.104,col,.75)
  m.side(side*1.21,1.545,t-.275,t+.275,.425,col)
 }
 for(let b of sides){
  m.front(z+b*1.127,1.45,x-.26,x+.26,.104,seat,.82)
  m.front(z+b*1.127,1.55,side*1.21,side*1.31,.42,seat,.8)
  m.front(z+b*1.11,1.07,side*.89,side*1.32,.39,edge)
 }
 upright(m,side*.724,z-.92,1.08,2.3,.048,'#edc955')
}
function wall(m,t,side,z,line){
 const x=1.38*side
 m.side(x,.84,z-side*1.225,z+side*1.225,2.57,t.window)
 // Recessed inner lining and reveals around the window aperture.
 m.side(side*1.304,1.06,z-1.23,z+1.23,.984,silver)
 m.side(side*1.304,3.032,z-1.23,z+1.23,.36,silver)
 for(let b of sides){
  const edgeZ=z+b*1.022
  m.side(side*1.304,2.044,edgeZ,z+b*1.23,.988,black)
  m.front(edgeZ,2.044,side*1.304,x,.988,black)
 }
 for(let y of [2.044,3.032]){
  m.flat(y,side*1.304,x,z-1.025,z+1.025,black)
  m.side(side*1.302,y-.025,z-1.06,z+1.06,.05,black)
 }
 seats(m,side,z,line)
}
function gangway(m,end){
 const z=8.66*end
 m.front(z,1.065,-1.35,1.35,2.33,silver)
 m.front(z-end*.02,1.11,-.52,.52,2.13,'#595954')
 m.front(z-end*.027,1.25,-.4,.4,1.87,'#a8a6a1')
 m.front(z-end*.033,1.97,-.337,.337,.83,'#34414a')
 m.front(end*8.75,.835,-1.38,1.38,2.57,black)
}
function shell(t,front,board,line){
 const m=new Mesh()
 m.flat(.6,-1.35,1.35,-8.77,8.77,'#484749')
 m.flat(1.078,-1.38,1.38,-8.74,8.74,'#8a8b86')
 m.flat(3.38,-1.38,1.38,-8.74,8.74,'#dcdeda')
 m.flat(3.52,-1.37,1.37,-8.74,8.74,'#b8b8b2')
 m.box(0,3.52,0,2.4,.15,16.3,'#999b9b')
 m.box(0,3.67,-1,1.78,.23,7.3,'#6b6d72')
 for(let z of [-5.91,5.91]){
  m.box(0,.25,z,2.41,.4,3.21,black)
  for(let b of sides)for(let w of sides)m.box(.78*b,.03,z+.89*w,.2,.41,.42,'#373338')
 }
 for(let side of sides){
  const x=1.38*side
  m.side(x*.98,.6,-8.74,8.74,.26,edge)
  m.side(x-side*.024,.84,-8.74,8.74,.243,silver)
  m.side(x-side*.024,3.19,-8.74,8.74,.227,silver)
  m.side(x*.992,3.41,-8.74,8.74,.11,'#a2a3a1')
  for(let z of doors){
   for(let b of sides){
    const j=z+.766*b
    m.side(x+side*.006,1.07,j-.037,j+.037,2.14,black)
    m.front(j-b*.037,1.07,x-side*.096,x,2.14,black)
    upright(m,x-side*.161,z+b*.858,1.08,2.3,.064,'#f5cb40')
    upright(m,x-side*.17,z+b*.867,2.05,.25,.096,'#6e7775')
   }
   m.flat(1.086,x-side*.078,x+side*.116,z-.735,z+.735,edge)
   m.flat(3.184,x-side*.207,x+side*.015,z-.79,z+.79,'#fffde4')
   m.side(x-side*.21,3.185,z+side*.77,z-side*.77,.195,board)
  }
  for(let z of seatRows)wall(m,t,side,z,line)
  for(let b of sides){
   const z=7.725*b
   m.side(x,.84,b*6.775,b*8.75,1.176,silver)
   m.side(x+side*.018,1.673,z-side*.95,z+side*.95,.246,t.stripe)
   m.side(x,3.074,b*6.775,b*8.75,.34,silver)
   m.side(x,2.016,b*6.775,b*7.131,1.058,silver)
   m.side(x,2.016,b*8.319,b*8.75,1.058,silver)
   for(let i of sides)m.side(x,2.016,z+i*.594,z+i*.541,1.058,black)
   m.side(x,2.016,z-.541,z+.541,.045,black)
   m.side(x,3.021,z-.541,z+.541,.053,black)
   upright(m,x+side*.013,z,2.04,1.008,.038,'#788a94')
   if(front&&b>0){
    m.side(x,2.061,z-.541,z+.541,.96,'#3d5059')
    m.quad([x,3.48,8.7],[side*1.37,3.48,8.7],[side*1.37,.68,8.952],[x,.68,8.7],silver)
    m.box(x+side*.107,2.705,z+.305,.179,.45,.16,silver)
    m.box(x+side*.111,3.153,z+.305,.062,.157,.068,black)
   }
  }
  m.flat(3.087,side*.547,side*.593,-8.46,8.46,'#eec146')
  m.side(side*.57,3.087,-8.46,8.46,.046,'#eec146')
  m.flat(3.352,side*.534,side*.906,-8.72,8.72,'#ffffe8',1.18)
  for(let j=-7;j<=7;j++){
   upright(m,side*.57,j,2.88,.24,.026,black)
   m.side(side*.57,2.869,j-.079,j+.079,.051,'#f5c955')
  }
 }
 if(front){
  m.quad([1.37,3.48,8.7],[-1.37,3.48,8.7],[-1.37,.68,8.952],[1.37,.68,8.952],t.face)
  m.box(0,.36,8.55,2.57,.29,.88,'#303238')
  for(let x of [-1,1])for(let j=0;j<4;j++)m.box(x,.38+j*.065,8.9,.56,.035,.28,edge)
  m.box(0,.25,8.96,.68,.26,.7,'#585856')
  m.front(7.51,1.07,-1.38,1.38,2.32,'#c4c6c1')
  m.front(7.5,1.09,-.46,.46,2.21,edge);m.front(7.487,1.11,-.422,.422,2.17,silver)
  m.front(7.478,2,-.323,.323,.86,'#43535b')
  m.front(7.46,2.91,-.76,.76,.32,t.led,1.2)
 }else gangway(m,1)
 gangway(m,-1)
 return m.seal()
}
function leaves(t,open,side){
 const m=new Mesh()
 for(let b of sides){
  const progress=side===b?open:0,x=b*(1.404+.072*progress),inside=x-b*.057
  for(let z of doors)for(let j of sides){
   const h=z+j*(.373+.745*progress)
   m.side(x,1.083,h-b*.372,h+b*.372,2.111,t.door)
   m.side(inside,1.086,h-.372,h+.372,1.138,'#dcdfdc')
   m.side(inside,3.075,h-.372,h+.372,.114,'#dcdfdc')
   for(let a of sides){
    m.side(inside,2.224,h+a*.259,h+a*.372,.851,black)
    m.front(h+a*.372,1.086,inside,x,2.104,black)
   }
   m.side(inside-b*.002,2.194,h-.273,h+.273,.036,black)
   m.side(inside-b*.002,3.068,h-.273,h+.273,.036,black)
   m.side(inside-b*.002,1.69,h-.24,h+.24,.09,red)
  }
 }
 return m.seal()
}

// Reject only whole cars outside the view frustum, never replace their
// geometry according to the observer's distance or chosen camera.
function visible(g,p){
 const dx=p.x-g.cam.x,dz=p.z-g.cam.z,dy=2-g.cam.y
 const x=dx*g.ca-dz*g.sa,l=dx*g.sa+dz*g.ca,y=dy*g.cb-l*g.sb,z=l*g.cb+dy*g.sb
 const radius=9.8
 return z>=-radius&&z<=245+radius&&
  Math.abs(x)<=g.rx*z+radius*Math.hypot(1,g.rx)&&
  Math.abs(y)<=g.ry*z+radius*Math.hypot(1,g.ry)
}
// Inside the saloon the last side windows end 8.27 m from the centre.
// Only skip a car if its whole box projects behind a solid end wall.
// Test in the observer's carriage frame so bends still reveal other cars.
function occluder(cam,car){
 const a=Math.sin(car.yaw),b=Math.cos(car.yaw)
 const x=b*(cam.x-car.x)-a*(cam.z-car.z),z=a*(cam.x-car.x)+b*(cam.z-car.z)
 if(Math.abs(x)>1.2||Math.abs(z)>6.7||cam.y<1.2||cam.y>3.2)return null
 return p=>{
  const u=Math.abs(Math.sin(p.yaw-car.yaw)),v=Math.abs(Math.cos(p.yaw-car.yaw))
  const along=a*(p.x-car.x)+b*(p.z-car.z)
  const nearest=Math.abs(along)-9.36*v-1.6*u
  if(nearest<8.8)return false
  const lateral=Math.abs(b*(p.x-car.x)-a*(p.z-car.z))+9.36*u+1.6*v
  const from=Math.sign(along)*z,weight=(8.4-from)/(nearest-from)
  return Math.abs(x)*(1-weight)+lateral*weight<1.24
 }
}
export class Train{
 constructor(route,a){
  this.r=route
  const t=this.tx=stock(route.line,route.dest,route.line=='A'?305:427)
  this.lead=shell(t,true,a.board,route.line)
  this.middle=shell(t,false,a.board,route.line)
  const tp=this.returnStock=stock(route.line,route.first,route.line=='A'?317:411)
  this.opposite=shell(tp,true,a.board,route.line)
  this.shut=leaves(tp,0,1)
 }
 draw(g,game){
  const r=this.r,s=game.s,mode=game.view,st=r.closest(s)
  if(mode!=='front'&&mode!=='cab'){
   if(this.last!==game.door||this.side!==st.side){
    this.doors=leaves(this.tx,game.door,st.side)
    this.tailDoors=leaves(this.tx,game.door,-st.side)
    this.last=game.door;this.side=st.side
   }
   const hidden=occluder(g.cam,r.pos(s+carCenter(game.walker.car)))
   for(let j=0;j<carCount;j++){
    const d=s+carCenter(j),p=r.pos(d)
    if(!visible(g,p)||hidden?.(p))continue
    if(j===lastCar)p.yaw+=Math.PI
    const l=r.open(d)?1:1-.23*clamp((Math.abs(d-r.closest(d).s)-r.half)/20)
    g.draw(j===0||j===lastCar?this.lead:this.middle,p,l)
    g.draw(j===lastCar?this.tailDoors:this.doors,p,l)
    if(game.concert&&j===concertCar){
     g.draw(amplifier(),p,l)
     if(Math.abs(s+1.09-g.cam.s)<30)drawMusician(g,p,l,game)
    }
    if(Math.abs(d-g.cam.s)<50)drawRiders(g,r,j,p,l)
   }
  }
  this.drawOpposite(g,s,game.opposite,game.farStop,game.farDoor)
 }
 drawOpposite(g,s,opp,stop,door=0){
  const r=this.r
  if(door&&door!==this.lastReturnDoor){
   this.farDoors=leaves(this.returnStock,door,1)
   this.farTail=leaves(this.returnStock,door,-1)
   this.lastReturnDoor=door
  }
  if(Math.abs(opp-s)<trafficRange){
   for(let j=0;j<carCount;j++){
    let d=opp-carCenter(j),k=r.closest(d)
    // Keep an entire car while either end is visible in the far bore.
    const depth=Math.abs(k.s-d)-r.half
    const split=k.layout==='split'&&depth<10
    const bore=r.returnBore(d,k)
    if(stop&&(!split||k!==stop))continue
    if(bore&&depth>=returnBoreLength-15)continue
    if(!split&&!bore&&(depth<0?k.layout==='stacked':r.single(d)||r.separation(d)>5.4))continue
    const gap=r.separation(split?k.s:d),p=r.pos(d,gap)
    if(!visible(g,p))continue
    if(!split&&depth>-9&&(bore||k.layout==='side')){
     // Align each rigid car to the chord of its own curved rail.
     const a=r.pos(d-9,bore?r.separation(d-9):gap),b=r.pos(d+9,bore?r.separation(d+9):gap)
     p.yaw=Math.atan2(b.x-a.x,b.z-a.z)
    }
    if(j!==lastCar)p.yaw+=Math.PI
    const l=bore?.025+.975*(1-clamp(depth/75))**2:r.open(d)||depth<0?1:.7
    g.draw(j===0||j===lastCar?this.opposite:this.middle,p,l)
    g.draw(door?(j===lastCar?this.farTail:this.farDoors):this.shut,p,l)
    if(Math.abs(d-g.cam.s)<50)drawRiders(g,r,j,p,l,true)
   }
  }
 }
}
