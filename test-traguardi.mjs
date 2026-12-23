import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=binari'
import {Achievements,awardList} from './traguardi.js?v=roma'
import {Service} from './service.js?v=edicola'
import {songs} from './rhythm.js?v=pulizia'
import {concertCar} from './carriage.js?v=pulizia'

const load=name=>JSON.parse(readFileSync(name+'.json'))
const net=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const audio={door(){},announce(){},enabled:true,song:{},ctx:{state:'running'}}
let raw='corrupt',writes=0
const storage={getItem:()=>raw,setItem:(key,s)=>{raw=s;writes++}}
const scores=new Achievements(net,storage)
const count=id=>scores.byId.get(id).count
assert.equal(scores.completed,0)
assert.equal(scores.total,15)
const proposals=scores.groups.flat()
assert.equal(proposals[5].task,'Visita entrambi i livelli di Termini, A e B.')
assert.equal(proposals[10].task,'Avvista un passeggero raro.')
assert.doesNotMatch(awardList(scores),/Tèrmini|Totti|number 10/i)
const make=(line,rev=false,i=0,driver=false)=>new Service(new Route(net,shapes,line,rev),i,driver,audio)
const u=make('A')
scores.start(u)
const tab=new Achievements(net,storage)
tab.start(make('B'))
tab.look({onBoard:true,view:'car'},{sawTen:true})
scores.look(u,{sawRoses:true,sawTen:true})
assert.equal(count('rose'),0)
scores.visit(u.next);scores.save()
assert.equal(count('ten'),1)
assert.equal(count('all'),3)
const prev=writes
for(let i=0;i<2000;i++){
 scores.update(u,audio,.1)
 scores.look(u,{})
}
assert.equal(prev,writes)
u.view='car'
scores.look(u,{sawCat:true,sawRoses:true})
assert.equal(count('rose')+count('cat'),0)
u.view='platform'
scores.look(u,{sawCat:true})
assert.equal(count('cat'),1)
u.enter()
scores.look(u,{sawRoses:true})
assert.equal(count('rose'),1)
scores.walk(499.9);assert.equal(count('walk'),499)
scores.walk(1);assert.equal(count('walk'),500)
// Muted audio, a loading playlist and adjacent cars must not count.
u.concert=true;u.walker.car=concertCar;u.songTime=-1
scores.update(u,audio,10)
u.songTime=0
scores.update(u,{...audio,enabled:false},10)
u.walker.car=0;scores.update(u,audio,10)
assert.equal(count('songs'),0)
u.walker.car=concertCar
for(const [i,song] of songs.entries()){
 u.songTime=song.start
 scores.update(u,audio,4.9);assert.equal(count('songs'),i)
 scores.update(u,audio,.2);assert.equal(count('songs'),i+1)
}
for(const line of ['A','B1','B']){
 const ride=make(line,line==='B1')
 scores.start(ride);ride.enter()
 while(!ride.ended&&ride.elapsed<3600){
  ride.update(.5)
  scores.update(ride,audio,.5)
 }
 assert.equal(count(line),ride.r.stops.length-1)
}
assert.equal(count('all'),53);assert.equal(count('sky'),6);assert.equal(count('change'),2)
assert.equal(count('drive'),0)
const driver=make('B',false,2,true)
scores.start(driver)
function stop(error,limit=0,assist=false){
 driver.assist=assist
 driver.state='run'
 scores.update(driver,audio,.1)
 driver.assist=false
 driver.s=driver.next.s-error;driver.excess=limit;driver.arrive()
 driver.update(2);scores.update(driver,audio,.1)
}
stop(.1,0,true)
assert.equal(count('drive'),0)
stop(.6);assert.equal(count('drive'),1);assert.equal(count('target'),0)
stop(.5,.2);assert.equal(count('target'),1)
stop(.4);stop(.4);assert.equal(count('safe'),2)
stop(.6);stop(.7)
assert.equal(scores.pending.filter(a=>a.id==='safe').length,1)
assert.equal(scores.completed,scores.total)
const saved=new Achievements(net,storage)
assert.equal(saved.completed,scores.total)
assert.equal(saved.visited.size,53)
assert.equal(saved.heard.size,6)
assert.equal((awardList(saved,'earned').match(/class="award earned"/g)||[]).length,15)
const quota=new Achievements(net,{setItem(){throw Error('quota')}})
quota.start(u)
assert.equal(quota.store,null)
assert.equal(quota.visited.size,1)
console.log({unlocked:saved.completed,stations:saved.visited.size,songs:saved.heard.size})
