import assert from 'node:assert/strict'
import fs from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {Service} from './service.js?v=pulizia'
import {riders,drawPassenger} from './passengers.js?v=pulizia'
import {appearance,bodyFor} from './profili.js?v=pulizia'
import {rand} from './engine.js?v=pulizia'
import {activityFor,gesture,passLift,searchSeconds} from './azioni.js?v=pulizia'
import {guestDraw} from './atmosphere.js?v=pulizia'
import {shirts,shirtNumber} from './maglie.js?v=pulizia'
import {songs,songAt,duration,playing,verseAt,concertOpener} from './rhythm.js?v=pulizia'

const load=name=>JSON.parse(fs.readFileSync(name+'.json'))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')

// Exercise the real models without the browser's T-shirt canvas. Check
// crown height and the original budget of 427 quads plus accessories.
const profiles=new Map()
for(let seed=0;seed<30000&&profiles.size<1024;seed++){
 const p=appearance(seed)
 if(profiles.has(p.id)||shirtNumber(seed)>=0)continue
 profiles.set(p.id,p)
 assert.equal(appearance(seed),p)
 assert.equal(p.palette,Math.floor(rand(seed)*64))
 assert.equal(p.glasses,rand(22+p.palette*3.332)<.24)
 const pack=rand(35+p.palette*3.332)>.42
 let crown=0,quads=0
 const g={cam:{x:0,y:1,z:0},ca:1,sa:0,cb:1,sb:0,rx:1,ry:1,draw(mesh){
  const buf=mesh.batches.get(null)
  quads+=buf.length/17
  for(let i=1;i<buf.length;i+=17)crown=Math.max(crown,buf[i],buf[i+3],buf[i+6],buf[i+9])
 }}
 drawPassenger(g,{x:0,y:0,z:2},seed,false,1,{activity:'rest'})
 assert.equal(quads,427+54*p.glasses+58*pack)
 assert(Math.abs(crown-p.height)<.001)
 // The distant walker omits both the detailed head and its matching collar.
 quads=0
 drawPassenger(g,{x:0,y:0,z:12.01,yaw:0},seed,false,1,{activity:'walk'})
 assert.equal(quads,144)
}
assert.equal(profiles.size,1024)
const faces=[...profiles.values()]
for(const female of [true,false]){
 const group=faces.filter(p=>p.female===female)
 assert.equal(new Set(group.map(p=>p.height)).size,10)
 assert.equal(new Set(group.map(p=>p.hair)).size,4)
 assert.equal(new Set(group.map(p=>p.build)).size,6)
}
assert.equal(new Set(faces.map(bodyFor)).size,12)
const shortCuts=faces.filter(p=>p.female&&p.hair===0)
assert.deepEqual(new Set(shortCuts.map(p=>p.bob)),new Set([true,false]))
assert(faces.every(p=>!p.bob||p.female&&p.hair===0))
for(const [key,n] of Object.entries({height:10,build:6,face:6,nose:5,eyes:4,hair:4})){
 const values=new Set(faces.map(p=>p[key]))
 assert.equal(values.size,n)
 if(key==='height'||key==='build')for(const v of values){
  assert.equal(new Set(faces.filter(p=>p[key]===v).map(p=>p.hair)).size,4)
 }
}

// The card stays hidden while the passenger searches, then comes out just once.
assert.equal(searchSeconds,20)
const lift=t=>passLift(gesture('pass',53,0,t))
for(let i=0;i<=2000;i++)assert.equal(lift(i/100),0)
for(let i=1;i<=72;i++)assert(lift(20+i/100)>=lift(20+(i-1)/100))
assert(lift(20.36)>0&&lift(20.36)<1)
for(const t of [20.72,21,250,100000])assert.equal(lift(t),1)

assert(guestDraw(()=>.00999))
assert(!guestDraw(()=>.01))
let draws=0
for(let i=0;i<10000;i++)if(guestDraw(()=>i/10000))draws++
assert.equal(draws,100)
for(const guest of [false,true]){
 const route=new Route(network,shapes,'B',false)
 route.totti=guest
 const guests=other=>Array.from({length:6},(_,j)=>riders(route,j,other)).flat().filter(p=>p.totti)
 const train=guests(false)
 assert.equal(train.length,guest?1:0)
 assert.equal(guests(true).length,0)
 if(guest)assert(riders(route,2).includes(train[0])&&!train[0].seated)
 for(const concert of [false,true]){
  const u=new Service(route,0,false,{door(){},announce(){}})
  u.concert=concert
  u.enter()
  assert(u.onBoard)
  assert.equal(u.walker.car,guest||concert?2:0)
  u.stepOff()
  u.enter()
  assert.equal(guests(false)[0],train[0])
 }
}

