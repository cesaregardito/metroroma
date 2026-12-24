import {carCount,lastCar,seatRows,seatPosition,concertCar} from './carriage.js?v=pulizia'
import {trainFamilies} from './famiglie.js?v=rose'
import {drawChild} from './bimbi.js?v=rose'
import {appearance,skinTone,bodyFor,builds,head,headWidth,hairEnds} from './profili.js?v=pulizia'
import {Mesh,rand,recentCache} from './engine.js?v=pulizia'
import {shirts,shirtNumber,printShirt,printRoma,romaRed} from './maglie.js?v=pulizia'
import {numberTenHead,romaHair} from './dieci.js?v=pulizia'
import {activityFor,pairPassengers,gesture,arms,headphones,passLift,passReach} from './azioni.js?v=rose'
import {walker,gait} from './passo.js?v=rose'
import {giveRoses,distantRoses} from './rose.js?v=rose'
const pick=(i,arr)=>arr[Math.floor(rand(i)*arr.length)]
const getModel=recentCache(420)
const searchStart=new WeakMap()
const numberTen=shirts.length
// All poses reuse these cross-sections. Only the radii and centres vary.
const circles=[]
function circle(n){
 return circles[n]??=Array.from({length:n},(_,i)=>{
  const a=(i+.5)*Math.PI*2/n
  return {x:Math.cos(a),z:Math.sin(a),light:.91+.18*Math.cos(2*Math.PI*i/n)}
 })
}
// Follow the same facets as the fitted top. Each strap still uses two
// strips of six quads, wrapping over the shoulder and into the backpack.
function fittedStrap(m,layers,side,bag){
 const rim=circle(10),across=[-.016,0,.016],cx=layers[5][1]*.62
 function row([y,w,d,,dz=0],back=false){
  return across.map(dx=>{
   const x=cx+dx,r=x/w
   // Interpolate the depth of the two front panels on this side.
   const i=r<rim[8].x?7:8,a=rim[i],b=rim[i+1]
   const z=-d*(a.z+(b.z-a.z)*(r-a.x)/(b.x-a.x))+.006
   return [side*x,y,dz+(back?z:-z)]
  })
 }
 const path=[row(layers[2]),row(layers[3]),row(layers[4]),row(layers[5]),
  across.map(dx=>[side*(cx+dx),1.403-dx*.34,-.006]),row(layers[5],true),
  across.map(dx=>[side*(cx+dx),1.19,.147])]
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  for(let j=0;j<2;j++)m.quad(a[j],a[j+1],b[j+1],b[j],bag,j?.87:1)
 }
}
// Rings around the vertical axis form rounded clothing, heads and bags.
function person(profile,seated,far,print,activity,k,side){
 const guest=print===numberTen,seed=profile.palette
 const female=!guest&&profile.female,body=guest?builds[2]:bodyFor(profile)
 // Stature is measured at the crown. Leave 24.4 cm above the neck so
 // changing the length of the legs and torso doesn't stretch the face.
 const rnd=i=>rand(i+seed*3.332),hue=guest?1.04:(profile.height-.244)/1.46
 const coat=guest?romaRed:shirts[print]?.color||pick(seed+1,['#8252a8','#236d63','#455964','#385774','#b9396a','#4d78ab','#7d929b','#c79d4a','#617063','#3b3b40','#202737','#2e4b54','#323947'])
 const skin=guest?'#e4b497':skinTone(seed)
 let hair=guest?romaHair:pick(seed+11,['#17191b','#39231e','#432820','#1e1716','#986034','#291e1a','#533b26','#a0978d'])
 let pants=pick(seed+99,['#283441','#454347','#354157','#23263c','#353334'])
 let shoe=pick(seed+8,['#eee8df','#635042','#221e1d','#222b34']),bag=pick(seed+4,['#222831','#47312e','#302a29','#334049'])
 let m=new Mesh(),tan=rnd(9)*.11-.055,spread=(.088+rnd(2)*(female?.010:.027))*body.leg
 // At a distance keep each silhouette, clothing palette and pose, but don't
 // send every strap, hair layer and shoe seam through the rasterizer.
 const rise=seated?.48-.75*hue:0,walking=activity==='walk',selling=activity==='roses'
 // Both arms and the flowers are part of the torso. Only the legs swing.
 const sellerModel=()=>gait(m.seal(),null,hue,far,pants,shoe,body.leg)
 function distantHead(){
  const y=1.46*hue
  const w=2*headWidth(profile)
  m.box(0,y-.06,-.042,w,.26,.181,skin)
  const previous=m.transform
  if(profile.hair||profile.bob)m.transform=(x,v,z)=>{
   const lower=z>0&&v<y+.15
   const pt=[x,lower?y+hairEnds[profile.hair]-1.46:v,lower?.145:z]
   return previous?previous(...pt):pt
  }
  m.box(0,y+.133,-.028,w+.018,.111,.223,hair)
  m.transform=previous
 }
 if(far&&!walking){
  for(let b of [-1,1]){
   if(!selling)m.box(b*spread,.035,seated?-.36:tan*b,.16*body.leg,seated?.53:.82*hue,.16,pants)
   if(seated)m.box(b*spread,.475,-.17,.18*body.leg,.15,.46,pants)
   m.box(b*(guest?.216:body.shoulder),rise+.82*hue,-.043,.099*body.arm,.52*hue,.13*body.arm,coat,.87)
  }
  if(female){
   // Keep the wider hem on the six-face distant model.
   m.transform=(x,y,z)=>[x*(y>1?body.shoulder:body.hip),rise+y*hue,z]
   m.box(0,.74,0,2,.65,body.depth+body.belly,coat)
   m.transform=null
  }else m.box(0,rise+.74*hue,0,guest?.402:body.chest+body.waist,.65*hue,guest?.263:body.depth+body.belly,coat)
  if(guest){
   m.box(0,rise+1.4*hue,-.042,.2,.26*hue,.181,skin)
   m.box(0,rise+1.592*hue,-.028,.225,.11*hue,.223,hair)
  }else{
   m.transform=(x,y,z)=>[x,y+rise,z]
   distantHead()
  }
  if(selling){
   m.transform=(x,y,z)=>[x,y*hue,z]
   distantRoses(m,coat,skin)
   return sellerModel()
  }
  return m.seal()
 }
 function form(x,z,layers,col,n=7,underside=.77,scale=1){
  const rim=circle(n)
  const rings=layers.map(([y,w,d,dx=0,dz=0,,dip=0])=>rim.map(t=>
   [x+dx+w*scale*t.x,(y+dip*t.z)*hue,z+dz+d*scale*t.z]))
  for(let j=1;j<rings.length;j++){
   let l=rings[j-1],r=rings[j],f=layers[j][5]??(layers[j][1]>layers[j-1][1]?underside:1)
   for(let i=0;i<n;i++){
    let k=(i+1)%n;m.quad(l[i],l[k],r[k],r[i],col,f*rim[k].light)
   }
  }
 }
 const trouser=(x,z,layers)=>form(x,z,layers,pants,7,.77,body.leg)
 if(!walking&&!selling)for(let side of [-1,1]){
  let x=side*spread,z=tan*side-(seated?.37:0)
  form(x,z-.041,[[0,.079,.153],[.024,.083,.15],[.079,.077,.131,0,.01],[.112,.065,.09,0,.04]],shoe,6)
  if(seated){
   trouser(x,z,[[.076,.071,.085],[.15,.087,.085],[.37,.074,.074,0,-.009],[.49/hue,.084,.085],[.592/hue,.075,.064]])
   // Horizontal thigh from knee to hip. The bottom rests on the seat pan.
   trouser(x,0,[[.48/hue,.081,.212,0,z*.43],[.536/hue,.098,.25,0,z*.44],[.61/hue,.088,.238,0,z*.43],[.65/hue,.063,.17,0,z*.36],[.66/hue,.002,.146,0,z*.3]])
  }else if(female){
   // Bring the upper seam inside the hem even with one foot forward.
   trouser(x,z,[[.076,.068,.081],[.281,.076,.08],[.474,.074,.078,0,-.019],
    [.67,.092,.097,-side*.006,-z*.72],[.842,.087,.09,-side*.015,-z]])
  }else trouser(x,z,[[.076,.071,.085],[.143,.087,.085],[.38,.074,.074,0,-.009],[.494,.084,.085,0,-.022],[.842,.1,.11,-side*.013,-z]])
 }
 const pair=activity==='couple'
 const lean=pair?side*.097:0
 const offsetY=seated?.025:0
 m.transform=(x,y,z)=>[x+lean*Math.max(0,(y/hue-.79)/.67),y+rise,z-offsetY]
 const torso=m.transform
 const jacket=print<0&&!seated&&rnd(141)>.65,pack=print<0&&!seated&&rnd(35)>.42
 const hem=walking||selling?(female?.797:.764):jacket?.626:female?.77:.753
 // Leave room inside the hem for a swinging thigh and turning pelvis.
 const layers=female?[
  [hem,body.hip-(walking?.002:.016),(walking?.165:.141)*body.leg],[.89,body.hip,.144*body.leg,0,.005],
  [1.052,body.waist+.004,body.belly+.003,0,-.004],[1.233,body.chest,body.depth-.006,0,-body.shift],
  [1.295,(body.chest+body.shoulder)/2,body.depth-.015,0,-body.shift*.73],
  [1.371,body.shoulder,.104,0,-.006],[1.414,.08,.079,0,-.017,1.03,.017]
 ]:[[hem,body.hip-.006,.136],[.817,body.hip,.137],
  [1.04,body.waist,body.belly],[1.272,body.chest,body.depth],[1.365,body.shoulder,.113],
  [1.405,.091,.092],[1.416,.032,.066]]
 // On the detailed model, spend the ten faces hidden under the hair
 // on the collar. The distant walking model has no such spare faces.
 if(female&&!far)layers.push([1.424,.049,.048,0,-.017,.68,.012])
 form(0,0,layers,coat,10,female?.935:.77)
 if(guest)printRoma(m,hue,skin)
 else if(print>=0)printShirt(m,print,hue,layers)
 if(walking&&far){
  distantHead()
  return walker(m.seal(),hue,far,print,coat,skin,pants,shoe,body)
 }
 form(0,-.017,female?[[1.393,.061,.061],[1.502,.047,.052]]:[[1.366,.069,.062],[1.505,.058,.061]],skin)
 if(pack){
  form(0,.15,[[.877,.1,.043],[.91,.158,.092],[1.168,.155,.095],[1.256,.136,.075],[1.289,.071,.04]],bag)
  m.box(0,1.08*hue,.241,.124,.017,.007,'#aa8d6a')
 }
 if(pack){
  if(female)m.transform=(x,y,z)=>torso(x,y*hue,z)
  for(const s of [-1,1]){
   if(female)fittedStrap(m,layers,s,bag)
   else form(s*.135,0,[[1.03,.026,.13],[1.28,.032,.134],[1.424,.023,.013]],bag,6)
  }
 }
 m.transform=(x,y,z)=>[x,y*hue+rise,z-offsetY]
 if(!walking)arms(m,activity,k,side,seated,print>=0,coat,skin,hue,guest?'#ffa32d':null,guest?null:body)
 let turn=(rnd(32)-.5)*1.04,nod=.11*rnd(18)-.04,tilt=0
 switch(activity){
  case 'roses':turn=.05-.12*k;nod=.04+.31*k;break
  case 'walk':turn*=.28;nod=.05;break
  case 'phone':turn=0;nod=.36-.06*k;break
  case 'paper':case 'book':turn=.18*(k-.5);nod=activity==='book'?.43:.29;break
  case 'sleep':nod=.67+.09*k;turn=.08;tilt=.27;break
  case 'beer':turn=-.23*(1-k);nod=.12-.18*k;break
  case 'pass':turn=-.22*passLift(k)-.132*passReach(k);nod=.65-.32*passLift(k)-.08*Math.abs(passReach(k));break
  case 'chat':turn=-side*(.81+.35*k);nod=.21-.22*k;break
  case 'couple':turn=-side*.3;tilt=-side*(.38+.065*k);nod=.05;break
  case 'watch':turn*=1-k;nod=.08+.48*k;break
  case 'music':nod=.04+.19*k;tilt=.13-.26*k;break
  case 'fan':nod=.02+.045*k;break
 }
 if(guest){turn=.07*Math.sin(2*Math.PI*k);nod=.05+.055*k}
 // Rotate the head at the neck. Two neighbours tilt towards each other.
 const a=Math.sin(turn),b=Math.cos(turn),c=Math.sin(nod),d=Math.cos(nod)
 const sin=Math.sin(tilt),cos=Math.cos(tilt),neck=1.46*hue
 m.transform=(x,y,z)=>{
  const dy=guest?y-neck:(y-neck)/hue
  const l=(z+.023)*d-dy*c,q=x*b+l*a,v=dy*d+(z+.023)*c
  return [q*cos-v*sin+lean,neck+q*sin+v*cos+rise,l*b-x*a-offsetY-.023]
 }
 if(guest){
  numberTenHead(m,form,hue,skin)
  return m.seal()
 }
 head(m,form,profile,hue,skin,hair,activity,k,torso)
 if(activity==='music'){
  const face=m.transform,fit=headWidth(profile)/.107
  m.transform=(x,y,z)=>face(x*fit,y*hue,z)
  headphones(m)
 }
 if(selling)return sellerModel()
 return walking?walker(m.seal(),hue,far,print,coat,skin,pants,shoe,body):m.seal()
}
export function drawPassenger(g,p,seed,seated,lit,rider){
 const dx=p.x-g.cam.x,dz=p.z-g.cam.z,dy=p.y+(seated?.76:.91)-g.cam.y
 const x=dx*g.ca-dz*g.sa,l=dx*g.sa+dz*g.ca,y=dy*g.cb-l*g.sb,z=l*g.cb+dy*g.sb
 if(z< -1.12||Math.abs(x)>g.rx*z+1.12*Math.hypot(1,g.rx)||Math.abs(y)>g.ry*z+1.12*Math.hypot(1,g.ry))return
 const d2=dx*dx+dz*dz
 if(rider?.kind==='child')return drawChild(g,p,lit,rider,d2>100)
 const profile=appearance(seed),far=d2>144
 const walking=!seated&&rider?.activity==='walk'
 const print=rider?.totti?numberTen:shirtNumber(seed)
 const activity=walking?'walk':far&&rider?.activity!=='roses'?'rest':rider?.activity||activityFor(seed,seated)
 const side=far?0:rider?.side||0
 const now=g.peopleTime||0
 let k=0
 if(activity==='roses'){
  if(!far)k=Math.round((rider.offer??0)*14)/14
 }else if(activity==='pass'&&rider){
  // Start when this individual first comes into close view, even at a
  // later station. Their clock outlives mesh eviction and camera changes.
  if(d2<=64&&!searchStart.has(rider))searchStart.set(rider,now)
  const age=now-(searchStart.get(rider)??now)
  k=gesture('pass',seed,0,age)
 }else if(!walking&&d2<=64){
  k=rider?.totti?Math.round((.5+.5*Math.sin(now*1.15))*16)/16:gesture(activity,rider?.sync??seed,side,now)
 }
 const key=[profile.id,+!!seated,+far,print,activity,side,k].join('/')
 const model=getModel(key,()=>person(profile,seated,far,print,activity,k,side))
 if(walking||activity==='roses')model(g,p,lit,rider.stride,rider.pace,rider.span)
 else g.draw(model,p,lit)
}

