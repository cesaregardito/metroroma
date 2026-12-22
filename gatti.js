import {Mesh,rand,clamp,mix} from './engine.js?v=pulizia'
import {bayLength,level} from './access.js?v=pulizia'
import {doorDistance} from './carriage.js?v=pulizia'

// Keep cats in the shared fixture layout so that neither passers-by nor
// stepping off the train can put a person through the cat.
export function platformCats(r,s,{bays},other){
 if(!r.open(s.s)||!s.features.some(f=>f==='surface'||f==='viaduct'))return
 const seed=s.s+(other?413:0),coat=Math.floor(rand(seed+.56)*coats.length)
 const side=other?-s.side:s.side
 const gates=other?s.farGates:s.gates
 let bench,front
 for(const [i,bay] of bays.entries()){
  const base=i*bayLength-r.half
  if(gates.some(g=>g.i===i))continue
  const clear=(x,z,seat)=>!bay.some(b=>b!==seat&&(
   Math.abs(x-b.x)<b.w/2+.57&&Math.abs(z-b.z)<b.depth/2+.57||
   b.child&&Math.hypot(x-b.child.x,z-b.child.z)<.85))
  const seat=bay.find(b=>b.kind==='bench')
  if(seat&&!bay.some(p=>p.seated)&&r.open(s.s+base+seat.z)&&clear(seat.x,seat.z,seat)){
   // Avoid the recessed brick piers on the outer platform at Marconi.
   const index=r.reverse?bays.length-1-i:i
   const wall=s.code==='B18'&&(other!==r.reverse?index<4:index>9)
   const score=Math.abs(base+seat.z)*.025+rand(seed+i+8)
   if(!wall&&(!bench||score<bench.score))bench={bay,x:seat.x-side*.09,z:seat.z,score}
  }
  // Favour a clear spot a few metres along the platform from the start.
  // Never occupy a doorway, the tactile strip or the adult/child lanes.
  if(other)continue
  for(const z of [1.32,3.98,6.83,9.24]){
   const along=base+z
   if(along<25||along>56.5||doorDistance(along)<1.17||!r.open(s.s+along))continue
   for(const across of [3.83,4.35]){
    const x=side*across,score=Math.abs(along-54.5)+rand(seed+z+across)*2.5
    if((!front||score<front.score)&&clear(x,z))front={bay,x,z,score}
   }
  }
 }
 if(front)front.bay.push({kind:'cat',x:front.x,z:front.z,y:level+.002,
  yaw:Math.PI-side*(.19+rand(seed+92)*.88),w:.35,depth:.35,coat})
 if(bench)bench.bay.push({kind:'cat',x:bench.x,z:bench.z,y:1.541,yaw:side*Math.PI/2,
  w:.32,depth:.38,coat:(coat+2)%coats.length,seated:true,loaf:rand(seed+41)<.6})
}

// A short-haired tabby, grey tabby, tuxedo, cream and brown tabby.
const coats=[
 ['#e38436','#98411f','#c9de74'],['#929499','#454852','#e4c15c'],
 ['#34363e','#1b1c25','#cce26d'],['#ede2c9','#ad8565','#7ac8bf'],
 ['#94684b','#473227','#adcf78']
]
const cream='#fff3db',ink='#17161b',sides=[-1,1]
const cats=new Map()

// Stack elliptical rings to taper shoulders, haunches and paws.
function rings(m,x,profile,coat,n=8){
 let last
 for(const [y,z,w,d,light,color=coat] of profile){
  const row=Array.from({length:n},(_,i)=>{
   const a=2*Math.PI*i/n
   return [x+w*Math.sin(a),y,z-d*Math.cos(a)]
  })
  if(last)for(let i=0;i<n;i++){
   const j=(i+1)%n
   m.quad(last[i],last[j],row[j],row[i],color,light*(.92+.08*Math.cos(i*2*Math.PI/n+.83)))
  }
  last=row
 }
}

