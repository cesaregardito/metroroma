import {Mesh,rand} from './engine.js'
const pick=(i,arr)=>arr[Math.floor(rand(i)*arr.length)]
const models=new Map()
// Rings around the vertical axis form rounded clothing, heads and bags.
function person(seed,seated,far){
 let rnd=i=>rand(i+seed*3.332),small=rnd(30)<.44,hue=small?.94:1.04
 let coat=pick(seed+1,['#825149','#624b38','#455964','#385774','#954e3a','#7f5044','#7d929b','#c79d4a','#617063','#3b3b40','#202737','#2e4b54','#323947'])
 let skin=pick(seed+5,['#794b39','#e4b497','#b67956','#d49976','#ad7248','#d19674','#dfab88'])
 let hair=pick(seed+11,['#17191b','#39231e','#432820','#1e1716','#986034','#291e1a','#533b26','#a0978d'])
 let pants=pick(seed+99,['#283441','#454347','#354157','#23263c','#353334'])
 let shoe=pick(seed+8,['#eee8df','#635042','#221e1d','#222b34']),bag=pick(seed+4,['#222831','#47312e','#302a29','#334049'])
 let m=new Mesh(),tan=rnd(9)*.11-.055,spread=.088+rnd(2)*.027
 // At a distance keep each silhouette, clothing palette and pose, but don't
 // send every strap, hair layer and shoe seam through the rasterizer.
 const rise=seated?.48-.75*hue:0
 if(far){
  for(let b of [-1,1]){
   m.box(b*spread,.035,seated?-.36:tan*b,.16,seated?.53:.82*hue,.16,pants)
   if(seated)m.box(b*spread,.475,-.17,.18,.15,.46,pants)
   m.box(b*.216,rise+.82*hue,-.043,.099,.52*hue,.13,coat,.87)
  }
  m.box(0,rise+.74*hue,0,.402,.65*hue,.263,coat)
  m.box(0,rise+1.4*hue,-.042,.2,.26*hue,.181,skin)
  m.box(0,rise+1.592*hue,-.028,.225,.11*hue,.223,hair)
  return m.seal()
 }
 function form(x,z,layers,col,n=7){
  let rings=layers.map(([y,w,d,dx=0,dz=0])=>Array.from({length:n},(_,i)=>{
   let a=(i+.5)*Math.PI*2/n
   return [x+dx+w*Math.cos(a),y*hue,z+dz+d*Math.sin(a)]
  }))
  for(let j=1;j<rings.length;j++){
   let l=rings[j-1],r=rings[j],f=layers[j][1]>layers[j-1][1]?.77:1
   for(let i=0;i<n;i++){
    let k=(i+1)%n;m.quad(l[i],l[k],r[k],r[i],col,f*(.91+.18*Math.cos(2*Math.PI*k/n)))
   }
  }
 }
 for(let side of [-1,1]){
  let x=side*spread,z=tan*side-(seated?.37:0)
  form(x,z-.041,[[0,.079,.153],[.024,.083,.15],[.079,.077,.131,0,.01],[.112,.065,.09,0,.04]],shoe,6)
  if(seated){
   form(x,z,[[.076,.071,.085],[.15,.087,.085],[.37,.074,.074,0,-.009],[.49/hue,.084,.085],[.592/hue,.075,.064]],pants)
   // Horizontal thigh from knee to hip. The bottom rests on the seat pan.
   form(x,0,[[.48/hue,.081,.212,0,z*.43],[.536/hue,.098,.25,0,z*.44],[.61/hue,.088,.238,0,z*.43],[.65/hue,.063,.17,0,z*.36],[.66/hue,.002,.146,0,z*.3]],pants)
  }else form(x,z,[[.076,.071,.085],[.143,.087,.085],[.38,.074,.074,0,-.009],[.494,.084,.085,0,-.022],[.842,.1,.11,-side*.013,-z]],pants)
 }
 if(seated)m.transform=(x,y,z)=>[x,y+rise,z-.025]
 let jacket=!seated&&rnd(141)>.65,pack=!seated&&rnd(35)>.42,phone=rnd(48)<(seated?.6:.39)
 form(0,0,[[jacket?.626:.753,.198,.136],[.817,.204,.137],[1.04,small?.159:.194,.129],[1.272,.218,.14],[1.365,.218,.113],[1.405,.091,.092],[1.416,.032,.066]],coat,10)
 form(0,-.017,[[1.366,.069,.062],[1.505,.058,.061]],skin)
 if(pack){
  form(0,.15,[[.877,.1,.043],[.91,.158,.092],[1.168,.155,.095],[1.256,.136,.075],[1.289,.071,.04]],bag)
  m.box(0,1.08*hue,.241,.124,.017,.007,'#aa8d6a')
 }
 for(let side of [-1,1]){
  let x=side*.219
  if(pack)form(side*.135,0,[[1.03,.026,.13],[1.28,.032,.134],[1.424,.023,.013]],bag,6)
  form(x,0,[[1.035,.069,.07,side*.038,phone?-.11:-.01],[1.135,.069,.07,side*.018],[1.29,.077,.072,0,0],[1.352,.065,.061,-side*.015],[1.371,.034,.033,-side*.024]],coat)
  if(phone){
   form(x,0,[[1.034,.061,.071,side*.036,-.1],[1.105,.075,.069,0,-.176],[1.203,.048,.045,-side*.149,-.284]],coat)
   form(side*.056,-.296,[[1.194,.036,.041],[1.249,.048,.033],[1.285,.026,.025]],skin)
  }else if(seated){
   form(x,0,[[.953,.045,.086,-side*.076,-.26],[1,.066,.15,-side*.047,-.176],[1.078,.066,.08,side*.032,-.041]],coat)
   form(side*.087,-.287,[[.918,.037,.04],[.968,.059,.055],[1.016,.031,.044]],skin)
  }else{
   form(x,0,[[.816,.057,.054,.013*side,-.121],[1.014,.066,.059,.034*side,-.027],[1.1,.067,.067,side*.034,-.01]],coat)
   form(x,-.113,[[.728,.009,.018],[.759,.036,.056],[.84,.041,.046]],skin)
  }
 }
 if(phone)m.box(0,1.216*hue,-.32,.09,.147,.019,'#11171e')
 // Face a phone, glance down the carriage or look straight ahead. Rotation
 // about the base of the neck keeps the head connected in either pose.
 const turn=(rnd(32)-.5)*(phone?.18:1.04),nod=phone?.31:.11*rnd(18)-.04
 const a=Math.sin(turn),b=Math.cos(turn),c=Math.sin(nod),d=Math.cos(nod)
 const neck=1.46*hue
 m.transform=(x,y,z)=>{
  const l=(z+.023)*d-(y-neck)*c
  return [x*b+l*a,neck+(y-neck)*d+(z+.023)*c+rise,l*b-x*a-(seated?.048:.023)]
 }
 let k=phone?-.059:-.032
 form(0,k,[[1.441,.045,.072,0,-.02],[1.498,.092,.102],[1.565,.107,.116],[1.634,.103,.106],[1.676,.052,.086]],skin,10)
 form(0,k+.012,[[1.586,.105,.115],[1.624,.117,.127],[1.68,.084,.103,.002,.006],[1.7,.024,.044,0,0],[1.704,.002,.001]],hair,10)
 form(0,k+.067,[[small?1.31:1.499,.082,.054,0,.014],[1.59,.111,.065],[1.65,.094,.069]],hair,8)
 for(let b of [-1,1]){
  m.box(b*.043,1.558*hue,k-.102,.018,.009,.012,hair)
  m.box(b*.101,1.532*hue,k,.013,.046,.039,skin)
 }
 m.box(0,1.522*hue,k-.11,.023,.027,.02,skin,.84)
 m.box(0,1.485*hue,k-.103,.035,.005,.009,'#8e564a')
 if(rnd(22)<.24){
  const frame='#302d31'
  m.box(0,1.572*hue,k-.118,.178,.009,.009,frame)
  for(const s of [-1,1]){
   m.box(.048*s,1.535*hue,k-.118,.071,.006,.007,frame)
   m.box(.084*s,1.537*hue,k-.115,.008,.038,.02,frame)
   m.box(.012*s,1.537*hue,k-.117,.006,.038,.006,frame)
   m.box(.091*s,1.57*hue,k-.035,.008,.008,.155,frame)
  }
 }
 return m.seal()
}
export function drawPassenger(g,p,seed,seated,lit){
 const dx=p.x-g.cam.x,dz=p.z-g.cam.z,dy=p.y+(seated?.76:.91)-g.cam.y
 const x=dx*g.ca-dz*g.sa,l=dx*g.sa+dz*g.ca,y=dy*g.cb-l*g.sb,z=l*g.cb+dy*g.sb
 if(z< -1.12||Math.abs(x)>g.rx*z+1.12*Math.hypot(1,g.rx)||Math.abs(y)>g.ry*z+1.12*Math.hypot(1,g.ry))return
 const n=Math.floor(rand(seed)*64),far=dx*dx+dz*dz>144,key=n+(seated?64:0)+(far?128:0)
 if(!models.has(key))models.set(key,person(n,seated,far))
 g.draw(models.get(key),p,lit)
}

