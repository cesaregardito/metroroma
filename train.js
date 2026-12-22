import {nearestCar} from './walking.js'
import {Mesh,clamp} from './engine.js'
import {fleet} from './materials.js'
const black='#1e2228',silver='#d5d5cf',edge='#636e76',red='#bc1822'
function shell(t,inside,front,board,line){
 let m=new Mesh()
 m.box(0,.6,0,2.7,.48,17.55,'#484749')
 m.box(0,1.05,0,2.72,.04,17.46,'#8a8b86')
 m.box(0,3.38,0,2.61,.14,17.48,'#dcdeda')
 m.box(0,3.52,0,2.4,.15,16.3,'#999b9b')
 m.box(0,3.67,-1,1.78,.23,7.3,'#6b6d72')
 for(let z of [-5.91,5.91]){
  m.box(0,.25,z,2.41,.4,3.21,black)
  for(let b of [-1,1])for(let w of [-1,1])m.box(.78*b,.03,z+.89*w,.2,.41,.42,'#373338')
 }
 for(let side of [-1,1]){
  let x=1.38*side
  m.box(x*.98,.75,0,.085,.33,17.44,silver)
  m.box(x,3.19,0,.055,.23,17.4,silver)
  m.box(x*.992,3.36,0,.055,.07,17.4,'#a2a3a1')
  for(let z of [-6,-2,2,6]){
   for(let b of [-1,1])m.box(x,1.07,z+.766*b,.061,2.14,.073,black)
   m.box(x,1.063,z,.15,.036,1.47,edge)
   m.box(x-side*.05,3.197,z,.165,.135,1.58,edge)
   m.box(x-side*.063,3.155,z,.245,.045,.38,'#fef5d0')
   if(inside){
    m.side(x-side*.16,3.17,z-side*.77,z+side*.77,.18,board)
    for(let b of [-1,1]){
     m.box(x-side*.161,1.104,z+b*.858,.064,2.241,.048,'#f5cb40')
     m.box(x-side*.202,2.05,z+b*.859,.098,.25,.102,'#6e7775')
    }
   }
  }
  for(let z of [-4,0,4]){
   if(!inside)m.side(x,.84,z-side*1.225,z+side*1.225,2.57,t.window)
   else{
    m.box(x,1.09,z,.09,.925,2.465,silver)
    m.box(x,3.018,z,.065,.331,2.47,silver)
    for(let b of [-1,1]){
     m.box(x,2,z+b*1.16,.11,1.043,.18,silver)
     m.box(x-side*.02,1.999,z+b*1.061,.144,1.05,.049,black)
     m.box(x-side*.03,2.511+b*.516,z,.13,.06,2.18,black)
    }
    for(let j=0;j<4;j++){
     let tz=z-.849+j*.565,col=(j==0&&z==4)?'#4d84ab':line=='A'?'#ad2634':'#1986a6'
     m.box(side*1.043,1.454,tz,.548,.1,.547,col)
     m.box(side*1.257,1.525,tz,.119,.44,.55,col)
     m.box(side*1.095,1.08,tz,.396,.365,.54,'#78787a')
    }
    m.box(side*.724,1.08,z-.92,.048,2.3,.048,'#edc955')
   }
  }
  for(let b of [-1,1]){
   let z=7.725*b
   m.side(x,.84,z-side*.974,z+side*.974,2.55,silver)
   m.side(x+side*.018,1.643,z-side*.95,z+side*.95,.241,t.stripe)
   m.side(x+side*.027,2.016,z-side*.594,z+side*.594,1.058,'#23313c')
   m.side(x+side*.032,2.061,z-side*.541,z+side*.541,.96,'#3d5059')
   m.box(x+side*.059,2.3,z,.039,.64,.029,'#788a94')
   if(front&&b>0){
    m.box(x+side*.107,2.705,z+.305,.179,.45,.16,silver)
    m.box(x+side*.111,3.153,z+.305,.062,.157,.068,black)
   }
  }
  if(inside){
   m.box(.57*side,3.087,0,.045,.046,16.92,'#eec146')
   m.box(.72*side,3.352,0,.371,.055,17.45,'#ffffe8',1.18)
   for(let j=-7;j<=7;j++){
    m.box(.57*side,2.88,j,.023,.24,.026,black)
    m.box(.57*side,2.869,j,.031,.051,.157,'#f5c955')
   }
  }
 }
 if(front){
  m.quad([1.37,3.48,8.7],[-1.37,3.48,8.7],[-1.37,.68,8.952],[1.37,.68,8.952],t.face)
  m.box(0,.36,8.55,2.57,.29,.88,'#303238')
  for(let x of [-1,1])for(let j=0;j<4;j++)m.box(x,.38+j*.065,8.9,.56,.035,.28,edge)
  m.box(0,.25,8.96,.68,.26,.7,'#585856')
  if(inside){
   m.front(7.51,1.08,-1.34,1.34,2.27,'#c4c6c1')
   m.front(7.5,1.09,-.46,.46,2.21,edge);m.front(7.487,1.11,-.422,.422,2.17,silver)
   m.front(7.478,2,-.323,.323,.86,'#43535b')
   m.front(7.46,2.91,-.76,.76,.32,t.led,1.2)
  }
 }else m.front(8.845,.85,-1.34,1.34,2.55,black)
 m.front(-8.86,.857,-1.34,1.34,2.512,'#333136')
 if(inside){
  for(let side of [-1,1])m.box(side*.931,1.086,-8.71,.818,2.31,.1,silver)
  m.front(-8.69,1.11,.52,-.52,2.13,'#595954')
  m.front(-8.68,1.25,.4,-.4,1.87,'#a8a6a1')
  m.front(-8.67,1.97,.337,-.337,.83,'#34414a')
 }
 return m.seal()
}
function leaves(t,open,side,inside){
 let m=new Mesh()
 for(let b of [-1,1]){
  let x=b*(1.404+(side==b?open*.043:0))
  for(let z of [-6,-2,2,6])for(let j of [-1,1]){
   let h=z+j*(.373+(side==b?.745*open:0))
   if(inside){
    let xx=x-b*.086
    m.box(xx,1.09,h,.04,.877,.738,'#dcdfdc')
    m.box(xx,2.979,h,.043,.198,.738,'#dcdfdc')
    m.box(xx,1.958,h,.044,.047,.738,black);m.box(xx,2.947,h,.044,.05,.738,black)
    for(let a of [-1,1]){
     m.box(xx,1.96,h+.336*a,.046,1.038,.072,black)
     m.box(xx,1.09,h+.358*a,.06,2.084,.033,black)
    }
    m.box(xx-b*.039,1.69,h,.03,.09,.48,red)
   }else m.side(x,1.083,h-.372,h+.372,2.111,t.door)
  }
 }
 return m.seal()
}
export class Train{
 constructor(route,a){
  this.r=route
  let t=this.tx=fleet(route.line,route.dest,route.line=='A'?305:427)
  this.lead=shell(t,false,true,a.board,route.line)
  this.next=shell(t,false,false,a.board,route.line)
  this.interior=shell(t,true,true,a.board,route.line)
  this.middle=shell(t,true,false,a.board,route.line)
  this.shut=leaves(t,0,1,false)
  let tp=fleet(route.line,route.first,route.line=='A'?317:411)
  this.opposite=shell(tp,false,true,a.board,route.line)
 }
 draw(g,game){
  let r=this.r,s=game.s,mode=game.view,st=r.closest(s),inner=mode=='car'
  if(mode!='front'&&mode!='cab'){
   if(this.last!==game.door||this.side!==st.side){
    this.doors=leaves(this.tx,game.door,st.side,false)
    this.innerDoors=leaves(this.tx,game.door,st.side,true)
    this.tailDoors=leaves(this.tx,game.door,-st.side,false)
    this.tailInside=leaves(this.tx,game.door,-st.side,true)
    this.last=game.door;this.side=st.side
   }
   const walker=game.walker
   const nearDoor=mode==='platform'&&Math.abs(walker.x)<3.15&&game.door>0
   const current=inner?walker.car:nearDoor?nearestCar(walker.z+game.at.s-s):-1
   for(let j=0;j<6;j++){
    if(inner&&j!==current)continue
    let d=s+45-18*j,p=r.pos(d)
    if(j==5)p.yaw+=Math.PI
    let l=inner||r.open(d)||Math.abs(d-r.closest(d).s)<r.half+3?1:.49
    const inside=j===current,end=j===0||j===5
    g.draw(inside?(end?this.interior:this.middle):(end?this.lead:this.next),p,l)
    g.draw(j===5?(inside?this.tailInside:this.tailDoors):(inside?this.innerDoors:this.doors),p,l)
   }
  }
  let opp=game.opposite
  if(Math.abs(opp-s)<274){
   for(let j=0;j<6;j++){
    let d=opp-45+j*18,k=r.closest(d)
    if(Math.abs(k.s-d)<r.half?['stacked','split'].includes(k.layout):r.single(d)||r.separation(d)>5.4)continue
    let p=r.pos(d,r.separation(d));if(j!=5)p.yaw+=Math.PI
    let l=r.open(d)||Math.abs(d-k.s)<r.half?1:.7
    g.draw(j==0||j==5?this.opposite:this.next,p,l);g.draw(this.shut,p,l)
   }
  }
 }
}