// Positions in the same carriage frame used by the walker. Keep them for
// the whole trip, including when a door opens or the camera moves inside.
const loads=new WeakMap()
export const boardingCar=(concert,guest)=>concert||guest?concertCar:0
export function riders(route,j,opposite=false){
 let trains=loads.get(route)
 if(!trains){trains=[];loads.set(route,trains)}
 const id=+opposite
 if(!trains[id]){
  const cars=Array.from({length:carCount},(_,i)=>adults(route,i,opposite))
  trainFamilies(cars,opposite)
  if(!opposite)giveRoses(cars,route.roses,boardingCar(route.concert,route.totti))
  trains[id]=cars
 }
 return trains[id][j]
}
function adults(route,j,opposite){
 const id=j+(opposite?carCount:0)
 const people=[],seed=route.len+id*117+(route.reverse?83:0),flip=j===lastCar?-1:1
 for(const side of [-1,1]){
  for(const z of seatRows){
   const row=[]
   for(let n=1;n<4;n++){
    // The first seat at each window is next to the vertical handrail.
    const k=seed+side*47+z*4+n
    if(rand(k)>.72)continue
    row.push({seated:true,x:side*1.03,z:flip*seatPosition(z,n),yaw:side*Math.PI/2,k:k+300})
   }
   pairPassengers(row)
   people.push(...row)
  }
  for(const end of [-1,1]){
   if((j===0&&end>0)||(j===lastCar&&end<0))continue
   if(j===concertCar&&!opposite&&end===-1){
    if(side===1)continue
    if(route.totti){
     // Keep the aisle and both doorways open, opposite the musician.
     people.push({kind:'person',totti:true,k:10,x:-.86,z:-7.77,yaw:-Math.PI+.41,
      w:.61,depth:.58,activity:'rest'})
     continue
    }
   }
   const k=seed+side*56+end*4
   if(rand(k)<.24)continue
   people.push({kind:'person',x:side*.97,z:end*(7.58+rand(k+5)*.24),w:.6,depth:.6,
    yaw:side*(1.55+rand(k+3)-.5),k:k+11})
  }
 }
 return people
}
// Require the bouquet or the shirt to be in view from inside this car.
// The end walls otherwise allow a false sighting from an adjacent car.
function inSight(g,car,sin,cos,place,r){
 const dx=g.cam.x-car.x,dz=g.cam.z-car.z
 if(Math.abs(dx*cos-dz*sin)>1.3||Math.abs(dx*sin+dz*cos)>8.55)return false
 const a=Math.sin(place.yaw),b=Math.cos(place.yaw)
 const x=place.x-g.cam.x-(r.totti?0:.32*a+.15*b)
 const z=place.z-g.cam.z-(r.totti?0:.32*b-.15*a)
 if(x*x+z*z>3.5**2)return false
 const y=place.y+(r.totti?1.32:1.32*(appearance(r.k).height-.244)/1.46)-g.cam.y
 const along=x*g.sa+z*g.ca,depth=along*g.cb+y*g.sb
 return depth>0&&Math.abs(x*g.ca-z*g.sa)<.93*g.rx*depth&&Math.abs(y*g.cb-along*g.sb)<.93*g.ry*depth
}
export function drawRiders(g,route,j,p,lit,opposite=false){
 const yaw=p.yaw+(j===lastCar?Math.PI:0),a=Math.sin(yaw),b=Math.cos(yaw)
 for(const adult of riders(route,j,opposite))for(let r=adult;r;r=r.child){
  const x=p.x+b*r.x+a*r.z,z=p.z+b*r.z-a*r.x
  if((x-g.cam.x)**2+(z-g.cam.z)**2>1600)continue
  const place={x,y:1.079,z,yaw:yaw+r.yaw}
  if((r.totti||r.activity==='roses')&&inSight(g,p,a,b,place,r))g[r.totti?'sawTen':'sawRoses']=true
  if(!r.seated&&r.activity!=='roses')g.draw(shadow,place,lit)
  drawPassenger(g,place,r.k,r.seated,lit,r)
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
