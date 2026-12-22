import {nameplate} from './segnaletica.js?v=pulizia'
import {poster} from './manifesti.js?v=pulizia'
import {texture} from './engine.js?v=pulizia'
import {sign} from './materials.js?v=pulizia'

const graphite='#292b2e', metal='#93989b', white='#fffde9'
const across=[-1,1]

// A thin illuminated ceiling fitting. The dark edge is visible from below.
function lamp(h,x,y,z,w,depth,bg,col=white){
 h.box(x,y,z,w,.09,depth,bg)
 h.flat(y-.009,x-w/2+.033,x+w/2-.033,z-depth/2+.029,z+depth/2-.029,col,1.27)
}
function lights(h,t,z,y){
 const disk=t.downLight??=texture(64,64,c=>{
  for(const [radius,col] of [[32,'#252629'],[29,'#aaa9a1'],[23,'#fffce7']]){
   c.fillStyle=col
   c.beginPath()
   c.arc(32,32,radius,0,Math.PI*2)
   c.fill()
  }
 })
 for(let x=-4;x<5;x+=2)h.flat(y,x-.118,x+.118,z-.118,z+.118,disk,1.19)
}
function lintel(h,end,s){
 h.box(0,4.055,end-.283,10,.34,.08,s.band)
 h.box(0,3.934,end-.177,10,.12,.17,s.band,.74)
}
function wings(h,end,g,col,y,height){
 const w=g.span/2
 for(const j of across)h.box(j*(5+w)/2,y,end-.135,5-w,height,.065,col)
}
function lightCase(h,end,x){
 for(const j of across){
  h.box(x+j*1.182,1.45,end-.24,.058,1.61,.045,metal)
  h.front(end-.249,2.25+j*.763-.022,x-1.17,x+1.17,.045,white,1.18)
 }
}
function bolognaBand(h,x,z){
 // Same ten segments as the existing red column.
 const pt=(i,y)=>[x+.353*Math.sin(i*Math.PI/5),y,z+.353*Math.cos(i*Math.PI/5)]
 for(let j=0;j<10;j++){
  const l=.81+.27*Math.cos(2*j)
  h.quad(pt(j,3.56),pt(j+1,3.56),pt(j+1,3.456),pt(j,3.456),metal,l)
  h.quad(pt(j,3.57),pt(j+1,3.57),pt(j+1,3.552),pt(j,3.552),white,l)
 }
}
function roofTruss(h){
 // Open steel lattice above the tracks between the white lunettes.
 for(const x of [-.26,.26])h.box(x,4.96,-.13,.038,2.65,.045,graphite)
 for(let j=0;j<5;j++){
  const y=4.96+j*.51
  for(const s of across)h.quad([s*.26,y,-.132],[s*.26,y+.04,-.132],[-s*.26,y+.55,-.132],[-s*.26,y+.51,-.132],graphite)
 }
 h.box(0,4.96,-.13,.55,.055,2.33,graphite)
}
// Glass screen enclosing the pedestrian bridge under Termini's vault.
function crossing(m,r,s,d){
 const c=r.separation(s.s)/2
 m.box(c,4.89,d/2,18.05,.47,6.32,'#d7cdb7')
 m.flat(4.878,c-9,c+9,1.82,8.18,'#3f3831')
 for(const x of [-7,-4,4,7])m.flat(4.87,c+x-.065,c+x+.065,2,8,white,1.21)
 for(let i=-9;i<9;i++){
  const y=k=>4.2+3.56*Math.sqrt(1-(k/10.425)**2)
  for(const z of [1.86,8.14]){
   m.quad([c+i,y(i),z],[c+i+1,y(i+1),z],[c+i+1,5.3,z],[c+i,5.3,z],i%3?'#6a7778':'#4e595c')
   m.box(c+i,5.27,z,.087,y(i)-5.25,.126,'#dad8cd')
  }
 }
 for(const z of [1.86,8.14])m.box(c,5.92,z,17.92,.074,.134,'#d6d3c4')
}
function sculptedSeat(h,end,x){
 // Folded back rising from the existing 3-seat bench, within its footprint.
 const face=(y0,z0,y1,z1,shade)=>{
  h.quad([x-.819,y1,end-z1],[x+.819,y1,end-z1],[x+.819,y0,end-z0],[x-.819,y0,end-z0],'#f4f2e9',shade)
  for(const j of across){
   const u=x+j*.819
   h.quad([u,y0,end-z0],[u,y1,end-z1],[u,y1,end-.31],[u,y0,end-.31],'#ccc8c2',shade)
  }
 }
 face(1.58,.565,2.05,.51,.95)
 face(2.05,.51,2.74,.535,.9)
 face(2.74,.535,3.69,.872,1)
}

