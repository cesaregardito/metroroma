import {poster} from './manifesti.js?v=dieci'
import {sign} from './materials.js?v=cartelli'
import {texture,rand} from './engine.js?v=cartelli'

const warm='#fff4c9',dark='#29292a',tube='#254a68',iron='#636566'

// On the line towards EUR, the parallel railway comes alongside the metro.
// The third platform is scenery, beyond the two Metromare tracks.
export function sharedPlatform(m,a,s,b,x,d){
 const edge=x+b*8.46,back=edge+5.4*b,mid=(edge+back)*.5
 m.flat(1.07,edge,back,0,d,a.stone)
 m.side(edge,-.28,0,d,1.35,a.black)
 m.flat(1.085,edge,edge+.44*b,0,d,'#eee9d9')
 m.box(mid,4.62,d*.5,7.36,.41,d,'#b1aa9f')
 for(const v of [.18,.76]){
  m.box(mid,1.07,d*v,.61,3.55,.61,a.stone)
  for(const y of [1.73,2.52])m.box(mid,y,d*v,.64,.19,.64,'#6f7376')
 }
 const name=a.lido??=sign('Metromare    •    LIDO','#19365c','#f7eedc',64)
 m.side(mid-.33*b,3.25,d*.5+b*1.72,d*.5-b*1.72,.44,name)
 m.side(back,1.06,0,d,3.64,s.code==='B19'?'#9b5441':'#747474')
 if(s.code==='B17'){
  m.flat(5.36,mid,edge-16*b,0,d,'#c7c6ba')
  m.box(edge-b*7.9,4.84,1,18,.66,1.3,'#b8b8b0')
 }
}
export function overpass(m,r,a,c,d,glazed){
 const z=d/2,offset=glazed?(r.reverse?-12:12):0,w=glazed?26:12
 const center=c+offset
 m.box(center,5.23,z,w*2,.46,4.38,a.stone)
 m.box(center,5.09,z,w*2+.18,.17,4.59,iron)
 for(const b of [-1,1]){
  const face=z+2.03*b
  m.box(center,5.62,face,w*2,glazed?2.16:.76,.075,glazed?'#79919a':'#d7c6aa')
  for(let j=-w;j<=w;j+=2){
   m.box(center+j,5.66,face,.085,2.27,.14,iron)
   if(glazed)m.box(center+j+.96,6.21,face+.047*b,1.82,1.42,.022,j%4?'#577382':'#678494')
  }
  for(const y of [6.19,7.76])m.box(center,y,face,2*w,.08,.19,'#444948')
 }
 if(!glazed){m.box(center,7.92,z,w*2+.4,.22,4.73,'#aca596');return}
 for(let i=0;i<10;i++){
  const p=(n,x)=>[x,7.79+Math.sin(n*Math.PI/10)*1.44,z+Math.cos(n*Math.PI/10)*2.12]
  m.quad(p(i,center-w),p(i,center+w),p(i+1,center+w),p(i+1,center-w),i%2?'#7b9ba8':'#91acb3')
 }
}
// A double arch frames the south end of Marconi. Keep the centre pier
// between the track axes and the complete loading gauge clear.
export function marconiPortal(m,a,z){
 m.front(z,-.3,-32,-2.14,8.29,a.stone,.82)
 m.front(z,-.3,6.39,32,8.29,a.stone,.82)
 m.front(z,-.3,2.025,2.225,3.23,'#766353')
 for(const center of [0,4.25]){
  const p=(i,t)=>[center+Math.cos(i*Math.PI/18)*(2.06+t),2.88+Math.sin(i*Math.PI/18)*(1.96+t),z]
  for(let i=0;i<18;i++){
   const l=p(i,.19),r=p(i+1,.19)
   m.quad([l[0],8,z],[r[0],8,z],r,l,a.stone,.78)
   m.quad(p(i,0),p(i+1,0),r,l,i%2?'#ded5bd':'#d6c9b1')
  }
 }
 m.front(z,7.86,-32,32,.24,'#616259')
}
function brick(){
 return texture(256,256,(c,w,n)=>{
  c.fillStyle='#956451';c.fillRect(0,0,w,n)
  for(let i=0;i<32;i++)for(let j=-1;j<16;j++){
   c.fillStyle=['#883b27','#8c4231','#9d4c38','#984431','#9f5139'][Math.floor(rand(i+j*43)*5)]
   c.fillRect(j*16+i%2*8,i*8,15.2,7)
  }
 })
}
function adPanel(h,s,at,x,bay,side,n=0){
 h.box(x,1.404,at,2.52,1.625,.078,'#3b3e40')
 h.front(at-.046,1.45,x-1.205,x+1.205,1.54,poster(s,bay,side,n))
}
function blueMarker(){
 return texture(128,128,c=>{
  c.fillStyle='#1474a9';c.beginPath();c.arc(64,64,61,0,Math.PI*2);c.fill()
  c.strokeStyle='#eeeedd';c.lineWidth=5;c.stroke()
  c.fillStyle='#ece6d5'
  for(let x of [38,71]){c.beginPath();c.roundRect(x,27,19,55,9);c.fill();c.fillRect(x+1,86,17,13)}
 })
}
export function south(m,r,s,a,t,h,end,d,i,other,gate){
 const bay=r.reverse?14-i:i,west=other!==r.reverse
 if(s.code==='B15'){
  // Suspended conduits under the two separate platform canopies.
  for(const x of [-4.94,.04]){
   h.box(x,4.56,2.22,.056,.29,.076,dark)
   h.box(x,4.54,2.68,.06,.076,1.06,dark)
  }
  if(!gate&&!west&&bay%3===0){
   for(const x of [-1.24,1.24])h.box(x,1.08,end-.16,.079,2.03,.076,'#365775')
   adPanel(h,s,end-.23,0,bay,west,1)
  }
  if(!gate&&west){
   h.front(end+.53,1.08,-5,5,3.54,a.stone,.91)
   h.box(0,1.08,end+.32,d,.29,.22,'#bea976')
   h.box(0,3.95,end+.36,d,.16,.12,'#776957')
  }

  for(const x of [-3.6,.6]){
   h.box(x,4.77,end/2,.095,.16,end+.74,iron)
   h.box(x,4.32,end-1.26,.54,.51,.73,t.column)
   h.box(x,4.63,2.35,.043,.19,.046,dark)
  }
  for(const z of [1.74,2.29])h.box(0,4.81,z,d,.039,.037,dark)
  if(!gate&&!west){
   h.box(0,1.01,end+1.38,d,.41,2.67,'#8e8067')
   for(const x of [-3.11,-.81,2.92]){
    h.box(x,1.42,end+1.56,1.09,.73,.94,a.stone)
    h.front(end+.75,1.45,x-1.85,x+1.85,3.28,a.tree[Number(x>0)])
   }
  }
  if(gate?.type==='interchange'){
   for(const b of [-1,1]){
    h.flat(1.084,b*.26,b*1.52,1,gate.end-.15,iron)
    for(const z of [1.2,gate.end-.3])h.flat(1.09,b*.27,b*1.5,z,z+.09,'#f1ba2c')
   }
   h.flat(4.035,-.078,.078,.2,gate.end,warm,1.16)
  }
 }else if(s.code==='B16'){
  if(!gate){
   if(bay<2||bay>11)h.front(end-.045,1.36,-5,5,1.71,t.brick??=brick(),.96,2,1)
   else{
    h.front(end-.045,1.27,-5,5,1.8,a.stone,.94,3,1)
    for(const v of [1.32,1.68,1.82])h.box(0,v,end-.073,10,.072,.076,'#857563')
   }
   h.front(end-.047,3.404,-5,5,.98,'#3e4246')
   h.box(-3.99,1.07,end-.197,.57,3.36,.41,'#464346')
   h.box(-3.99,1.77,end-.43,.45,.91,.16,'#a52823')
   if(bay%3!==0)adPanel(h,s,end-.16,0,bay,west)
   for(const x of [-4.56,4.56])h.box(x,1.08,end-.16,.48,3.26,.39,'#9b583b')
  }else if(!gate.lift){
   for(const b of [-1,1])h.box(b*(gate.span/2+.24),1.08,end-.12,.48,3.11,.57,'#f3c51a')
   h.box(0,3.95,end-.16,gate.span+1.2,.26,.46,'#e1bd36')
  }
  h.box(0,3.76,end-1.08,d,.21,.23,'#343334')
  h.flat(3.746,-5,5,end-1.17,end-1,'#fffae5',1.14)
 }else if(s.code==='B17'){
  if(!west){
   for(const x of [-4,-2,0,2,4])h.flat(1.09,x-.185,x+.185,3.94,4.31,t.marker??=blueMarker())
  }
  if(!gate&&west&&bay%4===0){
   for(const x of [-1.22,1.22])h.box(x,1.07,end-.202,.075,2.09,.083,iron)
   adPanel(h,s,end-.25,0,bay,west)
  }
  if(!gate&&!west){
   h.front(end-.09,1.23,-5,5,1.93,t.wall,.77,2,1)
   for(let j=0;j<20;j++)h.front(end-.099,1.19+j*.091,-5,5,.013,'#2c2d31')
   h.box(0,1.73,end-.15,d,.2,.29,'#838482')
   if(bay%4===0)adPanel(h,s,end-.33,0,bay,west)
   for(let x=-4.95;x<5;x+=1.25)h.box(x,1.12,end-.13,.035,2.05,.08,'#28292b')
  }
  h.box(0,3.87,2.38,d,.19,.31,dark)
  for(const dz of [2.26,2.43])h.flat(3.853,-5,5,dz,dz+.089,warm,1.19)
  if(west&&!gate&&i%3===0)h.front(end-.32,3.21,-1.71,1.71,.42,t.lido??=sign('per Lido    →','#212324','#f5e1b4',73))
 }else if(s.code==='B18'){
  if(!gate&&((west&&bay<4)||(!west&&bay>9))){
   h.front(end-.11,1.08,-5,5,3.37,'#e5e8d8',1.17)
   for(let j=-4.4;j<5;j+=1.24){
    h.box(j,1.08,end-.34,.89,3.31,.59,t.brick??=brick())
    h.box(j-.39,1.08,end-.65,.078,3.28,.043,'#682c1d')
   }
  }else if(!gate){
   h.box(0,1.25,end-.075,d,.32,.24,'#736451')
   h.front(end-.067,3.4,-5,5,1,'#313336')
   if(bay%3!==0)adPanel(h,s,end-.25,0,bay,west)
  }
  h.box(0,3.84,end-.34,10,.23,.38,'#373637')
  h.flat(3.83,-5,5,end-.5,end-.23,'#fffcef',1.23)
  h.flat(1.094,-5,5,2.1,2.32,'#d5cdbb')
 }else if(s.code==='B19'){
  if(!gate&&west&&bay%3===0){
   for(const x of [-1.22,1.22])h.box(x,1.07,end-.203,.078,2.05,.085,iron)
   adPanel(h,s,end-.25,0,bay,west)
  }
  if(!gate&&west)for(const x of [-3.1,2.3]){
   h.box(x,1.07,end-.06,.32,3.48,.29,t.column)
   h.box(x,1.48,end-.06,.34,.145,.32,iron)
   h.box(x,4.2,end-.06,.54,.39,.5,t.column)
  }
  if(!gate&&!west){
   h.front(end-.06,1.35,-5,5,1.68,t.brick??=brick(),.88,3,1)
   if(bay%3===2)h.front(end-.15,1.72,-3.66,-1.86,.97,t.transferPanel??=sign('Metromare   ↗','#24354a','#f7dc9f',75))
  }
  h.box(0,4.86,1.04,d,.22,.21,'#677679')
  for(const v of [3.71,3.83])h.box(0,4.62,v,d,.092,.087,tube)
  for(const x of [-4.85,-.16])h.box(x,4.34,end/2+.38,.21,.34,end-.43,'#aba896')
  if(west&&!gate&&i%4===0)h.front(3.89,3.34,-1.11,1.11,.36,t.lido??=sign('↙    per Lido','#1b2024','#f2d89a',69))
 }else if(s.code==='B20'||s.code==='B21'){
  for(const x of [-4.82,-2.32,.18,2.68])h.box(x,4.247,1.13,.089,.19,7.46,'#1d2023')
  for(const v of [1.48,2.7])h.box(0,4.244,v,10,.105,.083,'#2b2c2d')
  if(west&&!gate&&s.code==='B21'&&i%4===1)h.front(end-.23,1.46,-3.18,3.18,1.6,a.mosaic[i%3])
  if(!west){
   // Narrow strips at the base of each pier continue into the end walls.
   const solid=bay<2||bay>13
   for(const [x,w] of (solid?[[0,10]]:[[-4.614,.77],[0,1.57],[4.614,.77]])){
    h.front(3.268,1.115,x-w/2,x+w/2,.014,'#785e47')
    h.front(3.268,1.313,x-w/2,x+w/2,.016,'#765840')
    if(s.code==='B20')h.front(3.267,1.36,x-w/2,x+w/2,.047,'#ac8c63')
   }
  }
  if(s.code==='B20'){
   h.flat(1.09,-5,5,2.184,2.26,'#d1c6ae')
   for(const j of [-3,-1,1,3])h.flat(1.087,j,j+.015,2.28,end,'#9b9380')
  }else{
   h.flat(1.092,-5,5,1.82,2.184,a.bump,.95,6,1)
   h.flat(1.089,-5,5,2.205,2.24,'#80652e')
  }
 }else if(s.code==='B22'){
  for(let j=-5;j<5;j+=.65)h.box(j,4.22,end*.5,.144,.21,end,'#1c1c1c')
  h.flat(1.091,-5,5,end-1.48,end-1.19,a.bump,.9,5,1)
  if(gate&&!gate.lift){
   for(const b of [-1,1])h.box(b*(gate.span/2+.38),1.08,end-.17,.55,3.21,.53,'#9d362c')
  }else if(!gate){
   for(let k=-5;k<5;k++)h.quad([k,4.4,end-.15],[k+1,4.4,end-.15],[k+1,3.85,end-.15],[k,3.22,end-.15],dark)
   if(bay%3===1)adPanel(h,s,end-.305,0,bay,west)
   if(bay%3===2){
    h.box(-3.64,1.08,end-.18,.78,2.75,.31,'#454346')
    h.box(-3.64,1.65,end-.36,.49,1.03,.13,'#9c251b')
    h.front(end-.433,2.423,-3.85,-3.43,.17,a.sos)
   }
  }
 }
}
