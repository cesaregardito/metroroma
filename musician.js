// A fictional street guitarist. Coordinates are metres above the carriage floor.
import {Mesh,mix,clamp} from './engine.js?v=pulizia'
import {guitar} from './guitar.js?v=pulizia'
import {playing} from './rhythm.js?v=pulizia'

const skin='#bd7d56',light='#ce9068',hair='#382422',ink='#24252b'
const shirt='#27665e',trim='#174741',tee='#eee4cc',jeans='#344057',rust='#c34925'
const {cos,sin,PI}=Math,turn=PI*2
const offset=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s)
const lerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
function unit(a){
 const length=Math.hypot(...a)||1
 return a.map(v=>v/length)
}
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]

// A loft for tapered clothing, heads and shoes. The last two coordinates in
// each section shift its centre, allowing knees to flex over planted feet.
function shape(m,colour,rows,n=10){
 let prev
 for(const [y,w,d,x=0,z=0] of rows){
  const ring=Array.from({length:n},(_,i)=>[x+w*sin(turn*i/n),y,z+d*cos(turn*i/n)])
  if(prev)for(let i=0;i<n;i++){
   const j=(i+1)%n
   m.quad(prev[i],prev[j],ring[j],ring[i],colour,.89+.12*cos(turn*(i+.5)/n-.65))
  }
  prev=ring
 }
}
function tube(m,a,b,r,c,q=r,n=7){
 const dir=unit(offset(b,a,-1))
 const v=unit(cross(dir,Math.abs(dir[2])<.9?[0,0,1]:[0,1,0])),w=cross(dir,v)
 let u=a,t=b
 for(let i=0;i<=n;i++){
  const d=offset(v.map(x=>x*cos(i*turn/n)),w,sin(i*turn/n))
  const p=offset(a,d,r),s=offset(b,d,q)
  if(i)m.quad(u,t,s,p,c,.88+.14*d[2]+.08*d[1])
  u=p;t=s
 }
}
function bead(m,[x,y,z],r,c,h=r,d=r,n=7){
 shape(m,c,[[y-h,0,0,x,z],[y-h*.53,r*.85,d*.85,x,z],[y+h*.39,r,d,x,z],[y+h,.01*r,.01*d,x,z]],n)
}
function face(m,openness,t){
 const blink=cos(t*2.15)>.991,eye=blink?.0018:.006
 // Ears, jaw, nose, eyelids and a separate mouth, articulated on each vowel.
 shape(m,skin,[[.025,.044,.047,0,.048],[.068,.086,.084,0,.026],[.116,.098,.107,0,.009],[.199,.099,.108,0,-.002],[.236,.071,.085]],14)
 shape(m,hair,[[.008-.011*openness,.01,.02,0,.065],[.022-.011*openness,.057,.063,0,.051],[.061,.084,.093,0,.017],[.081,.089,.092,0,.009]],12)
 for(const s of [-1,1]){
  bead(m,[s*.098,.115,.003],.019,skin,.034,.02)
  bead(m,[s*.093,.141,-.035],.023,hair,.071,.059)
  bead(m,[s*.086,.092,.032],.012,hair,.045,.02)
  bead(m,[s*.039,.139,.108],.015,tee,eye,.004)
  bead(m,[s*.037,.139,.112],.006,ink,eye,.003)
  tube(m,[s*.018,.162,.109],[s*.062,.158+.004*sin(t*4),.088],.005,hair,.003)
 }
 bead(m,[0,.111,.117],.015,light,.026,.016)
 bead(m,[0,.085,.112],.043,hair,.009,.006)
 const depth=.006+.015*openness
 bead(m,[0,.07-.009*openness,.113],.035-.01*openness,'#602f28',depth+.005,.006)
 bead(m,[0,.07-.009*openness,.117],.031-.009*openness,'#301d21',depth,.005)
 if(openness>.4)bead(m,[0,.072+.004*openness,.121],.021,tee,.003,.0015)
 // Rust wool hat with a ribbed turn-up, curls and a small woven patch.
 shape(m,rust,[[.174,.111,.117,0,-.014],[.222,.116,.127,0,-.019],[.265,.095,.102,0,-.038],[.29,.061,.071,.012,-.064],[.303,.003,.003,.016,-.075]],14)
 shape(m,'#da622f',[[.178,.119,.13,0,-.015],[.181,.123,.132,0,-.015],[.223,.12,.128,0,-.016],[.226,.115,.124,0,-.015]],16)
 for(let i=0;i<20;i++){
  const a=i*turn/20
  tube(m,[.122*sin(a),.18,.132*cos(a)-.015],[.12*sin(a),.222,.128*cos(a)-.016],.0018,'#b94627',.0016,4)
 }
 m.box(.018,.188,.115,.039,.028,.005,tee)
 m.box(.018,.196,.118,.024,.004,.001,ink)
 // Ear hook, boom and foam microphone windscreen.
 tube(m,[-.11,.15,-.023],[-.103,.14,-.098],.008,ink)
 tube(m,[-.103,.14,-.098],[.077,.14,-.109],.008,ink)
 bead(m,[-.111,.125,.007],.016,ink,.028,.024)
 tube(m,[-.115,.115,.014],[-.097,.081,.099],.004,ink)
 tube(m,[-.097,.081,.099],[-.051,.071,.151],.004,ink)
 bead(m,[-.049,.071,.15],.014,ink,.013,.017)
}
const frets={
 G:[.38,[1,2,3,3]],D:[.372,[2,3,2,0]],Em:[.395,[2,2,0,0]],C:[.383,[1,2,3,0]],D7:[.39,[1,2,2,0]],
 Bm:[.347,[2,3,4,4]],Am:[.394,[1,2,2,0]],G7:[.375,[1,2,3,0]],F:[.373,[1,2,3,3]],E7:[.392,[1,2,0,0]],
 A7:[.396,[2,2,0,0]],C7:[.375,[1,2,3,3]],Dm:[.372,[1,2,3,0]],
 Bb:[.356,[1,3,3,3]],Gm:[.324,[3,3,5,5]],Fm:[.38,[1,1,3,3]]
}

