import {texture,rand,clamp} from './engine.js'
const paint=(c,k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const circle=(c,k,x,y,r)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function gradient(c,w,h,...cols){
 let g=c.createLinearGradient(0,0,w,h)
 cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
}
function grain(c,w,h,n){
 let b=c.getImageData(0,0,w,h),a=b.data
 for(let i=0;i<a.length;i+=4){
  let x=n*(Math.random()+Math.random()-1);a[i]+=x;a[i+1]+=x;a[i+2]+=x
 }
 c.putImageData(b,0,0)
}
export function sign(title,bg='#1e222b',fg='#ffffff',size=80,led=false){
 return texture(512,128,(c,w,h)=>{
  paint(c,bg,0,0,w,h)
  paint(c,gradient(c,0,h,'#0006','#fffcdf15','#ffffff04','#0004'),0,0,w,h)
  if(led){c.shadowColor='#ff5a14';c.shadowBlur=14}
  c.fillStyle=fg;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle'
  c.fillText(title,256,69,470)
  if(led){c.shadowBlur=0;for(let i=1;i<128;i+=4)paint(c,'#19060088',0,i,w,1)}
  paint(c,'#ffffff27',0,2,w,2);paint(c,'#0005',0,h-4,w,4)
 })
}
function stone(base,columns,rows,speckle,shine=0){
 return texture(256,256,(c,w,h)=>{
  let cw=w/columns,rh=h/rows
  paint(c,base,0,0,w,h)
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
   let x=i*cw,y=j*rh
   paint(c,'rgba(0,0,0,'+rand(i+8*j)*.115+')',x,y,cw,rh)
   paint(c,'#15192155',x,y,1.3,rh);paint(c,'#0a11165a',x,y,cw,1.3)
   paint(c,'#fff2',x+1.5,y,1,rh);paint(c,'#fff2',x,y+1.5,cw,1)
  }
  if(shine){let g=c.createLinearGradient(0,0,w,0)
   ;['#100f1270','#fff3','#fff1','#ffffff08','#0000','#17182020','#13131375'].forEach((a,i)=>g.addColorStop(i/6,a));paint(c,g,0,0,w,h)
  }
  grain(c,w,h,speckle)
 })
}
// Light falling from the rows of fixtures, darker skirting and terrazzo joints.
function paving(s,f){
 let stud=/rubber|studded/.test(f),marble=/marble-paving/.test(f)
 let smooth=/granite|resin|double-tactile/.test(f),count=stud?12:smooth?5:8
 return texture(256,512,(c,w,h)=>{
  paint(c,s.floor,0,0,w,h)
  if(marble){
   for(let j=0;j<68;j++){
    c.strokeStyle=j%3?'#44352435':'#fff4d741'
    c.beginPath()
    let x=rand(j)*w,y=rand(j*12)*h;c.moveTo(x,y)
    for(let i=0;i<5;i++){x+=rand(j*4+i)*32-10;y+=rand(j*44+i)*30-15;c.lineTo(x,y)}
    c.stroke()
   }
  }else{
   let k=w/count
   for(let x=0;x<w-1;x+=k)for(let y=0;y<h-1;y+=k){
    paint(c,'rgba(0,0,0,'+rand(x*2.7+y)*.076+')',x,y,k,k)
    paint(c,'#22212848',x,y,.85,k);paint(c,'#201e2142',x,y,k,.85)
    if(!stud)paint(c,'#ffffee28',x,y+.93,k,1)
   }
  }
  if(stud)for(let x=3;x<w;x+=5)for(let y=3;y<h;y+=5){
   circle(c,'#13131b45',x,y,1.52);circle(c,'#efefed22',x+.3,y-.47,1.25)
  }
  grain(c,w,h,stud?14:smooth?13:22)
  let g=c.createLinearGradient(0,0,w,0)
  ;[[0,'#2c221d30'],[.067,'#ffffef17'],[.14,'#fffada44'],[.185,'#fffada19'],[.31,'#15141c18'],[.61,'#2119262c'],[.78,'#ffffec1c'],[.9,'#17101c30'],[1,'#130f1b9b']].forEach(([pos,col])=>g.addColorStop(pos,col))
  paint(c,g,0,0,w,h)
  let rg=c.createLinearGradient(0,0,0,h)
  ;['#16101720','#fffdf405','#15101a1e','#fffcee08','#16101720'].forEach((a,i)=>rg.addColorStop(i/4,a))
  paint(c,rg,0,0,w,h)
  if(/pillars|columns|mosaic/.test(f)&&!/center-columns|centre-pillars|dark-piers|navy-mosaic/.test(f)&&s.code!='B101'){
   let shade=c.createRadialGradient(191,97,5,191,97,51)
   shade.addColorStop(0,'#171319ac');shade.addColorStop(.52,'#1b11183a');shade.addColorStop(1,'#0e061400');paint(c,shade,0,0,w,h)
  }
 })
}
function arcade(){
 return texture(256,256,(c,w,h)=>{
  paint(c,'#14284a',0,0,w,h)
  function opening(r,k){
   c.fillStyle=k;c.beginPath();c.arc(128,136,r,Math.PI,Math.PI*2);c.lineTo(128+r,256);c.lineTo(128-r,256);c.closePath();c.fill()
  }
  opening(111,'#32466a');opening(108,'#081225');opening(100,gradient(c,0,h,'#030914','#131624','#201d1b'))
  paint(c,'#746652',28,229,200,28);paint(c,'#a89878',28,229,200,3)
  for(let a of [0,236])paint(c,'#85765c',a,216,20,40)
  grain(c,w,h,9)
 })
}
function arch(black){
 return texture(256,256,(c,w,h)=>{
  let shape=(x,t,k)=>{c.fillStyle=k;c.beginPath();c.moveTo(x,h);c.lineTo(x,110);if(t)c.arc(128,110,128-x,Math.PI,0);else{c.lineTo(x,28);c.lineTo(w-x,28)}
   c.lineTo(w-x,h);c.closePath();c.fill()}
  shape(20,black,black?'#302e2c':'#d0cfc5');shape(27,black,'#312e2d');shape(33,black,'#776e62');shape(41,black,'#aea794');shape(51,black,'#191a20')
  paint(c,'#eee4c3',61,110,134,3);paint(c,'#bf3716',60,128,136,18)
  for(let i=0;i<12;i++){
   paint(c,i%2?'#4c4542':'#938976',65-i*3,170+i*7,126+i*6,7)
   paint(c,'#ffffe488',65-i*3,170+i*7,126+i*6,1)
  }
  for(let x of [70,180])paint(c,'#c7c7c7',x,150,3,106)
 })
}
function mosaic(seed){
 return texture(256,256,(c,w,h)=>{
  for(let x=0;x<w;x+=5)for(let y=0;y<h;y+=5){
   let a=Math.sin(x*.035+seed+Math.cos(y*.055))*2+Math.cos(y*.025+seed)*2
   paint(c,['#38526b','#184873','#a64427','#e6a544','#d5d8c8','#69958b','#d16748','#664460','#e6e1d7'][clamp(Math.floor(4+a+rand(x+y*128)),0,8)],x,y,5,5)
   paint(c,'#28273944',x,y,1,5)
  }grain(c,w,h,34)
 })
}
function affiche(n){
 return texture(256,256,(c,w,h)=>{
  let [a,b,d,f,txt,sub]=[['#2b4240','#afdfd3','#faf3da','#e05f38','ESTATE','LUNGO IL TEVERE'],['#151e40','#354ca0','#e6d9cd','#ed714a','JAZZ','AUDITORIUM PARCO DELLA MUSICA'],['#a43526','#f99c5c','#751a18','#ffefbf','ROMA','MUSEI CAPITOLINI'],['#157177','#99dbce','#164862','#ffea95','OSTIA','IL MARE DI ROMA'],['#402065','#ae9bd1','#211240','#ffa354','CINEMA','FESTA DEL CINEMA DI ROMA']][n]
  paint(c,a,0,0,w,h);paint(c,b,9,9,238,238);circle(c,f,164,103,67)
  for(let i=0;i<6;i++)paint(c,i%2?a:d,10,140+i*9,237,10)
  for(let i=0;i<4;i++){paint(c,d,i*40+12,105-i*8,43,78+i*8);circle(c,b,i*40+32,135-i*8,13);paint(c,b,i*40+19,135-i*8,26,48+i*8)}
  paint(c,a,9,190,238,57)
  c.fillStyle=d;c.font='bold 47px Arial';c.fillText(txt,19,57,215)
  c.font='bold 12px Arial';c.fillStyle='#fffbec';c.fillText(sub,20,222,215)
  paint(c,gradient(c,0,h,'#fff4','#fff0','#0002'),0,0,w,h);grain(c,w,h,14)
 })
}
function pine(seed){
 return texture(256,256,(c,w,h)=>{
  c.strokeStyle='#49382c';c.lineWidth=7;c.beginPath();c.moveTo(130,256);c.lineTo(117,129);c.lineTo(121,66);c.stroke()
  for(let i=0;i<13;i++){
   c.lineWidth=3;c.beginPath();c.moveTo(118,138);c.lineTo(37+i*14,71);c.stroke()
  }
  for(let i=0;i<330;i++){
   let a=rand(seed+i*2),x=24+a*207,y=19+rand(i*3+seed)*72+Math.pow(a-.5,2)*101
   circle(c,['#1d4131','#2c5532','#3b6737','#5c7434','#566e31'][clamp(Math.floor((113-y)/23+rand(i)),0,4)],x,y,5+rand(i+seed)*15)
  }
 })
}
export function common(){
 let a={
  rail:stone('#a6a4a0',1,1,16,true),steel:stone('#999a95',12,1,18,true),
  sleeper:stone('#686361',2,1,29),bed:stone('#4b4746',2,2,70),lining:stone('#6e675e',5,2,30),
  orange:sign('USCITA   ↗','#101216','#ffe196',64),tunnel:stone('#514946',4,2,29),
  stone:stone('#c8b194',5,4,36),black:stone('#29282c',5,1,29),light:sign('','#fcffec'),sos:sign('SOS','#c92720'),
  posters:Array.from({length:5},(_,i)=>affiche(i)),tree:[pine(3),pine(12)],arcade:arcade(),arches:[arch(false),arch(true)],
  stop:sign('S','#0e1016','#f5eede',98),m:sign('M','#d82116','#ffffff',108),
  block:[],mosaic:[mosaic(0),mosaic(3),mosaic(6)],
  bump:texture(64,256,(c,w,h)=>{
   paint(c,'#e1ac30',0,0,w,h);for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){circle(c,'#76511a',x,y,5);circle(c,'#edc459',x-1,y-1,4)}
   grain(c,w,h,18)
  }),
  board:texture(512,128,(c,w,h)=>{
   paint(c,'#e5e3d6',0,0,w,h);paint(c,'#d33e16',26,58,453,9)
   for(let i=0;i<18;i++){circle(c,'#201e1c',29+i*26,63,7);circle(c,'#f8f6df',29+i*26,63,4)
    paint(c,'#1b2233',26+i*26,i%2?40:81,20,4)}
  })
 }
 for(let k of ['#df9f78','#e5c7a6','#d79062','#cfb393','#e7c591']){
  a.block.push(texture(256,256,(c,w,h)=>{
   paint(c,k,0,0,w,h)
   for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
    paint(c,'#342b30',x+16,y+11,31,42);paint(c,'#495657',x+17,y+14,28,37)
    paint(c,'#e6d4be',x+29,y+14,3,37);paint(c,'#d8c2a8',x+14,y+50,35,3)
    paint(c,'#453a36',x+16,y+11,31,3+rand(x+y)*30)
    paint(c,'#222e',x+9,y+52,46,2);paint(c,'#fff6',x+10,y+54,44,2)
   }grain(c,w,h,12)
  }))
 }
 return a
}
export function finishes(s,dest,line,origin){
 let f=s.features.join(' '),station=s.name.replace(' - ',' ').toUpperCase()
 let small=/thin-band|small-signs/.test(f),tile=/tiles|ceramic/.test(f)
 let bg=s.band
 if(s.code=='A15')station='S. GIOVANNI'
 return {
  exit:sign(({A12:'USCITA   ·   B',B11:'USCITA   ·   A',A15:'USCITA   ·   C',B13:'USCITA   ·   C',B08:'B   /   B1',A04:'USCITA   ·   FL3',B07:'USCITA   ·   FS',B15:'ROMA–LIDO',B19:'ROMA–LIDO'})[s.code]||'USCITA   ↗','#101216','#ffe196',64),
  returnDir:sign(origin.toUpperCase()+'    ›',line=='A'?'#cd491d':'#164b90','#ffffff',62),
  returnBoard:sign(origin.toUpperCase()+'   3 min','#101311','#ffbf44',52,true),
  name:sign(s.code=='A10'?'BARBERINI  ·  FONTANA DI TREVI':station,s.code=='A14'?'#f0ebdc':bg,s.code=='A14'?bg:'#ffffff',small?77:85),plaque:sign(station,s.name=='Manzoni'?'#f3efe2':bg,s.name=='Manzoni'?bg:'#ffffff',72),
  direction:sign(dest.toUpperCase()+'    ›',line=='A'?'#cd491d':'#164b90','#ffffff',62),
  display:sign(dest.toUpperCase()+'   1 min','#101311','#ffbf44',52,true),
  ceil:stone(s.ceiling,s.roof=='coffer'?4:12,s.roof=='coffer'?4:2,13),
  column:stone(s.column,2,tile?8:3,15,true),
  wall:stone(s.wall,tile?14:/ribbed/.test(f)?19:s.code=='B101'?3:6,tile?10:s.code=='B101'?2:4,s.code=='B101'?5:15,s.code!='B101'),
  ground:paving(s,f),
  trim:sign('',s.band),narrow:small
 }
}
export function fleet(line,dest,number){
 let b=line!='A',silver='#e0dfd8',stripe='#a61928'
 let end=sign(dest.toUpperCase(),'#170e0b','#ffb33a',78,true)
 let face=texture(512,512,(c,w,h)=>{
  paint(c,gradient(c,w,0,'#908a81','#e8e4dc','#c2beb6','#eeece3','#939288'),0,0,w,h)
  c.beginPath();c.roundRect(15,9,482,470,55);c.fillStyle='#0c1016';c.fill()
  c.drawImage(end.c,80,20,350,70)
  paint(c,gradient(c,90,320,'#333b44','#566672','#142531','#304452'),43,101,426,212)
  for(let i=0;i<5;i++)paint(c,'#a5e0ff35',108+i*40,116,3,112)
  paint(c,'#151b22',55,275,402,30)
  c.strokeStyle='#11151c';c.lineWidth=6;c.beginPath();c.moveTo(245,339);c.lineTo(438,237);c.lineTo(148,264);c.stroke()
  c.strokeStyle='#93c4d944';c.lineWidth=12;c.beginPath();c.moveTo(81,103);c.lineTo(231,313);c.stroke()
  for(let x of [58,454]){circle(c,'#25272a',x,418,32);circle(c,'#fff8dd',x,418,21);circle(c,'#ee280d',x<100?x+43:x-43,420,12)}
  c.fillStyle='#ee6027';c.font='bold italic 24px Arial';c.fillText('CAF',231,450)
  grain(c,w,h,5)
 })
 let door=texture(128,512,(c,w,h)=>{
  paint(c,gradient(c,w,0,'#59595d','#dfddd6','#eae9e1','#c4c6c3','#747477'),0,0,w,h)
  c.fillStyle='#0d171d';c.beginPath();c.roundRect(12,21,104,224,13);c.fill()
  paint(c,gradient(c,27,273,'#18262f','#314754','#536a72','#1a2e3c'),18,28,92,208)
  paint(c,'#89b2bb',20,39,85,5);paint(c,'#19242b',43,56,35,112);paint(c,'#c4cfd066',68,28,4,202)
  paint(c,stripe,0,264,w,55);paint(c,'#222',0,1,4,510);paint(c,'#222',124,1,4,510)
  grain(c,w,h,7)
 })
 let window=texture(512,512,(c,w,h)=>{
  paint(c,gradient(c,0,h,'#9b9d9c','#faf9f2','#d9d9d1','#f5f4ed','#9b9d9c'),0,0,w,h)
  c.fillStyle='#141b20';c.beginPath();c.roundRect(33,69,446,209,14);c.fill()
  paint(c,gradient(c,100,300,'#29414f','#374956','#60757b','#162a39'),42,76,428,194)
  paint(c,'#c4e3e1',45,93,422,7);paint(c,'#fffddd',45,94,422,3)
  for(let i=0;i<5;i++){
   paint(c,'#14283b',55+i*83,131,75,97);paint(c,'#b3c5bf',133+i*83,103,3,166)
   circle(c,'#222630',99+i*76,202+i%2*13,21);paint(c,'#262935',72+i*76,226,52,43)
  }
  paint(c,'#d0ecff2e',42,76,428,194)
  paint(c,stripe,0,297,w,49)
  c.font='bold 22px Arial';c.fillStyle='#fff4e9';c.fillText('ROMA',216,330)
  c.fillStyle='#353b42';c.font='18px Arial';c.fillText((b?'RB':'RA')+'-'+number+'.0',45,53)
  for(let x of [18,490])for(let i=0;i<11;i++)circle(c,'#5555',x,35+i*42,1.3)
  grain(c,w,h,7)
 })
 return {face,door,window,led:end,silver,stripe}
}
