import {appearance} from './profili.js?v=pulizia'
import {concertCar} from './carriage.js?v=pulizia'

// The same uniform draw controls the encounter and selects a place aboard.
export function roseDraw(random=Math.random){
 const n=3*random()
 return n<1?n:null
}

export function giveRoses(cars,choice){
 if(choice==null)return
 // Dress an existing standing adult after families and special riders are
 // settled. Avoid the end of the carriage reserved for the guitarist.
 const candidates=cars.flatMap((people,j)=>people.filter(p=>
  !p.seated&&!p.child&&!p.totti&&!(j===concertCar&&p.z<0)&&!appearance(p.k).female))
 if(!candidates.length)return
 const vendor=candidates[Math.floor(choice*candidates.length)]
 vendor.activity='roses'
 vendor.yaw=Math.sign(vendor.x)*(Math.PI/2-Math.sign(vendor.z)*.62)
 vendor.w=.78
 vendor.depth=.76
}

const greens=['#306641','#609649','#408454']
const petals=[
 ['#8e112d','#e2163d','#ff5560','#ae1233'],
 ['#dc3348','#ff6972','#ffaaa2','#df3a56'],
 ['#aa143a','#d71b4f','#ff6d8d','#9f1037']
]
const bunch=[[-.14,1.354,-.347],[-.217,1.318,-.32],[-.07,1.317,-.302],
 [-.15,1.304,-.252],[-.234,1.273,-.40],[-.137,1.277,-.436],[-.051,1.263,-.391]]

// A tilted cup with a folded rim and a second whorl winding inwards.
function bloom(m,[x,y,z],r,tilt,angle,colors){
 const a=Math.sin(tilt),b=Math.cos(tilt),c=Math.cos(angle),d=Math.sin(angle)
 function point(t,radius,h){
  const u=Math.cos(t)*r*radius,v=Math.sin(t)*r*radius,w=h*r
  return [x+c*u+d*(a*v+b*w),y-d*u+c*(a*v+b*w),z+b*v-a*w]
 }
 for(let i=0;i<6;i++){
  const t=i*Math.PI/3,q=t+Math.PI/3
  const left=point(t,1,.97),right=point(q,1,.97),bud=point(t+.27,.64,.32)
  const fold=point(t+.5,.67,1.08),next=point(q+.5,.67,1.08)
  const start=point(t+.84,.42,1.24),end=point(q+.84,.42,1.24)
  const l=.95+.13*Math.cos(t*2)
  m.quad([x,y,z],bud,point(q+.27,.64,.32),[x,y,z],greens[0])
  m.quad(bud,left,right,point(q+.27,.64,.32),colors[0],l)
  m.quad(left,point(t+.48,1.06,1.22),right,bud,colors[1],l)
  m.quad(left,fold,next,right,colors[2],l)
  m.quad(fold,start,end,next,colors[3],l)
  m.quad(start,point(t+1.18,.32,1.4),end,point(0,0,1.15),colors[1],l)
 }
}

function leaf(m,[x,y,z],dx,dy,dz,color){
 const tip=[x+dx,y+dy,z+dz],spine=[x+dx*.5,y+dy*.69,z+dz*.5]
 const side=s=>[x+dx*.48+s*dz*.24,y+dy*.43,z+dz*.48-s*dx*.24]
 for(const s of [-1,1])m.quad([x,y,z],side(s),tip,spine,color,1+.12*s)
}

export function rosePose(m,k,hands,elbows,tube){
 // One arm holds a paper-wrapped bunch against the chest.
 const grip=hands[-1]=[-.14,1.04,-.278]
 elbows[-1]=[-.243,1.032,-.082]
 const tie=[-.14,1.101,-.29]
 const cuff=(t,r,h)=>[-.14+r*Math.cos(t),h,-.29+r*Math.sin(t)-(h-1.10)*.22]
 for(let i=0;i<8;i++){
  const t=i*Math.PI/4,q=t+Math.PI/4
  const rim=u=>cuff(u,.135,1.238+.038*Math.sin(u)+.016*Math.cos(u*4))
  const bottom=cuff(t,.026,1.074),next=cuff(q,.026,1.074)
  const l=.94-.14*Math.sin(t)
  m.quad(bottom,rim(t),rim(q),next,i===5?'#e1ab6d':'#edc28a',l)
  m.quad(rim(t),rim(q),cuff(q,.125,rim(q)[1]-.016),cuff(t,.125,rim(t)[1]-.016),'#fff4d8',l)
  // Follow the varying slope of the paper instead of cutting through it.
  const band=(u,f)=>rim(u).map((v,n)=>v*f+cuff(u,.029,1.074)[n]*(1-f))
  m.quad(band(t,.21),band(q,.21),band(q,.36),band(t,.36),'#be183f',l)
 }
 for(const s of [-1,1]){
  const knot=[-.14,1.117,-.365]
  const point=(x,y,z)=>[knot[0]+s*x,knot[1]+y,knot[2]-z]
  m.quad(knot,point(.046,.026,.004),point(.054,-.004,.01),knot,'#e42047')
  m.quad(knot,point(.024,0,.002),point(.069,-.066,.022),point(.041,-.052,.019),'#b20f38')
 }
 bunch.forEach((base,i)=>{
  const [x,y,z]=base,green=greens[i%3]
  tube(m,[grip[0]+(tie[0]-x)*.21,.91+i%3*.009,grip[2]+.025+(tie[2]-z)*.16],tie,.005,green,.005,4)
  tube(m,tie,base,.005,green,.005,4)
  const reach=x<-.14?-.094:.094
  leaf(m,[x,y-.068,z],reach,.078,-.031,green)
  leaf(m,[x,y-.06,z],reach*.48,.074,.071,greens[(i+1)%3])
  bloom(m,base,.047,.45+(i%3)*.23,(x+.14)*4,petals[i===1||i===6?1:i%2?2:0])
 })
 // Offer a single long-stemmed rose with a gentle movement of the wrist.
 const hand=hands[1]=[.18,1.08+.084*k,-.295-.089*k]
 elbows[1]=[.238,1.018+.046*k,-.065-.068*k]
 const at=t=>[hand[0]+.1*t,hand[1]+t,hand[2]-(.23+.14*k)*t]
 tube(m,at(-.172),at(.292),.005,'#31673c',.004,5)
 leaf(m,at(.102),-.084,.063,-.034,greens[1])
 leaf(m,at(.145),.09,.069,.023,greens[0])
 leaf(m,at(.208),-.042,.044,.061,greens[2])
 bloom(m,at(.29),.052,.63+.19*k,.12,petals[0])
}

// Keep the two distinctive props beyond 12 m without rendering each petal.
export function distantRoses(m,coat,skin){
 for(const s of [-1,1]){
  m.box(s*.195,1,-.165,.09,.078,.26,coat)
  m.box(s*.159,1.01,-.286,.082,.08,.08,skin)
 }
 m.box(.18,.93,-.33,.012,.44,.013,greens[0])
 m.box(.18,1.36,-.33,.074,.068,.074,petals[0][1])
 m.box(-.14,.91,-.27,.037,.24,.041,greens[0])
 for(const s of [-1,1]){
  const back=[-.14,1.227,-.22],front=[-.14,1.227,-.44]
  const knot=[-.14,1.046,-.279],side=[-.14+s*.136,1.227,-.33]
  m.quad(back,side,knot,knot,'#dcac76')
  m.quad(front,side,knot,knot,'#edc28a')
 }
 bunch.forEach(([x,y,z],i)=>m.box(x,y-.04,z,.079,.084,.082,petals[i===1||i===6?1:0][1]))
}
