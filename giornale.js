import {texture} from './engine.js?v=pulizia'

// Page 0 is the cover, 1 and 2 face the reader, 3 is the back.
const weather={id:0,section:'Meteo',title:['Piove soltanto'],sub:['se stendi i panni']}
export const stories=[
 {id:4,section:'Cronaca',title:['Prati, trovato','parcheggio.'],sub:['Sul posto i RIS.']},
 {id:14,section:'Sport',title:['EUR, attraversa','la Colombo in','un solo verde.'],sub:['Convocato in Nazionale.']},
 {id:15,section:'Cucina',title:['Carbonara','a 26 euro.'],sub:['Il guanciale aveva','studiato all’estero.']},
 {id:24,section:'Condominio',title:['Condominio elegge','amministratore','l’unico assente','alla riunione.'],sub:[]},
 {id:51,section:'Cronaca',title:['Cinghiale attraversa','sulle strisce alla','Camilluccia.'],sub:['«È la prima volta che si','fermano», racconta','un pedone.']},
 {id:56,section:'Attualità',title:['Torna l’ora solare.'],sub:['Il forno della cucina','segna di nuovo','l’ora esatta.']},
 {id:57,section:'Flaminio',title:['Sorpresa al Flaminio.'],sub:['Dietro il ponteggio','non c’era un palazzo.']},
 {id:63,section:'Annunci personali',title:['Tu leggevi un libro','sulla B, io la pagina','di sinistra.'],sub:['Come finisce?']}
]
const rome=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',year:'numeric'})
export function edition(date,previous=[],random=Math.random){
 const parts=Object.fromEntries(rome.formatToParts(date).map(p=>[p.type,p.value]))
 const {day,month,year}=parts
 const pool=stories.filter(story=>!previous.includes(story.id))
 const draw=()=>pool.splice(Math.floor(random()*pool.length),1)[0]
 return {date:[day,month,year].join('.'),pages:[draw(),draw(),weather,draw()]}
}
const paper='#f4eddc',ink='#19242d',wine='#a62f32',sky='#88b8c2',gold='#ffd77d'
function illustration(c,id){
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 const line=(x,y,u,v,size,color)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=size;c.strokeStyle=color;c.stroke()
 }
 const poly=(p,color)=>{
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
 }
 box(0,0,232,88,sky)
 if(id===0){
  oval(82,32,28,28,gold)
  for(const [x,y,r] of [[97,39,16],[123,27,26],[151,35,20]])oval(x,y,r,r,paper)
  box(97,38,53,17,paper)
  for(let j=0;j<6;j++)line(96+15*j,60,91+15*j,73+7*(j%2),4,'#1c527c')
 }else if(id===4){
  box(0,0,232,88,'#525e66')
  for(const x of [68,162])line(x,7,x+(x<80?-24:24),85,5,paper)
  box(68,6,95,4,paper)
  box(14,32,5,56,ink);box(2,2,30,31,'#2865a1')
  c.fillStyle=paper;c.font='bold 30px Arial';c.fillText('P',17,28)
  c.save();c.translate(-8,30);c.rotate(.12)
  box(0,0,260,14,gold)
  for(let i=0;i<14;i++)line(i*20+7,0,i*20,14,7,ink)
  c.restore()
 }else if(id===14||id===51){
  box(0,41,232,47,'#58636b')
  for(let i=0;i<7;i++){
   const x=i*31+15,y=i*40-12
   poly([x,47,x+16,47,y+24,84,y,84],paper)
  }
  box(25,2,25,48,ink);box(35,47,5,21,ink)
  oval(37,14,7,7,'#683839');oval(37,36,9,9,'#65e28d')
  if(id===14){
   oval(151,12,10,10,ink)
   line(142,23,126,43,16,wine)
   for(const [x,y,u,v] of [[131,25,107,17],[145,28,166,35],[126,43,104,62],[104,62,81,51],[128,43,153,49],[153,49,139,74]])line(x,y,u,v,8,ink)
  }else{
   const fur='#533729'
   for(const x of [97,112,151,166])line(x,47,x+(x%2?7:-9),69,8,fur)
   oval(128,36,54,24,fur)
   poly([147,19,164,9,165,21,178,21,198,45,207,42,207,53,170,54,151,42],fur)
   line(81,27,67,13,4,fur);oval(176,33,3,3,paper)
   poly([185,49,196,47,193,39],paper)
  }
 }else if(id===15){
  box(0,0,232,88,'#b74537')
  for(let i=0;i<232;i+=19)box(i,0,8,88,'#da7560')
  for(let i=0;i<88;i+=19)box(0,i,232,8,'#ec937a')
  oval(116,44,82,42,paper);oval(116,44,65,33,'#db9025')
  for(let i=0;i<11;i++){
   const x=78+(i*29)%80,y=29+(i*17)%32
   c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.ellipse(x,y,21,10,i*.11,0,5.9);c.stroke()
   box(x,y,8,6,'#913624');box(x-7,y+6,3,3,ink)
  }
 }else if(id===24||id===57){
  box(0,0,232,88,id===24?'#314458':sky)
  for(const x of [0,80,160]){
   if(id===57&&x===80)continue
   const y=x===80?4:18
   box(x,y,72,86,'#da975c');box(x,y,72,5,'#8e4835')
   for(let j=0;j<3;j++)for(let k=0;k<3;k++)box(x+j*21+9,y+10+k*23,12,16,id===24&&(x+j*2+k)%3?gold:ink)
  }
  if(id===57)for(let y=4;y<88;y+=28){
   box(72,y,88,3,ink)
   for(let x=74;x<154;x+=40){
    box(x,y,3,29,ink);line(x,y,x+40,y+28,2,ink);line(x+40,y,x,y+28,2,ink)
   }
  }
 }else if(id===56){
  box(0,0,232,88,'#a1a7aa');box(7,66,218,22,ink)
  box(65,9,102,46,ink)
  for(const x of [33,199]){
   oval(x,33,21,21,'#485359');oval(x,31,16,16,'#dfe0da');box(x-2,15,4,10,ink)
  }
  c.font='bold 30px monospace';c.fillStyle='#ffae57';c.fillText('03:00',116,42)
 }else if(id===63){
  box(0,0,232,88,'#275e97')
  box(33,16,166,61,wine)
  for(const s of [-1,1]){
   c.save();c.translate(116,69);c.scale(s,1)
   poly([0,2,0,-55,19,-63,78,-63,78,-6,19,-6],paper)
   for(let i=0;i<7;i++)box(17,-54+6*i,51-(i%3)*5,2,ink)
   c.restore()
  }
  poly([103,26,103,84,110,78,117,84,117,26],wine)
  oval(105,27,12,12,wine);oval(125,27,12,12,wine)
  poly([94,31,115,53,136,31],wine)
 }
}
function paint(c,page,{date,pages}){
 const {id,title,sub,section}=pages[page]
 c.save();c.scale(1,4/3);c.textAlign='center'
 c.fillStyle=paper;c.fillRect(0,0,256,384)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const type=(s,y,size,color=ink,family='Georgia,serif')=>{
  c.font='bold '+size+'px '+family;c.fillStyle=color;c.fillText(s,128,y,232)
 }
 const color=['#a62f32','#1c4868','#276677','#204f46'][page]
 rect(9,8,238,44,color)
 type(page===0?'ER BINARIO':section.toUpperCase(),42,33,paper)
 type((page===0?section:'Er Binario').toUpperCase()+'   •   ROMA   •   '+date,67,12,ink,'Arial,sans-serif')
 rect(10,72,236,2,ink)
 let y=80
 const lead=title.length+sub.length>=5?26:31
 for(const row of title){y+=lead;type(row,y,lead)}
 y+=5
 for(const row of sub){y+=23;type(row,y,23)}
 y+=11
 c.save();c.translate(12,y);c.beginPath();c.rect(0,0,232,88);c.clip();illustration(c,id);c.restore()
 y+=96
 rect(12,y,232,1,ink)
 for(let i=0;i<3;i++)for(let j=0;y+8+j*6<373;j++)
  rect(12+79*i,y+6+j*6,73-(j%6===4?15:0),2.6,'#74736e')
 c.restore()
}
// Only starting a journey changes the issue. Keep the three story IDs
// across reloads when possible, and in memory when storage is disabled.
const storageKey='metroroma.paper.1'
let issue,lastStories
const pages=[]
export function startPaper(date=new Date(),random=Math.random){
 if(!lastStories){
  try{
   const ids=JSON.parse(globalThis.localStorage?.getItem(storageKey)??'null')
   if(Array.isArray(ids)&&ids.length===3&&ids.every(Number.isInteger))lastStories=ids
  }catch{}
 }
 const next=edition(date,lastStories,random)
 lastStories=next.pages.filter(p=>p!==weather).map(p=>p.id)
 try{globalThis.localStorage?.setItem(storageKey,JSON.stringify(lastStories))}catch{}
 // Update textures in place so cached passengers in both renderers
 // get the new stories without rebuilding meshes or reprinting the weather.
 pages.forEach((tex,i)=>{
  if(issue.date===next.date&&issue.pages[i]===next.pages[i])return
  paint(tex.c.getContext('2d'),i,next)
  tex.revision++;tex.levels=null
 })
 issue=next
}
export function newspaper(page){
 // The station atlas can render a newspaper without starting a journey.
 if(!issue)issue=edition(new Date())
 if(!pages[page]){
  const t=texture(256,512,c=>paint(c,page,issue))
  t.revision=0;t.print=true
  pages[page]=t
 }
 return pages[page]
}
