import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assemble,Route} from './route.js?v=binari'
import {bayLength,platformWidth} from './access.js?v=pulizia'
import {doorDistance} from './carriage.js?v=pulizia'
import {platformLayout,Walker} from './walking.js?v=edicola'
import {drawCat} from './gatti.js?v=roma'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const network=assemble(load('track'),load('styles'),load('access')),shapes=load('shapes')
const outdoor=new Set(['B02','B15','B16','B17','B18','B19']),coats=new Set(),poses=new Set()
let count=0,total=0
for(const line of ['A','B','B1'])for(const reverse of [false,true]){
 const r=new Route(network,shapes,line,reverse)
 for(const s of r.stops){
  const player=new Walker()
  player.reset({r,at:s},true)
  for(const other of [false,true]){
   const label=[line,reverse,s.code,other].join('/'),{bays,walkers}=platformLayout(r,s,other)
   const all=bays.flatMap((bay,i)=>bay.flatMap(b=>b.child?[b,b.child]:[b])
    .map(b=>({...b,z:i*bayLength-r.half+b.z})))
   const cats=all.filter(b=>b.kind==='cat')
   const origin=other?r.separation(s.s):0,side=other?-s.side:s.side
   total++
   if(!outdoor.has(s.code)){
    assert.equal(cats.length,0,label)
    continue
   }
   assert.equal(cats.filter(b=>!b.seated).length,other?0:1,label)
   assert.equal(cats.filter(b=>b.seated).length,1,label)
   for(const c of cats){
    assert(r.open(s.s+c.z),label)
    assert((c.x-origin)*side>3.5&&(c.x-origin)*side<1.52+platformWidth(r,s)-.3,label)
    assert((other?s.farGates:s.gates).every(g=>Math.abs(g.z-c.z)>g.span/2+.24),label)
    assert(walkers.every(b=>Math.abs(c.x-b.x)>.6&&(!b.child||Math.abs(c.x-b.child.x)>.5)),label)
    if(c.seated)assert(all.some(b=>b.kind==='bench'&&b.z===c.z&&Math.abs(b.x-c.x)<.12),label)
    else assert(doorDistance(c.z)>1&&Math.hypot(player.x-c.x,player.z-c.z)>2,label)
    for(const b of all){
     if(b===c||b.kind==='bench'&&c.seated)continue
     assert(Math.abs(c.x-b.x)>b.w/2+.22||Math.abs(c.z-b.z)>b.depth/2+.22,label+' '+b.kind)
    }
    coats.add(c.coat);poses.add(!!c.loaf);count++
   }
  }
 }
}
assert.equal(coats.size,5)
assert.equal(poses.size,2)

// Only a nearby, visible cat on the player's platform triggers the achievement.
const player={stop:{s:0},x:0,z:0,blocks:[]}
function render({x=0,z=2.6,who=player,coat=0,loaf=false}={}){
 const models=[]
 const g={cam:{x:0,y:2.58,z:0},sa:0,ca:1,sb:-.4,cb:Math.sqrt(.84),rx:.9,ry:.6,
  draw(mesh){models.push(mesh)}}
 drawCat(g,{x,y:1.072,z,s:z,yaw:0},{x,coat,loaf},who)
 return {seen:!!g.sawCat,models}
}
assert(render().seen)
assert(!render({x:2}).seen)
assert(!render({z:4.2}).seen)
assert(!render({who:null}).seen)
assert(!render({who:{...player,blocks:[{kind:'person',x:.1,z:1,w:.5}]}}).seen)
assert.equal(render({z:26}).models.length,0)
assert.equal(render({z:-2}).models.length,0)
for(const coat of coats)for(const loaf of poses){
 const {models}=render({coat,loaf})
 assert.equal(models.length,2)
 let quads=0
 for(const [i,m] of models.entries()){
  assert.strictEqual(m,render({coat,loaf}).models[i])
  assert.equal(m.batches.size,1)
  const data=m.batches.get(null)
  assert(data.every(Number.isFinite))
  quads+=data.length/17
 }
 assert(quads<350)
}
console.log('Gatti verificati su',total,'banchine,',count,'presenze,',coats.size,'mantelli e',poses.size,'pose')