function body([fur,dark],loaf){
 const m=new Mesh()
 const shadow=loaf?'#5c6466':'#595650'
 rings(m,0,[[.001,0,0,0],[.001,0,.151,loaf?.189:.171,1]],shadow,10)
 if(loaf){
  rings(m,0,[[0,.013,.072,.126],[.059,.024,.10,.176,.78],[.134,.03,.107,.166,.96],
   [.195,.043,.082,.135,1.04],[.216,.054,0,0,1.1]],fur)
 }else{
  rings(m,0,[[.006,.06,.085,.081],[.102,.045,.112,.127,.8],[.201,.011,.094,.108,.97],
   [.275,-.038,.077,.081,1.03],[.336,-.067,.046,.054,1]],fur)
  rings(m,0,[[.1,-.076,0,0],[.205,-.085,.047,.021,.83],[.264,-.105,.06,.022,.98],
   [.318,-.101,.043,.016,.91]],cream)
 }
 for(const s of sides){
  if(!loaf){
   rings(m,s*.079,[[.007,.043,.033,.071],[.089,.046,.049,.097,.87],[.146,.035,.038,.077,.93],
    [.181,.043,0,0,1.04]],fur,6)
   rings(m,s*.044,[[.014,-.102,.019,.023],[.073,-.097,.021,.022,1,cream],
    [.17,-.084,.025,.032,.87],[.214,-.068,.032,.031,1.02]],fur,6)
  }
  const paw=loaf?-.143:-.113
  rings(m,s*.044,[[0,paw,.027,.039],[.021,paw,.03,.042,.98],
   [.039,paw+.007,.02,.025,.96],[.043,paw+.008,0,0,1.03]],cream,6)
 }
 // A striped tail curled round the flank.
 let last
 const path=loaf?[[0,.14],[.07,.145],[.112,.10],[.121,.038],[.118,-.04],[.104,-.098],[.081,-.153],[.031,-.162]]:
  [[0,.108],[.066,.136],[.127,.102],[.14,.033],[.142,-.039],[.123,-.111],[.085,-.156],[.027,-.17],[-.015,-.163]]
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)]
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),r=i===path.length-1?.004:.023
  const row=Array.from({length:6},(_,j)=>{
   const t=Math.PI*j/3
   return [x-r*Math.sin(ang)*Math.cos(t),.029+r*Math.sin(t),z+r*Math.cos(ang)*Math.cos(t)]
  })
  if(last)for(let j=0;j<6;j++){
   const k=(j+1)%6
   m.quad(last[j],last[k],row[k],row[j],i===path.length-1?cream:i%2?dark:fur,j<3?1:.76)
  }
  last=row
 }
 return m.seal()
}

