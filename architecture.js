import {nameplate,stripRatio} from './segnaletica.js?v=cartelli'
import {poster} from './manifesti.js?v=dieci'
import {Mesh,texture,rand} from './engine.js?v=cartelli'
import {sign} from './materials.js?v=cartelli'
import {gatePositions,isArcade,arcadeEnd,islandStart,twinStart,level as floor} from './access.js?v=passeggio1'
import {west} from './west.js?v=cartelli'
import {renovated} from './ciprospagna.js?v=cartelli'
import {ottaviano} from './ottaviano.js?v=cartelli'
import {east} from './east.js?v=cartelli'
import {north} from './north.js?v=cartelli'
import {south} from './south.js?v=cartelli'

const white='#fffde9',black='#14171c',steel='#888e92',blue='#102449'
// Use platform coordinates for the station and local right / forward axes for
// each flight. This also keeps destination lettering readable on both sides.
function frame(m,origin){
 const n=Object.create(Mesh.prototype)
 n.quad=(a,b,c,d,...args)=>m.quad(origin(...a),origin(...b),origin(...c),origin(...d),...args)
 n.flights=m.flights
 n.point=(x,y,z)=>m.point?m.point(...origin(x,y,z)):m.transform(...origin(x,y,z))
 return n
}
function into(m,x,z,side){
 return frame(m,(right,y,fwd)=>[x+side*fwd,y,z-side*right])
}
function label(t,key,text,bg=black,color=white,size=65){
 t.plates??=new Map()
 if(!t.plates.has(key))t.plates.set(key,sign(text,bg,color,size))
 return t.plates.get(key)
}
function board(t,e,arrow){
 const transfer=e.type==='interchange',lift=e.type==='lift'
 const word=transfer?'CAMBIO':lift?'ASCENSORE':'USCITA'
 const text=e.label.toLowerCase()===word.toLowerCase()?word:word+'   '+e.label
 const key=word+e.label+(arrow||'')
 t.plates??=new Map()
 if(!t.plates.has(key))t.plates.set(key,texture(1024,128,(c,w,h)=>{
  c.scale(1024/768,1);w=768
  c.fillStyle=transfer?blue:'#16191c';c.fillRect(0,0,w,h)
  c.fillStyle=transfer?'#efefed':'#f9d265';c.fillRect(7,7,111,114)
  c.fillStyle=black;c.font='bold 86px Arial';c.textAlign='center';c.textBaseline='middle'
  c.save();c.translate(62,61)
  if(arrow==='↖'||arrow==='↗'){
   c.rotate(arrow==='↖'?-Math.PI/4:Math.PI/4)
   c.fillText('↑',0,0)
  }else c.fillText(arrow||(e.type==='down'||e.down?'↓':e.type==='twin'?'↔':'↑'),0,0)
  c.restore()
  c.textAlign='left';c.fillStyle=transfer?white:'#ffdc73'
  c.font='bold 51px Arial';c.fillText(word,143,text===word?67:39,598)
  if(text!==word){c.fillStyle=white;c.font='bold 48px Arial';c.fillText(e.label,143,93,605)}
 }))
 return t.plates.get(key)
}
function profile(m,x,width,y0,y1,z0,z1,h,mat,light=1){
 for(const dx of [-width/2,width/2]){
  m.quad([x+dx,y0+h,z0],[x+dx,y1+h,z1],[x+dx,y1,z1],[x+dx,y0,z0],mat,light)
 }
 m.quad([x-width/2,y0+h,z0],[x+width/2,y0+h,z0],[x+width/2,y1+h,z1],[x-width/2,y1+h,z1],mat,light*1.14)
}
function strip(m,x1,x2,y1,y2,z1,z2,mat,l=1){
 m.quad([x1,y2,z2],[x2,y2,z2],[x2,y1,z1],[x1,y1,z1],mat,l)
}
function ceiling(m,w,y0,y1,z0,z1,t){
 strip(m,-w,w,y0,y1,z0,z1,t.ceil,.83)
 for(const j of [-.65,.65])strip(m,j*w-.07,j*w+.07,y0-.045,y1-.045,z0,z1,white,1.2)
}
function barrier(m,x,z){
 m.box(x,floor,z,.235,.89,1.32,'#767a7f')
 m.box(x,floor+.89,z,.245,.07,1.35,'#c7c8c0')
 m.box(x,floor+.96,z-.42,.215,.1,.38,'#272e37')
 m.flat(floor+1.062,x-.065,x+.065,z-.53,z-.34,'#49bec2')
 m.front(z-.667,floor+.43,x-.089,x+.089,.34,'#101722')
 m.front(z-.67,floor+.56,x-.053,x+.053,.1,'#52e49b')
}
// One pitch of travel repeats. Clip the first and last riser at their
// respective landing so no moving tread ever crosses the comb plate.
const treads=new Map()
export function drawEscalator(renderer,f,seconds){
 const {run,rise,w,loc}=f,n=Math.round(Math.abs(rise)/.194)
 const speed=.52*n/Math.hypot(run,rise)
 const phase=Math.floor((((f.reverse?-1:1)*seconds*speed%1+1)%1)*24)/24
 const key=[run,rise,w,phase].join('/')
 let steps=treads.get(key)
 if(!steps){
  steps=new Mesh()
  for(let i=-1;i<n;i++){
   const a=Math.max(0,i+phase),b=Math.min(n,i+phase+1)
   if(b<=a)continue
   const z=run*a/n,next=run*b/n,y=rise*b/n
   steps.front(z,rise*a/n,-w,w,rise*(b-a)/n,'#363a3c')
   steps.flat(y,-w,w,z,next,'#898b87')
   steps.flat(y+.003,-w,w,z,Math.min(next,z+.028),'#f4c236')
  }
  treads.set(key,steps.seal())
 }
 renderer.draw(steps,loc)
}
function stair(m,start,run,rise,w,type,t,wall,cap=true,outer=0,reverse=false){
 const top=floor+rise,finish=start+run,rolling=type==='escalator'||type==='single'
 const n=type==='ramp'?1:Math.round(Math.abs(rise)/.153)
 if(rolling&&m.flights){
  const [x,y,z]=m.point(0,floor,start),[x1,,z1]=m.point(0,floor,start+1)
  m.flights.push({w,run,rise,reverse,loc:{x,y,z,yaw:Math.atan2(x1-x,z1-z)}})
 }else if(n===1)strip(m,-w,w,floor,top,start,finish,t.ground)
 else for(let j=0;j<n;j++){
  const y=floor+rise*j/n,z=start+run*j/n,next=z+run/n,h=rise/n
  m.front(z,y,-w,w,h,rolling?'#44484b':'#9e9688',.8)
  m.flat(y+h,-w,w,z,next,rolling?'#868782':'#d0c8b7')
  m.flat(y+h+.003,-w,w,z,z+.034,rolling?'#f7c042':'#56544e')
 }
 for(const side of [-1,1]){
  const x=side*w,edge=x-side*.14
  if(!outer||outer===side)m.quad([x,floor+3.1,start],[x,top+3.1,finish],[x,top-.24,finish],[x,floor-.24,start],wall,.88,2,1)
  profile(m,edge,.063,floor+.94,top+.94,start,finish,.064,rolling?'#25272a':steel)
  if(rolling)profile(m,edge,.093,floor,top,start,finish,.92,'#96acaf',.84)
  else for(let j=0;j<=4;j++)m.box(edge,floor+rise*j/4,start+run*j/4,.04,.94,.04,steel)
 }
 if(type==='escalator'){
  profile(m,0,.13,floor,top,start,finish,.98,'#8e9ba0')
  profile(m,0,.145,floor+.98,top+.98,start,finish,.055,black)
  m.box(0,floor,start-.08,.15,1.02,.16,steel)
  m.front(start-.165,1.75,-.052,.052,.11,'#50ce57')
 }
 if(cap)ceiling(m,w,floor+3.04,top+3.04,start,finish,t)
}
// The far shore is painted at its apparent scale. Trees, railings and the
// forecourt in front sit in the same 3D space as the exit.
function lakeside(){
 return texture(1024,256,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,175)
  sky.addColorStop(0,'#83b9dc');sky.addColorStop(1,'#e1e9e9')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++){
   const x=i*67,y=127+Math.round(30*rand(i))
   c.fillStyle=i%3?'#acadb1':'#d7cdb7';c.fillRect(x,y,58,50)
   c.fillStyle='#84949f'
   for(let j=y+3;j<168;j+=6)c.fillRect(x+4,j,51,3)
  }
  c.fillStyle='#889363';c.fillRect(0,169,w,20)
  for(let i=0;i<105;i++){
   const x=i*10,y=147+24*rand(i*147)
   c.fillStyle='#635e4e';c.fillRect(x,y,2,173-y)
   c.fillStyle=['#536d55','#678354','#465f53','#889856'][i%4]
   c.beginPath();c.ellipse(x,y,9+10*rand(i+61),7,0,0,Math.PI*2);c.fill()
  }
  c.fillStyle='#d3c7a6';c.fillRect(0,181,w,3)
  c.fillStyle='#67939a';c.fillRect(0,184,w,72)
  for(let i=0;i<430;i++){
   c.fillStyle=i%4?'#b3cfd14d':'#3155524d'
   c.fillRect(w*rand(i),184+72*rand(i*3),2+rand(i+8)*24,1)
  }
 })
}
function daylight(m,w,z,y,s,a,t,lake=false){
 const sky='#bfdcee'
 const width=w+4
 m.front(z+4,y-.06,-width,width,9,sky)
 m.flat(y-.01,-width,width,z-1,z+4,lake?t.ground:'#b8b4a9',1,3,1)
 m.flat(y+8.9,-width,width,z-.12,z+4,sky)
 for(const b of [-1,1]){
  m.side(b*width,y-.06,z-.12,z+4,9,sky)
  m.front(z+.012,y-.08,b*w,b*width,9,sky)
 }
 if(lake){
  const vista=t.lake??=lakeside()
  m.front(z+3.8,y,-width,width,4.35,vista)
  for(const b of [-1,1])m.side(b*(width-.04),y,z,z+3.8,4.35,vista)
  for(let x=-7.5;x<=7.5;x+=1.5)m.box(x,y,z+3.23,.04,.86,.04,'#545857')
  for(const h of [.3,.52,.85])m.box(0,y+h,z+3.23,15.1,.035,.04,'#696b69')
 }else{
  const modern=s.code.startsWith('B')&&+s.code.slice(1)>14
  for(let n=-1;n<=1;n++){
   const h=3+rand(n+Number(s.code.slice(1)))*3
   m.front(z+3.5,y,n*4-2,n*4+2,h,modern?'#bac1c8':['#d0a88b','#e6ceaa','#c29475'][n+1])
   for(let j=.6;j<h-.55;j+=.95)for(let k=-1;k<=1;k++)m.front(z+3.48,y+j,n*4+k-.29,n*4+k+.29,.57,modern?'#47586b':'#525048')
  }
 }
 for(const b of [-1,1]){
  m.front(z+2.7,y-.18,b*w-1.6,b*w+1.6,4.85,a.tree[+(b>0)],.99)
  m.box(b*(w-.25),y,z+.4,.09,2.4,.09,steel)
 }
 const logo=t.metro??=texture(128,128,c=>{
  c.fillStyle='#d72f21';c.fillRect(0,0,128,128)
  c.fillStyle=white;c.textAlign='center';c.font='bold 119px Arial';c.fillText('M',64,107)
 })
 m.front(z+.29,y+2.32,w-.6,w+.1,.69,logo)
}
function passage(m,s,a,t,e,wall,side,r,far){
 const bay=r.reverse?r.half/5-1-e.i:e.i
 const w=e.span/2,top=floor+e.rise,z=e.end
 const finish=e.start+e.run
 const first=e.hall||e.twin||e.lift?z:e.start
 m.flat(floor,-w,w,-.02,first,t.ground,1.04)
 ceiling(m,w,4.12,4.12,0,e.twin?3.77:first,t)
 for(const b of [-1,1]){
  const x=w*b
  if(b*side>0?e.left:e.right){
   // The next bay continues this same hall behind the entrance pier.
   const xf=b*5
   m.flat(floor,x,xf,0,z,t.ground,1.04)
   m.flat(4.12,x,xf,0,z,t.ceil)
   m.front(z,floor,x,xf,3.05,wall)
   m.box(b*(w+5)/2,floor,.36,5-w,3.13,.72,s.code==='A22'?a.mosaic[e.i%3]:t.column)
   m.box(b*(w+5)/2,3.75,4.93,5-w,.34,z-.02,t.wall)
   continue
  }
  m.side(x,floor,0,e.twin?3.77:first,3.12,wall,.9,1,1)
  m.side(x-.017*b,1.18,0,e.twin?3.77:first,.21,s.access.trim)
  if(e.hall){
   m.side(x-.021*b,1.69,2+1.02*b,2-1.02*b,1.31,poster(s,bay,far,b>0?3:4))
  }
 }
 if(e.lift){
  m.front(z,floor,-w,w,3.05,a.steel)
  m.front(z-.01,floor,-.037,.037,2.16,'#3e4549')
  m.front(z-.024,3.38,-.45,.45,.32,label(t,'lift','ASCENSORE',blue,white,48))
  m.box(w-.19,1.97,z-.04,.16,.42,.04,black)
  return
 }
 if(e.type==='passage'||e.twin)for(const v of gatePositions(e))barrier(m,v,e.twin?1.77:4.75)
 if(e.twin){
  m.flat(floor,-2.14,2.14,3.7,z,t.ground)
  m.front(z,floor,-2.15,2.15,3.15,t.wall)
  for(const b of [-1,1])m.side(2.115*b,floor,7.265,7.34,3.15,t.wall)
  m.flat(4.12,-2.14,2.14,3.77,z,t.ceil)
  m.box(0,4.125,5.55,4.25,.78,3.56,wall)
  m.flat(9.18,-2.14,2.14,3.76,7.36,'#badcef')
  for(const v of [3.78,7.36])m.front(v,4.86,-2.14,2.14,4.4,'#badcef')
  m.front(z-.09,2.89,-1.47,1.47,.49,board(t,e))
  m.front(z-.1,1.1,-.82,.82,1.76,a.steel)
  m.front(z-.13,1.1,-.025,.025,1.76,black)
  m.front(z-.14,2.49,-.53,.53,.27,label(t,'lift','ASCENSORE',blue,white,46))
  for(const b of [-1,1]){
   const f=frame(m,(x,y,v)=>[v*b,y,5.57-x*b])
   m.front(3.77,1.07,b*2.12,b*w,3.09,t.wall)
   m.front(3.76,2.73,b>0?2.36:-w+.2,b>0?w-.2:-2.36,.42,label(t,'t'+b,b<0?'‹  USCITA':'USCITA  ›',black,'#ffde70'))
   stair(f,twinStart,7.5,3.825,1.76,'stairs',t,a.stone,false)
   f.box(0,4.89,2.06,3.54,.99,.14,a.stone)
   f.box(0,5.88,2.06,3.58,.075,.19,blue)
   f.front(2.04,5.95,-1.81,1.81,3.34,'#badcef')
   f.flat(4.895,-1.76,1.76,9.62,13.2,t.ground)
   for(const j of [-1,1]){
    f.side(j*1.78,4.105,2,4,.82,a.stone)
    f.side(j*1.76,4.89,9.62,13,1.05,t.wall)
    profile(f,j*1.64,.07,5.85,5.85,9.62,13,.059,blue)
    f.side(j*1.78,4.87,2,12.86,4.4,'#badcef')
   }
   f.flat(9.18,-1.8,1.8,2,13,'#badcef')
   daylight(f,1.76,12.78,4.9,s,a,t)
  }
  return
 }
 if(!e.hall){
  if(e.type==='mixed'||e.type==='bank'||(s.code==='B13'&&e.type==='interchange')){
   // Libia has two escalators beside a fixed staircase. At Laurentina
   // a single escalator sits on the right of the fixed stair.
   const lanes=lanePlans[e.lanes||e.type]||lanePlans.mixed
   const half=w/lanes.length
   for(const [j,kind] of lanes.entries()){
    const offset=-w+(2*j+1)*half
    const lane=frame(m,(x,y,v)=>[x+offset,y,v])
    stair(lane,e.start,e.run,e.rise,half,kind,t,wall,false,j===0?-1:j===lanes.length-1?1:2)
    if(j)profile(m,offset-half,.18,floor,floor+e.rise,e.start,finish,.97,steel)
   }
   ceiling(m,w,floor+3.04,top+3.04,e.start,finish,t)
  }else stair(m,e.start,e.run,e.rise,w,e.type,t,wall)
  m.flat(top,-w,w,finish,z,t.ground,1.13)
  ceiling(m,w,top+3.05,top+3.05,finish,z,t)
  for(const b of [-1,1])m.side(b*w,top,finish,z,3.1,wall)
 }
 const outdoor=(s.code==='B20'||s.code==='B21'||s.code==='A05'||/surface|viaduct/.test(s.features.join(' ')))&&e.type!=='interchange'&&e.rise>=0
 if(outdoor){
  daylight(m,w,z,top,s,a,t,s.code==='B20'||s.code==='B21')
  m.front(z-.03,top+2.41,-w,w,.68,t.outside??=nameplate(s.name+'    '+s.line,s.line==='A'?'#d65d13':'#0879bb',white))
 }else{
  // A short view into the next level. The walkable section ends at the
  // landing, before the next flight or the onward rail connection.
  m.flat(top,-w,w,z,z+3.26,t.ground)
  ceiling(m,w,top+3.05,top+3.05,z,z+3.26,t)
  for(const b of [-1,1])m.side(b*w,top,z,z+3.26,3.06,wall)
  m.front(z+3.26,top,-w,w,3.08,wall)
  m.front(z+3.21,top+1.47,-w+.38,-.17,(w-.55)/stripRatio,t.board)
  const height=Math.min(1.35,(w-.55)*.64)
  const hasMosaic=s.code==='A23'||(s.code==='A20'&&e.label.includes('Travertino'))
  if(!hasMosaic)m.front(z+3.21,top+1.17-height/2,.17,.17+height*1.5625,height,poster(s,bay,far,2))
  m.box(0,top+2.1,z+.13,2.96,.56,.14,black)
  m.front(z+.05,top+2.12,-1.45,1.45,.52,board(t,e))
  for(const b of [-1,1])m.box(b*1.1,top+2.64,z+.13,.036,.42,.04,steel)
  if(!e.hall&&e.type!=='interchange'){
   const raised=frame(m,(x,y,v)=>[x,y+e.rise,v])
   for(const v of [-1.4,0,1.4])barrier(raised,v,z+.67)
  }else if(e.type==='interchange'){
   const colour=/(?:Metro|Linea) A/.test(e.label)?'#d35920':/(?:Metro|Linea) C/.test(e.label)?'#46854e':'#165584'
   m.front(z+3.18,top+2.06,-w,w,.51,label(t,'transfer'+e.label,e.label,colour,white,64))
   for(const b of [-1,1])m.side(b*(w-.02),top+2.06,z,z+3.22,.51,colour)
  }
  m.flat(top+.007,-w,w,z-1.2,z-.94,a.bump)
 }
}
// A curved lintel with an actual soffit. The space inside the curve is open.
function arch(m,x,z,width,shoulder,rise,cap,depth,mat){
 const n=10
 function point(i){
  const a=Math.PI*i/n
  return [x-Math.cos(a)*width/2,shoulder+Math.sin(a)*rise]
 }
 for(let i=0;i<n;i++){
  const [u,h]=point(i),[v,k]=point(i+1)
  for(const d of [z,z+depth])m.quad([u,cap,d],[v,cap,d],[v,k,d],[u,h,d],mat,.93+.04*Math.sin(i*.72))
  m.quad([u,h,z],[v,k,z],[v,k,z+depth],[u,h,z+depth],mat,.46+.11*Math.cos(i*.5))
 }
}
export function eurHall(m,r,s,a,t,side,origin,d,i,other,gate){
 const arcade=isArcade(r,s,other),wall=origin+side*s.back
 const h=into(m,origin,5,side),f=into(m,wall,5,side)
 const base=s.code==='B20'?'#192746':'#102b53'
 if(arcade){
  if(arcadeEnd(r,(i+.5)*d-r.half)){
   h.box(0,1.075,5.84,d,3.44,5.08,base)
   h.box(0,1.075,3.3,d,.49,.06,a.stone)
   h.box(0,1.54,3.29,d,.033,.08,'#d7c299')
   h.front(3.237,2.70,-5,5,.31,'#ebe1cb')
   h.front(3.232,2.70,-1.69,1.69,.31,t.eurName??=nameplate(s.name,'#eee8d7','#1b2032'))
   return
  }
  for(const mid of [-2.5,2.5]){
   arch(h,mid,3.30,3.47,2.72,1.52,4.52,1.08,base)
   h.box(mid-2.5,1.08,3.84,1.53,3.44,1.08,base)
   h.box(mid-2.5,1.08,3.84,1.57,.48,1.115,a.stone)
   h.box(mid-2.5,1.52,3.84,1.59,.035,1.13,'#d7c299')
  }
  if(arcadeEnd(r,(i+.5)*d-r.half-side*d)){
   h.box(5,1.07,3.84,1.53,3.45,1.08,base)
   h.box(5,1.08,3.84,1.57,.48,1.115,a.stone)
  }
  h.flat(4.382,-5,5,4.54,8.35,t.ceil,.94)
  h.flat(4.31,-5,5,5.04,5.2,white,1.18)
 }else{
  h.box(-5,1.07,4.96,1.06,3.39,.94,t.wall,1.11)
  if(i===0||i===14)h.box(5,1.07,4.96,1.06,3.39,.94,t.wall,1.11)
  h.box(0,3.93,4.96,10,.5,.95,t.wall)
  h.box(0,3.62,4.69,10,.19,.16,blue)
  h.flat(3.606,-5,5,4.44,4.74,white,1.15)
  if(i%2===1){
   h.box(-4.37,1.17,4.9,.45,1.63,.32,'#b52e28')
   h.front(4.721,2.31,-4.55,-4.18,.22,a.sos)
  }
 }
 if(!gate){
  f.front(0,floor,-5,5,3.48,t.wall,1.11,2,1)
  f.front(-.07,3.4,-5,5,.25,blue)
  if(!arcade&&i%2===0){
   const center=side*2.88,width=2.92,height=width/stripRatio
   f.box(center,2.52,-.088,width+.07,height+.07,.11,black)
   f.front(-.15,2.555,center-width/2,center+width/2,height,t.board)
  }
  const mosaic=s.code==='B21'&&other!==r.reverse&&i%4===1
  const frames=i%2===0?[arcade?-2.5:0]:[-2.5,2.5]
  if(!mosaic)for(const x of frames){
   f.box(x,1.41,-.09,2.56,1.69,.13,steel)
   f.front(-.165,1.46,x-1.23,x+1.23,1.57,poster(s,r.reverse?14-i:i,other!==r.reverse,x>0?1:0),1.01)
  }
 }
 const title=t.eurName??=nameplate(s.name,'#eee8d7','#1b2032')
 if(i%3===0&&!gate){
  const z=arcade?3.26:4.39
  h.front(z,3.18,-1.36,1.36,.355,title,1.04)
  if(arcade)h.box(0,3.53,z+.02,.045,.67,.04,'#777575')
 }
 if(!arcade&&!gate&&i%3===1){
  const pos=4.52
  h.front(pos,2.91,-1.42,1.42,.39,title,1.05)
  for(const b of [-1,1])h.box(b*1.1,3.28,pos,.026,.55,.033,steel)
 }
 if(gate){
  const path=label(t,'eur-'+gate.label,'USCITA   ↑   '+gate.label,blue,white,53)
  for(const v of (arcade?[-2.5,2.5]:[0])){
   h.box(v,3.41,arcade?3.23:4.44,3.06,.49,.08,black)
   h.front(arcade?3.18:4.39,3.43,v-1.5,v+1.5,.45,path)
  }
 }
}
// One low barrier shared by both mouths. Keep the view unobstructed above it.
function coneLine(m,w,z){
 const orange='#ff5717',rubber='#302e30'
 const step=(2*w-.66)/5
 for(let i=0;i<6;i++){
  const x=-w+.33+i*step
  m.flat(floor+.018,x-.25,x+.25,z-.24,z+.24,'#48433e',.72)
  m.box(x,floor+.02,z,.404,.055,.404,rubber)
  m.box(x,floor+.075,z,.354,.022,.354,orange)
  const p=(j,y)=>{
   const a=j*Math.PI/5,r=.169-.178*y
   return [x+r*Math.cos(a),floor+y,z+r*Math.sin(a)]
  }
  for(let j=0;j<10;j++){
   const levels=[.096,.245,.35,.47,.56,.675]
   for(let k=1;k<levels.length;k++){
    const lo=levels[k-1],hi=levels[k]
    m.quad(p(j,lo),p(j+1,lo),p(j+1,hi),p(j,hi),k%2?orange:white,.9+.23*Math.cos(j*.628+1.6))
   }
  }
  m.box(x,floor+.666,z,.086,.02,.086,rubber)
  if(i===5)continue
  const chain=(u,dy)=>[x+step*u,floor+.627-.49*u*(1-u)+dy,z]
  for(let j=0;j<6;j++){
   const a=j/6,b=(j+1)/6
   m.quad(chain(a,0),chain(b,0),chain(b,.038),chain(a,.038),j%2?white:'#e73923')
  }
 }
}
// The two platform tunnels open into a third gallery. Model its flights
// along the rails, so the entrance is a T-junction at the foot of the stairs.
const lanePlans={
 pair:['single','single'],triple:['single','single','single'],
 mixed:['stairs','single'],bank:['single','single','stairs'],
 flanked:['stairs','single','stairs'],fixed:['stairs','stairs']
}
function stairBank(h,s,a,t,g,end,w,wall){
 const {dir,flight,edge,run}=end
 const m=frame(h,(x,y,z)=>[x*dir,y,z*dir])
 const lanes=lanePlans[flight],divider=flight==='pair'?.68:0
 const half=(w-divider)/lanes.length
 const rise=run*(flight==='fixed'?.48:.555),top=floor+rise,finish=edge+run
 const accent=s.code==='B09'?'#215584':s.access.trim
 const landing=finish+.82
 // A flush comb plate with a flat section of handrail precedes the slope.
 for(const [j,lane] of lanes.entries()){
  const x=(2*j+1)*half-w+(j?2*divider:0),f=frame(m,(u,y,z)=>[x+u,y,z])
  const moving=lane==='single'
  stair(f,edge,run,rise,half,lane,t,wall,false,j===0?-1:j===lanes.length-1?1:2,flight==='pair'&&j===1)
  if(moving){
   f.flat(floor+.018,-half+.09,half-.09,edge-.58,edge,a.steel)
   f.flat(floor+.025,-half+.09,half-.09,edge-.11,edge-.062,'#f8cb28')
   for(const b of [-1,1]){
    const u=b*(half-.14)
    f.box(u,floor,edge-.185,.104,.92,.37,steel)
    f.box(u,floor+.92,edge-.185,.11,.08,.37,black)
    f.box(u,floor+.22,edge-.382,.116,.57,.047,accent)
    for(let i=0;i<5;i++){
     const q=k=>[u-.056,floor+.77+.23*Math.cos(k*Math.PI/10),edge-.37-.225*Math.sin(k*Math.PI/10)]
     const a=q(i),b=q(i+1)
     f.quad(a,b,[b[0]+.112,b[1],b[2]],[a[0]+.112,a[1],a[2]],black)
    }
   }
  }
  if(j){
   const u=x-half-divider
   profile(m,u,.18+2*divider,floor,top,edge,finish,.97,steel)
   if(flight==='fixed'){
    m.box(u,floor,edge-.04,.28,3.16,.45,'#d66831')
   }else{
    m.box(u,floor,edge-.22,.24+2*divider,.92,.44,steel)
    if(divider){
     for(let i=0;i<11;i++){
      const z=edge+i*.99,y=floor+.979+i*.99*rise/run
      strip(m,-.55,.55,y,y+.13*rise/run,z,z+.13,i%3===0?white:'#484e54',1.1)
     }
    }
    for(const v of divider?[-divider,divider]:[u]){
     m.front(edge-.445,floor+.42,v-.108,v+.108,.46,black)
     m.front(edge-.45,floor+.69,v-.063,v+.063,.079,j===1&&v<=0?'#52ed91':'#fa5942',1.22)
    }
   }
  }
 }
 ceiling(m,w,4.125,top+3.055,edge,finish,t)
 for(const b of [-1,1]){
  const x=(w-.026)*b
  m.quad([x,2.52,edge],[x,2.52+rise,finish],[x,2.18+rise,finish],[x,2.18,edge],accent)
  m.side(b*w,top,finish,landing,3.12,wall)
 }
 m.flat(top,-w,w,finish,landing,t.ground)
 m.flat(top+3.05,-w,w,finish,landing,t.ceil)
 m.front(landing,top,-w,w,3.11,wall,.85)
 m.front(landing-.025,top+1.4,-1.34,1.34,.53,board(t,g))
 m.box(0,3.59,edge-.27,2.85,.46,.115,black)
 m.front(edge-.335,3.615,-1.38,1.38,.407,label(t,'risalita','↑    USCITA    ↑',black,'#ffde87',70),1.1)
}
function landing(m,s,a,t,g,wall){
 const w=s.access.aisle/2,depth=g.pier+w,half=g.span/2
 const h=frame(m,(x,y,v)=>[-v,y,depth+x])
 const lo=-g.ends[0].edge,hi=g.ends[1].edge
 const striped=s.code[0]==='B',accent=s.code==='B09'?'#285895':s.access.trim
 h.flat(floor,-w,w,lo,hi,t.ground,1.02,1.2,(hi-lo)/4.5)
 const roof=t.landingRoof??=texture(128,128,(c,u,v)=>{
  c.fillStyle=s.code==='A09'?'#427e80':striped?'#52555b':'#938d85';c.fillRect(0,0,u,v)
  for(let j=0;j<v;j+=8){
   c.fillStyle='#14171c77';c.fillRect(0,j,u,2)
   c.fillStyle='#f9ffff55';c.fillRect(0,j+2,u,1)
  }
 })
 const arc=j=>[w*Math.cos(Math.PI*j/12),3.51+.65*Math.sin(Math.PI*j/12)]
 for(let j=0;j<12;j++){
  const u=arc(j),v=arc(j+1)
  h.quad([...u,lo],[...v,lo],[...v,hi],[...u,hi],roof,.77+.28*Math.sin(j*Math.PI/12),1,(hi-lo)/2.3)
 }
 for(const b of [-1,1]){
  const x=b*(w-.18)
  h.box(x,3.34,(hi+lo)/2,.36,.25,hi-lo,accent)
  h.flat(3.331,x-.097,x+.097,lo,hi,white,1.22,1,(hi-lo)/3)
 }
 h.flat(1.089,-w,w,-.17,.17,a.bump,1,5,1)
 h.flat(1.091,-.17,.17,g.ends[0].flight?lo+.73:lo,g.ends[1].flight?hi-.73:hi,a.bump,.96,1,(hi-lo)/1.2)
 for(const end of g.ends){
  const {dir,edge,join,flight}=end
  const z=dir*edge
  // Solid piers between consecutive openings. Both archways lead into
  // one continuous floor and there is no wall across the landing.
  if(edge>half)for(const b of [-1,1]){
   const x=b*w
   h.side(x,1.06,dir*half,z,2.51,wall,1,1,1)
   h.side(x-b*.009,1.08,dir*half,z,.16,steel)
   if(striped)for(let j=0;j<4;j++)h.side(x-b*.014,1.26+.475*j,dir*half,z,.47,j%2?'#38393c':'#e2b83d')
   if(join&&b<0&&edge-half>1.82){
    const mid=dir*(edge+half)/2
    const width=Math.min(3.36,edge-half-.17),height=width/stripRatio
    h.box(x+.041,2.38,mid,.088,height+.08,width+.08,black)
    h.side(x+.091,2.42,mid-width/2,mid+width/2,height,t.board)
   }
  }
  if(join)continue
  if(flight)stairBank(h,s,a,t,g,end,w,wall)
  else{
   h.front(z,1.055,-w,w,3.21,wall)
   const width=Math.min(3.36,w*2-1.42),height=width/stripRatio
   h.box(0,2.38,z-dir*.064,width+.08,height+.08,.12,black)
   h.front(z-dir*.13,2.42,-dir*width/2,dir*width/2,height,t.board)
   for(const b of [-1,1])h.box(b*(w-.52),1.075,z-dir*.065,.18,2.53,.145,accent)
  }
 }
 coneLine(m,half,g.end)
}
function crossPassage(m,r,s,a,t,e,wall,other){
 const w=e.span/2,z=e.pier,striped=s.code[0]==='B'
 const trim=e.type==='interchange'?(s.code==='A15'?'#207454':blue):s.access.trim
 m.flat(floor,-w,w,0,z,t.ground,1.04)
 m.flat(4.12,-w,w,0,z,t.ceil)
 for(const b of [-1,1]){
  const x=w*b
  m.side(x,floor,0,z,3.06,wall,.97)
  m.side(x-.016*b,1.08,0,z,.17,'#5e6061')
  if(striped)for(let j=0;j<4;j++)m.side(x-.02*b,1.26+j*.475,0,z,.47,j%2?'#38393c':'#e2b83d')
  m.side(x-.044*b,3.175,0,z,.14,trim)
  const u=b*(w-.61)
  m.box(u,3.67,(z+.6)/2,.23,.12,z-.6,steel)
  m.flat(3.66,u-.074,u+.074,.63,z,white,1.21)
 }
 // The inward-facing sign above each opening names the track beyond it.
 const dir=(other?r.first:r.dest).toUpperCase()
 m.front(-.179,3.309,1.445,-1.445,.525,label(t,'track-'+dir,'DIR.  '+dir,striped?'#184881':'#c14722',white,64))
 if(!other)landing(m,s,a,t,e,wall)
}
function trimPortal(m,s,t,a,gate,wall,side){
 const w=gate.span*.5,accent=s.access.trim
 const curved=(s.layout==='split'||s.code==='B11')&&gate.type!=='lift'
 for(const b of [-1,1]){
  const x=b*(w+5)/2
  m.box(x,floor,.12,5-w,3.46,.24,wall)
  m.box(x,1.075,-.022,5-w,.21,.08,'#65625f')
  if(s.access.detail==='ceramic'){
   for(let j=0;j<4;j++)m.box(x,1.49+.42*j,-.027,5-w,.135,.064,j<2?'#9b3b37':'#f3dbb6')
  }
  if(s.code==='A22'||s.code==='B14'){
   m.box(b*(w+.46),floor,-.13,.77,3.34,.81,a.mosaic[b>0?0:1])
   m.box(b*(w+.46),3.83,-.13,1.07,.6,1.06,a.stone)
  }
  if(/stripes/.test(s.features.join(' '))&&s.code!=='B20')for(let j=0;j<4;j++){
   m.box(x,1.29+j*.49,-.04,5-w,.49,.08,j%2?'#34353b':'#e4b535')
  }
  const jamb=s.code==='B08'?'#bb3027':s.code==='B04'?'#7cb0cb':s.code==='B06'?'#105399':s.code==='B16'?'#f8cb28':accent
  if(s.code!=='A05'&&s.code!=='A09')m.box(b*(w+.08),floor,-.103,.16,2.93,.245,jamb)
  if(s.code==='B04'&&!gate.lift&&b===-1){
   const tessera=t.tessera??=texture(128,256,c=>{
    for(let i=0;i<16;i++)for(let j=0;j<32;j++){
     c.fillStyle=['#7b9cc0','#88adcf','#94b6d6','#819fc2'][Math.floor(rand(i+j*16)*4)]
     c.fillRect(i*8,j*8,8,8);c.fillStyle='#cee1ff55';c.fillRect(i*8,j*8,8,1)
    }
   })
   for(let j=0;j<16;j++){
    const p=(n,y)=>[-w-.77+.54*Math.cos(n*Math.PI/8),y,-.28+.54*Math.sin(n*Math.PI/8)]
    m.quad(p(j,4.28),p(j+1,4.28),p(j+1,1.07),p(j,1.07),tessera,.85+.22*Math.cos(j*.4),.15,1)
   }
  }
 }
 if(curved){
  arch(m,0,-.045,gate.span,2.77,gate.cross?.78:1.24,4.48,gate.cross?gate.pier+.045:.65,wall)
  for(const b of [-1,1])if(s.code!=='A05'&&s.code!=='A09')m.box(b*(w+.09),3.24,.42,.19,.49,1.16,accent)
 }else m.box(0,3.84,.11,gate.span,.78,.28,wall)
 m.box(0,4.08,-.125,10,.36,.25,accent)
 if(s.code==='A22'){
  m.front(-.26,3.94,-2.93,2.93,.49,t.numidio??=nameplate('NUMIDIO QUADRATO','#ab3028',white))
 }
 const size=Math.min(gate.span-.19,curved?2.89:3.69)
 m.box(0,3.275,-.245,size+.092,.59,.115,black)
 const arrow=gate.towards==null?null:gate.towards===0?'↔':gate.towards===side?'↖':'↗'
 m.front(-.31,3.309,-size/2,size/2,.525,board(t,gate,arrow),1.08)
 for(const i of [-1,1])m.box(i*size*.38,3.84,-.243,.032,.58,.033,steel)
 if(!gate.lift&&!gate.cross){
  m.box(0,3.38,.88,3.14,.48,.06,black)
  m.front(.92,3.4,1.55,-1.55,.44,t.name,1.12)
 }
 const mat=gate.type==='interchange'?s.band:a.bump
 m.flat(1.089,-.17,.17,2.16-s.back,gate.lift?.74:gate.cross?gate.pier:1.55,mat,1,1,3)
}
export function entrance(m,r,s,a,t,side,origin,e){
 const f=into(m,origin+side*s.back,5,side)
 const wall=s.access.detail==='mosaic'?a.stone:s.access.detail==='steel'?a.steel:t.wall
 trimPortal(f,s,t,a,e,wall,side)
 if(e.cross)return crossPassage(f,r,s,a,t,e,wall,side!==s.side)
 passage(f,s,a,t,e,wall,side,r,r.reverse!==(side!==s.side))
}
export function islandStair(m,s,a,t,g){
 const w=g.span/2,top=floor+3.24,back=s.back
 const h=frame(m,(x,y,z)=>[x+back,y,z])
 stair(h,5+islandStart,6.48,3.24,w,'stairs',t,a.stone,false)
 h.flat(top,-w,w,7.08,10,t.ground)
 h.front(10,1.07,-w,w,6.37,t.wall)
 h.front(9.92,top+1.4,-1.49,1.49,.51,board(t,g))
 h.front(.32,3.33,-1.44,1.44,.52,board(t,g))
 for(const b of [-1,1]){
  h.side(b*w,1.06,.5,10,3.41,t.wall)
  h.side(b*w,4.445,.5,10,3.2,t.wall)
  h.box(b*w,1.07,.48,.21,3.38,.26,t.wall)
 }
 h.flat(7.43,-w,w,.45,10,t.ceil)
 h.flat(7.39,-.13,.13,1,10,white,1.14)
}
export function platformDetails(m,r,s,a,t,side,origin,d,i,other,gate){
 const code=s.code,trim=s.access?.trim||s.band
 const h=into(m,origin,d/2,side),outside=/surface|viaduct/.test(s.features.join(' '))
 const end=s.back
 if(code==='A06'||code==='A07')return ottaviano(h,r,s,t,i,other,gate)
 if(code==='A05'||code==='A09')return renovated(m,r,s,a,t,h,end,d,i,other,gate)
 if(code[0]==='A'){
  if(Number(code.slice(1))<=14)west(m,r,s,a,t,h,end,d,i,other,gate)
  else east(m,r,s,a,t,h,end,d,i,other,gate)
 }else if(code.length===4||Number(code.slice(1))<=14)north(m,r,s,a,t,h,end,d,i,other,gate)
 else south(m,r,s,a,t,h,end,d,i,other,gate)
 if(s.layout==='island'){
  if(gate&&!other)islandStair(m,s,a,t,gate)
  return
 }
 if(code==='B11'){
  // High lunettes in the side of the main white vault, above the sign band.
  for(const n of [-2.5,2.5]){
   arch(h,n,end-1.85,4.86,3.91,1.69,5.86,1.79,t.wall)
   h.front(end-.04,3.9,n-2.44,n+2.44,1.84,a.stone,1.09)
   h.box(n,3.85,end-1.66,4.88,.08,.28,'#fff5d4',1.25)
   h.box(n,3.72,end-1.66,4.91,.13,.32,t.wall)
  }
 }
 if(code==='B14'&&!gate&&i%3===1){
  h.front(end-.34,1.41,-3.96,3.96,1.56,a.mosaic[i%2],1.13)
  h.front(end-.35,2.55,-3.94,-2.79,.4,label(t,'fao','FAO','#147a9e',white,77))
 }
 if(code==='B16'||code==='B17'){
  for(const j of [-4.81,-2.41,-.01,2.39,4.79]){
   h.box(j,4.27,end/2,.12,.17,end,'#9b9b99')
   h.flat(4.422,j+.07,j+1.94,1.68,end-.6,'#ebf3f5',1.06)
  }
 }
 if(/^(B10[1-4])$/.test(code)){
  h.quad([-5,4.38,1.65],[5,4.38,1.65],[5,3.97,2.97],[-5,3.97,2.97],'#dedbd0')
  for(let n=-4;n<=4;n+=2){
   h.quad([n-.77,4.29,1.84],[n+.77,4.29,1.84],[n+.77,4.09,2.49],[n-.77,4.09,2.49],'#35373c')
   for(const v of [4.19,4.24])h.box(n,v,v===4.19?2.16:2.01,1.57,.021,.029,steel)
  }
  h.box(0,3.92,2.95,10,.046,.09,white)
 }else if(code==='A22'||code==='B16'||code==='B17'||code==='B18'){
  for(let j of [-3.6,-1.2,1.2,3.6]){
   h.box(j,4.18,end/2,.24,.25,end+2,'#b9b5ad')
   if(outside)h.flat(4.39,j+.14,j+1.91,1.4,end-.8,'#e5edf1')
  }
 }else if(['B13','A27','B07','B11'].includes(code)){
  for(const x of [-3,0,3]){
   h.box(x,4.21,end-.76,.37,.11,.31,steel)
   h.flat(4.197,x-.12,x+.12,end-.86,end-.66,white,1.2)
  }
 }
 if(s.layout==='split'&&s.roof==='barrel'){
  const band=code==='A09'?'#417e81':s.band
  h.box(0,4.19,end-.39,10,.24,.71,band)
  h.box(0,4.14,end-.76,10,.045,.062,white)
  for(const x of [-4.94,0])h.box(x,4.17,end/2+.63,.042,.27,end-1.31,steel)
 }
 if(!gate&&code==='B18'){
  for(const x of [-4.65,4.65])h.box(x,1.08,end-.3,.64,3.36,.61,'#994d38')
 }
 if(!gate&&code==='B22'){
  for(let k=-4;k<=4;k+=2)h.quad([k-.54,3.16,end-.23],[k-.51,3.16,end-.23],[k+.5,1.17,end-.23],[k+.47,1.17,end-.23],'#716760')
 }
 if(!gate&&['A04','B03','B04','B06','B07','B08','B10','B14'].includes(code)){
  h.box(0,4.24,end-.08,10,.17,.22,trim)
 }
}
