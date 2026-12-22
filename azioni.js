import {clamp,mix,rand,texture} from './engine.js?v=pulizia'

// A passenger's activity belongs to the passenger, not to the current camera.
const solo=['paper','book','beer','music','pass','watch','fan'],bench=[...solo,'sleep']
export function activityFor(seed,seated){
 const choice=rand(seed+245.78)
 if(choice<.21)return 'rest'
 if(choice<.42)return 'phone'
 const choices=seated?bench:solo
 return choices[Math.floor(rand(seed+77.33)*choices.length)]
}

// Pairs occupy two consecutive seats under the same window. Seat numbers and
// the local X direction both reverse at the far end of the train.
export function pairPassengers(row){
 for(let i=1;i<row.length;i++){
  const a=row[i-1],b=row[i]
  if(Math.abs(b.k-a.k)!==1||rand(a.k+613.52)>.45)continue
  const side=-Math.sign((b.z-a.z)*a.x)
  const activity=rand(a.k+644.3)<.46?'couple':'chat'
  Object.assign(a,{activity,side,sync:a.k})
  Object.assign(b,{activity,side:-side,sync:a.k})
  break
 }
}

const period={beer:8.7,watch:10.1,chat:3.5,music:1.04,fan:1.36,
 paper:5,book:5,sleep:5.8,couple:5.7,phone:4}
// One search per person. The first quarter of the pose range is the hand
// inside the bag. The rest lifts the pass exactly once and ends in a hold.
export const searchSeconds=20
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export const passLift=k=>clamp((k-.25)/.75)
export const passReach=k=>k<.25?8*k-1:0
export function gesture(activity,seed,side,seconds){
 if(activity==='rest')return 0
 if(activity==='pass'){
  if(seconds>=searchSeconds){
   const lift=smooth((seconds-searchSeconds)/.72)
   return .25+.75*Math.round(lift*24)/24
  }
  const phase=rand(seed+218.71)*Math.PI*2
  const swing=Math.sin(seconds*4.6+phase+.62*Math.sin(seconds*3.1))
  const feel=.68*swing+.32*Math.sin(seconds*8.46+phase)
  return (12+Math.round(11*feel*smooth((searchSeconds-seconds)/.47)))/96
 }
 const t=seconds/period[activity]+rand(seed+218.71)
 let k=.5-.5*Math.cos(t*2*Math.PI)
 if(activity==='beer'||activity==='watch')k=clamp((k-.53)*2.65)
 if(activity==='chat'&&side<0)k=1-k
 // Quantise the pose, not time, so that both halves of a gesture share meshes.
 return Math.round(k*14)/14
}

