import {texture,rand} from './engine.js'

// The extension west of Ottaviano uses narrow glazed vertical tiles. The
// colour courses continue round the returns at the circulation openings.
function clinker(h,t,end,gate,palette){
 const mat=t.ceramics??=texture(512,256,(c,w,n)=>{
  for(let i=0;i<80;i++)for(let j=0;j<8;j++){
   c.fillStyle=palette[j];c.fillRect(i*6.4,j*32,7,32)
   c.fillStyle='rgba(23,16,14,'+(.03+rand(i+j*80)*.14)+')'
   c.fillRect(i*6.4,j*32,6.4,32)
   c.fillStyle='#140d104f';c.fillRect(i*6.4,j*32,.9,32)
   c.fillRect(i*6.4,j*32,7,1)
   c.fillStyle='#ffffe342';c.fillRect(i*6.4+1,j*32,1,31)
  }
 })
 if(!gate)h.front(end-.105,1.08,-5,5,2.2,mat)
 else for(const b of [-1,1]){
  const w=gate.span*.5
  h.front(end-.105,1.08,5*b,(w+.16)*b,2.2,mat)
  if(!(b===1?gate.left:gate.right))h.side(b*(w-.027),1.08,end+.04,end+2.94,2.2,mat)
 }
}
function partition(h,t,bg,band,ribs){
 const mat=t.trackPanels??=texture(512,256,(c,w,n)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,n)
  for(let x=0;x<w;x+=512/ribs){
   c.fillStyle='#1b131347';c.fillRect(x,0,1.5,n)
   c.fillStyle='#fffbda1f';c.fillRect(x+2,0,1,n)
  }
  for(let i=0;i<2400;i++){
   c.fillStyle=i%2?'#251d1710':'#fff6d40f'
   c.fillRect(rand(i)*w,rand(i+815)*n,1+rand(i+321)*6,rand(i+426)*10)
  }
  c.fillStyle=band;c.fillRect(0,94,512,9)
 })
 h.front(-2.123,-.34,5,-5,4.76,mat)
}
// Curved inner face of a ceiling that returns to the wall above the signs.
function cove(h,end,from,to,depth,col){
 const at=(i,x)=>[x,from+(to-from)*Math.sin(i*Math.PI/14),end-.257-depth*(1-Math.cos(i*Math.PI/14))]
 for(let i=0;i<7;i++)h.quad(at(i+1,-5),at(i+1,5),at(i,5),at(i,-5),col,.99-.043*i)
}
function tactile(h,t,mid,width,col){
 const mat=t.path??=texture(64,128,c=>{
  c.fillStyle=col;c.fillRect(0,0,64,128)
  for(let i=0;i<8;i++){
   c.fillStyle='#130e1035';c.fillRect(0,i*16,64,4)
   c.fillStyle='#ffffed45';c.fillRect(0,i*16+5,64,4)
  }
  c.fillStyle='#130e1025';c.fillRect(0,0,1,128)
 })
 h.flat(1.087,-5,5,mid-width/2,mid+width/2,mat,1,16,1)
}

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
 const cream='#eee6c9',wine='#84272d',grey='#716d64'
 if(k==='A01'){
  clinker(h,t,end,gate,[cream,wine,cream,wine,cream,'#94a795',grey,grey])
  rail(3.14,4.15,.88,.25,'#222428');glow(3.39,4.11,.116)
  rail(.77,4.01,1.36,.41,'#201e20')
  if(!gate)tactile(h,t,end-1.42,.37,'#d7cdb5')
 }else if(k==='A02'){
  partition(h,t,'#232326','#aca78c',13)
  clinker(h,t,end,gate,[cream,'#642e3e',cream,'#682c39',cream,'#9b9280',grey,grey])
  // Paired burgundy lamp housings lead into the escalator chamber.
  if(gate?.type==='escalator')for(const v of [-1.52,1.52]){
   h.box(v,3.96,end+1.49,.28,.14,2.95,'#67323c')
   h.flat(3.95,v-.083,v+.083,end+.12,end+2.92,white,1.18)
   const z=end+gate.start,x=Math.sign(v)*(gate.span/2-.022)
   const slope=t.slope??=texture(256,256,(c,w,n)=>{
    c.fillStyle='#b9aa9f';c.fillRect(0,0,w,n)
    for(let i=-1;i<2;i++){
     c.fillStyle='#6b4351';c.beginPath();c.moveTo(i*w,0)
     c.lineTo(i*w+w/2,0);c.lineTo(i*w+w*1.5,n);c.lineTo(i*w+w,n);c.fill()
    }
    c.fillStyle='#10091444'
    for(let i=0;i<256;i+=16){c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)}
   })
   h.quad([x,4.08,z],[x,4.08+gate.rise,z+gate.run],[x,1.11+gate.rise,z+gate.run],[x,1.11,z],slope,.77,7,2)
  }
  rail(2.62,4.21,.41,.19,'#682c39')
  if(gate?.lift)for(const sign of [-1,1]){
   h.front(end-.243,1.09,sign*gate.span/2,sign*(gate.span/2+.63),2.85,'#d96321')
  }
 }else if(k==='A03'){
  partition(h,t,'#944331','#ede5d7',7)
  clinker(h,t,end,gate,[red,red,red,cream,red,cream,grey,grey])
  rail(2.75,4.06,.43,.33,'#952b20')
  glow(3.05,4.02,.16)
  if(gate?.lift){
   const plate=t.liftWest??=texture(256,64,c=>{
    c.fillStyle='#ad382b';c.fillRect(0,0,256,64);c.fillStyle=white
    c.font='bold 34px sans-serif';c.fillText('ASCENSORE',15,45,226)
   })
   h.box(0,3.39,end-1.16,.057,.36,1.54,'#ac3b2e')
   for(const b of [-1,1])h.side(.033*b,3.395,end-1.16+b*.76,end-1.16-b*.76,.35,plate)
  }
 }else if(k==='A04'){
  partition(h,t,'#282425','#635f51',10)
  clinker(h,t,end,gate,[cream,cream,red,cream,red,cream,grey,grey])
  rail(2.77,4.04,.69,.34,'#79251c');glow(2.76,3.99,.23)
  rail(end-.79,3.99,.86,.37,'#aa3926');strip(end-.8,3.982,.145,white)
 }else if(k==='A05'){
  partition(h,t,'#70876c','#e4e6d9',12)
  clinker(h,t,end,gate,[red,cream,red,cream,red,cream,grey,grey])
  for(const x of [-4.6,.4])h.box(x,4.19,end/2,.67,.24,end,'#9eac97')
  rail(3.1,3.99,.76,.41,'#e9ebdc');strip(3.1,3.98,.49,white)
  rail(end-.91,4.03,.86,.35,'#d5dace');strip(end-.91,4.018,.63,white)
  tactile(h,t,end-1.72,.42,'#e8bc38')
 }else if(k==='A06'){
  h.flat(4.4,-5,5,-.4,end,'#cdcac3')
  glow(1.79,4.01,.185)
  tactile(h,t,3.44,.45,'#c7c3b9')
  if(gate?.rise)for(let j=0;j<6;j++)h.flat(1.091,-.62,-.52,end+.14+j*.5,end+.4+j*.5,'#edd355')
  if(!gate)band(1.09,.24,'#484645')
 }else if(k==='A07'){
  if(!gate){band(1.19,.085,'#494949');band(1.98,.095,'#77736d')}
  cables(.78,4.005,'#a43726');cables(end-1.55,4.21,'#636d79')
  glow(end-.59,3.95,.095)
  tactile(h,t,3.56,.45,'#cecac0')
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
  if(k==='A08'){
   cables(.85,4.29,'#87342a');glow(3.12,4.015,.12)
   cove(h,end,3.825,4.36,1.37,'#c94124')
   if(!gate)for(const y of [1.73,1.845])band(y,.071,'#ad3322')
   tactile(h,t,3.49,.5,'#c5bfac')
  }
  if(k==='A09'){
   cables(.25,4.36,red);glow(2.87,4.27,.13)
   cove(h,end,3.82,4.28,1.45,'#368c8e')
   rail(end-1.83,4.15,.44,.17,'#329397')
   strip(end-2.03,4.14,.084,white)
   if(!gate)strip(end-.32,3.214,.22,white)
   tactile(h,t,3.54,.48,'#766f6d')
  }
  if(k==='A10'){
   cables(.6,4.23,'#853b24')
   cove(h,end,3.81,4.29,1.18,'#bd4127')
   glow(end-1.63,4.035,.13)
   tactile(h,t,3.41,.4,'#c0b9a9')
   if(gate?.hall)for(let y of [3.72,3.835])
    h.box(-gate.span/2+.088,y,end+3.03,.095,.095,5.92,'#ad3924')
  }
  if(k==='A11'){
   cables(.26,4.26,'#a04a37');glow(end-1.64,4.06,.22)
   cove(h,end,3.82,4.32,1.26,'#bb4026')
   if(gate?.type==='escalator'){
    const z=end+gate.start,top=z+gate.run
    for(const b of [-1,1]){
     const x=b*(gate.span/2-.199)
     h.quad([x,1.83,z],[x,1.83+gate.rise,top],[x,1.19+gate.rise,top],[x,1.19,z],'#243d61')
    }
    h.quad([-2,4.07,z],[2,4.07,z],[2,4.07+gate.rise,top],[-2,4.07+gate.rise,top],a.steel,1.14,3,1)
   }
  }
  if(k==='A12'){
   cables(-1.29,3.93,'#29292b');glow(2.88,4.14,.135)
   cove(h,end,3.8,4.375,2.52,'#f3f1e8')
   tactile(h,t,3.7,.45,'#d7d1c0')
   if(!gate)for(let n=0;n<3;n++)band(1.47+.61*n,.022,'#494c4f')
   if(gate?.type==='interchange')for(const v of [-1,1])
    h.box(v*(gate.span/2-.13),3.49,end+3.65,.17,.23,5.62,'#1b477a')
  }
  if(k==='A13'){
   cables(.39,4.34,'#a34730');glow(end-1.47,4.08,.115)
   cove(h,end,3.878,4.34,1.04,'#c74626')
   h.flat(1.088,-5,5,2.67,2.739,'#749498')
   if(gate?.hall){
    const half=gate.span*.5
    const point=(j,z)=>[half*Math.cos(j*Math.PI/12),3.36+.705*Math.sin(j*Math.PI/12),end+z]
    for(let n=0;n<12;n++)
     h.quad(point(n,.81),point(n+1,.81),point(n+1,gate.end),point(n,gate.end),a.steel,.86+.18*Math.sin(n*.26),1,3)
    for(const b of [-1,1]){
     h.box((half-.104)*b,3.22,end+4.72,.23,.17,7.88,'#9b3422')
     h.flat(3.215,(half-.156)*b,(half-.026)*b,end+.77,end+8.66,white,1.18)
    }
   }
  }
  if(k==='A14'){
   cove(h,end,3.9,4.34,2.13,'#fffdf5')
   if(!gate){
    h.front(end-.268,3.215,-5,5,.44,'#efede4')
    h.front(end-.276,3.23,-1.23,1.23,.398,t.name)
    band(1.09,.24,'#353435')
   }
   if(gate?.type==='escalator')for(const b of [-1,1]){
    const z=end+gate.start,x=b*(gate.span/2-.053)
    h.quad([x,2.65,z],[x,2.65+gate.rise,z+gate.run],[x,1.97+gate.rise,z+gate.run],[x,1.97,z],'#ab2029')
   }
   for(const x of [-3.8,-1.3,1.2,3.7])h.flat(4.06,x-.68,x+.68,2.88,3.28,white,1.15)
   h.flat(1.088,-5,5,1.81,2.11,'#edc450')
   tactile(h,t,3.42,.4,'#d7cfba')
  }
 }
}
