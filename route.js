import {diagram} from './segnaletica.js?v=pulizia'
import {planStation} from './access.js?v=pulizia'
import {clamp,mix} from './engine.js?v=pulizia'
const intervals={A:[[5420,5570]],B:[[390,1320],[10872,11103],[11385,12680],[12905,14162],[14256,16105],[18235,18450]]}
// Leave space for the last car beyond the lit part of a return bore.
export const returnBoreLength=100
// A 245 m view from the far end of a 150 m platform, plus half a train.
export const trafficRange=380
export const lineColors={A:'#f47b20',B:'#226ed2',B1:'#278bab'}
export function assemble(data,styles,access={}){
 let stations={}
 for(let key of ['A','B','B1'])stations[key]=data[key].map((s,i)=>{
  let style=styles[key][i]
  let code=key+('0'+(i+1)).slice(-2)
  let side=style.layout=='island'||style.layout=='split'?1:-1
  if(['A04','A05','B08','B103','B104'].includes(code))side=1
  return {...style,...s,access:access[code],line:key,code,side,s:Math.round(s.km*1000)}
 })
 stations.B1=stations.B1.slice(0,4).concat(stations.B.slice(7).map(s=>({...s,s:s.s-862})))
 return stations
}
export class Route{
 constructor(network,shapes,line,reverse){
  this.diagram=diagram(network,line)
  this.line=line;this.reverse=reverse;this.len=network[line].at(-1).s
  this.stops=network[line].map(t=>({...t,s:reverse?this.len-t.s:t.s,side:reverse&&t.layout=='stacked'?-t.side:t.side}))
  if(reverse)this.stops.reverse()
  this.first=this.stops[0].name;this.dest=this.stops.at(-1).name
  this.half=line==='A'?60:75
  // The open cutting past Laurentina has continuing tracks instead of a buffer wall.
  this.buffers=this.open(this.len+this.half+1)?Infinity:this.len+this.half
  for(const stop of this.stops)planStation(this,stop)
  let shape=line==='B1'?shapes.B1.concat(shapes.B.filter(p=>p[0]>5287).map(p=>[p[0]-862,p[1],p[2]])):shapes[line]
  const points=shape.map(p=>[p[0],p[2]*82780,p[1]*111120])
  const xy=s=>{
   let i=1
   while(i<points.length-1&&points[i][0]<s)i++
   let a=points[i-1],b=points[i],f=(s-a[0])/(b[0]-a[0])
   return [mix(a[1],b[1],f),mix(a[2],b[2],f)]
  }
  let x=0,z=0;this.samples=[]
  let angle=s=>{
   let u=reverse?this.len-s:s
   let a=xy(u-104),b=xy(u+104)
   return Math.atan2(b[0]-a[0],b[1]-a[1])+(reverse?Math.PI:0)
  }
  let headings=[]
  for(let i=-500;i<=this.len+510;i+=2){
   let st=this.closest(i),d=i-st.s,coef=clamp((Math.abs(d)-this.half-5)/96)
   let a=angle(st.s),b=angle(i),t=coef*coef*(3-2*coef)
   headings.push(a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t)
  }
  for(let i=0;i<headings.length;i++){
   let sa=0,ca=0
   for(let j=-13;j<=13;j++){let a=headings[clamp(i+j,0,headings.length-1)];sa+=Math.sin(a);ca+=Math.cos(a)}
   let yaw=Math.atan2(sa,ca)
   this.samples.push({x,z,yaw})
   x+=Math.sin(yaw)*2;z+=Math.cos(yaw)*2
  }
  this.boundaries=[-300,this.len+300]
  for(let t of this.stops)this.boundaries.push(t.s-this.half,t.s+this.half)
  for(let pair of intervals[line=='A'?'A':'B'])for(let a of pair){
   if(line=='B1'&&a<5287)continue
   let s=a-(line=='B1'?862:0);this.boundaries.push(reverse?this.len-s:s)
  }
  this.boundaries=[...new Set(this.boundaries)].sort((a,b)=>a-b)
 }
 pos(s,lateral=0,y=0){
  let j=clamp((s+500)*.5,0,this.samples.length-1.001),a=this.samples[j|0],b=this.samples[(j|0)+1],f=j%1
  let yaw=a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))*f
  return {x:mix(a.x,b.x,f)+lateral*Math.cos(yaw),y,z:mix(a.z,b.z,f)-lateral*Math.sin(yaw),yaw}
 }
 nearestPair(s){let i=this.stops.findIndex(v=>v.s>=s);if(i<0)i=this.stops.length-1;return [this.stops[Math.max(0,i-1)],this.stops[i]]}
 closest(s){let [a,b]=this.nearestPair(s);return s-a.s<b.s-s?a:b}
 service(s){return this.reverse?this.len-s:s}
 original(s){return this.service(s)+(this.line=='B1'?862:0)}
 open(s){
  if(this.line=='B1'&&this.service(s)<4425)return false
  let d=this.original(s);return intervals[this.line=='A'?'A':'B'].some(([a,b])=>d>=a&&d<b)
 }
 single(s){
  if(this.line=='B1'&&this.service(s)<4425)return this.service(s)>990
  let d=this.original(s)
  return this.line=='A'?d>644&&d<3910||d>5880&&d<13100:d>4360&&d<7650||d>17330&&d<18235
 }
 // Geometry and passing cars must agree about the second track, including
 // where a double-track station gives way to two single-track tunnels.
 returnBore(s,stop){
  return stop.layout==='island'||stop.layout==='side'&&(this.single(s)||s>this.buffers)
 }
 separation(s){
  let k=this.closest(s),u=clamp((Math.abs(k.s-s)-this.half-5)/135)
  let end=k.layout=='island'?(k.code=='A19'?15:11.2):k.layout=='split'?(k.spacing||16):k.layout=='stacked'?13:4.25
  return mix(end,this.single(s)?9:4.25,u*u*(3-2*u))
 }
 limit(s){
  let a=this.pos(s-32).yaw,b=this.pos(s+32).yaw
  let turn=Math.abs(Math.sin(a-b))
  return turn>.195?50:turn>.122?60:this.open(s)&&this.line!='A'?80:70
 }
}
