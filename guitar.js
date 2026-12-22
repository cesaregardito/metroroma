import {rand,texture} from './engine.js?v=pulizia'

// Local metres. Origin at the sound hole, strings along +X, soundboard at Z=0.
const half=[
 [-.35,0],
 [-.35,.116,-.298,.19,-.186,.19],
 [-.104,.19,-.089,.112,-.031,.112],
 [.005,.112,.014,.14,.059,.14],
 [.124,.14,.15,.087,.15,0]
]
// The painted binding and the solid sides follow the same cubic curves.
const outline=[]
for(let i=1;i<half.length;i++){
 const [x,y]=half[i-1].slice(-2),[ax,ay,bx,by,cx,cy]=half[i]
 for(let j=0;j<9;j++){
  const t=j/9,s=1-t,point=(p,a,b,c)=>s**3*p+3*s*s*t*a+3*s*t*t*b+t**3*c
  outline.push([point(x,ax,bx,cx),point(y,ay,by,cy)])
 }
}
outline.push([.15,0],...outline.slice(1).reverse().map(([x,y])=>[x,-y]))
const boardWidth=x=>.0227+.0205*(.44-x)
const fret=n=>.645*Math.pow(2,-n/12)-.205

function perimeter(c){
 c.beginPath()
 for(const [x,y] of outline)c.lineTo(x,y)
 c.closePath()
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function stroke(c,width,color){
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function panel(c,w,h,top){
 c.scale(w/.51,-h/.39);c.translate(.355,-.195)
 perimeter(c);c.clip()
 const g=c.createRadialGradient(-.088,.025,.02,-.096,0,.26)
 const palette=top?['#ffda8b','#efac56','#b45924','#632718']:['#9b5531','#7f3822','#521e16','#2d1414']
 ;[0,.62,.86,1].forEach((v,i)=>g.addColorStop(v,palette[i]))
 c.fillStyle=g;c.fillRect(-.355,-.195,.51,.39)
 for(let i=0;i<380;i++){
  const y=rand(i)*.39-.195,dy=rand(i+177)*.006-.003
  c.beginPath();c.moveTo(-.36,y);c.quadraticCurveTo(-.041,y+dy,.16,y+dy*.43)
  stroke(c,.0003+.00095*rand(i+624),i%4?'#5e1e071c':'#ffe79630')
 }
 c.fillStyle=top?'#753d172a':'#eebb82';c.fillRect(-.35,-.00066,.5,.00132)
 perimeter(c)
 stroke(c,.012,'#401811');stroke(c,.008,'#fff0c1');stroke(c,.0032,'#633319')
 if(!top)return
 // Tortoiseshell pickguard below the treble strings.
 c.beginPath();c.moveTo(.045,-.046)
 c.bezierCurveTo(.006,-.075,-.04,-.087,-.117,-.076)
 c.bezierCurveTo(-.14,-.066,-.118,-.018,-.066,-.022)
 c.quadraticCurveTo(-.023,-.082,.04,-.046)
 c.closePath();c.fillStyle='#55221b';c.fill()
 c.save();c.clip()
 for(let i=0;i<130;i++)dot(c,.043-rand(2*i)*.174,-.017-rand(2*i+1)*.067,.0005+.006*rand(i+14),i%2?'#260f1666':'#c4572f44')
 c.restore()
 // Concentric marquetry around a real opening into the dark box.
 for(const [r,col] of [[.062,'#60351d'],[.0606,'#ffe9b0'],[.059,'#281513'],[.053,'#fae3aa'],[.0516,'#311818'],[.0504,'#e6913b']])dot(c,0,0,r,col)
 for(let i=0;i<80;i++){
  const a=i*Math.PI/40
  dot(c,.056*Math.cos(a),.056*Math.sin(a),.00155,i%2?'#eece83':'#cf5a34')
 }
 c.globalCompositeOperation='destination-out';dot(c,0,0,.047,'#000')
}
function fretboard(c,w,h){
 // Coordinates run from bridge end to nut. Correct for the narrowing width
 // of the board using a local scale at each inlay.
 c.scale(w/.385,-h/2);c.translate(-.055,-1)
 c.fillStyle='#38201b';c.fillRect(.055,-1,.385,2)
 for(let i=0;i<76;i++){
  c.fillStyle=i%3?'#1e0e0d70':'#b37b5e33'
  c.fillRect(.055,rand(i)*2-1,.385,.026)
 }
 for(let i=1;i<=15;i++){
  const x=fret(i)
  c.fillStyle='#150e0b';c.fillRect(x-.002,-1,.0036,2)
  c.fillStyle='#d5ccad';c.fillRect(x-.0009,-1,.00185,2)
  if(![3,5,7,9,12,15].includes(i))continue
  const mid=(fret(i-1)+x)/2
  c.save();c.scale(1,1/boardWidth(mid))
  for(const y of i===12?[-.011,.011]:[0])dot(c,mid,y,.00325,'#ede5c9')
  c.restore()
 }
 for(const y of [-1,.96]){
  c.fillStyle='#e7c796';c.fillRect(.055,y,.385,.04)
 }
}

let paint
function finish(){
 return paint??={
  top:texture(1024,1024,(c,w,h)=>panel(c,w,h,true)),
  back:texture(512,512,(c,w,h)=>panel(c,w,h,false)),
  board:texture(1024,128,fretboard)
 }
}
const ivory='#f7e6bd',dark='#381d19',wood='#783824',gold='#d8a455'
function wire(m,x1,y1,z1,x2,y2,z2,width,color){
 const t=width*.5
 m.quad([x1,y1+t,z1],[x2,y2+t,z2],[x2,y2-t,z2],[x1,y1-t,z1],color)
}
function instrument(m){
 const t=finish()
 m.front(0,-.195,-.355,.155,.39,t.top)
 m.front(-.094,-.195,-.355,.155,.39,t.back)
 for(let i=0;i<outline.length;i++){
  const [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
  const strip=(a,b,col)=>m.quad([x,y,a],[u,v,a],[u,v,b],[x,y,b],col,.82+.26*(u-x)/Math.hypot(u-x,v-y))
  strip(0,-.003,ivory);strip(-.003,-.091,wood);strip(-.091,-.094,ivory)
 }
 const ring=(i,z)=>[.047*Math.cos(i*Math.PI/16),.047*Math.sin(i*Math.PI/16),z]
 for(let i=0;i<32;i++)m.quad(ring(i,0),ring(i+1,0),ring(i+1,-.068),ring(i,-.068),'#24100c',.84+.4*Math.sin(i*Math.PI/16))
 m.front(-.068,-.049,-.049,.049,.098,'#130d10')

 // Mahogany neck and heel, ebony fingerboard and compensated bone saddle.
 m.box(.17,-.029,-.035,.051,.058,.056,wood)
 m.box(.191,-.025,-.022,.043,.05,.033,wood)
 const profile=(x,i)=>[x,boardWidth(x)*Math.cos(i*Math.PI/8),-.0006-.023*Math.sin(i*Math.PI/8)]
 for(let i=0;i<8;i++)m.quad(profile(.137,i),profile(.44,i),profile(.44,i+1),profile(.137,i+1),wood,1.08-.057*i)
 m.quad([.055,.0306,.002],[.44,.0227,.002],[.44,-.0227,.002],[.055,-.0306,.002],t.board)
 m.box(.44,-.023,0,.005,.046,.008,ivory)
 m.box(-.212,-.073,.001,.025,.146,.0026,dark)
 m.box(-.211,-.04,.0015,.038,.08,.003,dark)
 m.quad([-.208,.032,.004],[-.204,.032,.004],[-.202,-.032,.004],[-.206,-.032,.004],ivory)

 // Back-angled headstock, six tuning machines, and a pearl diamond.
 const level=x=>-.001-(x-.44)*.17
 const head=[[.44,.0227],[.468,.034],[.591,.0375],[.605,.026]]
 for(let i=1;i<head.length;i++){
  const [x,y]=head[i-1],[u,v]=head[i]
  for(const d of [0,-.016])m.quad([x,y,level(x)+d],[u,v,level(u)+d],[u,-v,level(u)+d],[x,-y,level(x)+d],d?wood:dark)
  for(const s of [-1,1])m.quad([x,s*y,level(x)],[u,s*v,level(u)],[u,s*v,level(u)-.016],[x,s*y,level(x)-.016],wood)
 }
 m.side(.605,-.026,level(.605)-.016,level(.605),.052,wood)
 m.quad([.507,0,level(.507)+.001],[.533,.006,level(.533)+.001],[.559,0,level(.559)+.001],[.533,-.006,level(.533)+.001],ivory)
 for(let i=0;i<6;i++){
  const s=i<3?-1:1,n=i<3?i:5-i
  const x=.485+n*.044,y=s*(.0205+n*.002),z=level(x),a=(i-2.5)*.011,b=(i-2.5)*.0071
  m.box(x,y-.005,z-.005,.01,.01,.021,gold)
  m.box(x,s*.037-.008,z-.009,.005,.016,.005,gold)
  m.box(x,s*.047-.007,z-.009,.017,.014,.01,ivory)
  m.box(-.22,a-.002,.004,.004,.004,.002,ivory)
  const color=i<3?'#ece7db':'#e4be6c',width=.00077+.00015*i
  wire(m,-.22,a,.005,.44,b,.005,width,color)
  wire(m,.44,b,.005,x,y,z+.004,width,color)
 }
}

export function guitar(m,toWorld){
 const previous=m.transform
 m.transform=toWorld
 try{instrument(m)}finally{m.transform=previous}
}