function head([fur,dark,iris],loaf){
 // The tilted muzzle stays readable from a standing passenger's viewpoint.
 const pitch=loaf?.13:.37,c=Math.cos(pitch),s=Math.sin(pitch)
 const m=new Mesh((x,y,z)=>[x,y*c-z*s,y*s+z*c])
 const face=[[0,.073],[.057,.059],[.086,.024],[.091,-.016],[.055,-.052],
  [.022,-.067],[-.022,-.067],[-.055,-.052],[-.091,-.016],[-.086,.024],[-.057,.059]]
 let last
 for(const [z,k,h] of [[.078,0,.9],[.051,.84,.83],[-.016,1.04,1.01],[-.069,.86,.99],[-.069,0,1]]){
  const row=face.map(([x,y])=>[x*k,y*k,z])
  if(last)for(let i=0;i<row.length;i++){
   const j=(i+1)%row.length
   m.quad(last[i],last[j],row[j],row[i],i>=4&&i<=6?cream:fur,h*(.92+.09*Math.cos(i*.58)))
  }
  last=row
 }
 for(const u of sides){
  const tri=(a,b,c,color)=>m.quad(a,b,c,c,color)
  const tip=[u*.078,.111,.001],base=[u*.026,.05,-.027],edge=[u*.083,.018,-.015],rear=[u*.054,.032,.049]
  tri(tip,base,edge,dark);tri(tip,edge,rear,fur);tri(tip,rear,base,fur)
  tri([u*.074,.094,-.006],[u*.046,.054,-.028],[u*.075,.038,-.023],'#eaa597')
  tri([u*.011,.062,-.0695],[u*.025,.058,-.0695],[u*.015,.028,-.0695],dark)
  for(const y of [.014,-.002])tri([u*.07,y,-.0695],[u*.067,y+.01,-.0695],[u*.051,y-.003,-.0695],dark)
  const x=.034*u
  if(loaf)m.front(-.07,.001,x-.013,x+.013,.005,ink)
  else{
   const eye=(rx,ry,z,t)=>m.quad([x-rx,.006,z],[x,.006+ry,z],[x+rx,.006,z],[x,.006-ry,z],t)
   eye(.02,.018,-.07,ink);eye(.017,.015,-.071,iris)
   m.front(-.072,-.006,x-.005,x+.005,.025,ink)
   m.front(-.073,.01,x-.006,x-.001,.006,'#ffffff')
  }
  const lip=[u*.016,-.05,-.076],bridge=[0,-.013,-.089]
  m.quad(bridge,[u*.039,-.026,-.07],lip,[0,-.046,-.074],cream)
  for(const v of [-1,1]){
   const y=-.034+v*.011
   m.quad([u*.02,y,-.082],[u*.113,y+v*.01,-.061],[u*.113,y+.001+v*.01,-.061],[u*.02,y+.002,-.082],'#f4e3d3')
  }
 }
 m.quad([-.011,-.017,-.09],[.011,-.017,-.09],[0,-.028,-.089],[0,-.028,-.089],'#d36e64')
 return m.seal()
}

// A close encounter counts only on foot, on this platform, with the cat
// inside the view and a clear line past other passengers and columns.
function spotted(g,p,player,cat){
 const dx=p.x-g.cam.x,dz=p.z-g.cam.z,dy=p.y+.21-g.cam.y
 const ahead=g.sa*dx+g.ca*dz,depth=g.cb*ahead+g.sb*dy
 if(depth<=0||Math.abs(dx*g.ca-dz*g.sa)>depth*g.rx*.6||
    Math.abs(dy*g.cb-ahead*g.sb)>depth*g.ry*.6)return false
 const x=cat.x-player.x,z=p.s-player.stop.s-player.z,d=x*x+z*z
 if(d>16||d<.01)return false
 return !player.blocks.some(b=>{
  if(b.kind==='cat'||b.kind==='bench'||b.kind==='stone')return false
  const u=b.x-player.x,v=b.z-player.z,t=(u*x+v*z)/d
  return t>0&&t<1&&Math.abs(u*z-v*x)<Math.sqrt(d)*b.w*.52
 })
}

export function drawCat(g,p,cat,player){
 const dx=p.x-g.cam.x,dz=p.z-g.cam.z,d=dx*dx+dz*dz
 if(d>625||dx*g.sa+dz*g.ca<-.5)return
 const id=cat.coat+(cat.loaf?coats.length:0)
 let model=cats.get(id)
 if(!model){
  const coat=coats[cat.coat]
  model={body:body(coat,cat.loaf),head:head(coat,cat.loaf)}
  cats.set(id,model)
 }
 g.draw(model.body,p)
 const yaw=p.yaw,reach=cat.loaf?.12:.079,t=(g.peopleTime||0)+id
 const angle=Math.atan2(dx,dz)-yaw
 const turn=cat.loaf?0:mix(.35*Math.sin(t*.8),Math.sin(angle)*1.03,clamp((25-d)/16))
 g.draw(model.head,{x:p.x-reach*Math.sin(yaw),z:p.z-reach*Math.cos(yaw),
  y:p.y+(cat.loaf?.143:.342)+.003*Math.sin(t*2.7),yaw:yaw+turn})
 if(player&&d<=16&&!g.sawCat&&spotted(g,p,player,cat))g.sawCat=true
}
