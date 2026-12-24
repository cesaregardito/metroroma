import {Mesh,clamp} from './engine.js?v=pulizia'
import {arms} from './azioni.js?v=vagoni'

const {sin,cos,sqrt,PI}=Math
const smooth=x=>x*x*(3-2*x)

// The renderer consumes each mesh immediately. Keep one set of rigid parts
// per appearance and rewrite their vertices from the rest pose, never from
// the previous frame. No stride-dependent cache entries or texture copies.
function joint(dst,unit){
 const src=dst.slice()
 return (x,y,z,c,s,dx=0)=>{
  for(let i=0;i<dst.length;i+=17)for(let k=i;k<i+12;k+=3){
   const v=src[k+1],w=src[k+2]
   dst[k]=(x+src[k]+v*dx)*unit
   dst[k+1]=(y+c*v-s*w)*unit
   dst[k+2]=(z+s*v+c*w)*unit
  }
 }
}
function ring(m,sides,color,rows){
 let last
 for(const [y,w,d,z=0] of rows){
  const next=Array.from({length:sides},(_,i)=>{
   const a=2*PI*i/sides
   return [cos(a)*w,y,z+sin(a)*d]
  })
  if(last)for(let i=0;i<sides;i++){
   const j=(i+1)%sides
   m.quad(last[i],last[j],next[j],next[i],color,.89+.12*cos(2*PI*i/sides))
  }
  last=next
 }
}

function leg(h,side,far,pants,shoe,scale,unit){
 const m=new Mesh((x,y,z)=>[x*scale,y,z*scale]),parts=[]
 function part(build){
  const start=m.batches.get(null)?.length||0
  build()
  const end=m.batches.get(null).length
  parts.push([start,end])
 }
 const length=.383*h,ankle=.091
 part(()=>{
  if(far)m.box(0,-.02,0,.151,length+.06,.164,pants)
  else ring(m,8,pants,[[-.032,.065,.074],[.064,.084,.085],[length-.025,.074,.076],[length+.033,.069,.07]])
 })
 part(()=>{
  if(far)m.box(0,-.025,0,.148,length+.058,.138,pants)
  else ring(m,8,pants,[[-.056,.048,.057],[0,.082,.084],[length*.58,.094,.096],[length*.85,.084,.085],[length+.039,.074,.076]])
 })
 m.transform=null
 part(()=>{
  m.box(0,-ankle,-.048,.136,far?.087:.023,.286,far?shoe:'#252934')
  if(!far)ring(m,8,shoe,[[.022-ankle,.084,.149,-.048],[.068-ankle,.082,.139,-.04],
    [.112-ankle,.072,.089,-.007],[.123-ankle,.04,.05]])
 })
 part(()=>{
  const n=far?6:10
  for(let i=0;i<n;i++){
   const rim=t=>[.115*cos(t*2*PI/n),0,.193*sin(t*2*PI/n)-.04]
   m.quad([0,0,-.04],rim(i),rim(i+1),[0,0,-.04],'#65656a')
  }
 })
 m.seal()
 const [shin,thigh,foot,shadow]=parts.map(([a,b])=>joint(m.batches.get(null).subarray(a,b),unit))
 const x=side*.088*scale
 let y,z
 return {
  // At normal pace the planted heel or toe cancels exactly the travel
  // of the character in -Z. The swing occupies 40% of the stride.
  place(stride,pace,span){
   const t=(stride+(side<0?.5:0))%1,swing=clamp((t-.6)/.4)
   const toe=smooth(clamp((t-.42)/.24))*(1-smooth(clamp((t-.66)/.26)))
   const heel=1-smooth(clamp(t/.084))+smooth(clamp((t-.92)/.08))
   const angle=(.166*heel-.71*toe)*pace,c=cos(angle),s=sin(angle)
   const pivot=angle<0?-.191:.095
   y=ankle*c+pivot*s+.076*sin(PI*swing)**2*pace
   z=(span*(t-.25-smooth(swing)))*pace+ankle*s+pivot*(1-c)
   foot(x,y,z,c,s)
   shadow(x,.003,z,1,0)
   return y+sqrt(Math.max(0,4*length*length-z*z))
  },
  draw(g,p,lit,hip,sway,pace){
   const dy=hip-y
   const bend=pace*sqrt(Math.max(0,length*length/(dy*dy+z*z)-.25))
   const ky=.5*(hip+y)-z*bend,kz=.5*z-dy*bend
   shin(x,y,z,(ky-y)/length,(kz-z)/length,sway*.5/length)
   thigh(x+sway*.5,ky,kz,(hip-ky)/length,-kz/length,(sway*.5-side*.011)/length)
   g.draw(m,p,lit)
  }
 }
}

// The neutral arm already has a bent elbow and a short sleeve for tees.
function walkingArms(h,far,print,coat,skin,shape){
 const m=new Mesh((x,y,z)=>[x,(y-1.312)*h,z])
 if(far)for(const side of [-1,1]){
  m.box(side*(shape.shoulder+.007),1.04,-.01,.117*shape.arm,.325,.133*shape.arm,coat)
  m.box(side*(shape.hip+.03),.788,-.055,.10*shape.arm,.262,.102*shape.arm,print>=0?skin:coat)
 }else arms(m,'rest',0,0,false,print>=0,coat,skin,h,null,shape)
 return armSwing(m.seal(),1.312*h)
}

export function armSwing(m,shoulder){
 const dst=m.batches.get(null),src=dst.slice()
 return (g,p,lit,angle)=>{
  const c=cos(angle),s=sin(angle)
  for(let i=0;i<dst.length;i+=17)for(let k=i;k<i+12;k+=3){
   const v=src[k+1],w=src[k+2],sign=src[k]<0?-s:s
   dst[k+1]=shoulder+c*v-sign*w
   dst[k+2]=sign*v+c*w
  }
  g.draw(m,p,lit)
 }
}

export function walker(body,h,far,print,coat,skin,pants,shoe,shape){
 const swing=walkingArms(h,far,print,coat,skin,shape)
 return gait(body,swing,h,far,pants,shoe,shape.leg)
}

// Solve the knee angles in the same units for both ages. A smaller
// skeleton travels a shorter distance between successive footfalls.
export function gait(body,swing,h,far,pants,shoe,scale,unit=1){
 const left=leg(h,-1,far,pants,shoe,scale,unit),right=leg(h,1,far,pants,shoe,scale,unit)
 const top={}
 return (g,p,lit,stride=0,pace=1,span=1.28)=>{
  span/=unit
  stride-=Math.floor(stride);pace=clamp(pace)
  const t=2*PI*stride,sway=.024*sin(t)*pace,counter=cos(t-.13)*pace
  const rest=.84*h
  const hip=Math.min(left.place(stride,pace,span),right.place(stride,pace,span),rest-(.014+.021*cos(2*t))*pace)
  left.draw(g,p,lit,hip,sway,pace);right.draw(g,p,lit,hip,sway,pace)
  top.x=p.x+unit*sway*cos(p.yaw);top.z=p.z-unit*sway*sin(p.yaw)
  top.y=p.y+(hip-rest)*unit;top.yaw=p.yaw-.098*counter
  g.draw(body,top,lit)
  swing?.(g,top,lit,-.351*counter)
 }
}