const news=[]
function newspaper(page){
 if(!news[page])news[page]=texture(256,512,(c,w,h)=>{
  c.scale(1,4/3)
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const type=(s,y,size,color)=>{
   c.font='900 '+size+'px Georgia, serif';c.textAlign='center'
   c.fillStyle=color;c.fillText(s,w/2,y,w-18)
  }
  rect(0,0,w,h,'#eee9d9')
  if(page===1||page===2){
   const meteo=page===2
   rect(8,9,240,46,meteo?'#276677':'#962d29')
   type(meteo?'METEO':'CRONACA',44,34,'#fff7e2')
   type(meteo?'Piove soltanto':'Trovato un posto!',93,32,'#171c27')
   type(meteo?'se stendi i panni':'Era un passo carrabile',123,24,'#171c27')
   const disk=(x,y,r,col)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
   }
   if(meteo){
    rect(10,135,236,99,'#83adc7')
    disk(92,173,29,'#fad16a')
    for(const [x,y,r] of [[108,187,16],[138,173,30],[166,184,19]])disk(x,y,r,'#f5f4ed')
    rect(108,186,58,17,'#f5f4ed')
    for(let i=0;i<5;i++)rect(99+19*i,209+5*(i%2),5,12,'#275884')
   }else{
    rect(10,135,236,99,'#ba854d')
    for(let j=0;j<20;j++)rect(15+j*12,135,2,99,'#966332')
    rect(87,140,82,89,'#f5f4ed')
    disk(128,178,34,'#bb382e');disk(128,178,26,'#1c527c')
    c.save();c.translate(128,178);c.rotate(Math.PI/4)
    rect(-32,-4,64,8,'#bb382e');c.restore()
    type('PASSO CARRABILE',224,10,'#171c27')
   }
   for(let i=0;i<3;i++)for(let j=0;j<18;j++)
    rect(10+80*i,245+7*j,74-(j%6===4?15:0),3,'#696973')
   return
  }
  if(page===3){
   rect(8,9,240,46,'#194e6a')
   type('SPORT',44,34,'#fff7e2')
   type('Derby rinviato',93,32,'#171c27')
   type('L’arbitro cerca posto',123,24,'#171c27')
   rect(10,135,236,99,'#428763')
   c.strokeStyle='#e7e8d1';c.lineWidth=3;c.strokeRect(17,142,222,84)
   c.beginPath();c.arc(128,184,30,0,Math.PI*2);c.stroke()
   rect(127,142,3,84,'#e7e8d1')
   for(let i=0;i<2;i++)for(let j=0;j<18;j++)
    rect(10+120*i,245+7*j,113-(j%5===3?18:0),3,'#696973')
   return
  }
  rect(8,9,240,46,'#962d29');type('ER BINARIO',44,34,'#fff7e2')
  type('Arriva il bus,',93,35,'#171c27');type('era un miraggio',125,32,'#171c27')
  rect(10,136,157,92,'#8ebbbf');rect(10,206,157,22,'#686771')
  rect(25,159,124,47,'#bd3631');rect(28,163,118,22,'#303a47')
  for(let i=0;i<5;i++)rect(29+i*23,163,2,22,'#dedfd8')
  for(const x of [44,128]){
   c.fillStyle='#242432';c.beginPath();c.arc(x,206,10,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<3;i++)for(let j=i===2?0:14;j<34;j++)
   rect(10+80*i,137+7*j,74-(j%6===4?15:0),3,'#696973')
 })
 return news[page]
}
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
const plus=(a,b,r=1)=>a.map((v,i)=>v+r*b[i])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=p=>p.map(x=>x/(Math.hypot(...p)||1))
const ink='#1c2533',metal='#d5dee0',gold='#ffd050'
function tube(m,a,b,r,color,end=r,n=7,capped=false){
 const v=unit(plus(b,a,-1)),u=unit(cross(v,Math.abs(v[1])<.9?[0,1,0]:[1,0,0])),w=cross(v,u)
 let p,q
 for(let i=0;i<=n;i++){
  const t=i*Math.PI*2/n,d=plus(u.map(x=>x*Math.cos(t)),w,Math.sin(t))
  const x=plus(a,d,r),y=plus(b,d,end)
  if(i){
   m.quad(p,x,y,q,color,.94-.12*d[2]+.08*d[1])
   if(capped){m.quad(p,x,a,a,color,.83);m.quad(q,y,b,b,color,1.04)}
  }
  p=x;q=y
 }
}
function bead(m,[x,y,z],r,color,h=r){
 tube(m,[x,y-h,z],[x,y-h*.28,z],.007,color,r,6)
 tube(m,[x,y-h*.28,z],[x,y+h*.51,z],r,color,r*.94,6)
 tube(m,[x,y+h*.51,z],[x,y+h,z],r*.94,color,.006,6)
}
export function headphones(m){
 for(const s of [-1,1]){
  tube(m,[s*.115,1.56,-.03],[s*.101,1.664,-.029],.014,ink)
  tube(m,[s*.101,1.66,-.029],[s*.045,1.71,-.029],.014,ink)
  tube(m,[s*.103,1.546,-.03],[s*.14,1.546,-.03],.06,ink,.05,10,true)
  tube(m,[s*.14,1.546,-.03],[s*.146,1.546,-.03],.04,gold,.04,10,true)
 }
 tube(m,[-.052,1.71,-.029],[.052,1.71,-.029],.014,ink)
}

const bags=[
 {trim:'#214b56',cloth:'#f0dab0',sun:'#ed6a36'},
 {trim:'#52203e',cloth:'#efbeb5',sun:'#dd443e'},
 {trim:'#152e54',cloth:'#a6e2d4',sun:'#fff0af'}
]
let ticket
function tote(m,base,top,z,grip,style){
 const {trim,cloth,sun}=style
 // A screen-printed aqueduct and stone pine on the front panel.
 if(!style.print)style.print=texture(256,128,c=>{
  c.fillStyle=cloth;c.fillRect(0,0,256,128)
  c.fillStyle=sun;c.beginPath();c.arc(108,62,47,0,2*Math.PI);c.fill()
  c.fillStyle=trim;c.fillRect(20,66,201,45);c.fillRect(189,34,6,56)
  c.beginPath();c.ellipse(192,36,49,21,0,0,2*Math.PI);c.fill()
  c.fillStyle=cloth
  for(let x=40;x<=200;x+=40){
   c.fillRect(x-14,91,28,21)
   c.beginPath();c.arc(x,91,14,0,Math.PI*2);c.fill()
  }
 })
 // The bag rests on the knees or hangs by both handles in the other hand.
 const rim=(s,t)=>[s*.175,top,z+t*.074]
 for(const t of [-1,1]){
  const hem=s=>[s*.145,base+.048,z+t*.068]
  m.quad(rim(-1,t),rim(1,t),hem(1),hem(-1),t<0?style.print:cloth)
  for(const s of [-1,1]){
   const tab=[s*.096,top,z+t*.074]
   tube(m,tab,grip,.012,trim,.01,5)
   m.box(tab[0],top-.025,tab[2],.023,.025,.008,trim)
  }
  const fold=[t*.142,top-.026,z]
  const foot=s=>[t*.145,base+.048,z+s*.068]
  m.quad(rim(t,-1),fold,foot(0),foot(-1),cloth,.72)
  m.quad(fold,rim(t,1),foot(1),foot(0),cloth,.84)
 }
 m.box(0,base,z,.29,.048,.136,trim)
}

