import {texture} from './engine.js?v=cartelli'

const ink='#131e31',paper='#fffdf5',here='#b51924'
const colours={A:'#e4510b',B:'#1555a1',B1:'#008495',C:'#178051'}
const font='Barlow, Arial, sans-serif'

// Draw in the physical proportions of each panel, then pack the result into
// a power-of-two texture for both WebGL and the software renderer.
export function printPanel(width,height,ratio,draw){
 const t=texture(width,height,(c,w,h)=>{
  c.scale(w/(h*ratio),1)
  draw(c,h*ratio,h)
 })
 t.print=true
 return t
}
function text(c,title,x,y,size,limit,col=ink){
 c.font='700 '+size+'px '+font
 const factor=Math.min(1,limit/c.measureText(title).width)
 if(factor<1)c.font='700 '+(size*factor)+'px '+font
 const box=c.measureText(title)
 c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=col
 c.fillText(title,x,y+(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2)
}

// Several stations repeat the same name on a pillar, a wall and a lintel.
// Cache only the formats that are actually mounted in the current station.
export function nameplate(title,bg,fg){
 const formats=new Map()
 return {fit(width,height){
  const ratio=+(width/height).toFixed(3)
  if(!formats.has(ratio)){
   const h=width<1?128:256,w=ratio>4?2048:ratio>2?1024:512
   formats.set(ratio,printPanel(w,h,ratio,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    text(c,title,w/2,h/2,.84*h,w-Math.min(.09*w,.64*h),fg)
   }))
  }
  return formats.get(ratio)
 }}
}

// The line is drawn in a stable geographical order in both directions. The
// B1 service already contains all the stations it shares with the B.
export function diagram(network,line){
 if(line==='A')return {main:network.A,branch:[],fork:-1}
 const main=network.B.slice().reverse()
 const codes=new Set(main.map(s=>s.code))
 const junction=network.B1.findIndex(s=>codes.has(s.code))
 const fork=main.findIndex(s=>s.code===network.B1[junction].code)
 return {main,branch:network.B1.slice(0,junction).reverse(),fork}
}

const changes={A12:['B','B1'],A15:['C'],B11:['A'],B13:['C']}
function badge(c,line,x,y,size){
 c.fillStyle=colours[line]
 c.fillRect(x-size/2,y-size/2,size,size)
 text(c,line,x,y,size*.83,size*.86,'#fff')
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function run(c,points,line){
 c.strokeStyle=colours[line];c.lineWidth=16;c.lineJoin='round';c.lineCap='round'
 c.beginPath()
 for(const [x,y] of points)c.lineTo(x,y)
 c.stroke()
}
function wrap(c,name,limit,size){
 c.font='700 '+size+'px '+font
 const rows=[]
 let row=''
 for(const word of name.replace(' - ',' ').replace('/','/ ').split(' ')){
  if(row&&c.measureText(row+' '+word).width>limit){rows.push(row);row=''}
  row+=row?' '+word:word
 }
 rows.push(row)
 return rows
}
function mark(c,s,current,x,y,side,limit,size,shift=0){
 const active=s.code===current
 const change=changes[s.code]
 const radius=active?22:change?18:14
 dot(c,x,y,radius,active?here:ink)
 dot(c,x,y,radius-5,paper)
 if(active)dot(c,x,y,11,here)
 const rows=s.code==='B03'?['Santa','Maria del','Soccorso']:wrap(c,s.name,limit,size)
 const step=size*1.07,pad=radius+(size<=25?9:17)
 for(const [j,row] of rows.entries()){
  const dy=pad+step*(.5+(side>0?j:rows.length-1-j))
  text(c,row,x+shift,y+side*dy,size,limit,active?here:ink)
 }
 if(change){
  const n=size<=25?30:37
  const by=y+side*(pad+rows.length*step+n*.69)
  change.forEach((line,i)=>badge(c,line,x+(i-(change.length-1)/2)*(n+4),by,n))
 }
}

// A raised 3.36 x 0.63 m platform strip and a narrower one above each door.
// Only the fixed panels identify the current station.
export const stripRatio=16/3
export function lineStrip({main,branch,fork},current=null){
 const train=!current
 const height=train?256:512,ratio=train?1.54/.195:stripRatio
 return printPanel(2048,height,ratio,(c,w,h)=>{
  c.fillStyle=paper;c.fillRect(0,0,w,h)
  c.scale(w/2048,w/2048)
  const H=2048/ratio
  const orange=fork<0
  // The seven stations beyond the fork share the lower label row.
  const left=orange?161:104,right=1887
  const pitch=orange?(right-left)/(main.length-1):78
  const tail=orange?0:(right-left-fork*pitch)/(main.length-fork-1)
  const y=H*(orange?.5:.58)
  const x=i=>orange||i<=fork?left+pitch*i:left+pitch*fork+tail*(i-fork)
  run(c,[[left,y],[right,y]],orange?'A':'B')
  if(orange)badge(c,'A',52,y,68)
  badge(c,orange?'A':'B',1996,y,68)
  if(!orange){
   const by=H*(train?.312:.292),start=x(fork)+tail*1.5
   const gap=(right-start)/(branch.length-1)
   run(c,[[x(fork),y],[x(fork)+y-by,by],[right,by]],'B1')
   badge(c,'B1',1996,by,68)
   branch.forEach((s,i)=>mark(c,s,current,start+i*gap,by,-1,gap-12,train?20:26))
  }
  main.forEach((s,i)=>{
   const split=!orange&&i>fork
   const side=(split||i%2===(orange?1:0))?1:-1
   const span=(split?tail:pitch*2)-10
   mark(c,s,current,x(i),y,side,span,split?(train?20:24):(train?25:30),i===fork?-23:0)
  })
 })
}
