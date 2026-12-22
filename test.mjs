import {assemble,Route} from './route.js'
import {Service} from './service.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const load=f=>JSON.parse(fs.readFileSync('./'+f+'.json'))
const network=assemble(load('track'),load('styles')),shapes=load('shapes'),gallery=load('gallery/index')
const audio={announce(){},door(){}}
for(let key of ['A','B','B1'])for(let rev of [false,true]){
 let r=new Route(network,shapes,key,rev),game=new Service(r,0,false,audio)
 for(let s of r.stops){
  if(gallery.find(a=>a.file==s.code+'.webp')?.name!==s.name)throw Error(s.name)
  if(!s.refs.length)throw Error('Missing reference')
  assert(fs.statSync('gallery/'+s.code+'.webp').size>1000)
  assert(Number.isFinite(r.pos(s.s).yaw))
 }
 assert.equal(r.boundaries.length,new Set(r.boundaries).size)
 game.enter()
 while(game.elapsed<3900&&!game.ended)game.update(.2)
 console.log(key,rev,game.at.name,game.performance.length,game.state,game.elapsed.toFixed(1),Math.max(...game.performance.map(s=>s.limit)).toFixed(2))
 assert(game.ended)
 assert.equal(game.performance.length,r.stops.length-1)
 assert(game.performance.every(stop=>stop.error<.1&&stop.limit===0))
 const u=new Service(r,0,true,audio)
 u.adjust(1)
 assert.equal(u.power,0)
 u.enter()
 u.update(2.2)
 u.adjust(1)
 u.update(10)
 assert(u.v>8&&u.door===0)
 u.skip()
 u.update(23)
 assert.equal(u.state,'missed')
 u.retry()
 u.assist=true
 u.update(30)
 assert.equal(u.index,1)
 assert.equal(u.at.code,r.stops[1].code)
}