// Positions in the same carriage frame used by the walker. Keep them for
// the whole trip, including when a door opens or the camera moves inside.
const loads=new WeakMap()
export function riders(route,j,opposite=false){
 let cars=loads.get(route)
 if(!cars){cars=[];loads.set(route,cars)}
 const id=j+(opposite?6:0)
 if(cars[id])return cars[id]
 const people=[],seed=route.len+id*117+(route.reverse?83:0),flip=j===5?-1:1
 for(const side of [-1,1]){
  for(const z of [-4,0,4])for(let n=1;n<4;n++){
   // The first seat at each window is next to the vertical handrail.
   const k=seed+side*47+z*4+n
   if(rand(k)>.72)continue
   people.push({seated:true,x:side*1.03,z:flip*(z-.85+n*.566),yaw:side*Math.PI/2,k:k+300})
  }
  for(const end of [-1,1]){
   if((j===0&&end>0)||(j===5&&end<0))continue
   if(j===2&&!opposite&&side===1&&end===-1)continue
   const k=seed+side*56+end*4
   if(rand(k)<.24)continue
   people.push({kind:'person',x:side*.97,z:end*(7.58+rand(k+5)*.24),w:.6,depth:.6,
    yaw:side*(1.55+rand(k+3)-.5),k:k+11})
  }
 }
 return cars[id]=people
}
export function drawRiders(g,route,j,p,lit,opposite=false){
 const yaw=p.yaw+(j===5?Math.PI:0),a=Math.sin(yaw),b=Math.cos(yaw)
 for(const r of riders(route,j,opposite)){
  const x=p.x+b*r.x+a*r.z,z=p.z+b*r.z-a*r.x
  if((x-g.cam.x)**2+(z-g.cam.z)**2>1600)continue
  const place={x,y:1.079,z,yaw:yaw+r.yaw}
  if(!r.seated)g.draw(shadow,place,lit)
  drawPassenger(g,place,r.k,r.seated,lit)
 }
}
const shadow=new Mesh()
for(const [size,y,col] of [[.29,.002,'#80817c'],[.22,.004,'#71726e']]){
 for(let i=0;i<12;i++){
  const rim=a=>[size*Math.cos(a*Math.PI/6),y,size*.86*Math.sin(a*Math.PI/6)-.04]
  shadow.quad([0,y,0],rim(i),rim(i+1),[0,y,0],col)
 }
}
shadow.seal()
