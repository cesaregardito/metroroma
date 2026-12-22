import {texture} from './engine.js'
import {sign} from './materials.js?v=stations1'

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

// The local x axis follows the platform and z points away from the train.
// Mirror the wall-mounted fittings with the same offset as world.platform.
export function north(m,r,s,a,t,h,end,d,i,other,gate){
 const side=other?-s.side:s.side
 const u=f=>side*(.5-f)*d
 switch(s.code){
 case 'B01':
  if(gate)lintel(h,end,s)
  else{
   h.box(0,3.58,end-.16,d,.052,.17,'#7c8b9b')
   for(const x of [-4.94,0])h.front(end-.064,1.28,x-.028,x+.028,1.93,metal)
  }
  break
 case 'B02':
  for(const x of [-3.35,0,3.35])h.flat(4.427,x-.022,x+.022,1.6,end,'#494744')
  for(const z of [.33,.47])h.box(0,4.78,z,d,.054,.04,'#3b3e40')
  lamp(h,0,4.02,2.27,d,.41,'#d4d7d3')
  for(const x of [-3.9,3.9])h.box(x,4.1,2.27,.028,.34,.024,graphite)
  break
 case 'B03':
  if(gate){
   lintel(h,end,s)
   for(let j=0;j<5;j++)wings(h,end,gate,j%2?'#38393b':'#c6a346',1.31+j*.375,.367)
  }else if(i%3===2){
   const x=u(.23)
   for(const j of across)h.box(x+j*.861,1.08,end-.16,.052,2.11,.073,metal)
   h.box(x,3.144,end-.16,1.77,.046,.09,metal)
  }
  break
 case 'B04': {
  const tile=t.pietralata??=texture(128,256,c=>{
   for(let k=0;k<8;k++){
    c.fillStyle=k%2?'#303030':'#caae45'
    c.fillRect(0,k*32,128,31)
   }
   for(let n=0;n<128;n+=16){
    c.fillStyle='#19192399';c.fillRect(n,0,1.8,256)
    c.fillStyle='#fffae428';c.fillRect(n+2,0,.9,256)
   }
  })
  if(gate){
   const w=gate.span*.5
   for(const j of across){
    const c=j*(5+w)/2
    h.front(end-.101,1.29,c-(5-w)/2,c+(5-w)/2,1.92,tile,1,(5-w)/.69,1)
   }
   h.flat(1.092,-.198,.198,1.97,end+.45,'#e0d6ba')
  }else h.front(end-.062,1.29,-5,5,1.92,tile,1,14,1)
  break
 }
 case 'B05':
  if(gate){
   for(const y of [1.76,2.14])wings(h,end,gate,'#af3028',y,.16)
  }else{
   for(const x of [-4.99,-2.5,0,2.5])h.front(end-.043,1.28,x-.015,x+.015,1.91,metal)
   for(const y of [1.918,2.298])h.front(end-.044,y,-5,5,.018,'#d0cdc3')
  }
  break
 case 'B06':
 case 'B10':
  if(s.code==='B10'){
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
   const steel=s.code==='B06'
   for(const y of [1.83,2.04])wings(h,end,gate,steel?'#b9bec2':'#38658e',y,.052)
  }else if(s.code==='B10'){
   h.box(0,4.185,end-.64,d,.11,.39,'#204574')
   h.front(end-.847,4.23,-5,5,.046,white,1.22)
  }
  break
 case 'B07':
  if(!gate){
   h.box(0,3.715,end-.16,d,.32,.2,s.band)
   lightCase(h,end,u(.64))
  }
  for(const x of [-4.27,0,4.27])h.box(x,4.16,2.19,.027,.281,.027,graphite)
  lamp(h,0,4.037,2.19,d,.355,'#9b9b99')
  break
 case 'B08':
  if(!gate)bolognaBand(h,u(.81),end-1.25)
  else h.quad([-.16,1.093,3.12],[.16,1.093,3.12],[1.16,1.093,end-.44],[.8,1.093,end-.44],'#e1b645')
  break
 case 'B09':
  for(const z of [2.19,end-.82]){
   h.box(0,4.045,z,d,.078,.32,'#262725')
   for(let x=-4;x<5;x+=2)lamp(h,x,3.988,z,1.82,.3,'#554f44','#fff2c4')
  }
  if(gate)h.flat(1.094,-.19,.19,1.96,3.2,'#dcae4b')
  break
 case 'B11':
  if(!other&&i===(r.reverse?1:13))crossing(m,r,s,d)
  if(i%3===1)roofTruss(h)
  h.box(0,4.52,end-1.72,d,.071,.21,'#fff3cf',1.21)
  break
 case 'B12':
  h.flat(1.087,-5,5,3.13,3.43,a.bump,.96,8,1)
  for(const x of [-3,2])h.box(x,4.23,2.19,.026,2.56,.026,graphite)
  lamp(h,0,4.015,2.19,d,.383,'#242527','#fff0c1')
  if(!gate&&i%2===1){
   const x=u(.18)
   h.front(end-.084,1.07,x-.52,x+.52,2.15,'#343334')
   h.box(x,1.173,end-.183,.47,.121,.113,metal)
  }
  break
 case 'B13':
  h.box(0,4.232,3.025,d,.143,.19,'#19273a')
  for(const x of [-3,0,3]){
   h.box(x,4.37,3.025,.036,2.44,.037,graphite)
   h.box(x,4.595,3.025,.053,.041,.72,graphite)
  }
  if(!gate)lightCase(h,end,u(.64))
  break
 case 'B14':
  for(const x of [-3.5,1.5])h.box(x,4.31,(end+1.52)/2,.39,.148,end-1.52,'#32302f')
  if(!gate)h.front(end-.246,3.684,-5,5,.04,'#ffe9b5',1.15)
  break
 case 'B101':
  h.box(0,4.279,.565,d,.054,.071,'#94433c')
  if(!gate){
   for(const y of [4.1,4.16])h.front(end-1.891,y,-5,5,.014,'#82837f')
   lights(h,t,end-2.27,4.402)
  }
  break
 case 'B102':
  if(!gate&&i%2===0)sculptedSeat(h,end,u(.238))
  h.box(0,4.32,3.21,d,.116,.34,graphite)
  lights(h,t,3.21,4.308)
  break
 case 'B103':
  if(gate){
   h.flat(4.378,-5,5,3,end,'#b7b2a1')
   for(const x of [-3.65,-1.25,1.25,3.65]){
    h.flat(4.36,x-.024,x+.024,3,end,'#877f74')
    lamp(h,x,4.262,end-1.76,1.74,.31,metal)
   }
  }
  break
 case 'B104':
  h.box(0,4.21,.86,d,.077,.068,'#9f2d23')
  h.box(0,4.24,1.145,d,.116,.42,graphite)
  h.flat(4.415,-5,5,3,end,'#b5b4b1')
  lights(h,t,3.54,4.399)
  h.front(-2.256,2.38,1.06,-1.06,.228,t.annibaliano??=sign(s.name,'#36415a','#f7f6ea',69))
  break
 }
}
