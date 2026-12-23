import {returnBoreLength} from './route.js?v=binari'
import {stripRatio} from './segnaletica.js?v=pulizia'
import {poster} from './manifesti.js?v=pulizia'
import {platformLayout} from './walking.js?v=edicola'
import {moveWalkers} from './banchina.js?v=pulizia'
import {drawCat} from './gatti.js?v=roma'
import {platformWidth} from './access.js?v=pulizia'
import {eurHall,platformDetails,entrance,drawEscalator} from './architecture.js?v=pulizia'
import {overpass,marconiPortal,sharedPlatform} from './south.js?v=pulizia'
import {Mesh,rand,clamp,mix} from './engine.js?v=pulizia'
import {drawPassenger} from './passengers.js?v=edicola'
import {common,finishes,sign} from './materials.js?v=pulizia'
const roof='#666563',black='#17191f',glow='#fffef2',red='#b23425'
const g=(n,arr)=>arr[Math.floor(rand(n)*arr.length)]
function tube(m,x,y,r,w,d,mat,light=.8,f=0,t=Math.PI,n=12,portal){
 let prev
 for(let i=0;i<=n;i++){
  let a=mix(f,t,i/n),p=[x+w*Math.cos(a),y+r*Math.sin(a)]
  if(prev)m.quad([prev[0],prev[1],0],[prev[0],prev[1],d],[p[0],p[1],d],[p[0],p[1],0],mat,light*(.72+.26*Math.sin(a)),2,1)
  // Use the lining vertices for the masonry above each arch.
  if(portal&&prev&&Math.max(prev[1],p[1])>=y){
   const {z,wall}=portal
   m.quad([...prev,z],[...p,z],[p[0],4.96,z],[prev[0],4.96,z],wall,.57,.21,.6)
  }
  prev=p
 }
}
function pillar(m,x,z,y,h,size,mat,round){
 if(!round)m.box(x,y,z,size,h,size,mat,.9)
 else for(let j=0;j<10;j++){
  let a=j*Math.PI/5,b=a+Math.PI/5
  const p=(a,k)=>[x+Math.cos(a)*size/2,y+k,z+Math.sin(a)*size/2]
  m.quad(p(a,h),p(b,h),p(b,0),p(a,0),mat,.78+.21*Math.cos(a+1.9))
 }
 m.box(x,y,z,size+.05,.16,size+.05,'#494949')
}
function bench(m,x,z,side,sculpt){
 let col=sculpt?'#eae9e5':'#81888b'
 for(let i=-1;i<2;i++){
  m.box(x,1.48,z+i*.57,.53,.085,.54,col)
  m.box(x+.228*side,1.56,z+i*.57,.09,.43,.54,col)
  if(sculpt)m.box(x+.28*side,1.93,z+i*.57,.1,1.03,.54,col)
 }
 for(let i of [-.61,.61])m.box(x,1.07,z+i,.27,.41,.075,'#424347')
}
// Opposite faces point in opposite directions. Only the exit signs
// between entrances need to look up the nearest non-lift opening.
function hangingSigns(t,gates,gate,index,side,other){
 if(gate){
  t.cross??={}
  const name=gate.lift?'ASCENSORE':gate.type==='interchange'?'CAMBIO':'USCITA'
  const across=b=>t.cross[(gate.type||'')+b]??=sign(b<0?'←   '+name:name+'   →','#14161c','#ffda7c',66)
  return [across(side),across(-side)]
 }
 if(index%4===1){
  let near
  for(const g of gates)if(!g.lift&&(!near||Math.abs(g.i-index)<Math.abs(near.i-index)))near=g
  if(!near){
   const exit=t.exit??=sign('USCITA   ↗','#101216','#ffe196',64)
   return [exit,exit]
  }
  t.ahead??=sign('USCITA   ↑','#14161c','#ffda7c',70)
  t.behind??=sign('USCITA   ↓','#14161c','#ffda7c',70)
  return near.i>index?[t.ahead,t.behind]:[t.behind,t.ahead]
 }
 const board=index%4===0?(other?t.returnDir:t.direction):(other?t.returnBoard:t.display)
 return [board,board]
}
function platform(m,s,a,t,side,origin,d,index,other,route){
 let jonio=s.code==='B101',b1=s.code.length===4
 const renewed=s.code==='A05'||s.code==='A06'||s.code==='A07'||s.code==='A09'
 let f=s.features.join(' '),island=s.layout=='island',outside=/surface|viaduct/.test(f)
 let edge=origin+side*1.52
 let width=platformWidth(route,s)
 let back=edge+side*width,center=(back+edge)/2
 let x=(n)=>edge+side*n,light=outside?1.13:1
 let wall=(x,y,j,w,h,texture,l=1)=>m.side(x,y,j+side*w*.5,j-side*w*.5,h,texture,l)
 const bay=route.reverse?route.half/5-1-index:index,far=other!==route.reverse
 let striped=f.includes('striped-tiles'),arcade=f.includes('blue-arcade'),total=route.half*2/d
 const gates=other?s.farGates:s.gates
 const gate=gates?.find(e=>e.i===index)
 const shaft=island&&s.gates.some(g=>g.i===index)
 let h=s.roof=='barrel'?4.55:5.15
 if(!renewed)m.flat(1.07,edge,back,0,d,t.ground,light,1,1)
 m.side(edge,-.31,0,d,1.37,a.black,.59,4,1)
 m.side(edge-.008*side,.92,0,d,.15,'#b3aea2')
 if(!renewed){
  m.flat(1.083,edge,x(.29),0,d,'#bab5a7')
  m.flat(1.081,x(.295),x(.59),0,d,/grey-tactile|white-edge|white-stripe/.test(f)||/B1[589]|B20/.test(s.code)?'#d8d6ca':a.bump,1,1,d/1.18)
  if(b1){
   m.flat(1.083,x(1.93),x(2.22),0,d,a.bump,.96,1,d/1.18)
   if(index%5==1)m.flat(1.086,x(2.19),x(width-.1),d*.39,d*.42,'#e9b847')
  }else if(/twin-tactile/.test(f))m.flat(1.083,x(.78),x(.83),0,d,'#e1ba51')
  if(s.code=='B08'||s.code=='B09'){
   m.flat(1.083,x(1.38),x(1.66),0,d,a.bump,.88,1,d/1.18)
   if(index%3==0)m.flat(1.086,x(.54),x(width-.18),d*.39,d*.42,'#deb652')
  }
  if(index%3==1)m.flat(1.084,x(.9),x(1.64),d*.46,d*.52,'#d7c791')
 }
 if(arcade)eurHall(m,route,s,a,t,side,origin,d,index,other,gate)
 if(!island&&gate&&s.code!=='A06'&&s.code!=='A07')entrance(m,route,s,a,t,side,origin,gate)
 platformDetails(m,route,s,a,t,side,origin,d,index,other,gate)
 if(!island&&!gate&&!arcade){
  let low=outside&&(!/red-brick|graffiti|twin-portals/.test(f)||(s.code==='B19'&&other!==route.reverse))
  if(s.code==='B17'&&other===route.reverse)low=false
  if(!renewed){
   const shared=far&&(s.code==='B17'||s.code==='B19')
   if(!shared)m.side(back,1.05,0,d,low?1.12:h-1.05,t.wall,light,2,1)
   if(f.includes('windows'))for(let j of [1,2.5,4,5.5,7,8.5]){
    m.box(back,2.1,j,.083,2.54,.088,'#344861')
    m.box(back,3.14,j,.071,.074,1.5,'#505158')
   }
   if(f.includes('steel-doors')&&index%3==2){
    wall(x(width-.122),1.075,2.3,1.68,2.06,a.steel,.53)
    m.box(x(width-.132),1.09,2.3,.064,2.05,.082,black)
   }
   if((low&&bay%3===1&&!shared&&s.code!=='B02')||(jonio&&bay%3===2&&index%4!==1)){
    const mid=5
    m.box(x(width-.14),1.48,mid,.126,1.59,2.4,'#193247')
    wall(x(width-.208),1.53,mid,2.3,1.48,poster(s,bay,far))
    if(low)for(const z of [mid-1.1,mid+1.1])m.box(x(width-.147),1.07,z,.079,.53,.074,'#274c73')
   }
   if(low&&!shared&&s.code!=='B02'){
    for(let j=0;j<3;j++)m.box(back,2.2+.22*j,d/2,.055,.05,d,'#929da5')
    m.box(back,2.1,d-.1,.1,.61,.09,roof)
   }
   if(!shared)m.box(x(width-.04),1.07,d/2,.12,striped?.59:.18,d,'#625f5d')
   if(striped){
    for(let i=0;i<15;i++){
     let k=i%6
     m.side(x(width-.015),1.68+i*.155,0,d,.145,k<2?'#9d2834':k==4?(/green/.test(f)?'#80a38d':'#d38878'):'#e3dbc6',.88)
    }
   }
   if(/stripes/.test(f)&&(!['B01','B02','B06','B08'].includes(s.code)||index%3==1))for(let j of [0,1,2,3])m.side(x(width-.037),1.31+j*.48,0,d,.44,j%2?'#303945':/red/.test(f)&&!/yellow/.test(f)?'#90352d':'#d7a831')
   if(/grey-stripe|dark-stripe/.test(f))m.side(x(width-.042),1.75,0,d,.37,'#626470')
   if(f.includes('diagonal')&&s.code!=='B22')for(let j=0;j<10;j++)m.quad([back-.02*side,4,j+2],[back-.02*side,4,j+2.05],[back-.02*side,1.2,j+.05],[back-.02*side,1.2,j],black)
   let height=/^B(1[5-9]|22)$/.test(s.code)?.34:jonio?.23:t.narrow?.36:/white-fascia|striped-tiles/.test(f)?.45:.65
   let top=/^B(1[5-9]|22)$/.test(s.code)?3.06:jonio?3.11:3.22
   if(low&&s.code!=='B02')for(let u of [.25,.75])m.box(x(width-.122),2.79,d*u,.082,2.14,.087,'#777c7d')
   m.box(x(width-.122),top,d/2,.23,height,d,t.white?'#e1dfd4':s.band)
   const seatBack=f.includes('sculpted')&&index%2===0
   const nameWidth=seatBack?3.72:jonio?1.42:s.code==='A10'?7.1:Math.min(6.6,2.1+s.name.length*.2)
   // Keep the entire name between the raised seat back and the next pillar.
   if(!(s.code==='B17'&&far&&index%3===0))wall(x(width-.25),top+.01,seatBack?5.5:d/2,nameWidth,height-.02,t.name)
   if(/double-band/.test(f))m.side(x(width-.15),4.03,0,d,.36,s.band)
   if(/white-stripe/.test(f))m.side(x(width-.142),3.03,0,d,.073,'#f8f6dd')
  }
  const faoMosaic=s.code==='B14'&&index%3===1
  if(s.code!=='A06'&&s.code!=='A07'&&!low&&!jonio&&!faoMosaic&&!/^B(16|17|18|22)$/.test(s.code)){
    // The middle of a bay stays clear of the seats and columns on both runs.
    const adZ=d/2
    m.box(x(width-.153),1.47,adZ,.27,1.57,2.38,/gold/.test(f)?'#d1a353':'#373941')
    wall(x(width-.294),1.52,adZ,2.27,1.47,poster(s,bay,far),1)
    if(index%2===1&&!/steel-doors|sculpted/.test(f)){
     m.box(x(width-.09),1.53,far?8:2,.29,1.19,.56,red)
     wall(x(width-.245),2.21,far?8:2,.46,.17,a.sos)
    }
  }
  // Seats are at the same local z on both platforms. Keep the end of the
  // strip clear of the central advertising case and the top below the fascia.
  const strip=(center,w=3.36,top=3.105)=>{
   const h=w/stripRatio,y=top-h
   m.box(x(width-.19),y-.033,center,.125,h+.066,w+.066,'#393c40')
   wall(x(width-.257),y,center,w,h,t.board,1.01)
   if(!other)m.strip={x:x(width-.257),y:y+h/2,z:center,w}
  }
  const steel=f.includes('steel-doors'),sculpt=f.includes('sculpted')
  // B1's sculpted seat backs reach the ceiling. Use the adjacent clear bay.
  if((index%2===(sculpt?1:0)||steel)&&!faoMosaic){
   if(s.code==='A06'||s.code==='A07'){
    const mural=s.code==='A06'&&bay===(far?4:8)
    if(!mural&&(side<0||index%3!==0))strip(1.95,3.27,3.2)
   }else if(jonio)strip(1.95,3.18,3.03)
   else if(s.code==='B22'){
    if(bay%3!==2)strip(2.07,3.1,2.99)
   }else if(s.code==='B16')strip(2.46,2.3,2.99)
   else if(s.code==='B18'){
    if(!(far&&bay<4||!far&&bay>9))strip(2.1,3.05,2.99)
   }else if(s.code==='B19'){
    if(!far&&bay%3!==2)strip(2.1,3.05,2.99)
   }else if(s.code==='B17'){
    if(!far)strip(2.1,3.05,2.99)
   }else if(low){
    // On open platforms the name band's posts also support the map.
    strip(2.43,2.42,s.code==='B15'?2.99:3.105)
   }else strip(steel&&index%3===2?d-1.95:1.95)
  }
 }
 if(shaft){
  m.flat(4.44,x(.06),back-side*1.6,0,d,t.ceil)
 }else if(!outside||/skylights/.test(f)){
  if(!renewed&&(s.roof!='barrel'||s.layout=='split'))m.flat(4.44,x(.06),back,0,d,/metal/.test(f)?a.steel:t.ceil,.98,1,d/5)
  if(!renewed&&/red-soffit|red-duct/.test(f))m.box(x(width-.44),4.12,d/2,.93,.35,d,'#9b3024')
  if(jonio){
   if(!gate&&index%4==1){
    wall(x(width-.25),1.085,d*.38,1.58,2.03,a.steel,.86)
   }
   m.box(x(.04),4.21,d*.5,.67,.26,d,'#29282c')
   for(let j of [0,1,2])m.box(x(-.57-.14*j),4.08+.068*j,d*.5,.088,.076,d,j==1?'#8f372f':'#4d4540')
   for(let j of [.1,.55])m.box(x(-.28),4.06,j*d,1.74,.048,.049,'#959288')
  }
  if(!gate&&f.includes('vents')){
   m.box(x(width-1.13),3.98,d/2,1.43,.34,d,'#dddcd4')
   m.quad([x(width-1.85),3.98,0],[x(width-1.85),3.98,d],[x(width-.11),3.65,d],[x(width-.11),3.65,0],'#e7e1d6')
   for(let j=0;j<4;j++)m.box(x(width-1.86),4.06,j*d/4+1,.04,.16,1.35,'#201f21')
  }
 }else{
  m.flat(4.95,x(-.65),x(width+.26),0,d,t.ceil,1.14,1,2)
  m.box(x(-.62),4.93,d/2,.14,.36,d,'#a8a398')
 }
 for(const item of platformLayout(route,s,other).bays[index]){
  const {kind,x:px,z,w}=item
  if(kind==='pillar'){
   let mat=s.code==='A05'?'#a5c4ad':s.code=='B08'||s.code=='B22'?'#ad3429':f.includes('mosaic')?a.mosaic[index%3]:f.includes('orange')?'#cf511d':f.includes('red-pillars')?'#9e3026':t.column
   pillar(m,px,z,1.08,4.03,w,mat,/round/.test(f))
   if(s.code==='A05')m.box(px,1.071,z,w+.07,.159,w+.07,'#242525')
   if(f.includes('double-stripe'))for(let dy of [1.71,2.63])m.box(px,dy,z,.71,.18,.71,'#666764')
  }else if(kind==='blue')pillar(m,px,z,1.08,3.66,w,'#21557c',false)
  else if(kind==='stone'&&s.code==='A05'){
   for(const j of [-1,0,1]){
    m.box(px,1.116,z+j*.82,w,.42,.811,j?'#d9dada':'#b52923')
    m.box(px,1.531,z+j*.82,w+.012,.018,.812,j?'#edefef':'#d93329')
   }
  }else if(kind==='stone'){
   m.box(px,1.45,z,w,.12,2.54,'#bdb7aa')
   for(let v of [1.32,3.08])m.box(px,1.08,v,.47,.37,.16,'#86837e')
  }else if(kind==='bench'){
   if(s.code==='A06'){
    for(let b of [-1,0,1]){
     m.box(px,1.15,z+.54*b,.51,.39,.53,'#c8cbc9')
     m.box(px,1.54,z+.54*b,.53,.019,.53,'#e1e2dc')
    }
    m.box(px,1.07,z,.37,.09,1.45,'#646264')
   }else if(s.code==='B22'){
    for(let b of [-1,0,1]){
     m.box(px,1.467,z+.52*b,.47,.093,.486,'#57636b')
     m.box(px+.211*side,1.52,z+.52*b,.069,.4,.486,'#647078')
    }
    m.box(px,1.34,z,.15,.13,1.51,'#606269')
    for(const k of [-.57,.57])m.box(px,1.07,z+k,.13,.32,.1,'#606269')
   }else bench(m,px,z,side,f.includes('sculpted'))
  }
  else if(kind==='person'||kind==='cat'){
   m.people.push(item)
   if(item.child)m.people.push(item.child)
  }
 }
 let ly=outside?4.66:4.12
 for(let a1 of (renewed?[]:/^A(?:1[5-9]|2[0-7])$/.test(s.code)?[]:jonio||shaft||arcade?[.53]:[.67,width-.82])){
  m.box(x(a1),ly,d/2,.29,.12,d,'#686664')
  m.flat(ly-.014,x(a1-.084),x(a1+.084),0,d,glow,1.18)
  m.side(x(a1-.15),ly,0,d,.059,'#fffce0')
  if(f.includes('spotlights'))for(let j=0;j<4;j++)m.box(x(a1),ly-.085,j*d/4+.2,.23,.091,.24,'#ffffee')
 }
 if(!renewed&&(f.includes('pipes')||f.includes('red-duct')))for(let j of [0,1])m.box(x(-.02-j*.15),4.32,d*.5,.092,.098,d,'#972c22')
 if(!renewed&&(gate||(index%4!==3&&index!==total-2&&(!b1||index%3===1)))){
  const mid=x(1.75),z=gate?.cross?d*.86:d*.54
  const [sgn,returnSign]=hangingSigns(t,gates,gate,index,side,other)
  for(let j of [-.78,.78])m.box(mid+j,3.82,z,.029,1.12,.03,'#59595b')
  m.box(mid,3.34,z,2.23,.56,.11,black)
  m.front(z-.061,3.36,mid-1.07,mid+1.07,.52,sgn,1.13)
  m.front(z+.061,3.36,mid+1.07,mid-1.07,.52,returnSign,1.13)
 }
 if(!outside&&!island&&(index==0||index==total-1)){
  let z=index===0?.025:d-.025
  m.front(z,1.06,edge,back,3.54,t.wall,.7)
  m.front(z-.047*(index==0?-1:1),1.1,x(1.02),x(1.89),2.18,'#434344')
  m.front(z-.051*(index==0?-1:1),2.16,x(1.17),x(1.76),.2,'#a62419')
  for(let n of [.15,1.2,width-.14])m.box(x(n),1.09,z,.065,1,.065,'#838684')
  for(let n of [1.54,2.06])m.box(center,n,z,width,.064,.064,'#838684')
 }
 if(index==total-1&&!other){m.front(d-.6,1.17,x(.84)-.21,x(.84)+.21,.48,a.stop);m.box(x(.84),1.06,d-.58,.046,.68,.054,black)}
}
function station(m,r,s,a,t,d,i){
 let side=s.side,other=s.layout=='side'||s.layout=='island',gap=r.separation(s.s)
 const split=s.layout==='split'
 let f=s.features.join(' '),outside=/surface|viaduct/.test(f)
 platform(m,s,a,t,side,0,d,i,false,r)
 if(other||split)platform(m,s,a,t,-side,gap,d,i,true,r)
 let w=other?gap/2+(/wide/.test(f)?8.3:6.65):4.5,c=other?gap/2:side*1.54
 if(other&&!outside&&s.layout=='side'&&/center-columns|dark-piers|centre-pillars|square-columns|square-pillars|transverse-beams/.test(f)&&s.code!=='B101'){
  for(let k of [1.5,d*.65]){
   m.box(gap/2,-.25,k,.52,5.51,.64,s.code==='A06'?'#b0b4b6':t.column,.78)
   m.box(gap/2,4.31,k,1.04,.62,.94,s.column,.71)
  }
  m.box(gap/2,4.72,d*.5,.96,.53,d,s.column,.7)
 }
 if(s.code=='B12'||s.code=='B13'||s.code=='B11'){
  for(let j of [-1,1]){
   let u=c+j*3.59
   for(let h of [4.51,4.75,5.08])m.box(u,h,d*.5,.043,.036,d,'#24272d')
   for(let z of [1.34,d*.71])m.box(u,4.51,z,.034,2.89,.034,black)
   m.box(u,4.48,d*.5,.31,.14,d,'#28282d')
   m.flat(4.461,u-.14,u+.14,0,d,'#fffada',1.18)
  }
 }
 if(!other||s.layout=='island'){
  let wall=(x,sign)=>{
   let type=s.code.length===4?a.stone:/red-tunnel/.test(f)?'#88382b':/green-tunnel/.test(f)?'#73977d':/black-tunnel/.test(f)?a.black:/corrugated|segmented/.test(f)?a.steel:t.wall
   if(s.roof=='barrel'||s.roof=='vault'){
    for(let j=0;j<12;j++){
     let u=j/12,v=(j+1)/12
     let pt=(t,z)=>[x-sign*.19+sign*2.85*(t-.5)**2,t*4.76-.34,z]
     m.quad(pt(u,0),pt(u,d),pt(v,d),pt(v,0),type,.64+.19*u,2,1)
    }
   }else{
    m.side(x,-.38,0,d,4.84,type,.71,2,1)
    if(s.layout==='island')m.side(x,4.46,0,d,.67,t.ceil,.72,2,.25)
   }
   let h=/thin-band|white-stripe/.test(f)?.32:.46
   if(s.code.length!==4)m.side(x+sign*.043,2.5,0,d,h,/white-stripe/.test(f)?'#e5e3d9':s.band,.9)
   if(s.code.length!==4)m.side(x+sign*.068,2.49,d*.5-sign*2,d*.5+sign*2,h+.03,t.plaque,1.07)
   if(s.layout==='island'&&i%2===0){
    const y=1.28,z=1.45
    m.side(x+sign*.17,y,z-sign*1.12,z+sign*1.12,1.435,poster(s,r.reverse?r.half/5-1-i:i,(sign===side)!==r.reverse))
   }
   for(let j=0;j<3;j++)m.box(x+sign*.085,.15+j*.17,d*.5,.07,.07,d,'#282630')
  }
  wall(-2.31*side,side)
  if(other||split)wall(gap+2.31*side,-side)
 }
 if(s.roof=='barrel'||s.roof=='vault'){
  tube(m,c,4.2,other?3.56:2.08,w,d,t.ceil,other?1.21:1.03)
  if(split)tube(m,gap-c,4.2,2.08,w,d,t.ceil,1.03)
  if(other)for(let x of [-1.22,gap+1.22]){
   m.box(x,4.61,d/2,.21,.08,d,'#fffae3',1.23)
   m.box(x,4.76,d/2,.3,.11,d,roof)
   m.box(x,4.82,.35,.032,2.55,.032,black)
  }
 }else if(s.layout==='island'&&s.gates.some(g=>g.i===i)){
  m.flat(5.13,c-w,c-1.6,0,d,t.ceil,.76)
  m.flat(5.13,c+1.6,c+w,0,d,t.ceil,.76)
 }else if(!outside){
  m.flat(5.13,c-w,c+w,0,d,t.ceil,.76,2,2)
  for(let z of [1.15,d*.6])m.box(c,4.74,z,w*2,.4,.32,s.ceiling,.87)
  if(split){
   m.flat(5.13,gap-c-w,gap-c+w,0,d,t.ceil,.76,2,2)
   for(let z of [1.15,d*.6])m.box(gap-c,4.74,z,w*2,.4,.32,s.ceiling,.87)
  }
 }
 if(outside){
  if(/triangular-ribs/.test(f))for(let b of [-1,1]){
   let x=b==-1?-1.4:gap+1.4
   for(let j of [1.7,6.6])m.quad([x,4.93,j],[x+5*b,4.93,j],[x+4.3*b,4.03,j],[x+3.6*b,4.03,j],'#c4bcb1',.84)
  }
  if(/skylights/.test(f))for(let j=0;j<3;j++)m.box(c,4.87,(j+.25)*d/3,w*2,.54,1.02,'#c7c4be')
  const bay=r.reverse?14-i:i
  if(s.code==='B19'&&(bay===1||bay===13))overpass(m,r,a,c,d,true)
  if(s.code==='B15'&&bay===13)overpass(m,r,a,c,d,false)
  if(/^B1[5-9]$/.test(s.code))for(const x of [0,gap]){
   for(const u of [-.045,.045])m.box(x+u,4.07,5,.022,.023,10,'#393939')
   m.box(x,4.62,5,.024,.024,10,'#57504c')
   m.box(x,4.09,2.12,.017,.54,.017,'#4e4b46')
   if(bay%2===0){
    m.box(x,4.58,2.12,3.13,.052,.04,'#3b3e40')
    for(let b of [-1,1])m.box(x+1.26*b,4.6,2.12,.053,.37,.056,'#494c4a')
   }
  }
 }
}

