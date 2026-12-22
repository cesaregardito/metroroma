import {printPanel} from './segnaletica.js?v=pulizia'
import {texture,rand} from './engine.js?v=pulizia'

// A bay spans ten metres along the track. +Z points away from the train,
// towards the long wall with the exit openings, on either platform.
const cream='#f4f2e9',white='#ffffff',ink='#171920',brass='#ce953c'
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function wash(c,w,h,...stops){
 const g=c.createLinearGradient(0,0,0,h)
 for(const [at,color] of stops)g.addColorStop(at,color)
 rect(c,g,0,0,w,h)
}
function grain(c,w,h,amount){
 const image=c.getImageData(0,0,w,h),a=image.data
 let n=1147
 for(let i=0;i<a.length;i+=4){
  n=(Math.imul(1664525,n)+1013904223)>>>0
  const delta=amount*(n/4294967296-.5)
  a[i]+=delta;a[i+1]+=delta;a[i+2]+=delta
 }
 c.putImageData(image,0,0)
}
function floor(h,t,a,end,cipro){
 const mat=t.renFloor??=texture(1024,512,(c,w,n)=>{
  // Narrow slabs at Cipro, large joints and oblique cuts in Spagna's resin.
  const dark=cipro?'#393b39':'#564f43',pale=cipro?'#a29f93':'#bcb8ad'
  wash(c,w,n,[0,dark],[.16,pale],[.28,dark],[.58,pale],[.76,dark],[.95,'#323231'],[1,'#282826'])
  const nx=cipro?10:4,ny=cipro?14:3
  for(let i=0;i<ny;i++)for(let j=0;j<nx;j++){
   const row=n/ny,col=w/nx,x=j*col,y=i*row,slant=cipro?0:(i%2?.28:-.28)
   c.save();c.translate(x,y);c.transform(1,0,slant,1,0,0)
   rect(c,'#fdf9f01a',0,0,col,1.3);rect(c,'#1b161339',0,0,1.4,row)
   rect(c,rand(i*nx+j)>.5?'#ffffff09':'#0000000b',0,0,col,row)
   c.restore()
  }
  // Soft, broken highlights under the linear strips of light.
  for(let i=0;i<800;i++){
   const y=(i%3===0?.16:.58)*n+(rand(i+41)-.5)*82,x=rand(i)*w
   const r=rand(i+7)*39+8,g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#fffff00a');g.addColorStop(1,'#fffff000')
   rect(c,g,x-r,y-r,2*r,2*r)
  }
  grain(c,w,n,cipro?19:31)
 })
 h.flat(1.075,-5,5,1.52,end+.02,mat)
 const edge=1.078
 h.quad([5,edge,2.095],[5,edge,1.76],[-5,edge,1.76],[-5,edge,2.095],a.bump,1.055,1,7.5)
 const path=t.renPath??=texture(64,128,c=>{
  for(let j=0;j<8;j++){
   rect(c,cipro?'#efb938':'#777675',0,j*16,64,16)
   rect(c,'#1a131149',0,j*16,64,4)
   rect(c,'#ffffff50',0,j*16+5,64,3)
  }
  rect(c,'#1312143b',0,0,1,128)
 })
 const z=end-(cipro?1.87:1.55)
 h.flat(1.079,-5,5,z-.23,z+.23,path,1,16,1)
}
function signage(t,s){
 return t.renName??=printPanel(1024,256,4,(c,w,h)=>{
  c.scale(2,2);w/=2;h/=2
  rect(c,cream,0,0,w,h)
  c.font='italic 500 68px Barlow, sans-serif';c.textBaseline='middle'
  const start=(w-c.measureText(s.name).width-75)/2
  c.fillStyle='#372527';c.fillText(s.name,start+72,64)
  rect(c,'#de4818',start,34,59,59)
  c.font='italic bold 51px Barlow, sans-serif';c.fillStyle=white;c.fillText('A',start+13,66)
 })
}
function band(h,s,t,z,track=false){
 const b=track?-1:1,y=track?2.45:3.182,H=track?.298:.321
 h.front(z,y,-5*b,5*b,H,cream,track?.87:1.03)
 const name=signage(t,s)
 h.front(z-b*.007,y,-2*H*b,2*H*b,H,name,track?.87:1.03)
}
function trackWall(h,s,t,cipro){
 const mat=t.renBore??=texture(512,128,(c,w,n)=>{
  rect(c,cipro?'#638266':'#28282d',0,0,w,n)
  const count=cipro?8:80
  for(let i=0;i<count;i++){
   const x=i*w/count
   rect(c,'#05061170',x,0,1,n);rect(c,'#fffffe26',x+1,0,1,n)
   rect(c,'rgba(0,0,0,'+rand(i)*.19+')',x+2,0,w/count-2,n)
  }
  if(!cipro)for(let y=0;y<n;y+=16){
   rect(c,'#111016b0',0,y,w,1.3);rect(c,'#efeff025',0,y+1,w,.7)
  }
 })
 if(cipro)h.front(-2.141,-.34,5,-5,4.85,mat,.9)
 else{
  // Dark fluted lining returns over the two red service pipes.
  const pt=(x,u)=>[x,u*4.76-.34,-2.14+2.85*(u-.5)**2]
  for(let j=0;j<12;j++){
   const u=j/12,v=(j+1)/12
   h.quad(pt(5,v),pt(-5,v),pt(-5,u),pt(5,u),mat,j<4?1.26:j<8?.94:.75,1,.25)
  }
 }
 band(h,s,t,cipro?-2.13:-2.012,true)
}
export function renovated({r,s,a,t,h,end,i,other,gate}){
 const isCipro=s.code==='A05'
 floor(h,t,a,end,isCipro)
 trackWall(h,s,t,isCipro)
 const side=other?-s.side:s.side
 if(isCipro)cipro(h,s,t,end,gate,side)
 else spagna(h,s,t,end,gate,i,side*(other!==r.reverse?-1:1))
 wayfinding(h,t,other?r.first:r.dest,isCipro,i,gate)
}

