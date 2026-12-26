import {concertCar,speakerOffset} from './carriage.js?v=pulizia'
import {Renderer,clamp} from './engine.js?v=pulizia'
import {assemble,Route,lineColors as colors} from './route.js?v=binari'
import {Service} from './service.js?v=vagoni'
import {Train} from './train.js?v=vagoni'
import {World} from './world.js?v=vagoni'
import {Sound} from './sound.js?v=suono1'
import {mouseLook} from './mouselook.js?v=sguardo'
import {concertOpener,songAt} from './rhythm.js?v=pulizia'
import {concertDraw,guestDraw} from './atmosphere.js?v=pulizia'
import {drawCab} from './cab.js?v=pulizia'
import {icon} from './icons.js?v=roma'
import {Achievements,awardList} from './traguardi.js?v=roma'
import {roseDraw} from './rose.js?v=vagoni'
import {startPaper} from './giornale.js?v=edicola'
import {currentExit,exitVector,isArcade,previewGate,landingView} from './access.js?v=pulizia'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const show=(q,v)=>$(q).hidden=!v
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,txt)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+'</a>'
const badge=l=>'<span class="badge tinybadge" style="--line:'+colors[l]+'">'+l+'</span>'
const keys=new Set(),audio=new Sound(),dialog=$('#dialog')
let preview=new URLSearchParams(location.search).get('concerto')==='1'
let previewRoses=new URLSearchParams(location.search).get('rose')==='1'
let line='A',start=0,reverse=false,driver=false,sound=true,announcements=true,clock=1,helpful=true
let book,editLine,editStart,editDir,gline,gindex,net,track,shapes,photos,game,world,engine,train,drag,dirty=true,lastRender=0
let lastTime=0,controlKey='',currentModal='',timer=null
const lines=['A','B','B1'],views={platform:'Platform',car:'Carriage',cab:'Cab',front:'Track',outside:'Exterior'}
function report(e){$('#error').textContent='The simulator could not continue. '+(e.message||e);show('#error',true);console.error(e)}
window.addEventListener('error',e=>report(e.error||e.message))
function soundIcon(){
 let a=$('button[data-a=sound]')
 a.innerHTML=icon(sound?'sound':'mute');a.setAttribute('aria-label',sound?'Mute':'Enable sound');a.title=sound?'Mute sound':'Enable sound'
}
function selectHome(){
 let a=net[line]
 if(start==0)reverse=false
 if(start==a.length-1)reverse=true
 $('#routeBadge').textContent=line
 document.documentElement.style.setProperty('--line',colors[line])
 $('#from').textContent=a[start].name;$('#to').textContent='Towards '+(reverse?a[0]:a.at(-1)).name
 $$('#mode button').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===driver))
 $$('.lines button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.a==line);b.style.setProperty('--bg',colors[b.dataset.a])})
}
async function init(){
 for(let i of $$('i[data-i]'))i.innerHTML=icon(i.dataset.i)
 soundIcon()
 let styles,access
 ;[track,shapes,styles,photos,access]=await Promise.all(['track','shapes','styles','gallery/index','access'].map(n=>fetch(n+'.json'+(n==='styles'||n==='access'?'?v=giubileo2':'')).then(r=>r.json())))
 await Promise.allSettled([document.fonts.load('italic 900 48px Title'),document.fonts.load('700 28px Barlow')])
 net=assemble(track,styles,access)
 book=new Achievements(net)
 const query=new URLSearchParams(location.search),code=query.get('station')
 if(query.get('mode')==='driver')driver=true
 if(code){
  const l=lines.find(k=>net[k].some(s=>s.code===code))
  if(l){line=l;start=net[l].findIndex(s=>s.code===code);reverse=query.get('dir')==='reverse'}
 }
 selectHome();$('#go').disabled=false
 if(!document.fullscreenEnabled)$('[data-a=full]').hidden=true
 // WebKit can grant audio on the touch itself, before the synthetic click.
 const wake=e=>{
  if(!sound||document.hidden||dialog.open)return
  if(game){
   if(audio.enabled)audio.recover()
   else audio.enable(true)
  }else if(e.target.closest?.('#go')&&!$('#go').disabled)audio.prime()
 }
 for(const type of ['touchend','pointerup','keydown']){
  document.addEventListener(type,wake,{capture:true,passive:true})
 }
 document.addEventListener('click',click)
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
}
function play(){
 // Activate while the gesture is still fresh, before the WebGL setup.
 audio.enable(sound);audio.update({paused:false})
 resetInput();close()
 selectHome()
 engine=engine||new Renderer($('#world'))
 let route=new Route(net,shapes,line,reverse)
 // One roll for this entire journey, shared by every carriage and stop.
 route.totti=guestDraw()
 route.previewRoses=previewRoses
 route.roses=previewRoses?Math.random():roseDraw()
 route.concert=preview||concertDraw()
 previewRoses=false
 startPaper()
 game=new Service(route,reverse?route.stops.length-1-start:start,driver,{
  door:open=>audio.door(open),announce:text=>{if(announcements)audio.announce(text)}
 })
 book.start(game);awardUntil=0;show('#unlocked',false)
 game.rate=clock
 const query=new URLSearchParams(location.search)
 const previewStation=!driver&&game.at.code===query.get('station')
 if(previewStation){
  const gate=previewGate(game.at)
  const landing=query.get('view')==='scale'&&landingView(game.at,gate)
  if(landing){
   game.walker.x=landing.x;game.walker.z=landing.z
   game.walker.bearing=landing.yaw;game.zoom=gate?.axial ? .90 : .70
  }else if(gate&&query.get('view')==='passaggio'){
   game.walker.x=game.at.side*2.35;game.walker.z=gate.z
   game.walker.bearing=game.at.side*Math.PI/2
  }
 }
 game.songTime=game.concert?concertOpener(preview?query.get('brano'):null):-1
 game.crowdTime=0
 preview=false
 audio.journey(game.concert,game.songTime)
 world=new World(route)
 if(previewStation&&query.get('view')==='schema')world.faceStrip(game)
 train=new Train(route,world.a)
 $('#hud .badge').textContent=line
 document.body.classList.add('running')
 show('#home',false);show('#sim',true);show('#pause',true)
 controlKey='';lastTime=performance.now();dirty=true
 if(helpful)game.note(driver?'Close doors to depart':(matchMedia('(pointer:coarse)').matches?'Left stick to walk · Drag to look':'WASD to walk · Shift to run · Space to jump · Drag to look'),5)
 window.cancelAnimationFrame(timer);timer=requestAnimationFrame(loop)
}
function home(){
 book.save()
 resetInput();close();window.cancelAnimationFrame(timer)
 if(game){start=net[line].findIndex(x=>x.code===game.at.code)}
 game=world=train=null;audio.update({paused:true})
 show('#home',true);show('#sim',false);show('#pause',false);document.body.classList.remove('running')
 selectHome()
}
function modal(name,title,content,wide=false){
 currentModal=name
 if(game){book.save();audio.update({paused:true});resetInput()}
 dialog.classList.toggle('wide',wide)
 $('#modal').innerHTML='<header><h2 id="dialogTitle">'+title+'</h2><button class="iconbtn" data-a="close" aria-label="Close">'+icon('close')+'</button></header><div class="content">'+content+'</div>'
 if(!dialog.open)dialog.showModal()
}
function close(){
 if(dialog.open)dialog.close()
 currentModal='';dirty=true;lastTime=performance.now()
 if(game)audio.update({paused:false})
}
function linebar(selected){
 return '<div class="linebar">'+lines.map(l=>'<button data-line="'+l+'" style="--bg:'+colors[l]+'" class="'+(l==selected?'active':'')+'">'+badge(l)+' Line '+l+'</button>').join('')+'</div>'
}
function dropdown(stops,selection,id){
 return '<select aria-label="Station" id="'+id+'">'+stops.map((s,i)=>'<option value="'+i+'" '+(selection==i?'selected':'')+'>'+s.name+'</option>').join('')+'</select>'
}
const stopCount=n=>n+(n===1?' stop':' stops')
const duration=t=>Math.floor(t/60)+' min '+Math.floor(t%60)+' s'
function choose(){
 let a=net[editLine],end=a.length-1
 if(editStart===0)editDir=false
 if(editStart===end)editDir=true
 let target=editDir?0:end,dist=Math.abs(a[target].s-a[editStart].s)/1000
 modal('choose','Choose your journey',`<div class="stack">${linebar(editLine)}
  <label><span class="label">Starting station</span>${dropdown(a,editStart,'pick')}</label>
  <div><span class="label">Direction</span>
  <div class="segment"><button data-a="rev" ${editStart==0?'disabled':''} aria-pressed="${editDir}">${a[0].name}</button><button data-a="fwd" ${editStart==end?'disabled':''} aria-pressed="${!editDir}">${a[end].name}</button></div></div>
  <div class="row"><span class="small">${stopCount(Math.abs(target-editStart))} · ${dist.toFixed(1)} km</span><button data-a="swap">${icon('swap')} Reverse trip</button></div>
  <button class="hot" data-a="confirm">${game?'Start new journey':'Confirm journey'}</button>
 </div>`)
 $('#pick').onchange=e=>{editStart=+e.target.value;choose()}
}
function beginChoose(l,i,dir=reverse){
 editLine=l;editStart=i;editDir=dir;choose()
}
function stationName(s){
 return {'Santa Maria del Soccorso':'S. Maria del Soccorso','Sant’Agnese/Annibaliano':'Sant’Agnese','Porta Furba - Quadraro':'Porta Furba'}[s]||s
}
const titles={Battistini:[-8,-14],Anagnina:[-38,24],Rebibbia:[-26,-15],Laurentina:[-40,25],Jonio:[14,4],Bologna:[9,-9],Termini:[14,8],Colosseo:[-69,10],Spagna:[-58,-11],Piramide:[9,7],'EUR Magliana':[19,-8],'San Giovanni':[13,4]}
function mapArt(l,idx){
 let point=(lat,lon)=>[60+(lon-12.412)*1800,42+(41.951-lat)*2400]
 let pt=s=>point(s.lat,s.lon)
 let svg='<svg viewBox="0 0 442 382" xmlns="http://www.w3.org/2000/svg" aria-label="Network map of Metro A, B and B1">'
 svg+='<path d="M104 -10 Q145 41 156 78 T180 104 T173 133 Q159 172 195 183 T163 232 Q129 265 151 278 T149 308 Q105 321 102 395" fill="none" stroke="#203344" stroke-width="8" opacity=".8"/>'
 for(let k of lines){
  let path=shapes[k].map((p,i)=>(i?'L':'M')+point(p[1],p[2]).map(n=>n.toFixed(1)).join(' ')).join('')
  svg+='<path d="'+path+'" stroke-linejoin="round" stroke="'+colors[k]+'" fill="none" stroke-width="5"/>'
 }
 for(let k of lines)for(let [i,s] of net[k].entries()){
  if(k=='B1'&&i>=4)continue
  let [x,y]=pt(s),o=l=='B1'&&k=='B'&&i>=7?'B1':k,j=o!=k?i-3:i
  let name=s.name
  let sel=o==l&&j==idx
  if(sel)svg+='<circle cx="'+x+'" cy="'+y+'" r="9" stroke="#fff" fill="#121921" stroke-width="2"/>'
  svg+='<circle data-stop="'+o+':'+j+'" cx="'+x+'" cy="'+y+'" r="'+(sel?5:3.6)+'" fill="'+(sel?colors[k]:'#faf8f3')+'" stroke="#16202d" stroke-width="1.3"><title>'+name+'</title></circle>'
  if(titles[name]&&!(k=='B'&&name=='Termini')){
   let [dx,dy]=titles[name];svg+='<text x="'+(x+dx)+'" y="'+(y+dy)+'" style="fill:#f4f4f4;font-size:13px;font-weight:600;paint-order:stroke;stroke:#0f141b;stroke-width:3;pointer-events:none">'+name+'</text>'
  }
 }
 if(game){
  let a=game.at,b=game.target,q=clamp((game.s-a.s)/(b.s-a.s||1))
  let [x,y]=point(a.lat+q*(b.lat-a.lat),a.lon+q*(b.lon-a.lon))
  svg+='<circle cx="'+x+'" cy="'+y+'" r="6" stroke="white" fill="#fd4d30" stroke-width="2"/>'
 }
 return svg+'</svg>'
}
function map(){
 let a=net[gline],s=a[gindex]
 modal('map','Network map',`<div class="mapgrid"><div class="stack"><div class="mapboard">${mapArt(gline,gindex)}</div>
 <div class="row">${badge(gline)}<h3 style="flex:1">${s.name}</h3><button class="iconbtn" data-a="photo" aria-label="Station photo">${icon('image')}</button></div>
 <button class="hot" data-a="fromHere">${game?'Plan new journey':'Start from here'}</button></div>
 <div>${linebar(gline)}<div class="list">${a.map((v,i)=>`<button data-stop="${gline}:${i}" style="--bg:${colors[gline]}" class="${i==gindex?'active':''}"><b></b>${stationName(v.name)}<small>${(v.s/1000).toFixed(1)} km</small></button>`).join('')}</div>
 <span class="small">Distances from ${a[0].name}</span></div></div>`,true)
 const list=$('.list'),sel=list.querySelector('button.active')
 list.scrollTop=sel.offsetTop-list.offsetTop-list.clientHeight*.37
}
function stationSources(s){
 const {photos,plans,evidence,coverage}=s.access.survey
 const text={
  platform:'Platform drawing or section',
  concourse:'Concourse or access plan',
  site:'Street-level plan only',
  none:'No station drawing verified'
 }[coverage]
 const more=[...new Set([...s.access.refs,...s.refs])].filter(url=>!photos.includes(url)&&!plans.includes(url))
 const links=(urls,kind)=>urls.map((url,i)=>link(url,kind+' '+(i+1)+' · '+new URL(url).hostname.replace(/^www\./,''))).join('')
 return `<details class="evidence"><summary>Photos and plans</summary>
 <div class="stack"><div><h3>${text}</h3><p class="small">${esc(evidence)}</p></div>
 ${plans.length?'<div class="references">'+links(plans,'Drawing')+'</div>':''}
 <div class="references">${links(photos,'Photo')}</div>
 ${more.length?'<div class="references">'+links(more,'Source')+'</div>':''}
 <p class="small">The simulation estimates dimensions and positions that the references do not show.</p>
 </div></details>`
}
function gallery(large=false){
 let s=net[gline][gindex],p=photos.find(v=>v.file==s.code+'.webp')
 let pic=`<button data-a="${large?'shrink':'expand'}" class="viewphoto" aria-label="${large?'Return to station guide':'Enlarge photo'}"><img class="photo" alt="${esc(p.caption)}" src="gallery/${p.file}"><span>${icon(large?'minus':'full')}</span></button>
 <div class="credit">${['A05','A06','A09'].includes(s.code)?'Before refurbishment · ':''}${esc(p.caption)}<br>${link(p.url,p.author)} · ${link(p.licUrl,p.license)} · Wikimedia Commons<br>Resized and converted to WebP</div>`
 if(large){
  modal('expanded',s.name,`<div class="stack expanded">${pic}
  <div class="row"><button class="iconbtn" data-a="prev" aria-label="Previous station">${icon('back')}</button><button data-a="shrink">Station guide</button><button class="iconbtn" data-a="next" aria-label="Next station">${icon('next')}</button></div></div>`,true)
  return
 }
 let transfer=''
 if(s.name=='Termini')transfer=gline=='A'?'B':'A'
 if(s.name=='Bologna')transfer=gline=='B1'?'B':'B1'
 let n=s.layout=='split'?'Central platform with cross-passages':s.layout=='island'?'Island platform':s.layout=='stacked'?'Stacked platforms':'Side platforms'
 const list=arr=>[...new Set(arr.filter(x=>x.type!=='lift').map(x=>esc(x.label)))].join(' · ')
 modal('gallery','Station guide',`<div class="gallerygrid"><div class="stack">
 ${pic}
 <div class="references">${link('./stazioni.html?v=sguardo#'+s.code,'Foto e modello 3D')}${link('./stazioni.html?v=sguardo#manifesti','49 manifesti')}</div>
 </div>
 <div class="stack">${linebar(gline)}
 <div class="row"><button class="iconbtn" data-a="prev" aria-label="Previous station">${icon('back')}</button>${dropdown(net[gline],gindex,'browse')}<button class="iconbtn" data-a="next" aria-label="Next station">${icon('next')}</button></div>
 <div><h3>${s.name}</h3><span class="small">${n} · ${gindex+1} of ${net[gline].length}</span></div>
 <p>${esc(s.detail)}</p>
 ${s.layout==='split'?'<p>Walk through the arches to the landing, then look along the tracks for the stairs. The cones mark the opposite platform.</p>':''}
 <div class="rule"><h3>Uscite</h3>
 <p>${s.access.reverse?'→ '+net[gline].at(-1).name+'   ':''}${list(s.access.exits)}</p>
 ${s.access.reverse?'<p>→ '+net[gline][0].name+'   '+list(s.access.reverse)+'</p>':''}</div>
 <p class="small">${esc(s.access.note)}</p>
 ${stationSources(s)}
 ${transfer?'<button class="secondary" data-transfer="'+transfer+'">'+icon('swap')+'Change to line '+transfer+'</button>':''}
 <button class="hot" data-a="fromHere">Start from here</button></div></div>`,true)
 $('#browse').onchange=e=>{gindex=+e.target.value;gallery()}
}
const gateType={stairs:'Stairs',down:'Stairs down',escalator:'Escalators',mixed:'Stairs and escalator',bank:'Stairs and two escalators',passage:'Passage',lift:'Lift lobby',ramp:'Ramp',interchange:'Connection',twin:'Two stairways'}
function exitDistance({at:s,walker:w},g){
 return Math.round(Math.hypot(s.side*s.back-w.x,g.z-w.z-(s.layout==='island'?5:0)))
}
function exits(u){
 const s=u.at
 const items=s.gates.map((g,i)=>({g,i,d:exitDistance(u,g)}))
 const description=g=>g.lanes==='flanked'?'Escalator between stairs':g.cross?(g.towards==null?'Level passage':s.code==='A02'?'Stair landing':'Escalator landing'):gateType[g.type]+(g.down?' · down':'')
 const row=({g,i,d})=>`<button data-a="guide-${i}" aria-pressed="${u.exitTarget===g}"><span><b>${esc(g.label)}</b><small>${description(g)}</small></span><span class="metres">${d} m</span></button>`
 modal('exits','Uscite · '+esc(s.name),`<div class="stack">
 <p>Choose an entrance and follow the arrow with the joystick. Distances are approximate.</p>
 <div class="exit-list">${items.sort((a,b)=>a.d-b.d).map(row).join('')}</div>
 ${u.exitTarget?'<button class="secondary" data-a="cancel-guide">Hide arrow</button>':''}
 <p class="small">${esc(s.access.note)}</p></div>`)
}
function showDirection(u){
 const g=u.exitTarget,w=u.walker
 const {dx,dz}=exitVector(u,g)
 const angle=Math.atan2(dx,dz)-w.heading(u)-u.pan
 const hint=$('#hint')
 if(!hint.classList.contains('guidance')){
  hint.classList.add('guidance')
  hint.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V2M4 10l8-8 8 8"/></svg><span></span>'
 }
 hint.firstElementChild.style.transform='rotate('+angle+'rad)'
 setText(hint.lastElementChild,g.label+' · '+Math.max(1,exitDistance(u,g))+' m')
}
function settings(){
 modal('settings','Settings',`<div class="stack">
  <label class="row">Train and station sounds<input id="audio" type="checkbox" ${sound?'checked':''}></label>
  <label class="row">Italian announcements<input id="speech" type="checkbox" ${announcements?'checked':''}></label>
  <p class="small">Includes occasional pickpocket warnings. Station names use your device’s Italian voice when available.</p>
  <label class="row rule">Driving prompts<input id="prompts" type="checkbox" ${helpful?'checked':''}></label>
  <label><span class="label">Simulation speed</span><select id="clock">${[1,2,4,8].map(n=>'<option value="'+n+'" '+(clock==n?'selected':'')+'>'+n+'×'+(n==1?'  Real time':'')+'</option>').join('')}</select></label>
  <button data-a="close" class="hot">Done</button>
 </div>`)
 $('#audio').onchange=toggleSound;$('#speech').onchange=e=>announcements=e.target.checked
 $('#prompts').onchange=e=>helpful=e.target.checked
 $('#clock').onchange=e=>{clock=+e.target.value;if(game)game.rate=clock}
}
function help(){
 modal('help','How to play',`<div class="guide">
 <p>${link('./stazioni.html?v=sguardo','Foto e modelli delle stazioni')}</p>
 <h3>Passenger</h3><p>Drag the left stick in any direction to walk. Push farther to go faster. Use a second finger to look around as you walk. On a keyboard use W, A, S and D. Hold Shift to run and press Space to jump on the platform or in a carriage.</p><p>Walk through an open door to board or step off. You can also tap Board train or Step off. Tap Wait to keep the train at the station while you explore.</p>
 <p>Each journey has a 70% chance of featuring a guitarist. He starts with one of six Roman songs chosen at random, then continues through the playlist. Tap Board train to join him in the third carriage, or walk through any open door. Follow the lyrics on board or listen from the platform.</p>
 <p>On half of all journeys, a rose seller walks the aisle in carriage 1, 2, 4, 5 or 6. If Board train takes you to the third carriage, tap Step off and then Board train again to reach the seller when he's on board.</p>
 <h3>Achievements</h3><p>Open Achievements on the home screen or in the pause menu. Expand the station and song lists to see what’s missing. To spot a cat, look down on an outdoor platform. To spot the rose seller, look at his bouquet up close. Progress stays in this browser.</p>
 <h3>Uscite</h3><p>Tap Exits on the platform and choose a destination. The arrow shows which way to push the stick. Explore the halls and passages up to the foot of the stairs. Walk back or tap Platform to return.</p>
 <h3 class="rule">Driver</h3><p>Close the doors with Space. Tap W or S to change power or braking by one notch. Coast with X. Brake as the distance to the stopping point counts down. At rest within 5 m on A or 10 m on B, press Space to open the doors.</p>
 <p>Use assisted driving to let the train drive itself. Skip is available on board once you are clear of the doorway. From the platform, the train cameras are previews. Return to Platform to continue walking.</p>
 <div class="row rule"><span>Look around · zoom</span><b>Drag · wheel</b></div>
 <p>Right-click the scene to look around by moving the mouse. Right-click again to return to dragging.</p>
 ${[['Walk','W A S D'],['Run','Hold Shift'],['Jump','Space'],['Turn','← / →'],['Change power','W / S'],['Doors as driver','Space'],['Change camera','C'],['Reset view','R'],['Next approach','N'],['Horn','H'],['Map','M'],['Station photo','G'],['Pause','Esc']].map(([t,k])=>'<div class="row">'+t+'<kbd>'+k+'</kbd></div>').join('')}
 <button class="secondary" data-a="credits">About the reconstruction</button></div>`)
}
function credits(){
 modal('credits','About Roma in Metro',`<div class="stack">
 ${$('#brand .byline').outerHTML}
 <p>An independent simulation of Rome’s A, B and B1 passenger services, inspired by ${link('https://joelwarren.co.uk/london-tube-sim/','Joel Warren’s London by Rail')}. The train, station models and driving controls are original interpretations.</p>
 <p>Stop positions, distances and smoothed paths were adapted from ${link(track.sources[0],'Roma Servizi per la Mobilità, GTFS, 21 December 2026')} under ${link(track.sources[1],'CC BY 3.0 Italia')}. Portals and platform lengths follow the ${link(track.sources[3],'A')} and ${link(track.sources[4],'B')} track diagrams. Portal positions, the map’s river, train performance, speed limits, signals, traffic and timings are approximate.</p>
 <p>Station models draw on platform photos and video from different years. Details such as artwork, advertisements, lighting, platform furniture and streetscapes are illustrative. Explore each stop’s sources in the station guide.</p>
 <p>Entrance locations draw on station plans, photographs and © ${link('https://www.openstreetmap.org/copyright','OpenStreetMap contributors (ODbL)')} via ${link('https://download.geofabrik.de/europe/italy/centro.html','Geofabrik')}. The underground routes and dimensions are estimates for the game. Use official operator information for travel.</p>
 <p>The cab is based on ${link('https://commons.wikimedia.org/wiki/File:ATAC_CAF_MA300_(RA_389.0)_-_Cabina.jpg','MA300 cab')} and ${link('https://commons.wikimedia.org/wiki/File:ATAC_CAF_MA300_(RA_392.0)_-_dashboard.jpg','instrument')} photos.</p>
 <p>The cover shows a view from the simulator at Colosseo. Individual station photographs have separate credits in the guide.</p>
 <p>Barlow and Barlow Condensed by the Barlow Project Authors · ${link('OFL.txt','OFL 1.1')}</p>
 <button class="hot" data-a="gallery">Station guide</button></div>`)
}
function trophies(){
 book.sync()
 const count=book.completed,total=book.total
 modal('achievements','Achievements',`<div class="trophy-head">
  <span class="prize">${icon('cup')}</span>
  <div><strong>${count} / ${total} unlocked</strong>
  <progress max="${total}" value="${count}" aria-label="Achievements unlocked"></progress>
  <p>${book.store?'Progress saved in this browser.':'Storage unavailable. Progress lasts until you reload.'}</p></div></div>
  <div id="trophy-filters" class="segment" role="group" aria-label="Filter achievements">
  <button data-filter="all" aria-pressed="true">All</button>
  <button data-filter="todo" aria-pressed="false">Locked</button>
  <button data-filter="earned" aria-pressed="false">Unlocked</button></div>
  <div id="awards">${awardList(book)}</div>`,true)
 for(const b of $$('#trophy-filters button'))b.onclick=()=>{
  for(const item of $$('#trophy-filters button'))item.setAttribute('aria-pressed',item===b)
  $('#awards').innerHTML=awardList(book,b.dataset.filter)
 }
}
let awardUntil=0
function notifyAward(u){
 if(!book.pending.length&&awardUntil===0)return
 if(u.crowdTime<awardUntil)return
 const banner=$('#unlocked'),item=book.pending.shift()
 banner.hidden=!item
 awardUntil=item?u.crowdTime+3.1:0
 if(item)banner.innerHTML=icon('cup')+'<div><small>Achievement unlocked</small><strong lang="it">'+item.title+'</strong></div>'
}
function pause(){
 if(!game)return
 book.sync()
 modal('pause','Journey paused',`<div class="stack">
 <div class="row">${badge(line)}<h3 style="flex:1">${game.at.name} · ${game.r.dest}</h3></div>
 <p>${game.index-game.start} stops completed · ${Math.round(game.elapsed/60)} min simulated</p>
 <button class="hot" data-a="close">${icon('play')} Resume</button>
 <button class="secondary" data-a="achievements">${icon('cup')} Achievements · ${book.completed}/${book.total}</button>
 <button class="secondary" data-a="choose">Change journey</button>
 <button class="secondary" data-a="gallery">Station guide</button>
 <button class="secondary" data-a="help">Controls and credits</button>
 <button class="secondary" data-a="home">Main menu</button></div>`)
}