function rail(m,a,start,end,d,l,extra=false){
 let interp=(x,z)=>mix(start,end,z/d)+x
 function strip(x,w,y,mat,light=1,n=1){
  m.quad([end+x-w/2,y,d],[end+x+w/2,y,d],[start+x+w/2,y,0],[start+x-w/2,y,0],mat,l*light,1,n)
 }
 strip(0,3.8,-.275,a.bed,.75,3)
 if(!extra){
  let count=Math.max(1,Math.round(d/.665))
  for(let i=0;i<count;i++){
   let z=d*(i+.48)/count,x=interp(0,z)
   m.flat(-.161,x-1.22,x+1.22,z-.12,z+.12,a.sleeper,.79*l)
   m.front(z-.12,-.23,x-1.22,x+1.22,.07,'#3b3a36',l)
   for(let b of [-1,1])m.flat(-.14,x+b*.718-.136,x+b*.718+.136,z-.108,z+.1,'#686065',l)
  }
 }
 for(let b of [-1,1]){
  let x=b*.718;strip(x,.154,-.118,'#514441');strip(x,.079,.003,'#c7c9c8',1.22);strip(x+b*.024,.017,.007,'#feffff')
  m.quad([start+x,0,0],[end+x,0,d],[end+x,-.145,d],[start+x,-.145,0],'#645455',l)
 }
 strip(0,.026,4.145,'#26262b');strip(0,.014,4.35,'#45414a')
 m.front(.25,4.143,start-.014,start+.014,.21,black)
}
function signal(m,x,z,stop){
 m.box(x,.02,z,.095,1.81,.095,'#777375')
 m.box(x,1.79,z,.34,.86,.27,'#131318')
 for(let j=0;j<3;j++){
  let col=stop?j==0?'#ff3321':black:j==2?'#66ff9c':black
  m.box(x,2.426-j*.25,z-.156,.161,.156,.06,col,1.4)
 }
}
// The return lining, sleepers and rails all follow the changing track spacing.
const closeWidth=2.03
function returnTunnel(m,a,r,s,end,d,depth,boreWidth,portal){
 const frame=m.transform,startX=r.separation(s),endX=r.separation(end)
 m.transform=(x,y,z)=>frame(x+mix(startX,endX,z/d),y,z)
 const light=.63*(1-clamp(depth/65))**2+.038
 rail(m,a,0,0,d,light)
 m.flat(-.31,-boreWidth,boreWidth,0,d,black,light)
 const spring=boreWidth===closeWidth?3.32:3.12
 tube(m,0,spring,4.89-spring,boreWidth,d,a.lining,light,0,Math.PI,12,portal)
 for(const side of [-1,1]){
  const x=side*boreWidth
  m.side(x,-.31,0,d,spring+.31,a.tunnel,light,2,1)
  m.box(x-side*.16,-.3,d/2,.32,.7,d,'#434042',light)
  for(const y of [1.08,1.22,2.65])m.box(x-side*.08,y,d/2,.08,.08,d,'#252328',light)
 }
 if(depth+d>=returnBoreLength){
  const farEnd=end>r.closest(end).s?d:0
  m.front(farEnd,-.31,-boreWidth,boreWidth,5.24,'#030406')
 }
 m.transform=frame
}
function tunnel(m,a,d,i,r,s,both,boreWidth,portal){
 // At a narrow pair of portals leave a pier between the two arches.
 // Ease the inner lining and its fittings out as the tracks diverge.
 const frame=m.transform
 if(boreWidth===closeWidth){
  const width=at=>Math.min(2.64,r.separation(at)-4.25+closeWidth)
  const start=width(s-d/2),end=width(s+d/2)
  m.transform=(x,y,z)=>frame(x<=1.5?x:mix(1.5,mix(start,end,z/d),(x-1.5)/(2.64-1.5)),y,z)
 }
 let high=i%3==1,bright=high?.64:.42
 let lo=-2.56,hi=both?6.85:2.56
 m.flat(-.31,lo,hi,0,d,'#191a1c')
 if(!both){
  tube(m,0,1.8,3.25,2.64,d,a.lining,bright,-.9,Math.PI+.9,13,portal)
  if(i%2==0){
   for(let j=0;j<12;j++){
    let p=t=>[2.585*Math.cos(t),1.8+3.19*Math.sin(t)]
    let [x,y]=p(j*.35-.55),[b,c]=p((j+1)*.35-.55)
    m.quad([x,y,.2],[x,y,.36],[b,c,.36],[b,c,.2],'#262429')
   }
  }
 }else{
  m.flat(4.93,lo,hi,0,d,a.tunnel,.39,3,2)
  m.box(2.12,4.58,d/2,9.44,.34,.28,'#242528')
  if(i%3==1)m.box(2.12,-.24,d*.56,.35,5,.47,'#303034')
 }
 for(let [x,b] of [[lo,1],[hi,-1]]){
  if(both)m.side(x,-.35,0,d,5.3,a.tunnel,bright,2,1)
  m.box(x+.26*b,-.3,d/2,.83,.73,d,'#434042',bright)
  for(let j=0;j<6;j++){
   let off=j<4?j*.135:1.55+(j-4)*.19
   m.box(x+b*.28,1.06+off,d/2,.077,.075,d,j==4?'#702719':'#15151b')
  }
  for(let u of [.31,.81])m.box(x+.245*b,.82,u*d,.071,2.23,.11,'#48484c')
  if((i%3==1&&b==1)||(i%3==2&&b==-1)){
   m.box(x+b*.38,2,d*.5,.1,.18,1.33,'#fdf8e3',1.23)
   m.box(x+b*.28,1.66,d*.5,.086,.2,.29,'#16885a')
   m.flat(.446,x,x+b*.62,d*.35,d*.65,'#60594d')
  }
  if(i%5==1)m.box(x+b*.46,.47,d*.25,.22,.94,.61,'#5e605c')
 }
 if(i%11==3)signal(m,boreWidth?-1.88:-1.7,d*.45,false)
 if(s>r.buffers&&s-r.buffers<d){
  signal(m,-1.48,d*.56,true)
  m.front(d-.22,-.3,-3,2.7,5.65,a.black,.56)
  m.box(0,.24,d*.48,2.7,.32,.5,'#be4d2e')
 }
 m.transform=frame
}
function landscape(m,a,d,i,r,s,st,seed){
 let bridge=r.line=='A',viaduct=r.original(s)<1360,parallel=!bridge&&r.original(s)>10800&&r.original(s)<16050
 // A below-grade stair needs an opening through the terrain on its own side.
 const stair=st&&(st.gates.some(e=>e.i===i&&e.rise<0)||st.farGates.some(e=>e.i===i&&e.rise<0))
 const ground=bridge||viaduct?'#538384':'#77775c'
 if(stair){
  m.flat(-.34,-st.back,r.separation(s)+st.back,0,d,ground)
  for(const b of [-1,1]){
   const start=b===1?r.separation(s)+st.back:-st.back
   for(const v of [0,7])m.flat(-.34,start,start+b*15,v,v+3,ground)
   m.flat(-.34,start+b*15,b*70,0,d,ground)
  }
 }else m.flat(-.34,-70,70,0,d,ground)
 if(!bridge&&r.original(s)>18235){
  // The tail tracks are in an open cutting after the covered terminus.
  const outer=r.reverse?-1:1,base=outer>0?4.25:0
  rail(m,a,base+4.25*outer,base+4.25*outer,d,.93,true)
  m.flat(15,-60,60,0,d,'#b3d4e5')
  for(const x of [-10.3,14.55]){
   m.side(x,-.3,0,d,5.48,a.stone,.86,3,1)
   m.box(x,5.18,d*.5,.34,.19,d,'#777366')
  }
 }
 for(let b of [-1,1]){
  let x=b<0?-2.4:6.62
  if(parallel&&(b==1)!==r.reverse){
   // Leave the platform and the exit footprint clear at the shared stops.
   const offset=z=>{
    const near=r.closest(z),shared=near.code==='B17'||near.code==='B19'
    return x+b*(shared?11.8:18)*clamp((r.half+200-Math.abs(z-near.s))/190)
   }
   const start=offset(s-d/2),end=offset(s+d/2)
   for(const track of [2.6,6.85])rail(m,a,start+track*b,end+track*b,d,.92,true)
   if(st&&(st.code==='B17'||st.code==='B19')){
    const base=(start+end)/2,from=(b>0?r.separation(s):0)+b*st.back,to=base+b*1.08
    const gate=(r.reverse?st.gates:st.farGates).find(e=>e.i===i)
    // The central platform continues towards Metromare. Leave openings
    // above stairs and subways rather than drawing a floor across them.
    const add=(l,h)=>m.flat(1.069,from,to,l,h,a.stone)
    if(!gate)add(0,d)
    else {add(0,5-gate.span*.5);add(5+gate.span*.5,d)}
    m.flat(4.94,from,to,0,d,'#bab5a7')
    m.side(to,-.28,0,d,1.35,a.black)
    m.flat(1.076,to-b*.46,to,0,d,'#f1eada')
    sharedPlatform(m,a,st,b,base,d)
   }
   x=(start+end)/2+b*9
  }
  if(bridge){
   m.flat(-.16,x,x+9*b,0,d,'#555a60')
   m.flat(-.14,x+4.5*b,x+4.6*b,.42,d*.64,'#ddd8ca')
   if(i%3==0){
    let xx=x+b*2.7;m.box(xx,0,5,1.81,.85,4,g(i+7,['#b1b8c2','#eeebde','#95322b']))
    m.box(xx,.85,5,1.6,.6,2.44,'#364755')
   }
  }
  if(!st&&r.original(s)<18235){
   m.box(x,-.27,d/2,.23,.69,d,'#9b948b')
   for(let j=0;j<3;j++)m.box(x,.53+j*.25,d*.5,.05,.052,d,'#5e6668')
   for(let j of [.1,.5,.9])m.box(x,.34,d*j,.064,.84,.061,'#5e6668')
   if(i%2==0){
    m.box(x,0,d*.42,.14,5.85,.13,'#484e50')
    m.box(x-1.22*b,4.46,d*.42,2.61,.086,.09,'#484e50')
   }
  }
  const u=rand(seed+b*87)
  if(!bridge||i<2||i>11){
   let off=x+b*(st?32:8)+b*(bridge?11:0)
   if(u>.32||st)m.front(d*.88,-1,off-5.62,off+5.62,11+u*5,g(i,a.tree))
   if(u<.55)m.side(off,-1,0,d,13,g(i+4,a.tree))
  }
  if(i%2===0&&(!bridge||i%4==0)){
   let tx=x+b*((st?42:20)+rand(i+9)*19)+(bridge?30*b:0),h=10+rand(seed+2)*16
   m.box(tx,-.88,d*.48,13,h,14,g(i+34,a.block),1.01)
   m.box(tx,h-.92,d*.48,13.4,.32,14.4,'#ad7458')
   m.box(tx,h-.57,d*.3,3,1.44,4,'#dfcdb5')
  }
 }
}
function portal(m,z,full){
 m.front(z,4.88,-41,41,2.93,'#686962',.89)
 for(let x=-32;x<30;x+=4)m.box(x,7.77,z,.085,1.29,.085,'#535459')
 for(let y of [7.64,8.48,9.01])m.box(0,y,z,82,.095,.15,'#34393b')
 m.box(0,7.45,z,82,.27,.25,'#abaa9d')
 for(let x of [-2.7,full?6.96:2.72])m.box(x,-.3,z,.43,5.25,.38,'#96938e')
 m.box(2.1,4.87,z,9.94,.27,.53,'#95938d')
 m.front(z,-.42,-43,-2.5,5.3,'#696a66')
 m.front(z,-.42,full?6.76:2.52,43,5.3,'#696a66')
}
export class World{
 constructor(route){
  this.r=route;this.a=common(route.diagram);this.cache=new Map();this.trim=new Map();this.sections=[]
  let b=route.boundaries
  for(let k=1;k<b.length;k++){
   let begin=b[k-1],len=b[k]-begin
   let count=Math.max(1,Math.round(len/10))
   for(let j=0;j<count;j++){
    let s=begin+j*len/count,end=begin+(j+1)*len/count,mid=(s+end)/2
    let close=route.closest(mid),stop=Math.abs(close.s-mid)<=route.half?close:null
    this.sections.push({s,end,mid,stop,i:j,len:end-s})
   }
  }
 }
 build({s,end,mid,i,stop:st,len:d}){
  let r=this.r,a=this.a,open=r.open(mid)
  let m=new Mesh((x,y,z)=>{let p=r.pos(s+z,x,y);return [p.x,p.y,p.z]})
  m.people=[];m.flights=[];let lit=st?1:open?1.12:i%3===1?.79:.59
  m.flat(-.325,-2.72,st?.layout==='island'?r.separation(st.s)+2.72:7.44,0,d,black)
  rail(m,a,0,0,d,lit)
  const prev=st||r.closest(mid),offset=Math.abs(mid-prev.s)-r.half
  const bore=!st&&r.returnBore(mid,prev)
  const boreWidth=bore?(prev.layout==='island'?2.25:closeWidth):0
  const arch=bore&&offset<d*.65?{z:mid>prev.s?0:d,wall:a.tunnel}:null
  const double=st?['side','island','split'].includes(st.layout):!bore&&!r.single(mid)&&r.separation(mid)<5.4
  if(double)rail(m,a,r.separation(s),r.separation(end),d,lit)
  if(open)landscape(m,a,d,i,r,mid,st,Math.round(mid)+711)
  if(st){
   let t=this.trim.get(st.code)
   if(!t){
    t=finishes(st,r)
    this.trim.set(st.code,t)
   }
   station(m,r,st,a,t,d,i)
  }else if(!open)tunnel(m,a,d,i,r,mid,double,boreWidth,arch)
  if(!open&&!st){
   const mouth=(at,z)=>r.original(at)===14162?marconiPortal(m,a,z):portal(m,z,double)
   if(r.open(s-.5))mouth(s,.01)
   if(r.open(end+.5))mouth(end,d-.01)
   if(bore&&offset<returnBoreLength)returnTunnel(m,a,r,s,end,d,offset,boreWidth,arch)
   if(offset<d*.65){
    const inset=bore?0:.005,z=mid>prev.s?inset:d-inset
    const split=prev.layout==='split',gap=r.separation(prev.s),extent=Math.max(16,gap+3)
    m.front(z,4.95,-12,extent,6,a.tunnel,.73,5,2)
    m.front(z,-.3,-9,-2.53,5.26,a.tunnel,.57,2,2)
    const right=bore?gap-boreWidth:split?gap-2.53:17
    const left=double?6.82:boreWidth===closeWidth?closeWidth-.02:2.53
    m.front(z,-.3,left,right,5.26,a.tunnel,.57,3,2)
    if(bore)m.front(z,-.3,gap+boreWidth,extent,5.26,a.tunnel,.57)
    if(split){
     // Recess the black end behind the mouth so a car can roll out of sight.
     rail(m,a,gap,gap,d,.36)
     m.front(d-z,-.3,gap-2.6,gap+2.6,5.3,'#0e1014')
     for(const b of [-1,1])m.side(gap+b*2.52,-.3,0,d,5.3,a.tunnel,.41)
    }
   }
  }
  if(!st&&Math.abs(mid-r.closest(mid).s)<r.half+10)signal(m,-1.73,d*.7,mid>r.len)
  return m.seal()
 }
 // A link to a diagram places the passenger in front of an actual panel.
 // Skip occupied spots, and retain the normal start if none is clear.
 faceStrip(game){
  const {at,walker}=game
  const bays=this.sections.filter(k=>k.stop===at).sort((a,b)=>Math.abs(a.mid-at.s)-Math.abs(b.mid-at.s))
  for(const k of bays){
   const mesh=this.build(k)
   this.cache.set(k,mesh)
   if(!mesh.strip)continue
   const panel=mesh.strip,z=k.s-at.s+panel.z,distance=2.07
   const x=panel.x-at.side*distance
   if(walker.blocks.some(b=>Math.abs(b.x-x)<b.w/2+.38&&Math.abs(b.z-z)<b.depth/2+.48))continue
   if(mesh.people.some(p=>!p.seated&&Math.abs(p.z-panel.z)<1.12))continue
   walker.x=x;walker.z=z;walker.bearing=at.side*Math.PI/2
   game.tilt=.074+Math.atan2(panel.y-2.58,distance)
   game.zoom=clamp(.87*distance/panel.w/Math.min(.864,.82*innerHeight/innerWidth),.64,1.28)
   return
  }
 }
 render(renderer,s,seconds=0,player=null){
  renderer.sawCat=false
  let used=new Map()
  for(let k of this.sections){
   let delta=Math.abs(k.mid-s)
   if(delta>222){if(delta>245)this.cache.delete(k);continue}
   if(k.stop)used.set(k.stop.code,k.stop)
   let p=this.r.pos(k.mid,2,2.5)
   let vis=(p.x-renderer.cam.x)*renderer.sa+(p.z-renderer.cam.z)*renderer.ca
   const open=this.r.open(k.mid)
   if(vis<(open?-49:k.stop?-34:-13))continue
   if(delta>185&&!k.stop&&!open&&Math.abs(renderer.cam.pitch)<.5)continue
   let m=this.cache.get(k)
   if(!m){m=this.build(k);this.cache.set(k,m)}
   renderer.draw(m)
   for(const flight of m.flights)drawEscalator(renderer,flight,seconds)
   if(delta<76)for(const person of m.people){
    const {x,z,k:seed,yaw,seated}=person
    let loc=this.r.pos(k.s+z,x,person.y??1.083)
    loc.yaw+=yaw
    if(person.kind==='cat'){
     loc.s=k.s+z
     const near=player?.onPlatform&&player.stop===k.stop&&x*k.stop.side>0
     drawCat(renderer,loc,person,near?player:null)
    }else drawPassenger(renderer,loc,seed,seated,.98,person)
   }
  }
  // A pedestrian can cross multiple ten-metre mesh sections. Draw them
  // once per platform, including where the next section is an exit.
  for(const stop of used.values()){
   if(Math.abs(stop.s-s)>136)continue
   const near=player?.onPlatform&&player.stop===stop?player:null
   for(const other of stop.layout==='stacked'?[false]:[false,true]){
    const {walkers}=platformLayout(this.r,stop,other)
    moveWalkers(walkers,renderer.peopleTime||0,near)
    for(const adult of walkers)for(let p=adult;p;p=p.child){
     if(Math.abs(stop.s+p.z-s)>=76)continue
     const loc=this.r.pos(stop.s+p.z,p.x,1.083)
     loc.yaw+=p.yaw
     drawPassenger(renderer,loc,p.k,false,.98,p)
    }
   }
  }
  for(let k of this.trim.keys())if(!used.has(k))this.trim.delete(k)
 }
}
