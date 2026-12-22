import {songs,songAt} from './rhythm.js?v=pulizia'
import {concertCar} from './carriage.js?v=pulizia'
import {icon} from './icons.js?v=roma'

// One collection per browser. Station codes keep the two levels at Termini
// distinct, but the B and B1 share all the stops south of Bologna.
const storageKey='metroroma.achievements.1'
const outdoors=['B02','B15','B16','B17','B18','B19']
const termini=['A12','B11']
const groups=['Journeys','Around Rome','Encounters','Driving']
export class Achievements{
 constructor(network,storage){
  try{this.store=storage===undefined?globalThis.localStorage:storage}catch{}
  const stops=new Map(Object.values(network).flat().map(s=>[s.code,s]))
  this.visited=new Set()
  this.heard=new Set()
  this.byId=new Map()
  this.pending=[]
  const item=(id,symbol,title,task,goal=1,parts=null)=>{
   const award={id,symbol,title,task,goal,count:0,parts}
   this.byId.set(id,award)
   return award
  }
  const locations=codes=>codes.map(code=>[code,stops.get(code).line+' · '+stops.get(code).name])
  const route=(line,title)=>{
   const list=network[line]
   return item(line,line,title,'Percorri tutta la '+line+' in un viaggio.',list.length-1)
  }
  this.groups=[
   [item('ride','train','Un biglietto, grazie','Fai una fermata da passeggero.'),
    route('A','Da un capo all’altro'),route('B','Tutta la blu'),route('B1','La diramazione')],
   [item('walk','foot','Du’ passi','Cammina per 500 metri, anche in più viaggi.',500),
    item('change','swap','Tutte le strade','Visita entrambi i livelli di Termini, A e B.',2,locations(termini)),
    item('sky','sun','A cielo aperto','Visita le sei stazioni all’aperto.',outdoors.length,locations(outdoors)),
    item('all','map','Roma, tutta','Visita tutte le stazioni.',stops.size,locations([...stops.keys()]))],
   [item('cat','cat','Gattaro','Guarda da vicino un gatto in banchina.'),
    item('rose','rose','Una rosa per te','Trova il venditore di rose nel tuo vagone.'),
    item('ten','shirt','C’è solo un capitano','Avvista un passeggero raro.'),
    item('songs','music','A grande richiesta','Ascolta almeno 5 secondi di ogni canzone nel vagone del cantante.',songs.length,songs.map(s=>[s.id,s.title]))],
   [item('drive','wheel','Macchinista','Completa una fermata senza assistenza e senza saltare la tratta.'),
    item('target','target','Al centimetro','Fermati manualmente entro 50 cm dal punto di arresto.'),
    item('safe','check','Come da manuale','Fai tre fermate consecutive in manuale senza superare i limiti.',3)]
  ]
  this.metres=0
  this.sync()
 }
 // A journey opened from the atlas may have its own tab. Merge its
 // collections and best scores before saving or opening the menu.
 sync(){
  if(!this.store)return
  let saved
  try{saved=JSON.parse(this.store.getItem(storageKey))}catch{return}
  if(!saved)return
  for(const a of this.byId.values()){
   if(a.parts){
    const music=a.id==='songs',set=music?this.heard:this.visited
    const list=music?saved.heard:saved.visited
    if(Array.isArray(list))for(const [id] of a.parts)if(list.includes(id))set.add(id)
    a.count=a.parts.filter(([id])=>set.has(id)).length
   }else{
    const n=saved.scores?.[a.id]
    if(Number.isFinite(n))a.count=Math.max(a.count,Math.min(a.goal,Math.floor(n)))
   }
  }
  this.metres=Math.max(this.metres,this.byId.get('walk').count)
 }
 save(){
  if(!this.dirty)return
  this.dirty=false
  if(!this.store)return
  this.sync()
  const scores=Object.fromEntries([...this.byId].map(([key,v])=>[key,v.count]))
  try{this.store.setItem(storageKey,JSON.stringify({scores,visited:[...this.visited],heard:[...this.heard]}))}
  catch{this.store=null}
 }
 // Write only after meaningful changes. Rendering an already seen item
 // and spending time in a station cost no storage reads or writes.
 advance(key,value=1){
  const a=this.byId.get(key)
  if(a.count===a.goal||value<=a.count)return
  a.count=Math.min(a.goal,value)
  this.dirty=true
  if(a.count===a.goal)this.pending.push(a)
 }
 visit(stop){
  if(this.visited.has(stop.code))return
  this.visited.add(stop.code)
  this.advance('all',this.visited.size)
  for(const key of ['sky','change']){
   const found=this.byId.get(key).parts.filter(([id])=>this.visited.has(id))
   this.advance(key,found.length)
  }
 }
 start(u){
  this.sync()
  this.index=u.index
  this.manual=u.driver
  this.streak=0
  this.track=null
  this.listening=0
  this.pending.length=0
  this.visit(u.at)
  this.save()
 }
 walk(metres){
  if(this.metres>=500||metres<=0)return
  const previous=Math.floor(this.metres/10)
  this.metres+=metres
  this.advance('walk',Math.floor(this.metres))
  if(previous!==Math.floor(this.metres/10))this.save()
 }
 update(u,audio,dt){
  if(u.assist||u.skipUsed||u.state==='missed')this.manual=false
  if(this.index!==u.index){
   this.index=u.index
   this.visit(u.at)
   if(!u.driver)this.advance('ride')
   if(u.start===0)this.advance(u.r.line,u.index)
   const result=u.performance.at(-1)
   if(this.manual&&result&&!result.assisted){
    this.advance('drive')
    if(result.error<=.5)this.advance('target')
    this.streak=result.limit===0?this.streak+1:0
    this.advance('safe',this.streak)
   }else this.streak=0
   this.manual=u.driver&&!u.assist
   this.save()
  }
  if(u.state==='dwell')this.manual=u.driver&&!u.assist
  if(this.heard.size===songs.length)return
  const listening=u.concert&&u.onBoard&&u.view==='car'&&u.walker.car===concertCar&&
    audio.enabled&&audio.song&&audio.ctx?.state==='running'
  const track=listening&&u.songTime>=0?songAt(u.songTime)?.id:null
  if(track!==this.track){this.track=track;this.listening=0}
  if(!track||this.heard.has(track))return
  this.listening+=dt
  if(this.listening>=5){
   this.heard.add(track)
   this.advance('songs',this.heard.size)
   this.save()
  }
 }
 look(u,g){
  if(g.sawCat&&u.onPlatform&&u.view==='platform')this.advance('cat')
  if(u.onBoard&&u.view==='car'){
   if(g.sawRoses)this.advance('rose')
   if(g.sawTen)this.advance('ten')
  }
  if(this.pending.length)this.save()
 }
 get completed(){return [...this.byId.values()].filter(a=>a.count===a.goal).length}
 get total(){return this.byId.size}
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function awardList(book,filter='all'){
 return book.groups.map((list,i)=>{
  const items=list.filter(a=>filter==='all'||(filter==='earned')===(a.count===a.goal)).map(a=>{
   const done=a.count===a.goal
   const emblem=['A','B','B1'].includes(a.id)?a.id:icon(a.symbol)
   const number=a.goal===1?'':a.count+' / '+a.goal+(a.id==='walk'?' m':'')
   const record=['A','B','B1','safe'].includes(a.id)&&a.count>0
   const status=done?icon('check'):a.goal===1?icon('lock'):(record?'Best · ':'')+number
   const bar=!done&&a.goal>1?'<progress aria-label="'+a.title+'" max="'+a.goal+'" value="'+a.count+'"></progress>':''
   const parts=a.parts?.map(([id,name])=>{
    const checked=(a.id==='songs'?book.heard:book.visited).has(id)
    return '<li class="'+(checked?'seen':'')+'">'+(checked?icon('check'):'<span></span>')+esc(name)+'</li>'
   })
   const more=parts?'<details><summary>'+(a.id==='songs'?'Playlist':'Stations')+' · '+number+'</summary><ul>'+parts.join('')+'</ul></details>':''
   return '<li class="award '+(done?'earned':'')+'"><div class="emblem e-'+a.id+'">'+emblem+'</div><div class="goal"><div class="goal-head"><strong lang="it">'+a.title+'</strong><span aria-label="'+(done?'Unlocked':'Locked '+number)+'">'+status+'</span></div><p lang="it">'+esc(a.task)+'</p>'+bar+more+'</div></li>'
  }).join('')
  return items?'<section><h3>'+groups[i]+'</h3><ul>'+items+'</ul></section>':''
 }).join('')||'<p class="empty-awards">'+(filter==='earned'?'Ride one stop as a passenger to earn your first achievement.':'You’ve unlocked every achievement!')+'</p>'
}
