import {printPanel} from './segnaletica.js?v=cartelli'
// Ottaviano after the 2025 renovation. Local x runs along the platform and
// positive z points through the back wall. Each 10 m section shares materials.
import {Mesh,texture,rand} from './engine.js?v=cartelli'
import {poster} from './manifesti.js?v=dieci'

const burgundy='#672529',white='#fffcf2',yellow='#fdb920',steel='#91918f'
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function write(c,text,col,x,y,w,size,bold=true){
 c.textAlign='left';c.textBaseline='middle'
 c.font=(bold?'bold ':'')+size+'px Barlow, sans-serif';c.fillStyle=col;c.fillText(text,x,y,w)
}
function surface(base,contrast,stone=false){
 return texture(512,512,(c,w,h)=>{
  rect(c,base,0,0,w,h)
  if(stone){
   // Cut travertine, with pores following the vertical grain.
   for(let j=0;j<3900;j++){
    const x=rand(j*3.1)*w,y=rand(j*5.2)*h
    rect(c,j%2?'#7243261b':'#ffffee32',x,y,rand(j+1)*1.95,rand(j+2)**4*117+1)
   }
   for(let x=0;x<w;x+=128){
    rect(c,'#53403166',x,0,1.3,h)
    rect(c,'#fff6',x+2,0,1,h)
   }
  }else{
   // Pools of light underneath the LED strips.
   const g=c.createLinearGradient(0,0,0,h)
   for(const [at,col] of [[0,'#0002'],[.11,'#ffffff0d'],[.51,'#ffffff24'],[.82,'#fff1c70a'],[1,'#0002']])g.addColorStop(at,col)
   rect(c,g,0,0,w,h)
   for(const x of [54,310]){
    const spot=c.createRadialGradient(x,250,10,x,250,188)
    spot.addColorStop(0,'#fff6c92c');spot.addColorStop(1,'#fff8df00');rect(c,spot,0,0,w,h)
   }
  }
  const b=c.getImageData(0,0,w,h),a=b.data
  for(let n=0;n<a.length;n+=4){
   const f=(Math.random()+Math.random()-1)*contrast
   a[n]+=f;a[n+1]+=f;a[n+2]+=f
  }
  c.putImageData(b,0,0)
 })
}
function runningMan(c,x,y,side=1){
 c.save();c.translate(x,y);c.scale(side,1)
 c.fillStyle=c.strokeStyle=white
 c.beginPath();c.arc(10,-27,8,0,6.29);c.fill()
 c.lineWidth=7;c.lineCap='round'
 c.beginPath();c.moveTo(-26,12);c.lineTo(-8,14);c.lineTo(1,-9);c.lineTo(-3,6)
 c.lineTo(13,13);c.lineTo(20,33);c.moveTo(-22,-7);c.lineTo(-9,-17)
 c.lineTo(3,-14);c.lineTo(16,-1);c.lineTo(28,-5);c.stroke();c.restore()
}
function plate(kind,lepanto=false){
 if(kind==='name')return printPanel(2048,256,4.27/.47,(c,w,h)=>{
   rect(c,white,0,0,w,h)
   c.scale(2,2)
   rect(c,'#e24f10',21,43,38,38);write(c,'A',white,28,64,25,32)
   write(c,lepanto?'Lepanto':'Ottaviano',burgundy,69,65,282,61)
   if(!lepanto)write(c,'S.Pietro - Musei Vaticani',burgundy,383,65,750,54,false)
   for(let x of [361,1109])rect(c,'#0002',x,0,2,128)
 })
 return texture(1024,128,(c,w,h)=>{
  rect(c,white,0,0,w,h)
  if(kind==='stairs'){
   rect(c,burgundy,10,5,1004,7)
   for(let x of [32,532])write(c,'uscita /exit ↑',burgundy,x,69,445,77)
  }else{
   const right=kind==='right',x=right?238:26
   rect(c,burgundy,x,7,735,7)
   write(c,right?'uscita /exit →':'← uscita /exit',burgundy,x,72,722,94)
   const f=right?24:809
   rect(c,'#086547',f,20,180,88)
   rect(c,white,f+(right?145:8),31,24,65)
   write(c,right?'➜':'←',white,f+(right?85:35),63,58,60)
   // Running figure on the green escape panel.
   runningMan(c,f+(right?45:139),63,right?1:-1)
  }
  rect(c,'#0002',0,0,w,3);rect(c,'#0003',0,h-4,w,4)
 })
}
function display(){
 return texture(512,128,(c,w,h)=>{
  rect(c,'#111419',0,0,w,h)
  write(c,'TRENO SUCCESSIVO','#6fd582',42,30,428,42)
  write(c,'1 Minuto','#ffd670',47,87,437,85,false)
  for(let i=0;i<512;i+=4){rect(c,'#0006',i,0,1,h);rect(c,'#0006',0,i,w,1)}
 })
}
function relief(base,dots=false){
 return texture(128,128,c=>{
  rect(c,base,0,0,128,128)
  for(let i=0;i<8;i++){
   if(!dots){
    rect(c,'#0005',0,i*16,128,5)
    rect(c,'#fff4',0,i*16+6,128,3)
   }else for(let j=0;j<8;j++){
    for(let k=0;k<2;k++){
     c.fillStyle=k?'#fff5':'#0004';c.beginPath()
     c.arc(i*16+8,j*16+9-k*2,5,0,Math.PI*2);c.fill()
    }
   }
  }
 })
}
// Two original mosaic patterns, each on one wall rather than repeated per bay.
function mosaic(flip){
 return texture(1024,512,(c,w,h)=>{
  rect(c,'#ada598',0,0,w,h)
  for(let y=0;y<64;y++)for(let x=0;x<128;x++){
   const k=y*128+x,u=flip?128-x:x,v=y+2.2*Math.sin(x*.09)
   const blue=Math.abs(Math.hypot((u-67)*.65,v-57)-43)<6
   const gold=Math.hypot(u-29,v-23)<19||Math.sin(u*.092+v*.035)> .77
   const red=Math.abs(9*Math.cos(u*.17)+44-v)<3.5
   rect(c,red?'#bc4736':blue?'#3369a0':gold?'#f4cb48':'#f6efe3',x*8,y*8,7.6,7.6)
   c.globalAlpha=rand(k)*.22
   rect(c,rand(k+.2)>.4?'#171a3b':'#ffffff',x*8,y*8,7.5,7.5)
   c.globalAlpha=1
  }
 })
}
function materials(t,lepanto){
 return t.ott??={
  stone:surface('#e0d4c2',19,true),dark:surface('#57524b',10),floor:surface('#8a8175',8),
  tactile:relief('#99958d'),dots:relief('#a5a198',true),edge:relief('#ffc444',true),
  name:plate('name',lepanto),stairs:plate('stairs'),right:plate('right'),left:plate('left'),led:display(),
  escape:texture(256,128,c=>{
   rect(c,white,0,0,256,128)
   rect(c,'#146744',6,6,244,116)
   runningMan(c,66,64)
   rect(c,white,105,24,16,80)
   c.strokeStyle=white;c.lineWidth=10
   c.beginPath();c.moveTo(184,103);c.lineTo(184,29);c.moveTo(148,68)
   c.lineTo(184,29);c.lineTo(220,68);c.stroke()
  }),
  art:lepanto?null:[mosaic(false),mosaic(true)],
  sos:texture(64,256,c=>{
   rect(c,'#c82b22',0,0,64,256)
   for(const [i,l] of [...'SOS'].entries())write(c,l,white,10,48+i*78,44,55)
  }),
  fan:texture(256,256,(c,w,h)=>{
   c.translate(128,128)
   c.fillStyle='#484846';c.beginPath();c.arc(0,0,127,0,Math.PI*2);c.fill()
   for(let i=0;i<9;i++){
    c.rotate(Math.PI*2/9);c.beginPath();c.ellipse(70,0,48,20,-.41,0,Math.PI*2)
    c.fillStyle='#696967';c.fill()
   }
   c.strokeStyle='#c2c1bc'
   for(let j=1;j<=13;j++){c.lineWidth=j===13?8:1.8;c.beginPath();c.arc(0,0,9.5*j,0,6.29);c.stroke()}
   for(let i=0;i<24;i++){
    c.rotate(Math.PI/12);c.beginPath();c.moveTo(0,0);c.lineTo(124,0);c.stroke()
   }
  })
 }
}
function wall(h,t,z,l,r){
 const w=r-l
 h.front(z,1.07,l,r,3.37,t.stone,.98,Math.max(1,Math.round(w/4)),1)
 h.front(z-.022,1.94,l,r,.16,'#63605d')
 h.front(z-.024,2.025,l,r,.014,'#353432')
 h.quad([l,1.23,z],[r,1.23,z],[r,1.07,z-.13],[l,1.07,z-.13],'#514e4a')
 h.front(z-.015,1.224,l,r,.035,'#75746f')
}
function guide(h,t,z,l,r){
 h.flat(1.084,l,r,z-.25,z+.25,t.tactile,1,(r-l)*1.9,1)
}
function rail(m,x,z0,z1,y0,y1){
 // Brushed tubular handrail with a narrow highlight.
 const ring=(j,y,z)=>[x+.028*Math.cos(j*Math.PI/4),y+.029*Math.sin(j*Math.PI/4),z]
 for(let i=0;i<8;i++)m.quad(ring(i,y0,z0),ring(i+1,y0,z0),ring(i+1,y1,z1),ring(i,y1,z1),steel,.95+.5*Math.sin(i*Math.PI/4))
}
function staircase(h,t,gate,end,dir){
 const w=gate.span*.5,half=gate.end*.5,depth=gate.end,span=half-.22
 // Rotate the flight through 90° at the landing. The platform is on the
 // other side of a solid travertine wall from the upper treads.
 const m=Object.create(Mesh.prototype)
 const point=([x,y,z])=>[dir*(w+z),y,end+half-dir*x]
 m.quad=(a,b,c,d,...args)=>h.quad(point(a),point(b),point(c),point(d),...args)
 h.flat(1.07,-w,w,end,end+depth,t.dark)
 h.flat(4.36,-w,w,end,end+depth,'#ccc6bb')
 wall(h,t,end+depth,-w,w)
 h.side(-dir*w,1.07,end,end+depth,3.33,t.stone,.91)
 h.side(-dir*(w-.02),1.94,end,end+depth,.16,'#625f5c')
 h.box(0,3.94,end+.17,gate.span,.44,.69,'#908e89')
 for(const b of [-1,1]){
  const x=b*(w+.032)
  h.box(x,1.07,end+.04,.29,2.91,.54,'#8e9497')
  h.box(x,1.07,end+.03,.36,.15,.68,'#595858')
 }
 // Ribbed path from the platform to the foot of the stairs.
 const lane=dir*1.13
 h.quad([lane-.25,1.088,end+1.23],[lane-.25,1.088,3.64],[lane+.25,1.088,3.64],[lane+.25,1.088,end+1.23],t.tactile,1,7,1)
 guide(h,t,end+1.23,Math.min(lane,w*dir),Math.max(lane,w*dir))
 for(const z of [3.64,end+1.23])h.flat(1.092,lane-.3,lane+.3,z-.3,z+.3,t.dots)
 for(let j=0;j<6;j++)m.flat(1.084,.923,1.033,-2.62+.45*j,-2.39+.45*j,yellow)
 for(const x of [1.01,1.46,1.91])m.flat(1.084,x,x+.25,-2.62,-2.51,yellow)
 const count=26,run=8.32,rise=4.16,f=1.07
 for(let j=0;j<count;j++){
  const y=f+rise*j/count,z=run*j/count,up=y+rise/count,to=z+run/count
  m.front(z,y,-span,span,up-y,'#b4a894',.93)
  m.flat(up,-span,span,z,to,'#ded1ba')
  m.front(z-.004,up-.036,-span,span,.036,'#60605d')
  m.flat(up+.003,-span,span,z,z+.034,'#625f5d')
  m.front(z-.009,y,.923,1.033,up-y,yellow)
  m.flat(up+.007,.923,1.033,z,to,yellow)
 }
 for(const s of [-1,1]){
  const x=s*span
  m.front(-.003,1.065,x,s*half,3.33,t.stone)
  m.quad([x,f+3.46,0],[x,f+3.46+rise,run],[x,f+rise-.2,run],[x,f-.2,0],t.stone,s===1?.93:1,2.3,1)
 }
 for(const x of [0,span-.09,-span+.09]){
  rail(m,x,-.21,.04,f+1.05,f+1.05)
  rail(m,x,.04,run+.04,f+1.05,f+1.05+rise)
  for(let j=0;j<=5;j++){
   const z=j*run/5
   m.box(x,f+rise*j/5,z,.04,1.05,.043,steel)
   m.box(x,f+rise*j/5,z,.044,.035,.082,'#cecfca')
  }
 }
 m.quad([-span,f+3.29,0],[span,f+3.29,0],[span,f+rise+3.29,run],[-span,f+rise+3.29,run],'#ede8df')
 for(let j=1;j<=7;j++){
  const z=j*run/8,y=f+3.27+j*rise/8
  m.box(0,y-.06,z,4.41,.053,.125,white,1.16)
 }
 m.flat(f+rise,-span,span,run,run+2.45,t.floor)
 m.front(run+2.45,f+rise,-span,span,3.5,'#c5c6c5')
 m.flat(f+rise+3.29,-span,span,run,run+2.45,white)
 for(const b of [-1,1]){
  m.side(b*span,f+rise,run,run+2.45,3.29,t.stone)
  m.box(b*1.56,f+rise,run+1.47,.66,3.29,.75,'#707787')
 }
 m.front(run+2.38,f+rise+1.84,-1.2,1.2,.35,t.stairs)
 m.box(0,3.51,-.36,3.67,.49,.114,'#c2bbb3')
 m.front(-.422,3.53,-1.81,1.81,.45,t.stairs,1.05)
 for(const b of [-1,1])m.box(b*.9,4,-.36,.097,.36,.08,'#dcd7d0')
 m.front(-.405,4.025,-.29,.29,.29,t.escape)
 // Motor and protective grille under the transverse beam.
 const fx=dir*(half+.28)
 m.box(fx,3.75,-.53,.54,.5,1.04,'#757674')
 m.box(fx,3.69,-.53,.66,.07,1.08,'#494c4e')
 m.front(-1.09,3.72,fx-.315,fx+.315,.63,t.fan)
}
function suspended(h,t,at,lights){
 const z=3.63,y=3.78,bg='#c2bdb2'
 for(const k of [-.88,.88])h.box(at,4.105,z+k,.035,.28,.035,steel)
 h.box(at,y,z,.082,.364,2.38,bg)
 h.side(at-.044,y+.01,z+1.17,z-1.17,.345,t.left)
 h.side(at+.044,y+.01,z-1.17,z+1.17,.345,t.right)
 if(!lights)return
 const x=at+1.65
 h.box(x,3.43,z,.19,.45,1.56,'#232326')
 for(const b of [-1,1]){
  h.box(x,3.88,z+.53*b,.031,.54,.04,steel)
  h.side(x+b*.098,3.454,z-b*.745,z+b*.745,.401,t.led,1.19)
 }
}
export function ottaviano(h,r,s,tr,i,other,gate){
 const t=materials(tr,s.code==='A07'),end=s.back,lepanto=s.code==='A07',side=other?-s.side:s.side
 const bay=r.reverse?r.half/5-1-i:i,far=other!==r.reverse
 h.flat(1.07,-5,5,1.52,end,t.dark)
 h.flat(1.074,-5,5,1.52,1.81,'#b3aea2')
 h.flat(1.078,-5,5,1.81,2.18,t.edge,1,25,1)
 if(!lepanto)h.flat(1.079,-5,5,3.38,end-.33,t.floor)
 guide(h,t,3.64,-5,5)
 h.flat(4.36,-5,5,-.4,end,lepanto?'#57545a':'#777572')
 // Light boxes run continuously above the walls and the stair openings.
 h.box(0,3.4,end-.095,10,.61,.27,'#c8c4bc')
 h.front(end-.236,3.429,-5,5,.554,white)
 h.front(end-.24,3.919,-5,5,.038,burgundy)
 h.front(end-.25,3.398,-5,5,.031,'#655f57')
 h.front(end-.244,3.439,-4.21,.06,.47,t.name)
 h.front(end-.241,3.439,3.62,3.65,.47,'#e1dcd7')
 for(const z of lepanto?[4.54,end-.52]:[1.64,end-.43]){
  const y=z<2?4.12:4.24
  h.box(0,y,z,10,.102,.164,'#74736e')
  h.flat(y-.008,-5,5,z-.065,z+.065,white,1.18)
  h.front(z-.083,y,-5,5,.054,white)
  h.front(z+.083,y,-5,5,.054,white)
  for(const x of [-4.94,.04])h.box(x,y-.01,z,.035,4.38-y,.169,'#999990')
 }
 if(lepanto){
  for(const z of [1.32,1.55]){
   const at=k=>[4.19+Math.cos(k*Math.PI/4)*.068,z+Math.sin(k*Math.PI/4)*.068]
   for(let k=0;k<8;k++)h.quad([-5,...at(k)],[-5,...at(k+1)],[5,...at(k+1)],[5,...at(k)],'#b93e2e',.86+.25*Math.sin(k*1.1))
  }
  for(const x of [-4,1])h.box(x,4.102,1.432,.064,.043,.48,'#292828')
 }
 if(gate){
  const w=gate.span*.5
  wall(h,t,end,-5,-w);wall(h,t,end,w,5)
  staircase(h,t,gate,end,-side*gate.axial)
  suspended(h,t,-.41,false)
 }else{
  wall(h,t,end,-5,5)
  const art=!lepanto&&bay===(far?4:8)
  const span=art?2.54:1.28,height=art?2.08:1.57,base=art?1.18:1.56
  h.box(0,base,end-.074,span*2+.09,height+.074,.107,art?'#e7dece':'#7c7b76')
  h.front(end-.136,base+.04,-span,span,height,art?t.art[+far]:poster(s,bay,far),1.02)
  if(i%3===0){
   h.box(3.41,1.64,end-.119,.29,1.15,.237,'#a82216')
   h.front(end-.241,1.66,3.277,3.543,1.12,t.sos)
  }
  if(i%3===1)suspended(h,t,.51,true)
 }
}
