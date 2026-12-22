import {texture} from './engine.js'

// Looking across the rails, the order of the horizontal texture coordinates
// is reversed. Match the facets of the station bore, bringing the facing
// slightly forward of its structural wall.
function lining(h,s,t,colour,ribs,band,bg,fg){
 const mat=t.westWall??=texture(512,256,(c,w,n)=>{
  c.fillStyle=colour;c.fillRect(0,0,w,n)
  for(let j=0;j<w;j+=w/ribs){
   c.fillStyle='#15152255';c.fillRect(j,0,1.3,n)
   c.fillStyle='#fffdeb40';c.fillRect(j+1.6,0,1,n)
   if(ribs>50){c.fillStyle='#00000015';c.fillRect(j+2.7,0,1.8,n)}
  }
  if(s.code==='A14'||s.code==='A09'||s.code==='A12'){
   const step=s.code==='A14'?32:8
   for(let j=0;j<n;j+=step){
    c.fillStyle='#11131a48';c.fillRect(0,j,w,1)
    c.fillStyle='#fffde81f';c.fillRect(0,j+1,w,1)
   }
  }
  for(let j=0;j<w;j+=128){
   const g=c.createLinearGradient(j,0,j+128,0)
   g.addColorStop(0,'#0000001f');g.addColorStop(.37,'#ffffff0d')
   g.addColorStop(.43,'#ffffff22');g.addColorStop(1,'#11161e11')
   c.fillStyle=g;c.fillRect(j,0,128,n)
  }
  c.fillStyle=bg;c.fillRect(0,92-band/2,w,band)
  c.font='600 '+Math.min(band*.68,12)+'px Arial';c.fillStyle=fg
  c.textAlign='center';c.textBaseline='middle'
  c.fillText(s.code==='A14'?'M  Manzoni':s.name.toUpperCase(),256,92.6,188)
 })
 for(let j=0;j<12;){
  const rows=j===3?6:1, u=j/12,v=(j+rows)/12
  const p=(b,x)=>[x,b*4.76-.34,Math.max(-2.18,-2.42+2.85*(b-.5)**2)]
  // Reuse the same vertical slices over consecutive bays.
  const tile=t.westRows??=[]
  tile[j]??=texture(512,rows===1?32:128,(c,w,n)=>c.drawImage(mat.c,0,(1-v)*256,512,rows*256/12,0,0,w,n))
  h.quad(p(v,5),p(v,-5),p(u,-5),p(u,5),tile[j],.64+(u+v)*.18)
  j+=rows
 }
}
export function west(m,r,s,a,t,h,end,d,i,other,gate){
 const k=s.code,white='#fffce8',red='#af3027'
 if(k[0]!=='A'||Number(k.slice(1))>14)return
 const strip=(z,y,w,col)=>h.flat(y,-5,5,z-w*.5,z+w*.5,col,1.14)
 const rail=(z,y,w,height,col)=>h.box(0,y,z,10,height,w,col)
 const band=(y,height,col)=>h.front(end-.09,y,-5,5,height,col)
 const glow=(z,y,width)=>{rail(z,y,width+.09,.12,'#606064');strip(z,y-.006,width,white)}
 const cables=(z,y,col)=>{
  for(let n=0;n<2;n++)rail(z-.16*n,y,.068,.068,col)
  for(const x of [-3.6,1.4])h.box(x,y-.04,z-.08,.07,.045,.36,'#555453')
 }
 if(k==='A01'){
  rail(3.14,4.15,.88,.25,'#222428');glow(3.39,4.11,.116)
  if(!gate)for(const y of [2.28,3.15])band(y,.12,'#90a193')
 }else if(k==='A02'){
  // Paired burgundy lamp housings lead into the escalator chamber.
  if(gate?.type==='escalator')for(const v of [-1.52,1.52]){
   h.box(v,3.96,end+1.49,.28,.14,2.95,'#67323c')
   h.flat(3.95,v-.083,v+.083,end+.12,end+2.92,white,1.18)
  }
  rail(2.62,4.21,.41,.19,'#682c39')
 }else if(k==='A03'){
  lining(h,s,t,'#a0452e',8,7,'#ede5d7','#753126')
  rail(2.75,4.06,.43,.33,'#952b20')
  glow(3.05,4.02,.16)
 }else if(k==='A04'){
  rail(2.77,4.04,.69,.34,'#79251c');glow(2.76,3.99,.23)
  if(!gate)band(1.11,.52,'#565450')
 }else if(k==='A05'){
  for(const x of [-4.6,.4])h.box(x,4.19,end/2,.67,.24,end,'#9eac97')
  rail(3.1,3.99,.76,.41,'#e9ebdc');strip(3.1,3.98,.49,white)
  if(!gate)for(const y of [1.73,2.33,2.93])band(y,.26,'#96352d')
 }else if(k==='A06'){
  h.flat(4.4,-5,5,-.4,end,'#cdcac3')
  glow(1.79,4.01,.185)
  h.flat(1.086,-5,5,2.58,2.66,'#7c9da6')
 }else if(k==='A07'){
  if(!gate){band(1.97,.085,'#322c30');band(2.065,.077,'#782927')}
  glow(end-.59,3.95,.095)
  h.flat(1.087,-5,5,3.29,3.61,'#d7cdb5')
 }else{
  const sheet={
   A08:['#5c5853',128,11,'#aa3524',white],
   A09:['#242426',64,14,'#ebe6df','#392827'],
   A10:['#949089',128,12,'#ad2c20',white],
   A11:['#555453',128,10,'#9d2c20',white],
   A12:['#d4d1c7',64,6,'#edeae1','#3d4347'],
   A13:['#97948d',128,10,'#ae3024',white],
   A14:['#aaa5a2',8,14,'#efe7dc','#712328']
  }[k]
  if(!sheet)return
  lining(h,s,t,...sheet)
  if(k==='A08'){cables(.85,4.29,'#87342a');glow(3.12,4.015,.12)}
  if(k==='A09'){
   cables(.25,4.36,red);glow(2.87,4.27,.13)
   rail(end-.48,3.96,.68,.38,'#288787')
   strip(end-.48,3.95,.66,'#66b2b0')
  }
  if(k==='A10'){cables(.6,4.23,'#853b24');rail(end-.69,4.1,.42,.29,'#b94125')}
  if(k==='A11'){cables(.26,4.26,'#a04a37');glow(end-.91,4.06,.22)}
  if(k==='A12'){cables(-1.29,3.93,'#29292b');glow(2.88,4.14,.135)}
  if(k==='A13'){
   cables(.39,4.34,'#a34730')
   if(!gate)h.quad([-5,4.36,end-.87],[5,4.36,end-.87],[5,3.79,end-.25],[-5,3.79,end-.25],'#bd4227')
  }
  if(k==='A14'){
   for(const x of [-3.8,-1.3,1.2,3.7])h.flat(4.06,x-.68,x+.68,2.88,3.28,white,1.15)
   h.flat(1.088,-5,5,1.81,2.11,'#edc450')
   h.flat(1.087,-5,5,3.23,3.6,'#d7cfba')
  }
 }
}