function toggleSound(){sound=!sound;soundIcon();if(game)audio.enable(sound)}
function setG(){
 gline=line
 let st=game?(game.state=='run'&&game.dist<game.s-game.at.s?game.target:game.at):net[line][start]
 gindex=net[gline].findIndex(x=>x.code==st.code)
}
function click(e){
 let b=e.target.closest('[data-a],[data-stop],[data-line],[data-transfer]')
 if(!b||b.disabled)return
 let {a,line:l,stop,transfer}=b.dataset
 if(transfer){let name=net[gline][gindex].name;gline=transfer;gindex=net[transfer].findIndex(v=>v.name==name);gallery();return}
 if(l){
  if(currentModal=='choose'){if(editLine!==l){let name=net[editLine][editStart].name;editLine=l;editStart=Math.max(0,net[l].findIndex(s=>s.name==name));editDir=false;choose()}}
  else {let name=net[gline][gindex].name;gline=l;gindex=Math.max(0,net[l].findIndex(s=>s.name==name));currentModal=='map'?map():gallery()}
  return
 }
 if(stop){[gline,gindex]=stop.split(':');gindex=+gindex;map();return}
 if(lines.includes(a)){if(a!=line){line=a;start=0;reverse=false;selectHome()}return}
 if(a=='close'){close();return}
 if(a=='sound'){toggleSound();return}
 if(a=='full'){
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{if(game)game.note('Full screen unavailable')})}catch{}
  return
 }
 if(a=='map'){setG();map();return}
 if(a=='gallery'){setG();gallery();return}
 if(a=='photo'||a=='shrink'||a=='expand'){gallery(a=='expand');return}
 if(a=='prev'||a=='next'){gindex=(gindex+(a=='prev'?-1:1)+net[gline].length)%net[gline].length;gallery(currentModal=='expanded');return}
 if(a=='choose'){beginChoose(line,game?net[line].findIndex(x=>x.code==game.at.code):start);return}
 if(a=='fromHere'){beginChoose(gline,gindex,gline==line?reverse:false);return}
 if(a=='swap'){let end=net[editLine].length-1;if(editStart===0||editStart===end)editStart=editDir?0:end;editDir=!editDir;choose();return}
 if(a=='rev'||a=='fwd'){editDir=a=='rev';choose();return}
 if(a=='confirm'){line=editLine;start=editStart;reverse=editDir;close();if(game)play();else selectHome();return}
 if(a=='achievements'){trophies();return}
 if(a=='settings'){settings();return}
 if(a=='help'){help();return}
 if(a=='credits'){credits();return}
 if(a=='passenger'||a=='driver'){driver=a=='driver';selectHome();return}
 if(a=='play'){play();return}
 action(a)
}
function action(a){
 if(!game)return
 dirty=true
 let u=game
 switch(a){
  case 'exits':exits(u);break
  case 'cancel-guide':u.exitTarget=null;close();break
  case 'platform':{
   const gate=currentExit(u)
   if(!gate)break
   u.pan=0;u.tilt=0;u.zoom=1
   const s=u.at
   u.walker.z=gate.z+(s.layout==='island'?-6.1:isArcade(u.r,s,false)?2.5:0)
   u.walker.x=s.side*2.08
   u.walker.bearing=-s.side*Math.PI/2
   u.hintEnd=0;u.exitTarget=null
   break
  }
  case 'pause':pause();break
  case 'home':home();break
  case 'enter':u.enter();break
  case 'leave':u.stepOff();if(dialog.open)close();break
  case 'depart':u.close();break
  case 'camera':{
   if(u.inDoor){u.note('Step clear of the doorway');break}
   let choices=['car','cab','front','outside']
   if(u.onPlatform)choices.unshift('platform')
   const leave=u.state==='dwell'&&u.onBoard&&!u.driver?btn('leave','doors','Step off','secondary'):''
   modal('views','Camera','<div class="stack">'+(u.onPlatform?'<p>Preview the train without leaving the platform.</p>':'')+choices.map(v=>'<button class="secondary" data-a="view-'+v+'">'+(v==u.view?icon('check'):'')+views[v]+'</button>').join('')+leave+'<button class="hot" data-a="reset">Reset view</button></div>')
   break}
  case 'cycle':u.select(({car:'cab',cab:'front',front:'outside',outside:u.onPlatform?'platform':'car',platform:'car'})[u.view]);break
  case 'reset':u.pan=0;u.tilt=0;u.zoom=1;close();break
  case 'horn':audio.horn();break
  case 'assist':u.assist=!u.assist;u.power=0;u.note(u.assist?'Assisted driving on':'Manual driving');break
  case 'more':u.adjust(.25);break
  case 'less':u.adjust(-.25);break
  case 'neutral':u.power=0;break
  case 'brake':if(u.state=='run')u.power=-1;break
  case 'skip':u.skip();break
  case 'hold':u.holds=!u.holds;u.timer=0;break
  case 'retry':u.retry();break
  case 'turn':start=reverse?0:net[line].length-1;reverse=!reverse;play();break
  case 'rate':clock=clock===8?1:clock*2;u.rate=clock;break
  default:if(a?.startsWith('guide-')){u.exitTarget=u.at.gates[+a.slice(6)];u.hintEnd=0;close()}
  else if(a?.startsWith('view-')){u.select(a.slice(5));close()}
 }
}
const btn=(a,img,txt,cls='ctrl',title=txt)=>'<button data-a="'+a+'" class="'+cls+'" title="'+title+'" aria-label="'+title+'">'+(img?icon(img):'')+(txt?'<span>'+txt+'</span>':'')+'</button>'
function controls(u,inside){
 let stop=u.state=='dwell',ready=u.state=='run',foot=u.onPlatform
 let key=[u.view,u.state,foot,u.inDoor,u.holds,u.assist,u.index,u.rate,ready&&u.stopped,u.next?.name,!!inside].join('|')
 if(controlKey===key)return
 controlKey=key
 $('#hint').classList.toggle('incab',u.view==='cab')
 show('#joystick',u.onFoot)
 if(!u.onFoot)releaseStick()
 $('#toolbar').innerHTML=btn('camera','camera',views[u.view],'ctrl','Camera')+btn('gallery','image','','ctrl','Station guide')+
 (u.driver?btn('horn','horn','','ctrl','Horn'):'')+btn('rate','',u.rate+'×','ctrl','Simulation speed')+
 (u.canSkip?btn('skip','skip','','ctrl','Skip to next approach'):'')
 let c=''
 show('#end',false)
 if(u.state=='missed'){
  $('#end').innerHTML='<div class="stack"><h2>Missed stop</h2><p>You passed the stopping point at '+u.next.name+'. Brake earlier on the approach.</p>'+btn('retry','reset','Retry approach','hot')+btn('home','','Main menu','secondary')+'</div>';show('#end',true)
 }else if(u.ended&&!foot){
  let manual=u.performance.filter(a=>!a.assisted)
  $('#end').innerHTML='<div class="stack"><span class="small">End of the line</span><h2>'+u.at.name+'</h2><p>'+stopCount(u.performance.length)+' · '+((u.at.s-u.r.stops[u.start].s)/1000).toFixed(1)+' km · '+duration(u.elapsed)+'</p>'+
  (manual.length?'<p>'+manual.length+(manual.length===1?' manual stop · ':' manual stops · ')+(manual.reduce((a,b)=>a+b.error,0)/manual.length).toFixed(1)+' m mean error<br>'+Math.round(manual.reduce((a,b)=>a+b.limit,0))+' s over limit</p>':'')+
  btn('turn','swap','Return journey','hot')+btn('leave','doors','Step onto platform','secondary')+btn('home','','Main menu','secondary')+'</div>';show('#end',true)
 }else if(u.previewing){
  c=btn('view-platform','back','Back to platform','primary')
  if(!u.ended)c+=btn('enter','train','Board train')
 }else if(inside){
  c=btn('platform','back','Platform','primary')
 }else if(foot){
  c+=btn('exits','','Exits')
  if(!u.inDoor)c+=(u.ended?btn('turn','swap','Return trip','primary'):btn('enter','train','Board train','primary'))
 }else if(u.driver){
  c+=btn('assist','wheel',u.assist?'Manual':'Assist','ctrl',u.assist?'Take control':'Assisted driving')
  if(stop||ready&&u.stopped)c+=btn('enter','doors',stop?'Close doors':'Open doors','primary')
  if(ready&&!u.assist)c+='<div class="traction"><b id="notch"></b>'+btn('less','','−')+btn('more','','+')+btn('neutral','','Coast')+btn('brake','','Brake')+'</div>'
 }else if(stop){
  c+=btn('leave','doors','Step off')+btn('hold',u.holds?'play':'pause',u.holds?'Resume':'Wait')
  if(u.onBoard)c+=btn('depart','play','Depart','primary')
 }else if(ready)c+=btn('cycle','camera','Change view')
 $('#controls').innerHTML=c
 $('#speed').innerHTML=foot?'':'<div><strong id="kmh"></strong><small>km/h</small></div><b class="limit"></b>'
}
// The HUD updates on every tick. Keep the existing text nodes when
// the displayed values (including rounded speed and distance) are stable.
function setText(node,value){
 const text=String(value)
 if(node.textContent!==text)node.textContent=text
}
function hud(u){
 const inside=currentExit(u)
 if(inside||!u.onPlatform||(u.exitTarget&&!u.at.gates.includes(u.exitTarget)))u.exitTarget=null
 controls(u,inside)
 let moving=u.state=='run'||u.state=='missed',foot=u.onPlatform
 setText($('#eyebrow'),moving?'Next stop':u.ended?'Terminus':u.state=='closing'?'Doors closing':u.state=='opening'?'Doors opening':'Now at')
 setText($('#station'),moving?u.target.name:u.at.name)
 setText($('#meta'),moving?Math.max(0,Math.round(u.dist))+' m · '+u.r.dest:u.ended?'End of the line':'Towards '+u.r.dest)
 $('#progress b').style.width=(u.next?100*clamp((u.s-u.at.s)/(u.next.s-u.at.s)):100)+'%'
 if(!foot){
  const speed=$('#kmh')
  setText(speed,Math.round(u.v*3.6))
  speed.classList.toggle('danger',u.overspeed)
  setText($('.limit'),u.limit)
 }
 let title=''
 const notch=$('#notch')
 if(notch)setText(notch,u.power==0?'Coasting':(u.power<0?'Brake ':'Power ')+Math.round(Math.abs(u.power)*100)+'%')
 if(u.state=='closing')title='Stand clear of the doors'
 else if(u.inDoor)title='Step clear of the doorway'
 else if(u.previewing)title='Preview · You’re on the platform'
 else if(u.hintEnd>u.elapsed)title=u.hint
 else if(u.state=='dwell'&&!foot&&!u.ended){
  title=u.driver&&!u.assist?'Doors open':u.holds?'Waiting at station':'Departure in '+Math.ceil(u.secondsToDeparture)+' s'
 }else if(moving&&u.driver&&!u.assist&&helpful){
  title=u.overspeed?'Speed limit exceeded':u.dist<=u.stopTolerance&&u.stopped?'Open doors · Space':u.stopped?'Increase power · W':u.dist<=u.brakeAt+6?'Brake now':u.dist<u.brakeAt+44?'Prepare to brake':''
 }
 if(u.exitTarget&&!u.previewing)showDirection(u)
 else {
  const hint=$('#hint')
  if(hint.classList.contains('guidance')){
   hint.classList.remove('guidance')
   hint.replaceChildren()
  }
  setText(hint,inside?inside.label:title)
 }
}
// Capture one pointer per control. The stick stays mounted across door crossings.
const stick=$('#joystick'),thumb=$('#thumb')
let stickId=null,stickX=0,stickY=0,originX=0,originY=0,reach=1
function releaseStick(e){
 if(e&&e.pointerId!==stickId)return
 if(stickId!==null&&stick.hasPointerCapture(stickId))stick.releasePointerCapture(stickId)
 stickId=null;stickX=stickY=0;stick.classList.remove('held');thumb.style.transform=''
 dirty=true
}
function resetInput(){
 look.release()
 keys.clear();drag=null;releaseStick()
 if(game)game.walker.speed=0
}
function steer(e){
 if(e.pointerId!==stickId)return
 const x=e.clientX-originX,y=e.clientY-originY
 const l=Math.hypot(x,y),range=Math.min(1,l/reach),mag=clamp((range-.09)/.91)
 const a=x/(l||1),b=y/(l||1)
 stickX=a*mag;stickY=-b*mag
 thumb.style.transform='translate('+a*range*reach+'px,'+b*range*reach+'px)'
}
stick.onpointerdown=e=>{
 if(!game?.onFoot||dialog.open||stickId!==null||e.button!==0)return
 e.preventDefault()
 const box=stick.getBoundingClientRect()
 originX=box.left+box.width/2;originY=box.top+box.height/2;reach=box.width*.31
 stickId=e.pointerId;stick.setPointerCapture(stickId);stick.classList.add('held')
 steer(e)
}
stick.onpointermove=steer
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=releaseStick
stick.oncontextmenu=e=>e.preventDefault()
function loop(t){
 let u=game;if(!u)return
 timer=requestAnimationFrame(loop)
 let dt=clamp((t-lastTime)/1000,0,.26);lastTime=t
 if(dialog.open||document.hidden)return
 if(keys.has('ArrowLeft')||(!u.onFoot&&keys.has('KeyA'))){u.pan-=dt*1.6;dirty=true}
 if(keys.has('ArrowRight')||(!u.onFoot&&keys.has('KeyD'))){u.pan+=dt*1.6;dirty=true}
 if(u.onFoot){
  const right=stickX+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
  const forward=stickY+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
  const running=keys.has('ShiftLeft')||keys.has('ShiftRight')
  const before=u.walker.travel
  if(u.walker.move(u,right,forward,Math.min(dt,.13),running)){
   book.walk(u.walker.travel-before)
   dirty=true;u.hintEnd=0
  }
 }
 let state=u.state,s=u.s,opposite=u.opposite,farDoor=u.farDoor
 if(u.walker.airborne)dirty=true
 u.update(dt*u.rate,dt)
 audio.update({speed:u.v,accel:u.a,mode:u.soundView,tunnel:u.tunnel,passing:u.passing,paused:false})
 const cue=audio.onboard(u,announcements),caption=$('#soundtrack')
 if(caption.textContent!==cue){
  caption.textContent=cue
  caption.title=cue.startsWith('♫')?songAt(audio.songTime()).title:''
 }
 u.crowdTime+=dt
 if(t-lastRender>(u.onPlatform?38:75)&&(u.onFoot||Math.abs(u.s-u.at.s)<120))dirty=true
 if(u.concert){
  u.songTime=audio.songTime(dt)
  const nearby=u.soundView==='car'?u.walker.car===concertCar:u.soundView==='platform'&&Math.abs(u.walker.z-speakerOffset)<9
  if(nearby&&t-lastRender>30)dirty=true
 }
 book.update(u,audio,dt)
 let cam=u.camera()
 if((Math.abs(u.opposite-cam.s)<300&&(opposite!==u.opposite||farDoor!==u.farDoor))||state!=u.state||s!=u.s||u.state=='opening'||u.state=='closing')dirty=true
 if(dirty||t-lastRender>500){
  engine.begin(cam,u.r.open(cam.s)?'#a6d7ef':'#11141d',!!(u.v>.01||drag||keys.size||stickId!==null))
  engine.sawTen=engine.sawRoses=false
  engine.peopleTime=u.crowdTime
  world.render(engine,cam.s,u.elapsed,u.walker);train.draw(engine,u)
  if(u.view==='cab')drawCab(engine,u)
  engine.end()
  book.look(u,engine)
  lastRender=t;dirty=false
 }
 notifyAward(u)
 hud(u)
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||dialog.open)return
 if(!game){if(e.code=='KeyM'&&net){setG();map()}return}
 if(e.code=='Tab'||e.code=='Enter')return
 let key=e.code
 if(key==='Escape'||key==='Space'||key.startsWith('Arrow'))e.preventDefault()
 keys.add(key)
 if(e.repeat&&!(driver&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(key)))return
 if(key==='Space'){game.space();dirty=true;return}
 let mapKey={KeyH:'horn',KeyC:'cycle',KeyN:'skip',KeyR:'reset',Escape:'pause',KeyP:'pause',KeyX:'neutral'}
 if(driver&&!game.ended){mapKey.KeyW=mapKey.ArrowUp='more';mapKey.KeyS=mapKey.ArrowDown='less'}
 if(mapKey[key])action(mapKey[key])
 if(key=='KeyG'||key=='KeyM'){setG();key=='KeyG'?gallery():map()}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('resize',resetInput)