function tube(h,x1,x2,y,z,r,color,n=8){
 const p=(x,a)=>[x,y+r*Math.cos(a),z+r*Math.sin(a)]
 for(let j=0;j<n;j++){
  const u=j*2*Math.PI/n,v=(j+1)*2*Math.PI/n
  h.quad(p(x1,u),p(x2,u),p(x2,v),p(x1,v),color,.91-.22*Math.sin(u+.59))
 }
}
function dot(h,x,y,z,r,height,color){
 for(let j=0;j<10;j++){
  const p=(a,k)=>[x+r*Math.cos(a*.62832),y+k,z+r*Math.sin(a*.62832)]
  h.quad(p(j,0),p(j+1,0),p(j+1,height),p(j,height),color,.85+.14*Math.sin(.63*j))
  h.quad(p(j,0),p(j+1,0),[x,y,z],[x,y,z],color,.76)
 }
}
function beam(h,z,y,w,roof=4.47){
 h.box(0,y,z,10,.24,w,'#eeeae1')
 h.flat(y-.003,-5,5,z-w*.5,z+w*.5,'#c9c7bc')
 for(const b of [-1,1])h.flat(y-.012,-5,5,z+b*w*.19-.042,z+b*w*.19+.042,white,1.14)
 for(const x of [-4,-2,0,2,4])h.box(x,y-.018,z,.023,.255,w+.003,'#a4a19a')
 for(const x of [-2,2])h.box(x,y+.24,z,.028,roof-y-.238,.028,'#727572')
}
function ceramics(t){
 return t.renTile??=texture(512,256,(c,w)=>{
  for(let j=0;j<8;j++){
   const y=32*j,red=j%2===0&&j<6
   rect(c,j>=6?'#797571':red?'#aa1f2a':'#ead7ad',0,y,w,32)
   for(let i=0;i<32;i++){
    const x=i*16
    rect(c,'rgba(30,10,0,'+(.03+rand(23*i+j)*.11)+')',x,y,16,32)
    rect(c,'#301d1777',x,y,1.6,32)
    rect(c,'#fffafa5e',x+2,y,1.1,32)
    if(red&&rand(i+j)>.6)rect(c,'#fce4ec45',x+4,y,2,24)
   }
   rect(c,'#2d141071',0,y,w,1.3);rect(c,'#fffef240',0,y+1,w,1)
  }
 })
}
function ciproWall(h,t,end,gate,side){
 const wall=end-.106,tile=ceramics(t)
 const face=(x1,x2)=>{
  h.front(wall,1.069,x1,x2,.176,'#d7cdb5')
  h.front(wall,1.245,x1,x2,2.24,tile,1,Math.abs(x2-x1)/2.5)
  h.front(wall,3.485,x1,x2,1.08,'#9fbb93')
 }
 if(!gate)face(-5,5)
 else for(const b of [-1,1]){
  const w=gate.span*.5,r=.202,turn=w+r-.094
  face(b*turn,b*5)
  // Wrap each course around the rounded returns of the access openings.
  const point=(j,y)=>[b*(turn-r*Math.sin(j*Math.PI/12)),y,wall+r*(1-Math.cos(j*Math.PI/12))]
  for(let j=0;j<6;j++){
   const row=(y1,y2,mat)=>h.quad(point(j,y2),point(j+1,y2),point(j+1,y1),point(j,y1),mat,1.06-j*.036,.026)
   row(1.069,1.245,'#d7cdb5');row(1.245,3.485,tile);row(3.485,3.846,'#99b48e')
  }
  h.front(wall-.004,3.845,0,b*turn,.69,'#9fbb93')
  const shared=b*side>0?gate.left:gate.right
  const stop=end+(shared?.72:gate.hall?.932:Math.min(gate.start,gate.end)),x=b*(turn-r)
  h.side(x,1.069,wall+r,stop,.176,'#d7cdb5',.88)
  h.side(x,1.245,wall+r,stop,2.24,tile,.86,(stop-wall-r)/2.5)
  h.side(x,3.485,wall+r,stop,.361,'#99b48e',.86)
  h.side(x,1.069,stop,stop+.067,2.78,'#717c72')
  if(shared)h.front(stop+.067,1.07,x,b*5,2.68,'#85a58c')
 }
}
function cipro(h,s,t,end,gate,side){
 ciproWall(h,t,end,gate,side)
 if(!gate){
  h.box(0,3.177,end-.139,10,.332,.066,'#342b26')
  band(h,s,t,end-.184)
  h.front(end-.184,3.503,-5,5,.029,'#ae2537')
 }
 const roof=t.renRoof??=texture(512,256,(c,w,n)=>{
  wash(c,w,n,[0,'#4e674f'],[.27,'#879067'],[.48,'#6f805e'],[.8,'#46553d'],[1,'#24392c'])
  for(let i=0;i<w;i+=64)rect(c,'#26382781',i,0,1.1,n)
  grain(c,w,n,6)
 })
 h.flat(4.47,-5,5,-2.16,end,roof)
 const light=2.86,near=end-.8
 beam(h,near,3.965,.445);beam(h,light,4.004,.429)
 tube(h,-5,5,4.29,light-.27,.059,'#722624')
 h.box(0,4.327,near-.53,10,.11,.14,'#862a20')
 for(const z of [-1.22,1.45,3.92])h.box(0,4.42,z,10,.041,.046,'#35392b')
 for(const x of [-4.7,.3]){
  h.box(x,4.265,1.62,.043,.07,2.55,'#25272a')
  dot(h,x,4.365,3.92,.109,.089,cream)
 }
 if(!gate?.hall)return
 const w=gate.span/2,depth=gate.end
 const left=(side>0?gate.right:gate.left)?-5:-w,right=(side>0?gate.left:gate.right)?5:w
 h.flat(1.077,left,right,end,end+depth,t.renFloor)
 h.flat(4.114,left,right,end+.018,end+depth,'#425f4b')
 // The broad concourse has rows of round, sage-green air ducts over the fare gates.
 for(const dz of [1.1,2.19,3.3,6.1]){
  tube(h,-5,5,3.85,end+dz,.24,'#769a82',12)
  for(const x of [-3,2])tube(h,x,x+.034,3.85,end+dz,.251,'#506c5e')
 }
 for(const dz of [.44,3.94,7.15])beam(h,end+dz,3.453,.34,4.114)
}
function spagnaWall(h,s,t,end,gate,i,mapSide){
 const mat=t.renLinen??=texture(512,256,(c,w,n)=>{
  wash(c,w,n,[0,'#ede6dc'],[.56,'#ded4c5'],[1,'#b3a896'])
  c.strokeStyle='#fffbec94';c.lineWidth=1.2
  for(let x=-256;x<w+256;x+=112){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+170,n);c.stroke()
   c.beginPath();c.moveTo(x+85,0);c.lineTo(x-85,n);c.stroke()
  }
  for(let x=0;x<w;x+=128)rect(c,'#53463f30',x,0,1.4,n)
  grain(c,w,n,14)
 })
 const wall=end-.107,w=(gate?.span||0)/2
 const face=(x1,x2)=>{
  h.front(wall,1.071,x1,x2,.12,brass,.75)
  h.front(wall,1.191,x1,x2,2.035,mat,1,Math.abs(x1-x2)/4.2)
  h.front(wall,3.226,x1,x2,.66,'#107270')
  h.box((x1+x2)/2,3.152,end-.18,Math.abs(x1-x2),.36,.146,'#514f4a')
  h.front(end-.258,3.182,x1,x2,.321,cream,1.03)
 }
 const rail=(x1,x2)=>{
  for(let y of [1.874,2.065])tube(h,x1,x2,y,end-.19,.041,brass)
  h.front(wall-.008,1.851,x1,x2,.24,'#c89546')
 }
 if(!gate){
  face(-5,5)
  rail(-1.195*mapSide,-5*mapSide)
  if(i%2){
   rail(1.195*mapSide,2.67*mapSide)
   rail(3.33*mapSide,5*mapSide)
  }else rail(1.195*mapSide,5*mapSide)
  h.front(end-.265,3.182,-.642,.642,.321,signage(t,s),1.03)
 }else for(const b of [-1,1]){
  face(b*w,5*b)
  rail(b*w,5*b)
  h.box(b*(w+.034),1.084,end-.13,.089,2.13,.254,'#196e6a')
  h.side(b*(w-.027),1.075,end,end+gate.pier,1.685,'#1a6969',.71)
 }
 // Painted rail interrupted at the advertising lightbox. Keep the SOS and
 // route maps proud of the wall but clear of the two brass handrails.
 if(!gate){
  for(const b of [-1,1]){
   h.box(1.18*b,1.456,end-.293,.071,1.593,.05,'#ddae57')
   h.box(0,2.231+b*.782,end-.293,2.41,.039,.05,brass)
  }
 }
}
function spagna(h,s,t,end,gate,i,mapSide){
 spagnaWall(h,s,t,end,gate,i,mapSide)
 const chrome=t.renChrome??=texture(512,256,(c,w,n)=>{
  wash(c,w,n,[0,'#eeffff'],[.09,'#457579'],[.13,'#6e7478'],[.34,'#c1bfbe'],[.61,'#878785'],[.84,'#c7c7c4'],[.9,'#a08754'],[.94,'#737578'],[1,'#fafcfc'])
  for(let j=0;j<w;j+=32){
   rect(c,'#282e33a0',j,0,1.1,n)
   rect(c,'#f8f6dd90',j+1.25,0,1.4,n)
   rect(c,'rgba(40,28,15,'+rand(j)*.18+')',j+2,0,30,n)
  }
  grain(c,w,n,11)
 })
 h.flat(4.276,-5,5,-1.75,2.115,t.renBore,.62,1,2.54)
 h.flat(4.241,-5,5,2.046,4.027,chrome)
 for(const z of [.82,1.218])tube(h,-5,5,4.104,z,.082,'#ce341b',10)
 for(const x of [-4.6,-.6,3.4]){
  h.box(x,3.995,1.02,.089,.056,.715,'#252526')
  h.box(x,4.02,1.02,.069,.271,.067,'#303032')
 }
 for(const z of [2.069,3.982]){
  h.box(0,4.143,z,10,.129,.177,'#c0c6c6')
  h.flat(4.135,-5,5,z-.08,z+.08,white,1.12)
  for(const b of [-1,1])h.front(z+b*.091,4.14,-5,5,.054,white)
 }
 // The curved turquoise soffit becomes a brushed-silver return at each arch.
 const cove=(x1,x2,silver)=>{
  const p=(x,j)=>[x,3.503+.738*Math.sin(j*Math.PI/16),end-.257-(end-4.237)*(1-Math.cos(j*Math.PI/16))]
  for(let j=0;j<8;j++){
   const lit=silver?.88+.08*Math.sin(j*.92):.70+.08*j
   h.quad(p(x1,j+1),p(x2,j+1),p(x2,j),p(x1,j),silver?'#cdcfcf':'#078984',lit)
  }
 }
 if(!gate)cove(-5,5,false)
 else{
  const w=gate.span*.5
  cove(-5,-w,false);cove(w,5,false);cove(-w,w,true)
  h.front(end-.256,3.503,-w,w,.89,'#d7e1e6')
 }
 if(i%3===0){
  dot(h,2.82,3.964,3.04,.084,.28,'#f5f5ee')
  dot(h,2.82,3.901,3.04,.063,.071,'#282933')
 }
}
function display(t,dest,cipro){
 const screens=t.renMonitor??={}
 if(!screens[dest])screens[dest]=texture(512,256,(c,w,n)=>{
  rect(c,'#141821',0,0,w,n)
  c.textAlign='center';c.textBaseline='middle'
  if(cipro){
   wash(c,w,n,[0,'#09162d'],[.47,'#153665'],[1,'#0c1731'])
   rect(c,'#f57826',0,0,w,9);rect(c,'#fffae5',0,235,w,9)
   c.font='600 40px Barlow, sans-serif';c.fillStyle='#ffae57';c.fillText('LINEA A',256,53)
   c.fillStyle=white;c.font='bold 65px Barlow, sans-serif';c.fillText(dest,256,134,478)
   c.fillStyle='#bbdae2';c.font='36px Barlow, sans-serif';c.fillText('Metropolitana di Roma',256,205,490)
  }else{
   const row=(text,y,size,step,col)=>{
    c.font='bold '+size+'px monospace';c.fillStyle=col
    for(let j=0;j<text.length;j++)c.fillText(text[j],256+step*(j-(text.length-1)/2),y,step-4)
   }
   row('TRENO PER',44,60,51,'#48ffc7')
   row(dest.toUpperCase(),127,74,46,'#fff5b4')
   row('LINEA A',209,58,50,'#fc5346')
   for(let j=0;j<n;j+=5)rect(c,'#12181eb5',0,j,w,1.56)
   for(let j=0;j<w;j+=5)rect(c,'#12181e95',j,0,1.44,n)
  }
 })
 return screens[dest]
}
function exitIcon(c,b,lift){
 // Keep both arrows and the direction of the walking figure consistent
 // on the two faces, independent of the browser's symbol fonts.
 c.save()
 c.translate(b>0?448:63,64);c.scale(b,1)
 rect(c,'#ca3b25',-57,-57,114,114)
 c.lineWidth=10;c.strokeStyle=white;c.lineCap='square';c.lineJoin='miter'
 const stroke=(x,y,...rest)=>{
  c.beginPath();c.moveTo(x,y)
  for(let i=0;i<rest.length;i+=2)c.lineTo(rest[i],rest[i+1])
  c.stroke()
 }
 stroke(-31,0,29,0);stroke(4,-25,30,0,4,25)
 c.translate(-112,0)
 rect(c,lift?'#3565a4':'#168253',-50,-50,100,100)
 c.lineWidth=7
 if(lift){
  stroke(-18,29,-18,-29);stroke(-32,-13,-18,-29,-4,-13)
  stroke(18,-29,18,29);stroke(4,13,18,29,32,13)
 }else{
  rect(c,white,25,-36,12,72)
  c.fillStyle=white;c.beginPath();c.arc(-3,-29,8,0,2*Math.PI);c.fill()
  stroke(-31,-9,-18,-18,-7,-15,2,-6,15,-6)
  c.lineWidth=13;stroke(-9,-12,-15,4)
  c.lineWidth=8;stroke(-36,23,-25,21,-15,4,1,14,9,33)
 }
 c.restore()
}
function wayfinding(h,t,dest,cipro,i,gate){
 if(gate){
  const z=cipro?4.12:3.03
  for(const b of [-1,1]){
   const plates=t.renFlags??={},key=(gate.lift?'lift':'exit')+b
   const flag=plates[key]??=texture(512,128,(c,w,n)=>{
    rect(c,cream,0,0,w,n)
    exitIcon(c,b,gate.lift)
    c.textAlign='center';c.textBaseline='middle'
    c.font='bold 58px Barlow, sans-serif';c.fillStyle='#ac2a20'
    c.fillText(gate.lift?'Ascensore':'Uscita',b>0?160:350,64,244)
   })
   h.side(b*.059,3.456,z-b*.766,z+b*.766,.353,flag,1.05)
  }
  h.box(0,3.437,z,.102,.394,1.568,'#848889')
  for(const b of [-1,1])h.box(0,3.813,z+b*.55,.034,cipro?.67:.46,.034,'#92938e')
 }else if(i%3===1||i%4===0){
  const z=cipro?4.01:3.041,H=cipro?.524:.444,L=cipro?.484:.896
  const screen=display(t,dest,cipro)
  h.box(0,3.53,z,.135,H+.095,2*L+.112,ink)
  for(const b of [-1,1]){
   h.box(0,3.614+H,z+b*L*.71,.058,(cipro?.87:.65)-H,.064,ink)
   h.side(.076*b,3.581,z-b*L,z+b*L,H,screen,1.06)
  }
 }
}
