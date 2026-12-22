import {texture,rand} from './engine.js'

// All coordinates here are in a ten-metre platform bay. Negative depth
// faces the running tunnel. Keep its narrowest point beyond the train.
function lining(h,t,code){
 const raw=code==='A15',silver=code==='A18'
 const panel=t.lining??=texture(256,128,(c,w,n)=>{
  const grad=c.createLinearGradient(0,0,w,n)
  grad.addColorStop(0,raw?'#493f37':silver?'#bcbdb9':'#ada8a1')
  grad.addColorStop(.58,raw?'#625349':silver?'#d8dcda':'#c3c0ba')
  grad.addColorStop(1,raw?'#373230':'#97999a')
  c.fillStyle=grad;c.fillRect(0,0,w,n)
  for(let i=0;i<850;i++){
   c.fillStyle=i%3?'#1a171316':'#fffbef24'
   c.fillRect(rand(i)*w,rand(i+24)*n,raw?5:1,2)
  }
  c.strokeStyle=raw?'#211e1a':'#42464a';c.lineWidth=raw?6:2
  c.strokeRect(0,0,w,n)
  if(raw)for(let x=14;x<w;x+=28){
   c.fillStyle='#24201d';c.fillRect(x,5,7,5)
  }
 })
 const point=(j,x)=>[x,-.32+4.85*j/8,(raw?-2.27:-2.223)+(raw?.15:.52)*(j/4-1)**2]
 for(let j=0;j<8;j++){
  h.quad(point(j,-5),point(j,5),point(j+1,5),point(j+1,-5),panel,.68+.23*Math.cos((j-3)*.51),raw?9:6,1)
 }
 if(raw){
  for(const z of [-1.4,-.78])h.box(0,4.52,z,10,.072,.089,'#803731')
  for(const x of [-4.94,0])h.box(x,4.39,.14,.12,.12,4.56,'#272421')
  for(const y of [.65,.89,3.54])h.box(0,y,-2.054,10,.055,.079,'#201f20')
 }else{
  h.front(-2.082,2.52,1.31,-1.31,.29,t.plaque)
  for(const y of [2.41,3.54,3.63])h.box(0,y,-2.105,10,.022,.034,'#464747')
 }
}
function light(h,y,z,span){
 h.box(0,y,z,10,.076,span,'#727371')
 h.flat(y-.006,-5,5,z-span*.41,z+span*.41,'#fffce9',1.17)
 for(const x of [-4.99,-2.49,.01,2.51])h.box(x,y-.018,z,.03,.027,span,'#494c4c')
}
function pilaster(h,end,code,gate){
 if(gate)return
 for(let x=-4.95;x<5;x+=1.25)h.front(end-.03,1.25,x,x+.019,1.97,'#847462')
 const dark=code==='A24'
 h.front(end-.096,3.89,-5,5,.17,dark?'#211f20':'#56544b')
 for(let x=-4.96;x<=5;x+=1.25)h.box(x,3.88,end-.14,.049,.18,.16,'#93918b')
}
function tileFloor(h,t,end,gate){
 const stone=t.tessellated??=texture(256,256,(c,w,n)=>{
  c.fillStyle='#b49a7f';c.fillRect(0,0,w,n)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   c.fillStyle=['#e1cfb5','#d8c0a3','#ccb394','#d9c4a9'][(i*3+j)%4]
   c.fillRect(32*i+1,32*j+1,30,30)
   c.fillStyle='#90775d';c.fillRect(32*i-3,32*j-3,6,6)
  }
 })
 h.flat(1.076,-5,5,end-2.22,end,stone,1,3,.68)
 if(!gate)return
 const w=gate.span*.5
 h.flat(1.079,-w,w,end,end+gate.end,stone,1.05,2.5,3)
 for(let x of [-2,2]){
  h.box(x,3.87,end+4.76,.22,.24,9.5,'#e1dfcf')
  h.flat(3.855,x-.071,x+.071,end+.41,end+9,'#fffdee',1.2)
 }
}
function guide(h,z,w,color){
 h.flat(1.089,-5,5,z,z+w,color)
 for(let k=1;k<7;k++)h.flat(1.092,-5,5,z+k*w/7,z+k*w/7+.012,'#8e8879')
}
// A geometric tile study for the coloured frieze by the exit. The pale
// ground and the individual tesserae continue into the surrounding border.
function frieze(){
 return texture(512,128,(c,w,n)=>{
  const paint=['#142238','#156f82','#224e8c','#dcab35','#a64237','#346551']
  c.fillStyle='#cecac0';c.fillRect(0,0,w,n)
  for(let x=0;x<w;x+=3)for(let y=0;y<n;y+=3){
   const j=Math.floor(x/72),u=(x%72)-36,v=y-66
   const panel=Math.abs(u-v*.42)+Math.abs(v*.78)
   const index=(Math.floor(panel/7)+j+(v<0?1:0))%paint.length
   c.fillStyle=panel<33?paint[index]:(x%72<14||y>112)?'#293843':'#e6e3d8'
   c.globalAlpha=.81+.19*rand(x+y*512)
   c.fillRect(x,y,2.85,2.85)
  }
 })
}
// Vertical travertine slabs along the platform have long streaks and cavities,
// unlike the small square tiles used in some circulation areas.
function slabs(t,s){
 return t.ertStone??=texture(512,256,(c,w,n)=>{
  c.fillStyle=s.wall;c.fillRect(0,0,w,n)
  for(let i=0;i<2700;i++){
   const x=rand(i+.72)*w,y=rand(i+.17)*n
   c.fillStyle=i%3?'#3e2d1915':'#fffad824'
   c.fillRect(x,y,rand(12+i)*2+.6,rand(i+8.8)*77+2)
  }
  for(let x=0;x<w;x+=64){
   c.fillStyle='#322b2488';c.fillRect(x,0,1.45,n)
   c.fillStyle='#fffae030';c.fillRect(x+1.5,0,1,n)
   c.fillStyle='#281e10';c.globalAlpha=.074*rand(x+.5);c.fillRect(x,0,63,n);c.globalAlpha=1
  }
  const shade=c.createLinearGradient(0,0,0,n)
  shade.addColorStop(0,'#2d1f164e');shade.addColorStop(.13,'#fffdea12')
  shade.addColorStop(.9,'#1716130a');shade.addColorStop(1,'#140e0b42')
  c.fillStyle=shade;c.fillRect(0,0,w,n)
 })
}
function stoneBay(h,s,t,end,gate){
 const stone=slabs(t,s)
 if(!gate)h.front(end-.024,1.234,-5,5,1.984,stone,1,2,1)
 else for(const b of [-1,1]){
  const x=gate.span*.5+.17
  h.front(end-.017,1.292,b*x,b*5,1.91,stone,1,(5-x)*.2,1)
 }
}
// A suspended guide strip and the ribs that join consecutive sections.
function suspended(h,z,y,span){
 light(h,y,z,span)
 for(const x of [-4.94,.04])h.box(x,y+.07,z,.04,4.445-y-.07,.045,'#5d5956')
}
// The lining of the deeper stations turns down at the back of the platform.
// Leave a gap at the access arches, including the opening through the soffit.
function haunch(h,s,end,gate,drop,reach,tone){
 const gap=gate?gate.span/2+.1:0
 for(const b of [-1,1]){
  const at=(x,f)=>[x,4.34-drop*(1-Math.cos(f*1.35)),end-.25-reach*(1-Math.sin(f*1.35))]
  for(let j=0;j<5;j++){
   const lo=j/5,hi=(j+1)/5
   h.quad(at(gap*b,lo),at(5*b,lo),at(5*b,hi),at(gap*b,hi),tone,1-.043*j)
  }
  const y=at(0,1)[1]
  h.front(end-.306,y-.06,gap*b,b*5,.066,s.band)
 }
}
function metalDuct(h,y,z,r){
 for(let j=0;j<6;j++){
  const p=(x,i)=>[x,y+Math.sin(i*Math.PI/3)*r,z+Math.cos(i*Math.PI/3)*r]
  h.quad(p(-5,j),p(5,j),p(5,j+1),p(-5,j+1),'#89867e',[.74,.56,.63,.94,1.32,.82][j])
 }
 for(let x of [-4.95,-2.45,.05,2.55])h.box(x,y-r-.01,z,.035,2*r+.02,2*r+.02,'#575656')
}
// Small square mosaic tiles on pale concrete capitals at Numidio Quadrato.
// These patterns represent the different palettes, not the original artworks.
function mosaicPanel(t,n){
 t.ertPanels??=[]
 return t.ertPanels[n]??=texture(128,256,(c,w,h)=>{
  const palette=[['#263953','#4f75b7','#0e1931','#9aafbe'],['#e3ce84','#ebe1ad','#2e5696','#42568b'],['#d7c09a','#e3dfd1','#b98350','#fff4d8'],['#d8903e','#d25d29','#e1b548','#ded1af']][n]
  c.fillStyle='#524d41';c.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=4)for(let y=0;y<h;y+=4){
   const q=n===0?Math.floor(y/29)+(x>94?1:0):n===1?(Math.abs(x-48-33*Math.sin(y*.036))<13?2:0)+Number(y>120):n===2?Math.floor((Math.abs(x-64)+Math.abs(y%109-54))/26):Math.floor(Math.hypot(x-85,y-115)/24)
   c.fillStyle=palette[q%4];c.globalAlpha=.76+.24*rand(x+y*128)
   c.fillRect(x,y,3.8,3.8)
  }
 })
}
function ceilingSlabs(h,lo,hi,y,color,step=2.5){
 h.flat(y,-5,5,lo,hi,color)
 for(let x=-5;x<4.99;x+=step)h.flat(y-.006,x,x+.019,lo,hi,'#645f59')
}
export function east(m,r,s,a,t,h,end,d,i,other,gate){
 if(s.code!=='A19'&&s.code!=='A22')stoneBay(h,s,t,end,gate)
 if(gate&&/^(A16|A17|A18|A23|A27)$/.test(s.code)){
  const depth=gate.cross?gate.pier:gate.hall||gate.lift?gate.end:gate.start
  for(const b of [-1,1]){
   const x=(gate.span/2-.022)*b
   h.side(x,1.193,end+.14,end+depth,2.88,slabs(t,s),.93,depth/4.5)
   h.side(x-b*.009,1.085,end+.1,end+depth,.135,'#675e54')
  }
 }
 switch(s.code){
 case 'A15':
  lining(h,t,s.code)
  h.front(end-.31,3.89,-5,5,.2,'#b63c21')
  h.flat(4.09,-5,5,end-.95,end,'#9b341f')
  suspended(h,2.77,4.14,.28)
  // The route to line C uses green wayfinding on the line A side.
  if(gate?.type==='interchange'){
   const c=t.toC??=texture(512,128,(ctx,w,n)=>{
    ctx.fillStyle='#187250';ctx.fillRect(0,0,w,n)
    ctx.font='bold 69px Arial';ctx.fillStyle='#fff';ctx.fillText('↑   LINEA C',65,88,398)
   })
   h.side(gate.span/2-.06,2.38,end+.19,end+gate.pier,.5,c)
   for(const b of [-1,1])h.side(b*(gate.span/2-.04),3.12,end+1.4,end+gate.pier,.12,'#207454')
  }
  break
 case 'A16':
  lining(h,t,s.code)
  metalDuct(h,4.165,.78,.211)
  suspended(h,1.71,4.03,.22)
  haunch(h,s,end,gate,.98,1.91,'#f5eedb')
  guide(h,end-1.11,.29,'#cac5b4')
  if(gate?.type==='passage'){
   // Dark ceiling strips and twin side lights in the connecting corridor.
   h.flat(4.07,-1.94,1.94,end+.8,end+gate.pier,'#373434')
   for(let j=1;j<gate.pier;j+=.55)h.box(0,4.026,end+j,3.83,.061,.075,'#18191a')
   for(const b of [-1,1]){
    h.box(b*1.67,3.85,end+(1+gate.pier)/2,.41,.178,gate.pier-1,'#99532f')
    h.flat(3.83,b*1.56,b*1.73,end+1,end+gate.pier,'#ffffef',1.18)
   }
  }
  break
 case 'A17':
  lining(h,t,s.code)
  haunch(h,s,end,gate,.99,1.78,'#f3edda')
  if(gate&&!gate.lift){
   const w=gate.span/2
   for(const b of [-1,1])h.front(end-.28,3.13,b*w,b*4.99,.107,s.band)
  }
  h.box(0,4.2,2.82,10,.211,.43,'#a34425')
  light(h,4.116,2.82,.29)
  metalDuct(h,4.164,.91,.189)
  light(h,4.04,1.64,.173)
  h.front(2.598,4.133,-5,5,.203,'#9b4628')
  guide(h,end-1.42,.39,'#bcb8ac')
  guide(h,end-1.005,.074,'#849dac')
  break
 case 'A18':
  lining(h,t,s.code)
  metalDuct(h,4.183,.79,.193)
  suspended(h,1.66,4.11,.191)
  haunch(h,s,end,gate,.77,1.72,'#e1ddcf')
  ceilingSlabs(h,2.63,end-1.14,4.358,'#ede7d7')
  guide(h,end-1.28,.32,'#c7c1af')
  h.flat(1.088,-5,5,1.52,1.82,'#75746f')
  break
 case 'A19':{
  // Both walkable halves share the same two enclosed staircase cores.
  const stair=s.gates.find(g=>g.i===i)
  const wall=end-(stair?.span||0)/2
  if(stair){
   h.front(wall-.015,1.09,-4.4,4.4,2.12,slabs(t,s),1.08,1.8)
   h.box(0,3.218,wall-.056,8.8,.53,.106,s.band)
   h.front(wall-.119,3.232,-3,3,.5,(t.parco??=texture(1024,128,(c,w,n)=>{
    c.fillStyle=s.band;c.fillRect(0,0,w,n);c.fillStyle='#fff7e2'
    c.font='bold 86px Arial';c.fillText('COLLI ALBANI',29,94,590)
    c.font='42px Arial';c.fillText('Parco Appia Antica',645,89,352)
   })))
   h.front(wall-.032,1.63,-1.23,1.23,1.12,a.board)
  }
  h.box(0,4.18,2.79,10,.107,.119,'#a33425')
  h.box(0,4.34,2.97,10,.067,.088,'#692c23')
  for(let x of [-4.94,.04])h.box(x,4.14,2.81,.071,.061,.55,'#57504d')
  h.front(-2.187,2.99,5,-5,.113,'#7c3823')
  ceilingSlabs(h,1.83,5.51,4.384,'#bbb5a5')
  suspended(h,3.32,4.108,.219)
  break
 }
 case 'A20':
  // The mosaic belongs to circulation space, not every third advertising bay.
  if(gate?.label.includes('Travertino')){
   const z=end+gate.end+3.15,w=gate.span/2
   t.frieze??=frieze()
   h.front(z,gate.rise+1.48,-w+.08,w-.08,1.51,t.frieze)
   for(const y of [1.36,3.04])h.box(0,gate.rise+y,z,gate.span,.055,.04,'#55585c')
  }
  ceilingSlabs(h,1.46,end-.7,4.377,'#b8b2a7')
  suspended(h,3.12,4.128,.195)
  for(const x of [-4.94,.06]){
   h.box(x,4.201,2.498,.061,.061,2.63,'#795a46')
   h.flat(4.354,x+.29,x+1.04,1.72,2.46,'#3f403f')
   for(let j=1;j<6;j++)h.flat(4.341,x+.3,x+1.04,1.72+j*.12,1.756+j*.12,'#74736d')
  }
  break
 case 'A21':
  pilaster(h,end,s.code,gate)
  h.box(0,4.13,1.69,10,.14,.168,'#80352b')
  h.box(0,4.11,1.89,10,.09,.121,'#4d4440')
  for(let x of [-4.95,.05])h.box(x,4.086,1.81,.078,.043,.55,'#605e55')
  ceilingSlabs(h,1.95,end-.47,4.359,'#beb6a5',5)
  light(h,4.274,3.41,.173)
  h.box(0,4.019,end-.418,10,.082,.101,'#79342b')
  if(!gate)h.front(end-.113,3.1,-5,5,.111,'#3f322b')
  break
 case 'A22':
  tileFloor(h,t,end,gate)
  h.box(0,4.11,2.31,10,.244,.193,'#9b392b')
  suspended(h,2.98,4.036,.203)
  if(!gate){
   // Faces of the square pillar already placed by fixtures().
   const x=other?-3.1:3.1, z=end-1.25, face=mosaicPanel(t,i%4)
   h.front(z-.354,1.244,x-.346,x+.346,2.71,face)
   for(const b of [-1,1])h.side(x+b*.352,1.244,z-.346,z+.346,2.71,face)
  }
  if(gate){
   light(h,3.904,end-.683,.22)
   for(const b of [-1,1]){
    const x=(gate.span/2+.46)*b
    const panel=mosaicPanel(t,(i*2+(b>0?1:0))%4)
    h.front(end-.552,1.14,x-.38,x+.38,2.58,panel)
    h.side(x-.392*b,1.14,end-.55,end+.26,2.58,panel)
    h.box(x,3.79,end-.18,1.17,.071,.94,'#e2dac7')
    h.quad([x-.38,3.67,end-.553],[x+.38,3.67,end-.553],[x+.62,3.79,end-.66],[x-.62,3.79,end-.66],'#e8e2d5')
   }
  }
  break
 case 'A23':
  for(const x of [-4.88,.12])h.box(x,4.25,.36,.19,.16,3.72,'#302f2f')
  suspended(h,3.17,4.128,.217)
  h.box(0,4.044,end-.53,10,.104,.129,'#902e23')
  if(gate&&gate.type==='stairs'){
   const w=gate.span/2,z=end+gate.end
   h.front(z+3.16,gate.rise+1.36,-1.82,1.82,1.67,a.mosaic[0],.85)
   h.flat(1.075+gate.rise,-w,w,end+gate.start+gate.run,z+3.21,t.ground)
   for(const off of [-2.57,.14,2.76])h.box(0,gate.rise+3.79,z+off,2*w,.288,.34,'#c2b8a4')
   h.flat(gate.rise+3.77,-.094,.094,z-2.85,z+3.18,'#fffada',1.23)
  }
  break
 case 'A24':
  pilaster(h,end,s.code,gate)
  suspended(h,3.22,4.036,.219)
  h.box(0,4.16,1.94,10,.14,.13,'#6a3427')
  h.box(0,4.04,end-.559,10,.13,.166,'#832f1e')
  if(gate)for(const b of [-1,1]){
   const x=(gate.span/2+.31)*b
   h.front(end-.18,1.19,x-.18,x+.18,2.61,t.wall,1.05)
   h.box(x,3.89,end-.19,.49,.18,.4,'#352f2c')
   h.flat(4.049,b*.82,b*1.09,end+.73,end+2.86,'#fffcef',1.2)
  }
  break
 case 'A25':
  h.flat(1.09,-5,5,1.52,1.809,'#89867c')
  guide(h,end-1.27,.28,'#a4aaa9')
  if(gate&&!gate.lift)h.flat(1.095,-.128,.128,end-.99,end,'#a2a3a0')
  h.box(0,4.115,1.76,10,.243,.29,'#9c452a')
  light(h,4.031,1.76,.169)
  suspended(h,end-.461,3.955,.186)
  for(let x of [-4.55,-2.05,.45,2.95])h.box(x,4.328,.59,.049,.112,3.44,'#4e4b46')
  break
 case 'A26':
  guide(h,end-1.45,.29,'#d7cdb5')
  h.box(0,4.069,2.45,10,.31,.57,'#b54222')
  light(h,3.993,2.45,.234)
  if(!gate){
   h.front(end-.156,3.77,-5,5,.25,'#8a3325')
   h.front(end-.208,3.592,-5,5,.16,'#a03d20')
   h.front(end-.21,3.75,-5,5,.035,'#472e26')
  }
  ceilingSlabs(h,2.733,end-1.09,4.39,'#a3998b',1.25)
  h.box(0,4.118,1.72,10,.136,.153,'#a63428')
  break
 case 'A27':
  ceilingSlabs(h,2.47,end-.91,4.38,'#b4b1a3')
  h.box(0,4.238,1.89,10,.117,.129,'#932f26')
  for(let x of [-4.95,-1.66,1.64])h.box(x,4.199,1.85,.068,.071,.54,'#504a45')
  suspended(h,3.27,4.24,.163)
  guide(h,end-1.686,.336,'#b9b8ad')
  if(gate){
   h.flat(1.098,-.178,.178,2.162,end+1.55,'#d5d0bf')
   for(const b of [-1,1]){
    const x=b*(gate.span/2+.375)
    h.box(x,1.081,end-.197,.61,2.79,.396,slabs(t,s))
    h.box(x,3.844,end-.21,.79,.33,.51,'#ab432e')
   }
   h.flat(1.08,-gate.span/2,gate.span/2,end,end+gate.start,a.stone)
  }
  break
 }
}
