import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {recentCache} from './engine.js?v=pulizia'

// Browsers cache modules by URL, including the query string. A second
// spelling can create a second renderer cache or passenger list.
const modules=new Map()
function visit(file){
 const url=new URL(file,import.meta.url),name=url.pathname.split('/').pop()
 if(modules.has(name)){
  assert.equal(url.href,modules.get(name),'Two URLs for '+name)
  return
 }
 modules.set(name,url.href)
 const source=readFileSync(url,'utf8')
 for(const [,dependency] of source.matchAll(/^import .*?from\s*['"](.+?)['"]/gm))visit(dependency)
}
for(const page of ['index.html','stazioni.html']){
 const html=readFileSync(new URL(page,import.meta.url),'utf8')
 const entry=html.match(/<script type="module" src="([^"]+)"/)
 assert(entry,page)
 visit(entry[1])
}
const scripts=readdirSync(new URL('.',import.meta.url)).filter(name=>name.endsWith('.js'))
assert.deepEqual([...modules.keys()].sort(),scripts.sort())

// One shared layout cache ensures a test sees the same walkers as the game.
for(const name of readdirSync(new URL('.',import.meta.url)).filter(s=>s.endsWith('.mjs'))){
 const source=readFileSync(new URL(name,import.meta.url),'utf8')
 for(const [,dependency] of source.matchAll(/^import .*?from\s*['"](\.\/.+?)['"]/gm))visit(dependency)
}

// Reading an entry protects it from the next eviction.
const get=recentCache(2)
const first=get('A',()=>({}))
get('B',()=>({}))
assert.equal(get('A',assert.fail),first)
get('C',()=>({}))
assert.equal(get('A',assert.fail),first)
assert.equal(get('B',()=>42),42)
console.log({modules:modules.size})
