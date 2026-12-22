import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Atmosphere,concertDraw,musicLevel,warning} from './atmosphere.js'
import {Sound} from './sound.js'
import {assemble,Route} from './route.js'
import {Service} from './service.js'
import {riders} from './passengers.js'
import {songs,songAt,verseAt,playing,duration} from './rhythm.js'
const load=f=>JSON.parse(fs.readFileSync(f+'.json'))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const noop={door(){},announce(){}}

const score=Array.from({length:duration*100},(_,n)=>playing(n*.01))
assert(score.every(x=>Number.isFinite(x.phase)&&Math.abs(x.stroke)<=1&&x.mouth>=0&&x.mouth<=1))
assert(score.some(x=>x.stroke<-.5)&&score.some(x=>x.stroke>.5))
assert(score.some(x=>x.mouth>.8)&&score.some(x=>x.mouth<.1))
assert(new Set(score.map(x=>x.chord)).size>=3)

// Both orders, with a page reload after each journey.
const store={getItem(){return this.value},setItem(_,v){this.value=v}}
for(const pick of [.2,.8]){
 assert.equal(concertDraw(store,()=>pick)(),pick<.5)
 assert.equal(concertDraw(store,()=>assert.fail('second slot should be saved'))(),pick>=.5)
}
for(const storage of [null,{getItem(){throw Error()},setItem(){throw Error()}}]){
 const draw=concertDraw(storage)
 for(let i=0;i<100;i++)assert.notEqual(draw(),draw())
}
const route=new Route(network,shapes,'B',false),u=new Service(route,0,false,noop)
const busker=new Atmosphere(true,0,()=>0),standard=new Atmosphere(false,0,()=>0)
for(const schedule of [busker,standard]){
 assert.equal(schedule.next(u,31,true,true),undefined)
 assert.equal(schedule.next(u,32,false,true),undefined)
 assert.equal(schedule.next(u,32,true,false),undefined)
 assert.equal(schedule.next(u,32,true,true),'warning')
 schedule.played('warning',32)
 assert.equal(schedule.next(u,136,true,true),undefined)
 assert.equal(schedule.next(u,137,true,true),'warning')
}
const far=musicLevel(u)
u.walker.x=2.1;u.walker.z=3
const near=musicLevel(u)
assert(far>0&&near>3*far)
u.door=0
assert(musicLevel(u)>0&&musicLevel(u)<near/3)
u.door=1
u.concert=true
u.enter()
assert.equal(u.walker.car,2)
const loud=musicLevel(u)
assert(loud>5*near)
for(const car of [0,1,3,4,5]){
 u.walker.car=car
 assert(musicLevel(u)>0&&musicLevel(u)<loud/5)
}
u.close()
assert.equal(busker.next(u,137,true,true),undefined)
u.update(2.1)
u.s=u.next.s-3
assert.equal(busker.next(u,138,true,true),undefined)

