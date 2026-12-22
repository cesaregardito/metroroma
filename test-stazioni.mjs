import assert from 'node:assert/strict'
import fs from 'node:fs'
import {assemble,Route} from './route.js?v=pulizia'
import {campaign,posterNumber} from './manifesti.js?v=pulizia'
const read=file=>JSON.parse(fs.readFileSync(file+'.json','utf8'))
const access=read('access'),notes=read('riscontri'),photos=read('gallery/index')
const net=assemble(read('track'),read('styles'),access),shapes=read('shapes')
const stations=[...net.A,...net.B,...net.B1.slice(0,4)]
assert.equal(stations.length,53)
assert.deepEqual(new Set(Object.keys(notes)),new Set(stations.map(s=>s.code)))
const retired=new Set([3,10,11,12,30,33,37,42,47,50])
const catalogue=Array.from({length:50},(_,i)=>i+1).filter(n=>!retired.has(n))
catalogue.push(57,58,62,66,71,76,77,81,82)
assert.deepEqual(campaign.map(ad=>ad[4]),catalogue)
assert.equal(campaign[posterNumber('B13',7)][4],82)
assert.equal(campaign.find(ad=>ad[4]===77)[1].replace('|',' ').toLowerCase(),"cinque euro dotto'")
for(const field of [0,1])assert.equal(new Set(campaign.map(ad=>ad[field])).size,catalogue.length)
for(const [brand,headline,sub,kind,number] of campaign){
 assert(brand&&headline&&kind)
 assert.equal(sub==='',number===13||number===77)
 assert(headline.split('|').length<=2)
}
const count={}
for(const {code,access} of stations){
 const {coverage,plans}=access.survey
 const {observed,model,limits,refs}=notes[code]
 assert(['none','platform','concourse','site'].includes(coverage),code)
 assert.equal(plans.length===0,coverage==='none',code)
 count[coverage]=(count[coverage]||0)+1
 for(const field of [observed,model,limits,notes[code].access])assert(field.length>50,code)
 assert(new Set(refs).size>=3,code)
 const photo=photos.find(p=>p.file===code+'.webp')
 assert(photo?.author&&photo.license&&fs.existsSync('gallery/'+photo.file),code)
 for(const url of [...plans,...refs,photo.url,photo.licUrl])assert(/^https?:$/.test(new URL(url).protocol),code)
}
for(const reverse of [false,true]){
 const ids=new Set()
 for(const line of Object.keys(net)){
  const r=new Route(net,shapes,line,reverse)
  // The wall map remains the same in both directions. Count the joint
  // section once even in a train that runs only to one of the two termini.
  const {main,branch,fork}=r.diagram
  const printed=[...main,...branch].map(s=>s.code)
  assert.equal(printed.length,line==='A'?27:26)
  assert.equal(new Set(printed).size,printed.length)
  if(line==='A'){
   assert.deepEqual(main,net.A)
   assert.equal(fork,-1)
   assert.equal(branch.length,0)
  }else{
   assert.deepEqual(main,net.B.slice().reverse())
   assert.equal(main[fork].name,'Bologna')
   assert.deepEqual(branch.map(s=>s.code),['B104','B103','B102','B101'])
   assert.deepEqual([...main.slice(0,fork+1),...branch].map(s=>s.code),net.B1.map(s=>s.code).reverse())
  }
  for(const s of r.stops){
   assert(printed.includes(s.code))
   assert(s.gates.length&&s.gates.every(g=>Number.isFinite(g.z)),s.code)
   for(let bay=0;bay<r.half/5;bay++){
    const id=posterNumber(s.code,bay,reverse)
    assert(campaign[id])
    ids.add(id)
   }
   if(s.code==='B13')assert.equal(s.gates.find(g=>g.type==='interchange').hall,reverse)
  }
 }
 assert.equal(ids.size,campaign.length)
}
console.log('Station records:',stations.length,count,'Unique posters:',campaign.length)
