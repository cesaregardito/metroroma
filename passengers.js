import {Mesh,rand} from './engine.js'
const pick=(i,arr)=>arr[Math.floor(rand(i)*arr.length)]
const models=new Map()
// Rings around the vertical axis form rounded clothing, heads and bags.
function person(seed){
 let rnd=i=>rand(i+seed*3.332),small=rnd(30)<.44,hue=small?.94:1.04
 let coat=pick(seed+1,['#825149','#624b38','#455964','#385774','#954e3a','#7f5044','#7d929b','#c79d4a','#617063','#3b3b40','#202737','#2e4b54','#323947'])
 let skin=pick(seed+5,['#794b39','#e4b497','#b67956','#d49976','#ad7248','#d19674','#dfab88'])
 let hair=pick(seed+11,['#17191b','#39231e','#432820','#1e1716','#986034','#291e1a','#533b26','#a0978d'])
 let pants=pick(seed+99,['#283441','#454347','#354157','#23263c','#353334'])
 let shoe=pick(seed+8,['#eee8df','#635042','#221e1d','#222b34']),bag=pick(seed+4,['#222831','#47312e','#302a29','#334049'])
 let m=new Mesh(),tan=rnd(9)*.11-.055,spread=.088+rnd(2)*.027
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
  let x=side*spread,z=tan*side
  form(x,z-.041,[[0,.079,.153],[.024,.083,.15],[.079,.077,.131,0,.01],[.112,.065,.09,0,.04]],shoe,6)
  form(x,z,[[.076,.071,.085],[.143,.087,.085],[.38,.074,.074,0,-.009],[.494,.084,.085,0,-.022],[.842,.1,.11,-side*.013,-z]],pants)
 }
 let jacket=rnd(141)>.65,pack=rnd(35)>.42,phone=rnd(48)<.39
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
  }else{
   form(x,0,[[.816,.057,.054,.013*side,-.121],[1.014,.066,.059,.034*side,-.027],[1.1,.067,.067,side*.034,-.01]],coat)
   form(x,-.113,[[.728,.009,.018],[.759,.036,.056],[.84,.041,.046]],skin)
  }
 }
 if(phone)m.box(0,1.216*hue,-.32,.09,.147,.019,'#11171e')
 let k=phone?-.085:-.032
 form(0,k,[[1.441,.045,.072,0,-.02],[1.498,.092,.102],[1.565,.107,.116],[1.634,.103,.106],[1.676,.052,.086]],skin,10)
 form(0,k+.012,[[1.586,.105,.115],[1.624,.117,.127],[1.68,.084,.103,.002,.006],[1.7,.024,.044,0,0],[1.704,.002,.001]],hair,10)
 form(0,k+.067,[[small?1.31:1.499,.082,.054,0,.014],[1.59,.111,.065],[1.65,.094,.069]],hair,8)
 for(let b of [-1,1]){
  m.box(b*.043,1.558*hue,k-.102,.018,.009,.012,hair)
  m.box(b*.101,1.532*hue,k,.013,.046,.039,skin)
 }
 m.box(0,1.522*hue,k-.11,.023,.027,.02,skin,.84)
 m.box(0,1.485*hue,k-.103,.035,.005,.009,'#8e564a')
 return m.seal()
}
export function passenger(seed){
 let n=Math.floor(rand(seed)*32);if(!models.has(n))models.set(n,person(n))
 return models.get(n)
}
