import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'
import {isArcade,currentExit,exitVector} from './access.js?v=pulizia'

const url=n=>new URL('./'+n+'.json',import.meta.url),load=n=>JSON.parse(readFileSync(url(n),'utf8'))
const a=load('access')
if(Object.keys(a).length!==53)throw Error('Missing station records')
const net=assemble(load('track'),load('styles'),a),shapes=load('shapes')
let count=0,total=0,nstates=0,steps=0,islands=0,twin=0,passes=0,stairStops=0,ids=new Set(),problems=[]
const fake={door(){},announce(){}}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(net,shapes,line,reverse)
 for(const [index,s] of r.stops.entries()){
  ids.add(s.code)
  const evidence=s.access?.survey
  if(!evidence?.photos?.length||Boolean(evidence.plans?.length)!==(evidence.coverage!=='none'))problems.push([s.code,'missing station reference'])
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
   for (const sign of g.type==='bank'?[-1,0,1]:g.twin||g.type==='escalator'||g.type==='mixed'||g.type==='passage'?[-1,1]:[1]){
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
     if(Math.abs(p.y-2.58)>.001)err('left platform level')
    }
    function stopAt(dx,dz){
     for(let i=0;i<120;i++)step(dx,dz)
     checkHeight(0)
     stairStops++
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
      stopAt(0,.04)
      if(w.z>g.z-4.63||w.z<g.z-4.72)err('island stair threshold')
      for(let i=0;i<80;i++)step(.022,.035)
      if(w.z>g.z-4.62||Math.abs(w.x-s.back)>=g.span/2-.2)err('island stair corner')
      lateral(s.back)
      along(start);lateral(1.99);islands++
     }else{
      const lane=g.type==='bank'?sign*g.span/3:g.type==='escalator'||g.type==='mixed'?sign*1.1:(g.wide?sign*.75:sign*.50)
      const entry=arcade?sign*2.25:lane
      along(g.z+entry)
      if(arcade){
       lateral(5.42)
       along(g.z+lane)
      }
      lateral(s.back+.65);checkHeight(0)
      if(currentExit(u)!==g)err('wrong gate')
      if(g.axial){
       lateral(s.back+g.end*.5)
       stopAt(0,g.axial*.04)
       if(Math.abs(w.z-g.z-g.axial*(g.span/2-.29))>.01)err('longitudinal stairs')
       along(g.z+lane);checkHeight(0)
      }else if(g.twin){
       lateral(s.back+5.57)
       stopAt(0,sign*.04)
       if(Math.abs(w.z-g.z)>1.86||Math.abs(w.z-g.z)<1.76)err('twin stair threshold')
       for(let n=0;n<60;n++)step(stepSide*.03,sign*.03)
       if(Math.abs(w.z-g.z)>1.86||stepSide*w.x>s.back+g.end-.27)err('twin stair corner')
       lateral(s.back+5.57)
       along(g.z+lane);checkHeight(0);twin++
      }else if(g.rise){
       stopAt(stepSide*.04,0)
       const t=stepSide*w.x-s.back
       if(t>g.start-.24||t<g.start-.34)err('stair threshold')
       for(let n=0;n<100;n++)step(stepSide*.03,sign*.03)
       if(stepSide*w.x-s.back>g.start-.24||Math.abs(w.z-g.z)>g.span/2-.27)err('stair corner')
       along(g.z+lane)
      }else{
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
console.log({codes:ids.size,nstates,gates:count,walks:total,steps,stairStops,islands,twin,passes,failed:problems.length})
if(problems.length){console.log(JSON.stringify(problems.slice(0,10)));process.exitCode=1}
if(ids.size!==53||twin!==8||!islands)process.exitCode=1
