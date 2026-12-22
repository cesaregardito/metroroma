import assert from 'node:assert/strict'
import {edition,refreshPaper,newspaper} from './giornale.js?v=roma'
const paint=new Proxy({}, {get:(t,k)=>t[k]??(()=>paint)})
let canvases=0
globalThis.document={createElement(){canvases++;return {getContext:()=>paint}}}
const rotation=new Set()
for(let day=1;day<=8;day++){
 const now=new Date(Date.UTC(2026,11,day,12))
 const {pages}=edition(now)
 assert.equal(new Set(pages.map(p=>p.id)).size,4)
 assert.equal(pages[2].id,0)
 assert.equal(pages[2].title.concat(pages[2].sub).join(' '),'Piove soltanto se stendi i panni')
 rotation.add(pages[0].id)
}
assert.deepEqual(rotation,new Set([4,14,15,24,51,56,57,63]))
for(const [month,hour] of [[11,23],[6,22]]){
 const midnight=Date.UTC(2026,month,5,hour)
 const before=edition(new Date(midnight-1)),after=edition(new Date(midnight))
 assert.notEqual(before.date,after.date)
 assert.notEqual(before.pages[0].id,after.pages[0].id)
 refreshPaper(new Date(midnight-1))
 const old=[0,1,2,3].map(newspaper),revision=old[0].revision
 refreshPaper(new Date(midnight-1));assert.equal(old[0].revision,revision)
 old[0].levels=[1]
 refreshPaper(new Date(midnight))
 assert.equal(old[0].revision,revision+1)
 assert.equal(old[0].levels,null)
 old.forEach((tex,i)=>assert.equal(tex,newspaper(i)))
}
assert.equal(canvases,4)
console.log({headlines:rotation.size,canvases})