function performer(seconds,idle){
 const active=seconds>=0
 const {phase,mouth,stroke,chord}=active?playing(seconds):{phase:idle*.55,mouth:0,stroke:.27+.09*sin(idle*2),chord:'G'}
 const pulse=phase*turn,beat=active?1:.27,sway=.041*beat*sin(pulse/4+.34)
 const drop=beat*(.5+.5*cos(pulse-.38)),hip=sway*.72
 const bob=-.024*drop,lean=.015*cos(pulse/4)*beat
 const m=new Mesh()
 for(const s of [-1,1]){
  const x=s*.167,z=s*.062
  for(const [w,d,y,col] of [[.14,.206,.003,'#81817d'],[.11,.178,.005,'#72736e'],[.081,.153,.006,'#555651']]){
   const side=k=>[x+w*cos(turn*k/10),y,z+.048+d*sin(turn*k/10)]
   const centre=[x,y,z+.048]
   for(let j=0;j<10;j++)m.quad(centre,side(j),side(j+1),centre,col)
  }
  shape(m,jeans,[[.097,.075,.082,x,z],[.18,.071,.071,x,z],[.4,.069,.077,x+s*.009,z+.035+drop*.046],[.47,.077,.089,x,z+.062+drop*.056],[.68,.092,.101,x*.81+hip*.5,z*.6+.02],[.89+bob,.103,.119,s*.092+hip,0],[.94+bob,.086,.117,s*.075+hip,0]],8)
  shape(m,tee,[[0,.079,.152,x,z+.055],[.036,.084,.158,x,z+.055],[.044,.082,.155,x,z+.05]],8)
  shape(m,ink,[[.036,.085,.156,x,z+.053],[.073,.081,.15,x,z+.05],[.107,.078,.099,x,z+.006],[.14,.079,.091,x,z],[.143,0,0,x,z]],9)
  for(let n=0;n<3;n++)m.box(x,.076+n*.012,z+.156-.021*n,.076,.008,.021,tee)
 }
 const chest=(x,y,z)=>[x+mix(hip,sway,clamp((y-.8)*1.6)),y+bob,z+lean]
 m.transform=chest
 shape(m,shirt,[[.786,.199,.143],[.885,.194,.144],[1.14,.17,.13],[1.337,.217,.138],[1.41,.224,.114],[1.473,.094,.084]],12)
 m.quad([-.122,1.44,.115],[.122,1.44,.115],[.04,1.17,.142],[-.07,1.17,.142],tee)
 shape(m,skin,[[1.403,.073,.08,0,.015],[1.54,.065,.067,0,.024]])
 for(const s of [-1,1]){
  m.quad([s*.086,1.484,.012],[s*.141,1.419,.08],[s*.1,1.323,.156],[s*.054,1.392,.138],trim)
  m.quad([s*.086,1.484,.013],[s*.128,1.432,.087],[s*.099,1.347,.151],[s*.064,1.404,.141],shirt,1.14)
 }
 const yaw=.23+.17*sin(pulse/8),nod=.058*beat*cos(pulse+.4)-.07
 const cy=cos(yaw),sy=sin(yaw),cn=cos(nod),sn=sin(nod)
 m.transform=(x,y,z)=>{
  const v=z*cn+y*sn
  return chest(x*cy+v*sy,1.482+y*cn-z*sn,.03+v*cy-x*sy)
 }
 face(m,mouth,active?seconds:idle)
 // The sound hole and both wrists share this moving coordinate system.
 const angle=.322+.032*beat*sin(pulse/4+.8),ca=cos(angle),sa=sin(angle)
 const inst=(x,y,z)=>chest(.021-x*ca+y*sa,1.068+x*sa+y*ca,.246+z)
 m.transform=undefined
 const strap='#5b3829'
 m.quad(chest(-.182,1.46,-.04),chest(-.126,1.466,-.039),chest(-.124,1.396,.118),chest(-.178,1.39,.111),strap)
 m.quad(chest(-.178,1.39,.111),chest(-.124,1.396,.118),inst(.139,.063,-.075),inst(.182,.063,-.075),strap)
 m.quad(chest(-.182,1.46,-.045),chest(-.124,1.462,-.04),chest(.169,.89,-.157),chest(.214,.948,-.121),strap)
 m.quad(chest(.169,.89,-.157),chest(.214,.948,-.121),inst(-.34,.021,-.04),inst(-.34,-.03,-.04),strap)
 guitar(m,inst)
 const [hold,pattern]=frets[chord]||frets.G
 const grip=inst(hold,-.061,-.026)
 const pick=inst(-.031-.022*stroke,stroke*.088,.038)
 function arm(s,elbow,wrist){
  const shoulder=chest(.204*s,1.369,0),cuff=lerp(elbow,wrist,.18)
  bead(m,shoulder,.072,shirt,.073,.083)
  tube(m,shoulder,elbow,.083,shirt,.064,9)
  bead(m,elbow,.064,shirt,.07,.07)
  tube(m,elbow,cuff,.067,shirt,.063)
  tube(m,lerp(elbow,wrist,.083),cuff,.067,trim,.065)
  tube(m,cuff,wrist,.054,skin,.031,9)
  tube(m,lerp(elbow,wrist,.84),lerp(elbow,wrist,.905),.039,s===1?ink:rust,.037)
 }
 const elbow=chest(.325,1.168+.047*stroke,.255)
 arm(1,elbow,pick)
 bead(m,pick,.047,skin,.038,.03)
 for(let i=0;i<4;i++){
  const a=inst(-.061-.021*stroke+.016*i,.088*stroke-.003,.046)
  tube(m,a,offset(a,[-.008,-.038,-.012]),.01,light,.007)
 }
 tube(m,offset(pick,[.022,.025,0]),offset(pick,[-.026,0,-.013]),.013,skin,.011)
 tube(m,offset(pick,[-.027,0,-.016]),offset(pick,[-.052,0,-.032]),.01,tee,.002)
 arm(-1,chest(-.353,1.061,.059),grip)
 bead(m,grip,.052,skin,.04,.033)
 tube(m,offset(grip,[0,.009,0]),inst(hold,.032,-.025),.017,light,.012)
 for(let i=0;i<4;i++){
  const x=hold+.034-i*.018
  const p=inst(x,-.039,.021),a=inst(x,-.063,-.029)
  tube(m,a,p,.011,light,.009)
  const fret=pattern[i]
  tube(m,p,inst(fret?.44-(fret-.34)*.035:x,-.018+.009*i,fret?.008:.027),.009,light,.008)
 }
 return m.seal()
}
let stamp,model
export function drawMusician(g,p,lit,game){
 const t=game.songTime??-1,idle=game.elapsed
 const frame=t>=0?Math.floor(t*30):-1-Math.floor(idle*8)
 if(frame!==stamp){model=performer(t,idle);stamp=frame}
 const a=sin(p.yaw),b=cos(p.yaw)
 g.draw(model,{x:p.x+.86*b-7.91*a,y:1.079,z:p.z-7.91*b-.86*a,yaw:p.yaw-.55},lit)
}
