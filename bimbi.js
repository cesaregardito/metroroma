import {Mesh,rand} from './engine.js'
import {head} from './profili.js?v=bimbi'
import {armSwing,gait} from './passo.js?v=bimbi'

// Sizes are relative to a 1.20 m child. The head grows much less than
// the limbs. Seated models scale around the bench, leaving feet dangling.
const styles=[
 ['#e1583f','#ffd258','#23466a'],['#309499','#eaf3d2','#293f5d'],
 ['#fab337','#ffedba','#305771'],['#4a76c4','#a0e3e1','#334254'],
 ['#8363bc','#f9de8d','#3a4163'],['#d8577c','#ffd3bf','#315571'],
 ['#409169','#fbe4a9','#433e58'],['#388cca','#e8f4eb','#22334e']
]
const models=new Map(),sole='#f6eddc'
const circles=[]
function form(m,x,z,rows,color,n=8,shade=.81){
 const rim=circles[n]??=Array.from({length:n},(_,i)=>{
  const t=(i+.5)*Math.PI*2/n
  return [Math.cos(t),Math.sin(t),.92+.135*Math.cos(t)]
 })
 let prev
 for(const [y,w,d,dx=0,dz=0] of rows){
  const next=rim.map(([u,v])=>[x+dx+w*u,y,z+dz+d*v])
  if(prev)for(let i=0;i<n;i++){
   const j=(i+1)%n
   m.quad(prev[i],prev[j],next[j],next[i],color,rim[i][2]*(prev[i][1]===y?shade:1))
  }
  prev=next
 }
}