// The extension has ribbed ceramic returns and flatter, darker service bays.
// Keep the surfaces behind poster cases, benches and the separate name strip.
function ribbedTiles(t){
 return t.yellowCourses??=texture(128,256,c=>{
  for(let k=0;k<8;k++){
   c.fillStyle=k%2?'#393a39':'#d9b945'
   c.fillRect(0,k*32,128,32)
  }
  for(let n=0;n<128;n+=16){
   c.fillStyle='#19192399';c.fillRect(n,0,1.8,256)
   c.fillStyle='#fffae428';c.fillRect(n+2,0,.9,256)
  }
 })
}
function courses(h,t,end,gate,muted=false){
 const tile=ribbedTiles(t)
 if(gate){
  const w=gate.span*.5
  for(const j of across){
   const c=j*(5+w)/2
   h.front(end-.105,1.29,c-(5-w)/2,c+(5-w)/2,1.92,tile,1,(5-w)/.69,1)
  }
 }else h.front(end-.063,1.265,-5,5,1.95,tile,muted?.86:1,14,1)
}
function casings(h,end,u){
 for(const x of [-4.98,-2.49,0,2.49])h.front(end-.068,1.236,x-.018,x+.018,1.983,'#222327')
 h.front(end-.072,3.126,-5,5,.042,'#a2a19a')
 const x=u(.18)
 h.box(x,1.08,end-.072,.86,2.12,.071,'#27272a')
}
function cuff(h,x,z,r,bottom,top,colour){
 const p=(j,y)=>[x+r*Math.sin(j*Math.PI/5),y,z+r*Math.cos(j*Math.PI/5)]
 for(let j=0;j<10;j++)h.quad(p(j,top),p(j+1,top),p(j+1,bottom),p(j,bottom),colour,.86+.18*Math.cos(j*.63))
}
function runway(h,end,tone){
 h.box(0,3.71,end-.15,10,.345,.216,tone)
 h.front(end-.27,3.729,-5,5,.026,'#3e4253')
 h.front(end-.261,4.006,-5,5,.029,'#abb1b5')
}
function deck(h,end,gap){
 // Transverse webs of the dark slab between the two edge lighting strips.
 for(const x of [-3.75,-1.25,1.25,3.75]){
  h.box(x,4.69,.75-gap*.25,.22,.44,1.52+gap/2,'#303034')
  h.flat(4.427,x-.106,x+.106,1.62,end,'#474643')
 }
}
function independentPiers(m,r,s,d){
 const c=r.separation(s.s)/2
 for(const x of [1.5,d*.65]){
  m.box(c,-.25,x,.53,5.51,.64,'#565552')
  m.box(c,4.31,x,1.04,.62,.94,'#454341')
 }
 m.box(c,4.72,d*.5,.96,.53,d,'#3b3b39')
}
function ventGrille(h,t,end,x){
 const slit=t.ventsFine??=texture(64,64,c=>{
  c.fillStyle='#212226';c.fillRect(0,0,64,64)
  for(let k=0;k<64;k+=8){c.fillStyle='#676562';c.fillRect(0,k,64,2)}
 })
 h.front(end-1.89,4.05,x-.695,x+.695,.168,slit,1,1,1)
}

