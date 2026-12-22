import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js'
import {Service} from './service.js'
import {isArcade,currentExit,heightAt,exitVector} from './access.js'

const url=n=>new URL('./'+n+'.json',import.meta.url),load=n=>JSON.parse(readFileSync(url(n),'utf8'))
const a=load('access')
if(Object.keys(a).length!==53)throw Error('Missing station records')
const net=assemble(load('track'),load('styles'),a),shapes=load('shapes')
let count=0,total=0,nstates=0,steps=0,islands=0,twin=0,passes=0,ids=new Set(),problems=[]
const fake={door(){},announce(){}}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(net,shapes,line,reverse)
 for(const [index,s] of r.stops.entries()){
  ids.add(s.code)
  nstates++
  if(!s.gates?.length){problems.push([s.code,'missing gate']);continue}
  for(const g of s.gates){
   count++
   const guide=new Service(r,index,false,fake)
   for(let i=0;i<3800&&!currentExit(guide);i++){
    const {dx,dz}=exitVector(guide,g)
    const f=Math.min(1,.05/Math.hypot(dx,dz))
    guide.walker.step(guide,dx*f,dz*f)
   }
   if(currentExit(guide)!==g)problems.push([s.code,reverse,g.z,'wrong exit guidance'])
   const island=s.layout==='island',arcade=isArcade(r,s,false)
   for (const sign of g.twin||g.type==='escalator'||g.type==='passage'?[-1,1]:[1]){
    let u=new Service(r,index,false,fake),w=u.walker,stepSide=s.side
    const err=(reason,detail='')=>{throw Error(reason+' '+detail+' @x='+w.x.toFixed(2)+' z='+w.z.toFixed(2))}
    const checkHeight=y=>{if(Math.abs(u.camera().y-2.58-y)>.025)err('height',u.camera().y+' expected '+(2.58+y))}
    // Start at the actual spawn point, then use the tactile strip as a clear route to each exit.
    const spawn={x:w.x,z:w.z}
    function step(dx,dz){
     let prev=u.camera()
     w.step(u,dx,dz);steps++
     const p=u.camera()
     if(u.view!=='platform')err('left platform')
     if(![p.x,p.y,p.z].every(Number.isFinite))err('non-finite')
     if(Math.abs(p.y-prev.y)>.055||Math.hypot(p.x-prev.x,p.z-prev.z)>.10)err('camera discontinuity',JSON.stringify([p.y,prev.y]))
     if(Math.abs(p.y-2.58-heightAt(u))>.001)err('camera versus ground')
     if(Math.abs(2.58-p.y)>.1&&currentExit(u)!==g)err('wrong staircase')
    }
    function walk(axis,target){
     let delta=target-w[axis]
     let n=Math.ceil(Math.abs(delta)/.04)+15
     while(Math.abs(delta)>.001&&n--){
      let d=Math.sign(delta)*Math.min(.04,Math.abs(delta))
      if(axis==='x')step(d,0);else step(0,d)
      delta=target-w[axis]
     }
     if(Math.abs(delta)>.005)err('obstructed '+axis,target)
    }
    const lateral=x=>walk('x',stepSide*x),along=z=>walk('z',z)
    try{
     lateral(1.99)
     if(island){
      const start=g.z-6.2
      along(start);lateral(s.back);checkHeight(0)
      along(g.z-1.16);checkHeight((g.rise||3.24)*.5)
      for(let n=0;n<60;n++)step(.04,0)
      if(Math.abs(w.x-s.back)>=g.span/2-.2)err('island rail crossed')
      lateral(s.back);along(g.z+4.4);checkHeight(g.rise||3.24)
      for(let n=0;n<30;n++)step(0,.04)
      if(w.z>g.z+4.69)err('island end crossed')
      along(start);lateral(1.99);islands++
     }else{
      const lane=g.type==='escalator'?sign*1.1:(g.wide?sign*.75:sign*.50)
      const entry=arcade?sign*2.25:lane
      along(g.z+entry)
      if(arcade){
       lateral(5.42)
       along(g.z+lane)
      }
      lateral(s.back+.65);checkHeight(0)
      if(currentExit(u)!==g)err('wrong gate')
      if(g.twin){
       lateral(s.back+5.57)
       along(g.z+sign*5.87);checkHeight(3.825/2)
       // Push against the outer wall while mid-flight.
       for(let n=0;n<75;n++)step(stepSide*.04,0)
       if(stepSide*w.x>s.back+g.end-.27)err('stair wall crossed')
       for(let n=0;n<115;n++)step(-stepSide*.04,0)
       if(stepSide*w.x<s.back+3.77)err('twin inner wall crossed')
       lateral(s.back+5.57)
       along(g.z+sign*11.4);checkHeight(3.825)
       for(let n=0;n<20;n++)step(0,sign*.04)
       if(Math.abs(w.z-g.z)>11.61)err('twin top crossed')
       along(g.z+lane);checkHeight(0);twin++
      }else{
       if(g.rise){
        lateral(s.back+g.start+g.run/2);checkHeight(g.rise/2)
        for(let n=0;n<95;n++)step(0,sign*.04)
        if(Math.abs(w.z-g.z)>g.span/2-.27)err('inclined wall crossed')
        along(g.z+lane)
        if(g.type==='escalator'){
         for(let n=0;n<60;n++)step(0,-sign*.04)
         if(sign*(w.z-g.z)<.25)err('escalator central rail crossed')
         along(g.z+lane)
        }
       }
       lateral(s.back+g.end-.35);checkHeight(g.rise)
       for(let n=0;n<15;n++)step(stepSide*.04,0)
       if(stepSide*w.x>s.back+g.end-.27)err('end wall crossed')
       if(g.hall)passes++
      }
      if(arcade){
       lateral(5.42)
       along(g.z+entry)
      }
      lateral(1.99)
     }
     checkHeight(0)
     along(spawn.z);lateral(stepSide*spawn.x)
     if(currentExit(u))err('still in exit')
     total++
    }catch(e){problems.push([line,reverse,s.code,g.type,g.z,sign,e.message])}
   }
   // Cross the shared ticket hall behind the columns, in both directions.
   if(g.right){
    const u=new Service(r,index,false,fake),w=u.walker
    w.x=s.side*(s.back+2.25);w.z=g.z
    for(let i=0;i<200;i++)w.step(u,0,.05)
    if(currentExit(u)?.i!==g.i+1)problems.push([s.code,g.i,'cannot cross hall'])
    for(let i=0;i<200;i++)w.step(u,0,-.05)
    if(currentExit(u)!==g)problems.push([s.code,g.i,'cannot return across hall'])
   }
  }
 }
}
console.log({codes:ids.size,nstates,gates:count,walks:total,steps,islands,twin,passes,failed:problems.length})
if(problems.length){console.log(JSON.stringify(problems.slice(0,10)));process.exitCode=1}
if(ids.size!==53||twin!==4||!islands)process.exitCode=1