// The hands and the props use one set of anchors. Dimensions here are in
// body coordinates before scaling to the passenger's height and seat.
export function arms(m,activity,k,side,seated,short,coat,skin,hue,trim,body){
 const arm=body?.arm??1
 const sitting=s=>[s*.108,.965,-.282],hanging=s=>[s*(body?body.hip+.041*arm:.245),.795,-.105]
 const hands={},elbows={}
 for(const s of [-1,1]){
  hands[s]=seated?sitting(s):hanging(s)
  elbows[s]=[s*.235,1.045,seated?-.061:-.018]
 }
 const both=(w,y,z)=>{
  for(const s of [-1,1]){
   hands[s]=[s*w,y,z];elbows[s]=[s*.234,1.081,-.135]
  }
 }
 if(activity==='phone'){
  both(.055,1.227+.018*k,-.295)
  m.box(0,1.19+.018*k,-.32,.09,.147,.019,ink)
  m.box(-.023,1.3+.018*k,-.332,.023,.024,.01,'#68797f')
 }else if(activity==='sleep'){
  both(.093,.992,-.294)
  for(const s of [-1,1])hands[s]=[-s*.076,.97+.034*s,-.22]
 }else if(activity==='couple'){
  hands[side]=[side*.279,.75+.238/hue,-.29]
  elbows[side]=[side*.229,1.07,-.108]
 }else if(activity==='chat'){
  hands[side]=[side*(.205+.042*k),1+.263*k,-.29-.065*k]
  elbows[side]=[side*.207,1.072,-.141]
  if(k>.28){
   const h=hands[side]
   tube(m,h,plus(h,[.006*side,.066,-.039]),.018,skin,.012)
  }
 }else if(activity==='paper'||activity==='book'){
  const paper=activity==='paper',w=paper?.213:.134,y=(paper?1.217:1.137)+.029*k
  const h=paper?.162:.098,z=paper?-.392:-.357
  both(w-.014,y-.032,z+.027)
  for(const s of [-1,1]){
   const page=(x,b,d=0)=>[s*x,y+b*h,z+.061*x/w-b*.049+d]
   const left=s>0?0:w,right=w-left
   const face=(l,r,d,c)=>m.quad(page(l,1,d),page(r,1,d),page(r,-1,d),page(l,-1,d),c,s>0?.96:1)
   if(paper){
    // Both renderers draw both sides of a quad. Give the folded newspaper
    // thickness and reverse the horizontal order only on the reader's spread.
    const depth=.004,edge='#d8d1bc'
    face(left,right,0,newspaper(s>0?0:3))
    face(right,left,depth,newspaper(s>0?1:2))
    for(const b of [-1,1])m.quad(page(0,b),page(w,b),page(w,b,depth),page(0,b,depth),edge)
    m.quad(page(w,1),page(w,-1),page(w,-1,depth),page(w,1,depth),edge,.87)
   }else{
    face(left,right,0,s>0?'#266875':'#14475b')
    tube(m,page(0,1),page(w,1),.01,'#fff6de')
    for(const j of [0,.28,.51]){
     const a=page(.022,j),b=page(w-.022,j)
     a[2]-=.003;b[2]-=.003;tube(m,a,b,.006,gold)
    }
   }
  }
 }else if(activity==='beer'){
  const top=blend([.168,1.147,-.32],[.008,1.478,-.152],k)
  const v=[0,-Math.cos(1.48*k),-Math.sin(1.48*k)]
  const at=t=>plus(top,v,t),r=.037
  tube(m,at(0),at(.16),r,metal,r,10,true)
  tube(m,at(.008),at(.152),r+.001,'#007561',r+.001,10)
  tube(m,at(.029),at(.088),r+.002,'#ffb72c',r+.002,10)
  tube(m,at(.043),at(.072),r+.003,'#a11d27',r+.003,10)
  hands[1]=plus(at(.113),[.031,0,.001])
  elbows[1]=blend([.24,1.02,-.096],[.25,1.23,-.243],k)
 }else if(activity==='pass'){
  const reach=passReach(k),lift=passLift(k)
  const base=seated?.75+.174/hue:.77+.012*reach-.022*lift
  const top=base+(seated?.223:.261),z=(seated?-.293:-.267)+.012*reach
  hands[-1]=[-.117+.011*reach,top+.125,z]
  elbows[-1]=[-.23,1.05,-.115]
  tote(m,base,top,z,hands[-1],bags[parseInt(coat.slice(1),16)%bags.length])
  // Probe both corners and the bottom, clear the rim, then turn the wrist.
  const inside=[.036+.064*reach,top-.116+.051*reach*reach,z-.018*reach]
  const turn=smooth((lift-.46)/.54)
  hands[1]=blend(blend(inside,[.062,top+.064,z],smooth(lift/.56)),[.15,1.306,-.339],turn)
  elbows[1]=blend([.222+.027*reach,top+.116+.025*Math.abs(reach),-.219-.034*reach],[.253,1.108,-.175],lift)
  if(lift>0){
   if(!ticket)ticket=texture(128,64,c=>{
    c.fillStyle='#fff9e2';c.fillRect(0,0,128,64)
    c.fillStyle='#e9452d';c.fillRect(0,0,128,18)
    c.fillStyle='#174576';c.fillRect(8,24,34,32)
    c.fillRect(48,26,70,6);c.fillRect(48,37,48,4)
    c.fillStyle='#fff';c.font='bold 28px sans-serif';c.fillText('M',13,50)
   })
   const card=(x,y)=>plus(hands[1],[x-.1,y+.012,y*turn*.52])
   m.quad(card(0,.055),card(.086,.055),card(.086,0),card(0,0),ticket)
   // Blank reverse and a stripe, so the M never reads backwards.
   const back=(x,y)=>plus(card(x,y),[0,0,.001])
   m.quad(back(.086,.055),back(0,.055),back(0,0),back(.086,0),'#fff9e2')
   const stripe=(x,y)=>plus(back(x,y),[0,0,.001])
   m.quad(stripe(.086,.046),stripe(0,.046),stripe(0,.035),stripe(.086,.035),ink)
  }
 }else if(activity==='watch'){
  const a=hands[-1]=blend(hands[-1],[.058,1.217,-.31],k)
  const b=elbows[-1]=blend(elbows[-1],[-.208,1.131,-.167],k)
  tube(m,blend(a,b,.19),blend(a,b,.32),.057,ink)
  const dial=plus(blend(a,b,.255),[0,.039,-.025])
  tube(m,dial,plus(dial,[0,.018,-.012]),.033,metal,.033,10,true)
  tube(m,plus(dial,[0,.018,-.012]),plus(dial,[0,.021,-.016]),.026,'#182230',.026,10,true)
  hands[1]=blend(hands[1],[.054,1.27,-.28],k)
  elbows[1]=blend(elbows[1],[.232,1.051,-.13],k)
 }else if(activity==='fan'){
  const pivot=hands[1]=[.13,1.172,-.305]
  elbows[1]=[.247,1.028,-.136]
  const rib=(i,r)=>{
   const a=(i-6)*.18+.32,tilt=(k-.5)*.98
   return plus(pivot,[r*Math.sin(a),r*Math.cos(a)*Math.cos(tilt),r*Math.cos(a)*Math.sin(tilt)])
  }
  for(let i=0;i<12;i++){
   const band=(l,h,c)=>m.quad(rib(i,h),rib(i+1,h),rib(i+1,l),rib(i,l),c)
   band(.065,.211,i%2?'#de234d':'#ff6953')
   band(.211,.224,i%2?'#792654':'#992960')
   tube(m,pivot,rib(i,.22),.003,gold,.002,4)
  }
  tube(m,pivot,rib(12,.22),.003,gold,.002,4)
 }
 for(const s of [-1,1]){
  const reach=body?body.shoulder-.218:0
  const fitted=body?.fitted
  const shoulder=[s*(.201+reach)+(activity==='couple'?side*.069:0),fitted?1.369-.061*arm:1.312,0],elbow=elbows[s],hand=hands[s]
  // Move elbows around the waist, leaving pairs' hands and props attached.
  if(body){
   const room=(body.waist-.194)*.75
   elbow[0]+=s*room
  }
  const cuff=blend(shoulder,elbow,.67)
  bead(m,shoulder,(fitted?.068:.076)*arm,coat,.067*arm)
  const sleeveEnd=short?(fitted?.063:.075):.061
  tube(m,shoulder,short?cuff:elbow,(fitted?.064:.079)*arm,coat,sleeveEnd*arm)
  if(trim)tube(m,blend(shoulder,elbow,.608),cuff,.076,trim,.076)
  if(short)tube(m,cuff,elbow,.055*arm,skin,.049*arm,7,true)
  const sleeve=short?skin:coat
  const handSize=.5+.5*arm
  bead(m,elbow,(short?.05:.061)*arm,sleeve)
  tube(m,elbow,hand,(short?.049:.062)*arm,sleeve,.039*handSize)
  bead(m,hand,.047*handSize,skin,.05*handSize)
 }
}