window.addEventListener('blur',resetInput)
window.addEventListener('pagehide',()=>book?.save())
document.addEventListener('visibilitychange',()=>{
 if(!game||dialog.open)return
 if(document.hidden)pause()
 else if(sound)audio.recover()
})
window.addEventListener('pageshow',()=>{if(game&&sound&&!dialog.open)audio.recover()})
const canvas=$('#world')
const lookHint='Free look · Right-click again to release the mouse'
function turnView(pan,tilt,dx,dy){
 const k=1.69/(Math.min(innerHeight,innerWidth)*game.zoom)
 game.pan=pan-dx*k
 game.tilt=clamp(tilt+dy*k,-1,1)
 dirty=true
}
const look=mouseLook(canvas,()=>game&&!dialog.open,
 (dx,dy)=>turnView(game.pan,game.tilt,dx,dy),
 active=>{
  drag=null;dirty=true
  if(active&&helpful)game.note(lookHint)
  else if(game?.hint===lookHint)game.hintEnd=0
 })
canvas.onpointerdown=e=>{
 if(!game||drag||dialog.open||look.active||e.button===2)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:game.pan,tilt:game.tilt}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!game||e.pointerId!==drag?.id)return
 turnView(drag.pan,drag.tilt,e.clientX-drag.x,e.clientY-drag.y)
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===drag?.id){drag=null;dirty=true}}
canvas.ondblclick=e=>{if(e.button===0&&!look.active)action('reset')}
canvas.onwheel=e=>{e.preventDefault();game.zoom=clamp(game.zoom*Math.exp(-e.deltaY*.001),.64,1.9);dirty=true}
init().catch(report)
