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
 const point=(j,x)=>[x,-.32+4.85*j/8,-2.27+(raw?.15:.52)*(j/4-1)**2]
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
 for(let x=-4.95;x<5;x+=1.25)h.front(end-.021,1.25,x,x+.019,1.97,'#847462')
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
export function east(m,r,s,a,t,h,end,d,i,other,gate){
 switch(s.code){
 case 'A15':
  lining(h,t,s.code)
  h.front(end-.31,3.89,-5,5,.2,'#b63c21')
  h.flat(4.09,-5,5,end-.95,end,'#9b341f')
  break
 case 'A16':
  lining(h,t,s.code)
  for(const b of [-1,1]){
   const x=gate?b*(gate.span/2+.1):0
   h.quad([x,4.07,end-1.42],[b*5,4.07,end-1.42],[b*5,3.68,end-.28],[x,3.68,end-.28],'#eee6d4')
   h.front(end-.29,3.59,x,b*5,.078,s.band)
  }
  break
 case 'A17':
  if(gate&&!gate.lift){
   const w=gate.span/2
   for(const b of [-1,1])h.front(end-.28,3.13,b*w,b*4.99,.107,s.band)
  }
  h.box(0,4.2,2.82,10,.211,.43,'#a34425')
  light(h,4.116,2.82,.29)
  break
 case 'A18':
  lining(h,t,s.code)
  h.flat(4.358,-5,5,2.63,end-.98,'#ede7d7')
  for(let x of [-4.99,-2.49,.01,2.51])h.flat(4.35,x,x+.027,2.63,end-.98,'#92938b')
  break
 case 'A19':
  // The island's two halves have their own linear lights and pipework.
  h.box(0,4.18,2.79,10,.107,.119,'#a33425')
  h.box(0,4.34,2.97,10,.067,.088,'#692c23')
  for(let x of [-4.94,.04])h.box(x,4.14,2.81,.071,.061,.55,'#57504d')
  h.front(-2.187,2.99,5,-5,.113,'#7c3823')
  break
 case 'A20':
  t.frieze??=frieze()
  if(!gate&&i%3===1){
   // Pale tiled reveal framing the existing mosaic.
   h.front(end-.326,1.67,-3.22,3.22,1.39,t.frieze)
   for(const b of [-1,1])h.front(end-.308,1.54,b*3.22,b*3.51,1.57,'#ece3cd')
   for(const y of [1.54,3.061])h.box(0,y,end-.311,7.02,.054,.045,'#464a4d')
  }else if(gate&&gate.label.includes('Travertino')){
   h.front(end-.055,1.36,-4.95,-gate.span/2-.23,1.17,t.frieze)
  }
  h.flat(4.377,-5,5,2.4,end-.7,'#c7c6bb')
  for(let x of [-4.98,0])h.flat(4.363,x,x+.049,2.4,end-.7,'#898a83')
  break
 case 'A21':
  pilaster(h,end,s.code,gate)
  h.box(0,4.13,1.69,10,.14,.168,'#80352b')
  h.box(0,4.11,1.89,10,.09,.121,'#4d4440')
  for(let x of [-4.95,.05])h.box(x,4.086,1.81,.078,.043,.55,'#605e55')
  break
 case 'A22':
  tileFloor(h,t,end,gate)
  if(gate)for(const b of [-1,1]){
   const x=(gate.span/2+.46)*b
   h.front(end-.552,1.14,x-.38,x+.38,2.58,a.mosaic[(i+(b>0?1:0))%3])
   h.box(x,3.79,end-.18,1.17,.071,.94,'#e2dac7')
  }
  break
 case 'A23':
  for(const x of [-4.88,.12])h.box(x,4.25,.36,.19,.16,3.72,'#302f2f')
  if(gate&&gate.type==='stairs'){
   h.front(end+gate.end+3.16,gate.rise+1.36,-1.82,1.82,1.67,a.mosaic[0],.85)
   h.flat(1.075+gate.rise,-1.87,1.87,end+gate.start+gate.run,end+gate.end,'#474443')
  }
  break
 case 'A24':
  pilaster(h,end,s.code,gate)
  if(gate)for(const b of [-1,1]){
   const x=(gate.span/2+.31)*b
   h.front(end-.18,1.19,x-.18,x+.18,2.61,t.wall,1.05)
   h.box(x,3.89,end-.19,.49,.18,.4,'#352f2c')
  }
  break
 case 'A25':
  guide(h,2.04,.21,'#c7bba2')
  guide(h,end-1.27,.14,'#a4aaa9')
  if(gate&&!gate.lift)h.flat(1.095,-.128,.128,end-1.14,end,'#a2a3a0')
  h.box(0,4.115,1.76,10,.243,.29,'#9c452a')
  break
 case 'A26':
  guide(h,end-1.45,.29,'#d7cdb5')
  h.box(0,4.069,2.45,10,.31,.57,'#b54222')
  light(h,3.993,2.45,.234)
  if(!gate)h.front(end-.156,3.77,-5,5,.25,'#8a3325')
  break
 case 'A27':
  h.flat(4.38,-5,5,2.47,end-.91,'#b4b1a3')
  h.box(0,4.238,1.89,10,.117,.129,'#932f26')
  for(let x of [-4.95,-1.66,1.64])h.box(x,4.199,1.85,.068,.071,.54,'#504a45')
  light(h,4.24,(end+1.52)/2,.163)
  break
 }
}