// Track source lifetimes, seeks and volume targets with a controllable audio clock.
const gain=()=>({connect(dest){this.dest=dest},disconnect(){this.dest=null},gain:{cancelScheduledValues(){},setTargetAtTime(v){this.target=v}}})
const audio=new Sound(),game=new Service(route,0,false,noop)
audio.ctx={currentTime:0,state:'running',createGain:gain,createBufferSource(){
 return {connect(dest){this.dest=dest},disconnect(){this.dest=null},start(t,offset){this.offset=offset},stop(){this.stopped=true}}
}}
audio.master=gain();audio.mix=gain();audio.events=gain();audio.output=gain()
audio.pa=audio._gain(audio.output,1)
audio._note=dest=>assert.equal(dest,audio.pa)
audio.clips.set('avviso',{duration:2})
audio.clips.set('canto',null)
audio.journey(true)
game.concert=true
assert.equal(audio.songTime(.25),.25)
audio.enable(true)
audio.onboard(game,true)
assert.equal(audio.songTime(.25),.5)
audio.clips.set('canto',{duration})
audio.onboard(game,true)
const first=audio.song
assert(first.loop&&first.offset===.5)
// The two delayed tunnel taps are fed from the train mix only.
assert.equal(audio.musicGain.dest,audio.master)
assert.equal(audio.musicGain.gain.target,far)
game.enter()
audio.ctx.currentTime=duration*3+1
audio.onboard(game,false)
assert.equal(audio.songTime(),1.5)
assert.equal(audio.musicGain.gain.target,loud)
game.select('cab')
audio.onboard(game,false)
assert(audio.musicGain.gain.target<loud/5)
game.select('car')
assert.equal(audio.onboard(game,true),warning)
assert.equal(audio.recorded.dest,audio.pa)
assert.equal(audio.pa.gain.value,1)
assert.equal(audio.musicGain.gain.target,loud)
audio.ctx.currentTime+=1
assert.equal(audio.onboard(game,true),warning)
assert.equal(audio.musicGain.gain.target,loud)
assert.equal(audio.song,first)
audio.ctx.currentTime+=4
audio.announce('Prossima fermata. Colosseo')
assert(audio.busyUntil>audio.ctx.currentTime)
assert.equal(audio.onboard(game,true),'♫ '+verseAt(6.5))
assert.equal(audio.musicGain.gain.target,loud)
assert.equal(audio.song,first)
game.walker.car=1
audio.onboard(game,true)
assert.equal(audio.musicGain.gain.target,musicLevel(game))
game.walker.car=2
audio.onboard(game,true)
assert.equal(audio.musicGain.gain.target,loud)
assert.equal(audio.songTime(),6.5)
const oldPA=audio.pa
audio.update({paused:true})
assert.equal(oldPA.dest,null)
assert.equal(audio.pa.dest,audio.output)
assert.equal(audio.pa.gain.value,1)
assert.equal(audio.songTime(10),6.5)
audio.paused=false;audio._gate()
audio.onboard(game,true)
assert.equal(audio.song,first)
audio.enable(false)
assert(first.stopped)
assert.equal(audio.songTime(duration+2),8.5)
audio.enable(true)
audio.onboard(game,true)
const second=audio.song
assert(second.loop&&second.offset===8.5)
assert.equal(audio.musicGain.dest,audio.master)
audio.journey(false)
audio.onboard(game,true)
assert(second.stopped&&!audio.song)
audio.journey(true)
audio.onboard(game,true)
assert.equal(audio.song.offset,0)

// Exercise all partial-download combinations. One synthetic sample per
// second identifies which song is actually playing under the captions.
const fakeBuffer=(_,length)=>{
 const channel=new Float32Array(length)
 return {duration:length,getChannelData:()=>channel}
}
for(let mask=0;mask<2**songs.length;mask++){
 const live=new Sound()
 live.ctx={...audio.ctx,currentTime:0,sampleRate:1,createBuffer:fakeBuffer,decodeAudioData:async clip=>clip}
 live._fetch=async file=>{
  const index=songs.findIndex(song=>song.file===file)
  if(!(mask&(1<<index)))throw Error('Missing recording')
  const clip=fakeBuffer(1,songs[index].length)
  clip.getChannelData().fill(index)
  return clip
 }
 if(!mask){await assert.rejects(live._concert());continue}
 const clip=await live._concert()
 live.clips.set('canto',clip)
 const present=songs.filter((_,index)=>mask&(1<<index))
 const length=present.reduce((sum,song)=>sum+song.length,0)
 for(const {start} of songs){
  live.playhead=start
  live._startSong(0)
  assert.equal(live.song.loopEnd,length)
  assert.equal(songAt(live.songTime()),present.find(song=>song.start>=start)||present[0])
  for(let second=0;second<=length;second++){
   live.ctx.currentTime=second
   const index=clip.getChannelData()[(live.song.offset+second)%length]
   assert.equal(songAt(live.songTime()),songs[index])
  }
  live._stopSong()
  live.ctx.currentTime=0
 }
}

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