const counts={},prints=Array(10).fill(0)
let total=0,aboard=0,tees=0
const passPoses=new Set()
assert.equal(shirts.length,10)
assert.equal(new Set(shirts.map(s=>s.text)).size,10)
function inspect(r,train){
 const action=r.activity||activityFor(r.k,r.seated)
 counts[action]=(counts[action]||0)+1
 if(action==='pass')passPoses.add(!!r.seated)
 if(action==='sleep')assert(r.seated)
 if(r.side){
  const partner=train.find(p=>p!==r&&p.sync===r.sync)
  assert(r.seated&&partner.seated&&partner.activity===action)
  assert.equal(partner.x,r.x)
  assert.equal(partner.side,-r.side)
  const dz=partner.z-r.z
  assert(Math.abs(Math.abs(dz)-.566)<1e-6&&dz*Math.sin(r.yaw)*r.side<0)
  if(action==='chat')assert.equal(gesture(action,r.sync,r.side,2)+gesture(action,r.sync,-r.side,2),1)
 }
 const shirt=shirtNumber(r.k)
 if(shirt>=0)prints[shirt]++
 if(train){aboard++;if(shirt>=0)tees++}
 total++
}
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const route=new Route(network,shapes,line,reverse)
 for(const other of [false,true])for(let car=0;car<6;car++){
  const train=riders(route,car,other)
  for(const r of train)inspect(r,train)
 }
 for(let i=0;i<route.stops.length;i++){
  const {walker}=new Service(route,i,false,{door(){},announce(){}})
  for(const r of walker.blocks)if(r.kind==='person')inspect(r)
 }
}
const printed=prints.reduce((a,b)=>a+b)
console.log({counts,prints,total,printed,aboard,tees})
assert(Math.abs(printed/total-.4)<.02)
assert(Math.abs(tees/aboard-.4)<.04)
assert(prints.every(n=>n>0))
assert.equal(passPoses.size,2)
for(const name of ['rest','phone','paper','book','beer','sleep','chat','couple','pass','music','fan','watch']){
 assert(counts[name]>0,name)
 if(name==='rest')continue
 const samples=Array.from({length:300},(_,i)=>gesture(name,53,1,i/24))
 assert(new Set(samples).size>=12,name)
}
for(let t=0;t<duration;t+=.25)assert.deepEqual(playing(t),playing(t+duration))
assert.equal(duration,268)
assert.deepEqual(songs.map(s=>s.id),['limone','giubileo','destra','urtima','stamattina','osterie'])
for(const [i,song] of songs.entries()){
 assert.equal(concertOpener(song.id,()=>assert.fail('explicit preview should bypass the draw')),song.start)
 for(const p of [.001,.5,.999])assert.equal(concertOpener(null,()=>(i+p)/songs.length),song.start)
}
assert.equal(concertOpener(null,()=>0),0)
assert.equal(concertOpener(null,()=>.9999999),204)
const rolls=[.45,.45,.12,.8]
assert.deepEqual(Array.from({length:4},()=>concertOpener(null,()=>rolls.shift())),[68,68,0,140])
assert.equal(verseAt(100),'T’ho accompagnata a piedi a la fermata')
assert.equal(verseAt(139.99),'«E mo’ chi m’accompagna a casa mia?»')
for(const song of songs){
 assert.equal(songAt(song.start).id,song.id)
 assert.equal(songAt(song.start+song.length-.001).id,song.id)
 const step=song.length/song.chords.length,beats=song.beats??64
 assert.equal(song.chords.length,song.changes?.length??(song.id==='stamattina'?32:16))
 for(const [bar,chord] of song.chords.entries()){
  const offset=song.changes?song.changes[bar]*song.length/beats:step*bar
  assert.equal(playing(song.start+offset).chord,chord)
 }
 const peak=(first,last)=>Math.max(...Array.from({length:80},(_,i)=>Math.abs(playing(song.start+(first+(last-first)*i/80)*song.length/beats).stroke)))
 if(song.id==='giubileo')assert(peak(0,30)<.36&&peak(33,54)>.9&&peak(57,63)<.36)
 else if(song.id==='urtima'||song.id==='stamattina')assert(peak(0,64)<.31)
 else assert(peak(0,beats)>.9)
 assert.equal(song.entrances.length,song.id==='osterie'?24:8)
 assert.equal(song.lyrics.length,song.entrances.length)
 assert.equal(song.entrances[0],0)
 assert.equal(new Set(song.lyrics).size,song.id==='osterie'?17:8)
 for(const [i,t] of song.entrances.entries())assert.equal(verseAt(song.start+t+.001),song.lyrics[i])
 assert(song.voice.length>0&&song.voice.every(([t,d,v])=>t>=0&&t<beats&&d>0&&v>=0&&v<=1))
}
const lastLines=['cammino da lunedì.','e te trovi ’na compagna.','c’è ’n cartello «BUS DEVIATO».','«Quattrocento. C’ho l’affitto!»']
for(const [i,last] of lastLines.entries()){
 const start=204+16*i
 for(const t of [2.15,6.15])assert.equal(verseAt(start+t),'Paraponzi ponzi po’!')
 assert.equal(verseAt(start+10),last)
 assert.equal(verseAt(start+15.99),last)
 for(let tick=1235;tick<1600;tick++)assert.equal(playing(start+tick/100).mouth,0)
 for(const [n,beat] of [3,7,11,15,18,25,27,31].entries()){
  const change=start+beat/2
  assert.equal(playing(change-.001).chord,n%2?'C7':'F')
  assert.equal(playing(change).chord,n%2?'F':'C7')
 }
}
assert.equal(playing(duration-.5).phase,127)
assert.equal(verseAt(0),verseAt(duration))
