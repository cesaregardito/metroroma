import {Renderer} from './engine.js?v=pulizia'
import {mouseLook} from './mouselook.js?v=sguardo'
import {Train} from './train.js?v=vagoni'
import {centralPassage,previewGate,landingView} from './access.js?v=pulizia'
import {World} from './world.js?v=vagoni'
import {Route,assemble,lineColors} from './route.js?v=binari'
import {campaign,printPoster} from './manifesti.js?v=pulizia'

const el=id=>document.getElementById(id)
const canvas=el('model'),dialog=el('lightbox')
const scope={
 platform:'La documentazione comprende una pianta, uno schema di banchina o una sezione della stazione.',
 concourse:'I disegni riguardano il mezzanino o i percorsi di accesso. La banchina è ricostruita da immagini.',
 site:'La pianta inquadra la stazione nel quartiere. Non dà le misure della banchina.',
 none:'La ricostruzione si basa su immagini e descrizioni. Non ho trovato una planimetria pubblica utilizzabile.'
}
let net,shapes,photos,audit,list,station,loading,renderer,route,world,train,stop,drag
const startView=new URLSearchParams(location.search).get('view')
let reverse=false,portal=startView==='passaggio'||startView==='scale',stairs=startView==='scale',pan=0,frame=0,current=0
const gateType={stairs:'Scala',down:'Scala in discesa',escalator:'Scale mobili',mixed:'Scala fissa e mobile',bank:'Scale fisse e mobili',passage:'Passaggio',lift:'Ascensore',ramp:'Rampa',interchange:'Cambio',twin:'Due rampe'}

