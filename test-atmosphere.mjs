import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Atmosphere,concertDraw,musicLevel} from './atmosphere.js'
import {assemble,Route} from './route.js'
import {Service} from './service.js'
import {riders} from './passengers.js'
import {playing} from './rhythm.js'
const load=f=>JSON.parse(fs.readFileSync(f+'.json'))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const noop={door(){},announce(){}}

const score=Array.from({length:1900},(_,n)=>playing(n*.01))
assert(score.every(x=>Number.isFinite(x.phase)&&Math.abs(x.stroke)<=1&&x.mouth>=0&&x.mouth<=1))
assert(score.some(x=>x.stroke<-.5)&&score.some(x=>x.stroke>.5))
assert(score.some(x=>x.mouth>.8)&&score[0].mouth===0&&score.at(-1).mouth===0)
assert.equal(new Set(score.map(x=>x.chord)).size,5)

// All possible slots, with a page reload after each journey.
const store={getItem(){return this.value},setItem(_,v){this.value=v}}
for(let pick=0;pick<5;pick++){
 for(let i=0;i<5;i++)assert.equal(concertDraw(store,()=>.01+pick/5)(),i===pick)
}
for(const storage of [null,{getItem(){throw Error()},setItem(){throw Error()}}]){
 const draw=concertDraw(storage)
 for(let i=0;i<100;i++)assert.equal(Array.from({length:5},draw).filter(Boolean).length,1)
}
const route=new Route(network,shapes,'B',false),u=new Service(route,0,false,noop)
const busker=new Atmosphere(true,0,()=>0),standard=new Atmosphere(false,0,()=>0)
assert.equal(busker.next(u,1,true,true,false),undefined)
const doorSong=new Atmosphere(true,0,()=>0)
u.walker.x=2.1;u.walker.z=3
assert.equal(doorSong.next(u,1,false,true,false),undefined)
assert.equal(doorSong.next(u,2,false,true,false),'song')
assert.equal(standard.next(u,31,true,true,false),undefined)
assert.equal(standard.next(u,32,false,true,false),undefined)
assert.equal(standard.next(u,32,true,false,false),undefined)
assert.equal(standard.next(u,32,true,true,true),undefined)
assert.equal(standard.next(u,32,true,true,false),'warning')
standard.played('warning',32)
assert.equal(standard.next(u,136,true,true,false),undefined)
assert.equal(standard.next(u,137,true,true,false),'warning')
u.concert=true
u.enter()
assert.equal(u.walker.car,2)
assert.equal(busker.next(u,2,true,true,false),undefined)
assert.equal(busker.next(u,3,true,true,false),'song')
assert.equal(busker.next(u,3,true,false,false),undefined)
busker.played('song',3)
assert.equal(busker.next(u,20,true,true,false),undefined)
const loud=musicLevel(u)
u.walker.car=0
assert(musicLevel(u)<loud)
u.close()
assert.equal(busker.next(u,33,true,true,false),undefined)
u.update(2.1)
u.s=u.next.s-3
assert.equal(busker.next(u,34,true,true,false),undefined)

let counts=[],aisles=0,waiting=0,states=0
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(network,shapes,line,reverse)
 const num=Array.from({length:6},(_,j)=>riders(r,j).length).reduce((a,b)=>a+b)
 counts.push(num)
 for(let i=0;i<r.stops.length;i++){
  const w=new Service(r,i,false,noop).walker
  waiting+=w.blocks.filter(b=>b.kind==='person').length;states++
 }
 for(let car=0;car<6;car++)for(const concert of [false,true]){
  const game=new Service(r,0,false,noop)
  game.concert=concert
  game.enter()
  const w=game.walker
  w.car=car;w.x=0;w.z=-7
  const load=riders(r,car)
  assert(load.some(b=>b.seated))
  assert.equal(load,riders(r,car))
  for(let n=0;n<280;n++)w.step(game,0,.05)
  assert(Math.abs(w.z-7)<.001&&w.x===0)
  assert.equal(game.view,'car')
  for(let n=0;n<280;n++)w.step(game,0,-.05)
  assert(Math.abs(w.z+7)<.001&&w.x===0)
  if(concert&&car===2){
   for(const z of [-7.88,-7.06]){
    w.z=z;w.x=0
    for(let n=0;n<24;n++)w.step(game,.05,0)
    assert(w.x<.66)
   }
  }
  aisles++
 }
}
assert(Math.min(...counts)>=70)
assert(waiting/states>20)
console.log({counts,aisles,meanWaiting:+(waiting/states).toFixed(1),states})