// The connection with line C cuts across the vault. Frames follow its curved
// soffit. The glazing reads as a lit interior from the level of the B platforms.
function foriBridge(m,r,s,t){
 const c=r.separation(s.s)/2
 const glass=t.foriGlass??=texture(256,128,g=>{
  const sky=g.createLinearGradient(0,0,20,128)
  sky.addColorStop(0,'#444546');sky.addColorStop(.52,'#aaa79d');sky.addColorStop(1,'#737777')
  g.fillStyle=sky;g.fillRect(0,0,256,128)
  for(const [x,w] of [[35,8],[124,4],[214,12]]){
   g.fillStyle='#504f49';g.fillRect(x,0,w,128);g.fillStyle='#cdc8b7';g.fillRect(x+3,0,w/3,128)
  }
  g.fillStyle='#ede9d8';g.fillRect(0,46,256,5)
  g.fillStyle='#4b4c49';g.fillRect(0,91,256,9)
  g.fillStyle='#fffef12e'
  g.beginPath();g.moveTo(117,0);g.lineTo(162,0);g.lineTo(78,128);g.lineTo(33,128);g.fill()
 })
 const profile=x=>4.2+3.45*Math.sqrt(1-(x/8.775)**2)
 for(let j=-7;j<7;j++){
  const x=j*1.14,k=x+1.14
  const p=(u,v,z)=>[c+u,profile(u)-v,z]
  const surface=(a,b,z1,z2,v,col,lit)=>m.quad(p(a,v,z1),p(b,v,z1),p(b,v,z2),p(a,v,z2),col,lit)
  for(const z of [1.71,8.29]){
   m.quad(p(x,-.12,z),p(k,-.12,z),p(k,.39,z),p(x,.39,z),'#26272a')
  }
  surface(x,k,1.71,8.29,.39,'#353435',.89)
  if(j>=-5&&j<5){
   surface(x+.072,k-.072,2.38,7.62,.415,glass,1.1)
   for(const z of [3.7,5,6.3])surface(x,k,z,z+.068,.433,'#312f30')
  }
 }
}
function foriAccess(h,t,end,g){
 const rise=g.rise>0,w=g.span/2,green='#216d4e'
 const key=rise?'foriUp':'foriFlat'
 const direction=t[key]??=texture(1024,128,c=>{
  c.fillStyle=green;c.fillRect(0,0,1024,128)
  c.strokeStyle=white;c.lineWidth=7;c.lineJoin='round'
  c.beginPath()
  if(rise){
   c.moveTo(23,105);c.lineTo(57,105);c.lineTo(57,80);c.lineTo(89,80);c.lineTo(89,55);c.lineTo(121,55);c.lineTo(121,30)
   c.moveTo(24,70);c.lineTo(79,20);c.lineTo(48,20);c.moveTo(79,20);c.lineTo(79,47)
  }else{
   c.moveTo(71,108);c.lineTo(71,19);c.moveTo(35,55);c.lineTo(71,19);c.lineTo(108,55)
  }
  c.stroke()
  c.fillStyle=white;c.font='bold 78px Arial';c.fillText('C   ·   FORI IMPERIALI',154,93,831)
 })
 const badge=t.foriBadge??=texture(128,128,c=>{
  c.fillStyle=green;c.fillRect(0,0,128,128);c.fillStyle=white
  c.textAlign='center';c.font='bold 104px Arial';c.fillText('C',64,102)
 })
 for(const b of across){
  const x=b*(w+.59)
  h.front(end-.116,2.55,x-.29,x+.29,.58,badge)
  h.box(b*(w+.065),1.08,end-.246,.142,2.87,.045,green)
  h.side(b*(w-.036),3.18,end,end+(rise?g.start:g.end),.155,green)
  if(rise){
   h.box(b*(w-.116),1.95,end+1.675,.075,.061,2.96,metal)
   for(const z of [.38,2.93])h.box(b*(w-.116),1.08,end+z,.04,.89,.048,metal)
  }
 }
 const z=end+(rise?2.54:4.97)
 h.box(0,3.271,z,3.11,.469,.074,'#252629')
 h.front(z-.042,3.296,-1.525,1.525,.417,direction,1.12)
 for(const x of [-1.23,1.23])h.box(x,3.74,z,.032,.38,.032,metal)
}