function link(url,title){
 const a=document.createElement('a')
 a.textContent=title
 a.href=url
 a.target='_blank'
 a.rel='noopener noreferrer'
 return a
}
function cite(s){
 const {plans,coverage}=s.access.survey
 el('plans').textContent=scope[coverage]
 const links=[],labels=new Map()
 links.push(link('https://www.agenzia.roma.it/documenti/schede/relazione_monitoraggio_tpl_2022_finale.pdf#page='+(s.line==='A'?'9':'10'),'Impianti · ACOS 2022'))
 for(const url of new Set([...plans,...audit[s.code].refs])){
  const ref=new URL(url),host=ref.hostname.replace(/^(www|it)\./,'')
  let title=({'commons.wikimedia.org':'Wikimedia Commons','stazionidelmondo.it':'Stazioni del Mondo','atac.roma.it':'ATAC','metrocspa.it':'Metro C','openstreetmap.org':'OpenStreetMap','youtube.com':'Video','youtu.be':'Video','wikipedia.org':'Wikipedia'})[host]||host
  if(url.includes('PISA-1993'))title='Sezione · AICAP 1993'
  else if(plans.includes(url))title='Disegno · '+title
  const secs=parseInt(ref.searchParams.get('t'),10)
  if(secs)title+=' · '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
  let n=(labels.get(title)||0)+1
  labels.set(title,n)
  links.push(link(url,title+(n>1?' '+n:'')))
 }
 el('refs').replaceChildren(...links)
}
async function loadStations(){
 const data=await Promise.all(['track.json','styles.json?v=giubileo2','access.json?v=giubileo2','shapes.json','gallery/index.json','riscontri.json?v=giubileo2'].map(async url=>{
  const r=await fetch(url)
  if(!r.ok)throw Error(url)
  return r.json()
 }))
 net=assemble(...data.slice(0,3))
 ;[shapes,photos,audit]=data.slice(3)
 list=[...net.A,...net.B,...net.B1.slice(0,4)]
 for(const line of ['A','B','B1']){
  const group=document.createElement('optgroup')
  group.label='Linea '+line
  for(const s of list.filter(s=>s.line===line))group.append(new Option(s.line+' · '+s.name,s.code))
  el('station').append(group)
 }
}
function select(s){
 station=s
 const i=list.indexOf(s),a=audit[s.code],ph=photos.find(v=>v.file===s.code+'.webp')
 document.title=s.name+' · Roma in metro'
 el('tab').href='#'+s.code
 el('station').value=s.code
 el('position').textContent=(i+1)+' / '+list.length
 el('badge').textContent=s.line
 el('badge').style.backgroundColor=lineColors[s.line]
 el('name').textContent=s.name
 el('photo').alt='Fotografia della stazione '+s.name+' · '+s.line
 el('photo').src='gallery/'+ph.file
 el('source').href=ph.url
 el('credit').replaceChildren((['A05','A06','A09'].includes(s.code)?'Prima dei lavori · '+ph.caption.slice(-4)+' · ':'')+ph.author+' · ',link(ph.licUrl,ph.license),' · Wikimedia Commons · Foto ridimensionata e convertita in WebP.')
 el('observed').textContent=a.observed
 el('access').textContent=a.access
 const split=s.layout==='split'
 el('built').textContent=a.model+(split?' Dai passaggi in piano si vede il treno sul binario opposto. Nel gioco i birilli delimitano la zona percorribile.':'')
 el('limits').textContent=a.limits+(split?' Il numero e la posizione dei varchi sono indicativi.':'')
 cite(s)
 reverse=net[s.line].at(-1)===s
 view()
}
function view(){
 pan=0
 const {line,code}=station
 if(route?.line!==line||route.reverse!==reverse){
  route=new Route(net,shapes,line,reverse)
  world=new World(route)
  train=null
 }
 const previous=stop
 stop=route.stops.find(s=>s.code===code)
 if(stop!==previous){
  const gates=stop.gates
  const preferred=previewGate(stop)||gates.find(k=>k.twin||k.type==='interchange')||gates.find(k=>!k.lift&&!k.hall)||gates[0]
  el('gate').replaceChildren(...gates.map((g,i)=>new Option((i+1)+' · '+g.label+(g.lift?'':' · '+gateType[g.type]+(g.down?' in discesa':'')),i)))
  el('gate').value=gates.indexOf(preferred)
 }
 const landing=stairs&&stop.layout==='split'
 el('gate').hidden=!portal||landing
 el('stairs').hidden=stop.layout!=='split'
 el('stairs').setAttribute('aria-pressed',landing)
 const terminal=stop===route.stops.at(-1)
 el('play').href='./?v=sguardo&station='+code+((terminal?!reverse:reverse)?'&dir=reverse':'')+(landing||portal&&stop.gates[0]?.axial?'&view=scale':portal&&centralPassage(stop)?'&view=passaggio':'')
 el('exit').textContent=stop.layout==='split'?'Passaggi':'Accesso'
 el('platform').setAttribute('aria-pressed',!portal)
 el('exit').setAttribute('aria-pressed',portal&&!landing)
 el('direction').textContent=(terminal?'Arrivo da '+route.first:'Verso '+route.dest)+' · Trascina per ruotare. Il tasto destro attiva e disattiva la visuale libera.'
 schedule()
}
function schedule(){
 if(!frame)frame=requestAnimationFrame(draw)
}
function draw(){
 frame=0
 if(!stop||!canvas.clientWidth)return
 renderer??=new Renderer(canvas)
 const side=stop.side,arc=['B20','B21'].includes(stop.code)
 let x=side*2.15,z=route.half-13,yaw=Math.PI-side*(arc?.16:.25),zoom=1
 if(portal){
  const g=stop.gates[+el('gate').value]
  z=g.z-(arc?2.5:1.18)
  yaw=side*(arc?1.22:1.39)
  if(g.axial){
   const pos=landingView(stop,g)
   x=pos.x;z=pos.z;yaw=pos.yaw;zoom=.88
  }
  if(g.cross){z=g.z;yaw=side*Math.PI/2}
  if(stairs&&stop.layout==='split'){
   const pos=landingView(stop,centralPassage(stop))
   x=pos.x;z=pos.z;yaw=pos.yaw;zoom=.88
  }
  if(stop.layout==='island'){x=stop.back;z=g.z-9.85;yaw=0}
 }
 const along=stop.s+z,cam=route.pos(along,x,2.58)
 cam.yaw+=yaw+pan
 Object.assign(cam,{s:along,pitch:-.064,focal:.82,zoom})
 renderer.begin(cam,route.open(along)?'#a6d7ef':'#11141d',!!drag)
 world.render(renderer,along)
 if(stop.layout==='split'){
  train??=new Train(route,world.a)
  train.drawOpposite(renderer,along,stop.s,stop)
 }
 renderer.end()
}
const look=mouseLook(canvas,()=>stop&&!dialog.open&&!el('stations').hidden,
 dx=>{pan-=dx*2.8/canvas.clientWidth;schedule()},
 ()=>{drag=null;schedule()})