function model({variant:id,skin,girl,seated,activity},far){
 const walking=activity==='walk'
 const h=[.89,.96,1.03,1.10][Math.floor(rand(id+118.12)*4)],w=.52+.48*h
 const shift=seated?.48*(1-h):0,shoulder=.888
 const [coat,trim,pants]=styles[id%8],shoe=id%3?sole:trim
 const hair=['#281c18','#543324','#17191b','#39221d','#97622e','#62412f'][Math.floor(rand(id+48.9)*6)]
 const cap=!girl&&id%3===0,pack=!seated&&(id%3!==1)
 const shape=(x,y,z)=>[x*w,y*h+shift,z*w]
 const m=new Mesh(shape)
 const parts=(x,z,rows,c,n,l)=>form(m,x,z,rows,c,n,l)
 if(!walking)for(const side of [-1,1]){
  const x=.067*side,z=seated?-.28:.022*side,heel=seated?.175:0
  if(seated){
   if(far)m.box(x,.48,-.104,.13,.115,.40,pants)
   else parts(x,-.11,[[.48,.055,.18],[.505,.071,.213],[.568,.066,.213],[.604,.049,.18],[.61,.001,.12]],pants)
  }
  if(far){
   m.box(x,heel+.05,z,.107,.52-heel,.112,pants)
   m.box(x,heel,z-.03,.107,.065,.187,shoe)
  }else{
   parts(x,z,[[heel+.061,.048,.057],[heel+.15,.055,.064],[seated?.535:.31,.055,.06],[.56,.067,.072],[.61,.056,.059]],pants)
   m.box(x,heel,z-.034,.102,.018,.189,sole)
   parts(x,z,[[heel+.014,.061,.099,0,-.034],[heel+.052,.059,.095,0,-.031],[heel+.082,.054,.062]],shoe)
   m.box(x,heel+.052,z-.092,.071,.011,.036,coat)
  }
 }
 if(far){
  m.box(0,.535,0,.252,.38,.177,coat)
  m.box(0,.736,-.09,.249,.05,.01,trim)
  if(pack)m.box(0,.608,.116,.216,.25,.135,trim)
 }else{
  // Stripes follow the sweater all the way around the torso.
  parts(0,0,[[.53,.129,.094],[.59,.138,.101],[.694,.123,.093],[.74,.128,.097]],coat,10)
  parts(0,0,[[.74,.128,.097],[.783,.131,.098]],trim,10)
  parts(0,0,[[.783,.131,.098],[.876,.145,.096],[.91,.121,.081],[.932,.042,.051]],coat,10)
  parts(0,0,[[.918,.069,.061],[.934,.055,.058]],trim)
  if(pack){
   parts(0,.123,[[.59,.077,.042],[.62,.118,.074],[.802,.118,.074],[.865,.083,.05],[.867,.001,.006]],trim)
   m.box(0,.628,.19,.162,.094,.049,coat)
   m.box(0,.693,.217,.132,.011,.006,sole)
   for(const s of [-1,1])parts(.087*s,0,[[.659,.019,.073],[.82,.017,.089],[.903,.016,.079],[.925,.012,.002]],trim,6)
  }
 }
 parts(0,-.007,[[.909,.047,.049],[.995,.039,.043]],skin,6)

 // Use the same facial features as the other passengers with shorter
 // chins, rounder cheeks and a slightly upward gaze.
 const bob=girl&&id%3===0,cut=girl?(bob?0:1+id%2):0
 const size=.92+.18*(h-1),turn=(rand(id+22.17)-.5)*(walking?.25:.76)
 const a=Math.sin(turn),b=Math.cos(turn)
 const headPoint=(x,y,z)=>{
  const v=(y-1.44)*.90*size,l=(z+.023)*size+v*.085
  return [(x*size*b+l*a),.959*h+shift+v-(z+.023)*.085,l*b-x*size*a-.019]
 }
 m.transform=headPoint
 if(far){
  m.box(0,1.445,-.032,.192,.208,.184,skin)
  m.box(0,1.594,-.025,.235,.109,.235,cap?trim:hair)
  if(girl)m.box(0,bob?1.444:1.353,.04,.235,bob?.16:.26,.126,hair)
 }else{
  const face={id,female:girl,bob,face:id%3?1:0,eyes:id%4,nose:3,hair:cut}
  head(m,parts,face,1,skin,hair,'rest',0,headPoint)
  if(cap){
   parts(0,-.015,[[1.599,.134,.15],[1.658,.128,.143],[1.709,.085,.108],[1.72,.001,.002]],trim,10)
   m.box(0,1.599,-.162,.207,.013,.124,trim)
   m.box(0,1.72,-.015,.026,.008,.024,coat)
  }
 }
 // The smaller hands rest on the knees when seated. Moving arms pivot
 // about the shoulder, independent of the backpack and the head.
 m.transform=shape
 const arms=walking?new Mesh((x,y,z)=>[x*w,(y-shoulder)*h,z*w]):m
 for(const s of [-1,1]){
  const x=s*.146
  if(far){
   arms.box(x,.587,seated?-.061:-.018,.081,.313,.088,coat)
   continue
  }
  form(arms,x,0,[[.715,.045,.045,s*.017],[.834,.047,.051,s*.009],[.89,.044,.045],[.908,.01,.028,-s*.018]],coat,7)
  const handY=seated?.622:.548,handZ=seated?-.205:-.061,dx=seated?-s*.052:0
  form(arms,x,0,[[handY+.019,.038,.041,dx,handZ+.028],[.724,.045,.046,s*.017],[.745,.042,.044,s*.016]],coat,7)
  form(arms,x+dx,handZ,[[handY-.03,.01,.012],[handY-.007,.034,.036],[handY+.036,.031,.034,0,.022]],skin,7)
 }
 m.seal()
 return walking?gait(m,armSwing(arms.seal(),shoulder*h),1,far,pants,shoe,1.08,.55*h/.84):m
}

export function drawChild(g,p,lit,c,far){
 const key=[c.variant,c.skin,+c.seated,c.activity,+far].join('/')
 let mesh=models.get(key)
 if(mesh)models.delete(key)
 else{
  mesh=model(c,far)
  if(models.size>=128)models.delete(models.keys().next().value)
 }
 models.set(key,mesh)
 if(c.activity==='walk')mesh(g,p,lit,c.stride,c.pace,c.span)
 else g.draw(mesh,p,lit)
}