// The local x axis follows the platform and z points away from the train.
// Mirror the wall-mounted fittings with the same offset as world.platform.
export function north({m,r,s,a,t,h,end,d,i,other,gate}){
 const side=other?-s.side:s.side
 const u=f=>side*(.5-f)*d
 const platformB=r.reverse!==other
 const bay=r.reverse?14-i:i
 if(['B01','B03','B04','B05','B06','B07'].includes(s.code)){
  deck(h,end,r.separation(s.s))
  if(!gate)runway(h,end,s.band)
 }
 switch(s.code){
 case 'B01':
  if(gate){lintel(h,end,s);courses(h,t,end,gate)}
  else if(bay%3===1)courses(h,t,end,gate)
  else casings(h,end,u)
  h.flat(1.088,-5,5,3.07,3.42,a.bump,.95,8,1)
  if(gate)h.flat(1.09,-.18,.18,2,3.36,a.bump,1,1,3)
  break
 case 'B02': {
  // Glazed sections alternate with tiled piers. The brighter centre is skylit.
  for(const x of [-3.35,0,3.35])h.flat(4.427,x-.022,x+.022,1.6,end,'#494744')
  for(const z of [.33,.47])h.box(0,4.78,z,d,.054,.04,'#3b3e40')
  lamp(h,0,4.02,2.27,d,.41,'#d4d7d3')
  for(const x of [-3.9,3.9])h.box(x,4.1,2.27,.028,.34,.024,graphite)
  h.front(end-.157,3.731,-5,5,.296,'#143258')
  if(gate){
   courses(h,t,end,gate)
   if(gate.type==='interchange'){
    const cotral=t.coach??=sign('COTRAL    ·    AUTOBUS','#163155',white,62)
    for(const j of across){
     const x=j*(gate.span*.25+2.5)
     h.front(end-.15,2.64,x-.98,x+.98,.341,cotral,1.14)
    }
   }
   break
  }
  // The return-side Cotral connection occupies bay 12.
  const ad=bay===3||bay===(platformB?11:12)
  const wall=ad||bay%3===0
  if(wall){
   h.front(end-.032,1.25,-5,5,3.17,t.wall,.89,2,1)
   if(bay%2===0)courses(h,t,end,gate,true)
   if(ad){
    h.box(0,1.495,end-.114,2.356,1.562,.094,'#2b343a')
    h.front(end-.165,1.555,-1.12,1.12,1.44,poster(s,bay,platformB),1.08)
    for(const j of across)h.front(end-.169,1.52,j*1.147-.013,j*1.147+.013,1.51,metal)
   }
  }else{
   h.front(end-.035,1.25,-1.92,1.92,3.18,'#52514d')
   const tile=ribbedTiles(t)
   h.front(end-.064,1.28,-1.9,1.9,1.94,tile,.91,5,1)
   for(const j of across)for(const x of [1.92,3.46,4.97])h.box(x*j,1.27,end-.067,.062,3.16,.119,graphite)
   for(const j of across)h.box(j*3.46,2.17,end-.09,3.08,.068,.084,'#51514c')
  }
  h.front(end-.065,3.6,-5,5,.812,'#49494a')
  break
 }
 case 'B03':
  if(gate){
   lintel(h,end,s)
   for(let j=0;j<4;j++)wings(h,end,gate,j%2?'#4c5051':'#5f6364',1.281+j*.478,.471)
   for(const j of across)h.box(j*(gate.span*.5+.28),1.266,end-.147,.056,1.926,.092,metal)
  }
  else{
   casings(h,end,u)
   if(i%3===2){
    const x=u(.23)
    for(const j of across)h.box(x+j*.861,1.08,end-.16,.052,2.11,.073,metal)
    h.box(x,3.144,end-.16,1.77,.046,.09,metal)
    h.box(x+.2,2.02,end-.182,.053,.18,.12,metal)
   }
  }
  break
 case 'B04':
  if(gate||bay%3!==0)courses(h,t,end,gate)
  else casings(h,end,u)
  if(gate)h.flat(1.092,-.198,.198,1.97,end+.45,'#e0d6ba')
  h.flat(1.088,-5,5,3.17,3.51,'#ded4be')
  break
 case 'B05':
  if(gate||bay%3===1)courses(h,t,end,gate)
  else casings(h,end,u)
  if(bay%2===0)h.flat(1.093,-.095,.095,1.59,2.05,'#e5bf51')
  if(gate)h.flat(1.094,-.168,.168,2.03,end+.44,a.bump,.98,1,4)
  break
 case 'B06':
  h.flat(1.089,-5,5,3.16,3.48,a.bump,.97,8,1)
  if(!gate){
   if(platformB||bay%3===1)courses(h,t,end,gate)
   else casings(h,end,u)
   const x=u(.81)
   h.box(x,1.171,end-1.25,.515,2.11,.515,'#153e7c')
   h.box(x,3.281,end-1.25,.52,.256,.52,'#e0ded0')
   h.front(end-1.514,3.306,x-.25,x+.25,.202,t.name)
  }else{
   lintel(h,end,s)
   for(const y of [1.83,2.04])wings(h,end,gate,'#b9bec2',y,.052)
  }
  break
 case 'B10':
  {
   // Follow the curved tunnel lining, retaining the high band and track cables.
   const ribs=t.castro??=texture(64,64,c=>{
    c.fillStyle='#182a47';c.fillRect(0,0,64,64)
    for(let n=0;n<64;n+=8){
     c.fillStyle='#334a6b';c.fillRect(n,0,2,64)
     c.fillStyle='#0c1525';c.fillRect(n+6,0,2,64)
    }
   })
   const p=(j,x)=>[x,j*4.76/12-.34,-2.472+2.85*(j/12-.5)**2]
   for(const j of [3,4,5,6,9,10,11]){
    h.quad(p(j,-5),p(j,5),p(j+1,5),p(j+1,-5),ribs,.78,11,1)
   }
   h.flat(4.425,-5,5,1.66,end,ribs,1.07,11,1)
   lamp(h,0,4.027,2.19,d,.39,'#6b6969')
  }
  if(gate){
   lintel(h,end,s)
   courses(h,t,end,gate)
  }else{
   if(bay%3!==0)courses(h,t,end,gate)
   else casings(h,end,u)
   h.box(0,4.185,end-.64,d,.11,.39,'#204574')
   h.front(end-.847,4.23,-5,5,.046,white,1.22)
  }
  break
 case 'B07':
  if(!other)independentPiers(m,r,s,d)
  if(!gate){
   if(platformB&&bay%3===1)courses(h,t,end,gate)
   const x=u(.81),z=end-1.25
   cuff(h,x,z,.259,1.08,1.98,'#29282c')
   cuff(h,x,z,.254,1.98,3.38,'#e5c72b')
   cuff(h,x,z,.255,3.38,3.67,'#ece8d9')
   h.front(z-.26,3.404,x-.217,x+.217,.24,t.name)
   lightCase(h,end,u(.64))
  }
  for(const x of [-4.27,0,4.27])h.box(x,4.16,2.19,.027,.281,.027,graphite)
  lamp(h,0,4.037,2.19,d,.355,'#9b9b99')
  break
 case 'B08':
  if(!gate){
   bolognaBand(h,u(.81),end-1.25)
   if(bay%3===1){
    const x=u(.81),z=end-1.25
    for(let j=0;j<8;j++)cuff(h,x,z,.353,1.18+.282*j,1.462+.282*j,j%2?'#423e3d':'#dabb49')
   }
   if(bay%3!==0)courses(h,t,end,gate)
   else casings(h,end,u)
  }
  else{
   courses(h,t,end,gate)
   if(!gate.lift)h.quad([-.16,1.093,3.12],[.16,1.093,3.12],[1.16,1.093,end-.44],[.8,1.093,end-.44],'#e1b645')
  }
  break
 case 'B09':
  if(gate||bay%3===1)courses(h,t,end,gate)
  else casings(h,end,u)
  for(const x of [-3,2])h.flat(4.423,x-.017,x+.017,1.59,end,'#141518')
  for(const z of [2.19,end-.82]){
   h.box(0,4.045,z,d,.078,.32,'#262725')
   for(let x=-4;x<5;x+=2)lamp(h,x,3.988,z,1.82,.3,'#554f44','#fff2c4')
  }
  if(gate)h.flat(1.094,-.19,.19,1.96,3.2,'#dcae4b')
  break
 case 'B11':
  if(!other&&i===(r.reverse?1:13))crossing(m,r,s,d)
  if(i%3===1)roofTruss(h)
  for(const x of [-2.5,2.5]){
   h.box(x,3.925,end-1.66,1.25,.072,.3,'#fff3d9',1.25)
   h.front(end-1.873,3.81,x-.8,x+.8,.061,'#e4d7b6')
  }
  if(!gate)h.front(end-.087,1.092,-5,5,.29,'#938069')
  h.box(0,4.52,end-1.72,d,.071,.21,'#fff3cf',1.21)
  break
 case 'B12':
  h.flat(1.087,-5,5,3.13,3.43,a.bump,.96,8,1)
  for(const x of [-3,2])h.box(x,4.23,2.19,.026,2.56,.026,graphite)
  lamp(h,0,4.015,2.19,d,.383,'#242527','#fff0c1')
  h.box(0,3.977,2.45,d,.123,.052,'#16171a')
  for(const x of [-3,2])h.box(x,4.192,(end+2.19)/2,.064,.067,end-2.19,'#262424')
  if(!gate&&i%2===1){
   const x=u(.18)
   h.front(end-.084,1.07,x-.52,x+.52,2.15,'#343334')
   h.box(x,1.173,end-.183,.47,.121,.113,metal)
  }
  break
 case 'B13':
  if(gate?.type==='interchange'){
   if(!other)foriBridge(m,r,s,t)
   foriAccess(h,t,end,gate)
  }
  h.box(0,4.232,3.025,d,.143,.19,'#19273a')
  for(const x of [-3,0,3]){
   h.box(x,4.37,3.025,.036,2.44,.037,graphite)
   h.box(x,4.595,3.025,.053,.041,.72,graphite)
  }
  if(!gate){
   lightCase(h,end,u(.64))
   h.front(end-.087,1.09,-5,5,.48,'#968574')
   for(const x of [-4.96,-2.48,0,2.48])h.front(end-.085,1.57,x-.018,x+.018,1.64,'#8e806b')
  }
  for(const k of [.78,1.08])h.box(0,4.74,3.025+k,d,.025,.025,graphite)
  break
 case 'B14':
  for(const x of [-3.5,1.5])h.box(x,4.31,(end+1.52)/2,.39,.148,end-1.52,'#32302f')
  if(!gate){
   h.front(end-.246,3.684,-5,5,.04,'#ffe9b5',1.15)
   h.front(end-.106,1.08,-5,5,.36,'#877464')
  }
  for(const x of [-3.5,1.5])h.box(x,4.458,0,.39,.631,4.27,'#272629')
  h.box(0,4.076,2.19,d,.066,.31,'#19191a')
  break
 case 'B101':
  h.box(0,4.279,.565,d,.054,.071,'#94433c')
  if(!gate){
   for(const y of [4.1,4.16])h.front(end-1.891,y,-5,5,.014,'#82837f')
   lights(h,t,end-2.27,4.402)
   for(const x of [-4,-1.5,1,3.5])ventGrille(h,t,end,x)
   for(const x of [-4.98,-2.49,0,2.49])h.front(end-.039,1.24,x-.008,x+.008,2.53,'#b1aa9c')
  }
  break
 case 'B102':
  if(!gate){
   if(i%2===0)sculptedSeat(h,end,u(.238))
   const x=u(.81),z=end-1.25
   cuff(h,x,z,.259,1.08,1.24,'#adaca7')
   cuff(h,x,z,.253,1.24,4.435,['#d96122','#50b5ba','#739f35','#e76421'][bay%4])
  }
  for(const z of [2.57,3.98])h.flat(4.426,-5,5,z-.017,z+.017,'#747679')
  h.box(0,4.32,3.21,d,.116,.34,graphite)
  lights(h,t,3.21,4.308)
  break
 case 'B103':
  if(!gate&&i%2===0)sculptedSeat(h,end,u(.238))
  h.box(0,4.29,3.58,d,.078,.452,'#a8a195')
  lights(h,t,3.58,4.27)
  for(const x of [-4.92,0])h.flat(4.42,x-.018,x+.018,1.64,end,'#79766c')
  if(gate){
   h.flat(4.378,-5,5,3,end,'#b7b2a1')
   for(const x of [-3.65,-1.25,1.25,3.65]){
    h.flat(4.36,x-.024,x+.024,3,end,'#877f74')
    lamp(h,x,4.262,end-1.76,1.74,.31,metal)
   }
  }
  break
 case 'B104':
  if(!gate&&i%2===0)sculptedSeat(h,end,u(.238))
  for(const x of [-4.93,-2.46,0,2.46]){
   h.front(-2.282,1.21,x-.016,x+.016,2.97,'#585955')
   h.front(-2.28,1.17,x+.12,x+.19,.078,'#37363a')
  }
  for(const z of [1.65,2.22,2.79,3.36])h.front(-2.287,z,-5,5,.019,'#76736e')
  h.box(0,4.21,.86,d,.077,.068,'#9f2d23')
  h.box(0,4.24,1.145,d,.116,.42,graphite)
  h.flat(4.415,-5,5,3,end,'#b5b4b1')
  lights(h,t,3.54,4.399)
  h.front(-2.256,2.38,1.06,-1.06,.228,t.annibaliano??=nameplate(s.name,'#36415a','#f7f6ea'))
  break
 }
}
