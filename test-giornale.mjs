import assert from 'node:assert/strict'
import {edition,startPaper,newspaper} from './giornale.js?v=edicola'

const now=new Date('2026-12-23T12:00:00Z')
const ids=[4,14,15,24,51,56,57,63]
const covers=new Set()
function check({pages},previous){
 assert.equal(pages.length,4)
 assert.equal(pages[2].id,0)
 assert.equal(pages[2].title.concat(pages[2].sub).join(' '),'Piove soltanto se stendi i panni')
 const news=[pages[0].id,pages[1].id,pages[3].id]
 assert.equal(new Set(news).size,3)
 assert(news.every(id=>ids.includes(id)&&!previous.includes(id)))
 return news
}
// Exercise every ordered issue and every possible successor on one date.
function draw(date,previous,i,j,k){
 const n=ids.length-previous.length
 const values=[(i+.5)/n,(j+.5)/(n-1),(k+.5)/(n-2)]
 return check(edition(date,previous,()=>values.shift()),previous)
}
const issues=new Set()
for(let i=0;i<8;i++)for(let j=0;j<7;j++)for(let k=0;k<6;k++){
 const first=draw(now,[],i,j,k)
 covers.add(first[0])
 issues.add(first.join())
 const next=new Set()
 for(let a=0;a<5;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++)
  next.add(draw(now,first,a,b,c).join())
 assert.equal(next.size,60)
}
assert.equal(issues.size,336)
assert.deepEqual(covers,new Set(ids))
for(const [month,hour] of [[11,23],[6,22]]){
 const midnight=Date.UTC(2026,month,5,hour)
 const before=edition(new Date(midnight-1)),after=edition(new Date(midnight))
 assert.equal(before.date,'05.'+(month===11?'12':'07')+'.2026')
 assert.equal(after.date,'06.'+(month===11?'12':'07')+'.2026')
}

let canvases=0,writes=0
let stored=JSON.stringify(ids.slice(0,3))
globalThis.localStorage={
 getItem:()=>stored,
 setItem(key,value){assert.equal(key,'metroroma.paper.1');stored=value;writes++}
}
globalThis.document={createElement(){
 canvases++
 const ctx=new Proxy({text:[],fillText(s){this.text.push(s)}},{get:(t,k)=>t[k]??(()=>ctx)})
 return {getContext:()=>ctx}
}}
const textures=()=>[0,1,2,3].map(newspaper)
const old=textures()
assert.equal(writes,0,'The atlas should never consume a journey')
const first=()=>0
startPaper(now,first)
assert.deepEqual(JSON.parse(stored),ids.slice(3,6))
const revisions=old.map(t=>t.revision)
for(let i=0;i<20;i++)textures().forEach((t,index)=>{
 assert.equal(t,old[index])
 assert.equal(t.revision,revisions[index])
 t.levels=[1]
})
assert.equal(writes,1)
startPaper(now,first)
assert.deepEqual(JSON.parse(stored),ids.slice(0,3))
old.forEach((tex,i)=>{
 assert.equal(tex.revision,revisions[i]+(i===2?0:1))
 assert.deepEqual(tex.levels,i===2?[1]:null)
})
startPaper(new Date(+now+86400000),first)
assert.equal(old[2].revision,revisions[2]+1)
assert.equal(old[2].levels,null)
assert.equal(writes,3)
// A browser blocking storage still gets a different edition in memory.
Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('blocked')}})
for(let i=0;i<4;i++){
 startPaper(now,first)
 const lines=old[0].c.getContext('2d').text
 assert.equal(lines.at(lines.lastIndexOf('ER BINARIO')+2),i%2?'Condominio elegge':'Prati, trovato')
}
textures().forEach((t,i)=>assert.equal(t,old[i]))
assert.equal(canvases,4)
console.log({covers:covers.size,issues:issues.size,successors:60,canvases})