canvas.onpointerdown=e=>{
 if(!e.isPrimary||look.active||e.button===2)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,pan}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 pan=drag.pan-(e.clientX-drag.x)*2.8/canvas.clientWidth
 schedule()
}
canvas.onlostpointercapture=()=>{drag=null;schedule()}
canvas.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 pan+=e.key==='ArrowRight'?.2:-.2
 schedule()
}
new ResizeObserver(schedule).observe(canvas)
el('platform').onclick=()=>{stairs=portal=false;view()}
el('exit').onclick=()=>{stairs=false;portal=true;view()}
el('stairs').onclick=()=>{stairs=portal=true;view()}
el('gate').onchange=()=>{pan=0;schedule()}
el('flip').onclick=()=>{reverse=!reverse;view()}
el('station').onchange=e=>location.hash=e.target.value
for(const [id,d] of [['prev',-1],['next',1]])el(id).onclick=()=>location.hash=list[(list.indexOf(station)+list.length+d)%list.length].code

function paint(c,id,w){
 c.width=w;c.height=Math.round(w*.64)
 c.setAttribute('aria-label',(campaign[id][0]+'. '+campaign[id].slice(1,3).filter(Boolean).join(' ')).replaceAll('|',' '))
 printPoster(c.getContext('2d'),id,c.width,c.height)
}
function showAd(id){
 current=(id+campaign.length)%campaign.length
 paint(el('large'),current,1280)
 el('counter').textContent='N. '+String(campaign[current][4]).padStart(2,'0')
 if(!dialog.open)dialog.showModal()
}
function gallery(){
 if(el('grid').childElementCount)return
 const observer=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){
   paint(target,Number(target.dataset.index),640)
   observer.unobserve(target)
  }
 },{rootMargin:'500px'})
 campaign.forEach(([brand,,,,number],id)=>{
  const button=document.createElement('button'),c=document.createElement('canvas'),span=document.createElement('span')
  c.dataset.index=id
  span.textContent=String(number).padStart(2,'0')+' · '+brand
  button.append(c,span)
  button.onclick=()=>showAd(id)
  el('grid').append(button)
  observer.observe(c)
 })
}
el('done').onclick=()=>dialog.close()
el('back').onclick=()=>showAd(current-1)
el('more').onclick=()=>showAd(current+1)
dialog.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  showAd(current+(e.key==='ArrowLeft'?-1:1))
 }
}
async function navigate(){
 look.release()
 const code=location.hash.slice(1)
 const selected=campaign.findIndex(ad=>code==='manifesto-'+ad[4])
 const ads=code==='manifesti'||selected>=0
 dialog.close()
 el('stations').hidden=true
 el('ads').hidden=!ads
 el('err').hidden=ads
 el('err').textContent='Caricamento…'
 el(ads?'posters':'tab').setAttribute('aria-current','page')
 el(ads?'tab':'posters').removeAttribute('aria-current')
 window.scrollTo(0,0)
 if(ads){
  document.title=campaign.length+' manifesti · Roma in metro'
  gallery()
  if(selected>=0){
   el('grid').children[selected].scrollIntoView({block:'center'})
   showAd(selected)
  }
  return
 }
 try{
  await (loading??=loadStations())
  if(location.hash.slice(1)!==code)return
  select(list.find(s=>s.code===code)||list.find(s=>s.code==='B20'))
  el('stations').hidden=false
  el('err').hidden=true
 }catch(e){
  loading=null
  el('err').textContent='Non riesco a caricare la scheda. Ricarica la pagina per riprovare.'
  console.error(e)
 }
}
await Promise.allSettled([document.fonts.load('italic 900 48px Title'),document.fonts.load('700 28px Barlow')])
window.addEventListener('hashchange',navigate)
navigate()
