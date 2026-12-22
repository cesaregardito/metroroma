import {rand,texture} from './engine.js'

// Each print has its own inks and artwork. Keep the line breaks for the
// typesetter and a plain string for the passenger catalogue.
export const shirts=[
 ['#f3f5e9','ROMA','ETERNA,','PURE LA FILA'],
 ['#07544b','GRA','ME GIRA.'],
 ['#262954','AJO,','OJO','E RITARDO'],
 ['#85cdfa','SUL','64','È RUGBY'],
 ['#481860','SCENDE?','CE PROVO!'],
 ['#c5b7ff','SO’ DE','ROMA,','SE SENTE?'],
 ['#ec3979','ZTL','TOP MODEL'],
 ['#143a85','LINEA','D','CE CREDO'],
 ['#9df4d5','7 COLLI,','ZERO','PARCHEGGI'],
 ['#222b40','ANVEDI','’N POSTO!']
].map(([color,...lines])=>({color,lines,text:lines.join(' ')}))

export function shirtNumber(seed){
 // Ten equally likely prints and fifteen slots for plain clothes.
 const n=Math.floor(rand(seed+763.17)*25)
 return n<shirts.length?n:-1
}

const cream='#fff9e6',ink='#101b3b',red='#f02836',lime='#d0ff50',sun='#ffda47'
function design(c,index){
 const {lines,color}=shirts[index]
 function rect(x,y,w,h,fill){
  c.fillStyle=fill;c.fillRect(x,y,w,h)
 }
 function path(d,fill){
  c.fillStyle=fill;c.fill(new Path2D(d))
 }
 function dot(x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function star(x,y,r,fill){
  c.save();c.translate(x,y);c.scale(r/10,r/10)
  path('M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10',fill)
  c.restore()
 }
 // Fit the ink bounds, including accents, even if the display face is still loading.
 function line(i,x,y,w,h,fill,font='italic 900 100px Title, sans-serif'){
  c.save();c.font=font;c.fillStyle=fill
  const t=lines[i],m=c.measureText(t)
  c.translate(x,y);c.scale(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  c.fillText(t,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);c.restore()
 }
 const bold='900 100px Arial, sans-serif',serif='bold 100px Georgia, serif'
 switch(index){
  case 0: // A queue as long as a classical frieze.
   line(0,8,7,240,73,'#d81634',serif)
   line(1,11,89,234,44,ink,bold)
   for(let x=23;x<240;x+=30){
    dot(x,151,9,ink)
    rect(x-10,163,20,20,ink);rect(x-10,180,7,12,ink);rect(x+3,180,7,12,ink)
   }
   rect(5,197,246,52,'#d81634');line(2,14,205,228,35,cream)
   break
  case 1: // Interchanges and a circular arrow.
   for(let i=0;i<8;i++){
    c.save();c.translate(128,87);c.rotate(i*Math.PI/4);rect(-5,-87,10,38,lime);c.restore()
   }
   dot(128,87,75,lime);dot(128,87,60,color)
   path('M173 14L210 49L157 60Z',lime)
   line(0,36,61,184,63,ink);line(0,31,56,184,63,cream)
   line(1,9,184,238,62,lime)
   break
  case 2: // A clove of garlic and a hot pepper.
   line(0,9,8,146,77,cream);line(1,9,94,135,81,lime)
   path('M199 5Q179 36 208 48Q259 67 229 94Q174 117 163 78Q157 58 186 45Q173 21 191 5Z',cream)
   path('M194 51Q172 71 195 94Q185 67 194 51',color)
   path('M142 166Q186 170 200 122Q223 96 236 126Q238 180 142 175Z','#ff4936')
   path('M211 115L224 101L243 94L234 108L231 126Z',lime)
   rect(6,185,244,64,'#ff4936');line(2,14,193,228,47,cream)
   break
  case 3: // Match-day jersey.
   path('M12 8H244V148L128 198L12 148Z',ink)
   path('M24 20H232V140L128 185L24 140Z',cream)
   for(let x of [37,174]){
    rect(x,43,45,9,red);rect(x,59,45,5,red)
   }
   line(0,91,32,74,34,ink)
   line(1,56,74,144,82,'#d81c39',bold)
   line(2,10,195,236,54,ink)
   break
  case 4: // Trying to squeeze out through the train doors.
   line(0,8,7,240,50,cream)
   rect(22,70,212,114,ink)
   for(const x of [22,166]){
    rect(x,70,68,114,cream);rect(x+7,80,54,60,'#2a4675')
    rect(x,151,68,17,'#ff4751')
    path('M'+(x+10)+' 129l27 -42h13l-27 42Z','#679ed4')
   }
   dot(128,105,24,sun)
   dot(119,103,3.8,ink);dot(137,103,3.8,ink)
   path('M118 119Q128 105 138 119Z',ink)
   path('M104 184V152L88 128L97 118L117 137H139L159 118L168 128L152 152V184Z',sun)
   dot(90,120,10,sun);dot(166,120,10,sun)
   line(1,7,196,242,53,sun)
   break
  case 5: // Turn up the volume.
   line(0,10,19,144,49,ink,bold)
   path('M167 29H181L211 9V65L181 46H167ZM171 47H186L192 68H178Z',ink)
   path('M217 22L232 4L239 13L221 28ZM222 34L248 31V43L222 40ZM221 46L241 60L233 69L217 51Z','#ac0765')
   line(1,11,85,236,92,'#fffbdd');line(1,6,78,236,92,'#ac0765')
   line(2,7,191,242,54,ink)
   break
  case 6: // Portrait by the traffic camera.
   path('M24 38H70L83 15H149L163 38H231V172H24Z',ink)
   dot(128,105,58,cream);dot(128,105,48,ink)
   line(0,52,75,151,60,color,bold);line(0,47,70,151,60,cream,bold)
   star(211,34,34,sun);dot(43,54,6,color)
   rect(6,184,244,62,cream);line(1,14,193,228,44,ink)
   break
  case 7: // A distant planet.
   line(0,43,8,170,41,sun,bold)
   star(30,57,23,cream);star(223,149,25,sun);star(49,169,13,cream)
   line(1,76,61,112,118,cream)
   path('M59 123C-97 248 365 71 189 89C306 59 198 127 129 148C20 188 -17 173 59 123Z',sun)
   line(2,7,193,242,54,cream)
   break
  case 8: // A no-parking sign in the shape of the zero.
   line(0,8,5,240,56,ink)
   dot(128,128,62,red);dot(128,128,49,'#1744cb')
   c.save();c.translate(128,128);c.rotate(-Math.PI*.25);rect(-8,-57,16,114,red);c.restore()
   line(1,28,101,204,62,ink,bold);line(1,23,95,204,62,cream,bold)
   line(2,6,196,244,51,ink)
   break
  case 9: // The miracle of an empty seat.
   path('M6 7H250V137H163L129 161L136 137H6Z',sun)
   line(0,17,17,222,51,ink);line(1,17,77,222,49,ink)
   path('M91 165H165V206H91ZM82 212H174V228H82ZM101 228H115V248H101ZM141 228H155V248H141Z','#8ff8ff')
   star(56,192,27,cream);star(205,211,26,sun);star(182,163,14,cream)
   break
 }
}

const cache=[]
export function printShirt(m,index,hue,body){
 if(!cache[index]){
  // Both faces start at U=0. Shift the second texture by half a turn so
  // filtering and mipmaps sample matching colours at the centre seam.
  const sheet=texture(256,256,c=>design(c,index))
  cache[index]=[sheet,texture(256,256,c=>{
   c.drawImage(sheet.c,-128,0);c.drawImage(sheet.c,128,0)
  })]
 }
 const [left,right]=cache[index]
 // Match the chest of the ten-sided torso in passengers.js, offset 3 mm
 // from the fabric. Reverse the horizontal axis when printing the back.
 for(let side of [1,-1]){
  const row=(y,w,d)=>[-1,0,1].map(i=>[
   side*i*w*Math.sin(Math.PI/5),y*hue,-side*(d*(i?Math.cos(Math.PI/5):1)+.003)
  ])
  const a=row(1.272,body.chest,body.depth),b=row(1.04,body.waist,body.belly)
  m.quad(a[0],a[1],b[1],b[0],left,1,.5)
  m.quad(a[1],a[2],b[2],b[1],right,1,.5)
 }
}

// The 1996–97 shirt has narrow gold pinstripes, a folded burgundy collar
// and an embroidered crest. Apply the artwork to the same rings as the torso.
export const romaRed='#a21745'
const oro='#ffa32d',vino='#721237'
function romaKit(c,front){
 const white='#fff9ed'
 const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
 function label(str,x,y,size,weight=900,font='Barlow, Arial',col=white){
  c.font=weight+' '+size+'px '+font
  c.textAlign='center';c.fillStyle=col;c.fillText(str,x,y)
 }
 c.fillStyle=romaRed;c.fillRect(0,0,512,1024)
 for(let i=0;i<512;i+=18){
  c.fillStyle='#53031b18';c.fillRect(i,0,7,1024)
  c.fillStyle='#ff958b18';c.fillRect(i+6,0,3,1024)
 }
 for(const x of [88,256,424]){
  c.fillStyle=oro;c.fillRect(x-4,0,8,1024)
  c.fillStyle='#fff0c1';c.fillRect(x-1,0,2,1024)
 }
 if(front){
  // Chest embroidery and sponsor, as in the supplied photograph.
  c.save();c.translate(71,293);c.transform(1,0,-.17,1,0,0)
  label('asics',0,0,49,'bold','Arial')
  c.restore()
  c.save();c.translate(-14,0);c.lineWidth=6;c.strokeStyle=oro
  const badge=new Path2D('M394 256L451 245L508 256V306Q503 344 451 366Q399 344 394 306Z')
  c.fillStyle=vino;c.fill(badge);c.stroke(badge)
  c.fillStyle=oro;c.fillRect(404,307,94,5)
  fill('M412 279L425 275L433 263L441 276L459 280L485 275L492 265L489 284L479 289L476 305H466L463 292L439 291L434 305H424L428 287L412 285Z',oro)
  label('AS ROMA',451,333,19,900,'Arial',oro);c.restore()
  c.beginPath();c.ellipse(256,437,139,92,0,0,2*Math.PI)
  c.fillStyle=romaRed;c.fill();c.strokeStyle=white;c.lineWidth=5;c.stroke()
  c.save();c.translate(256,471);c.transform(1,0,-.18,.83,0,0)
  label('INA',0,0,120,900,'Georgia, serif');c.restore()
  label('Assitalia',256,592,72,'bold','Arial')
 }else{
  c.fillStyle=romaRed;c.fillRect(50,166,412,120)
  label('TOTTI',256,266,110,'bold','Arial')
 }
 // Block-cut squad number. Keep both digits clear of the vertical fold.
 c.save()
 c.translate(256,front?642:304)
 c.scale(front?.52:1,front?.52:.83)
 const number=new Path2D('M-191 42L-135 0H-72V282H-39V340H-189V282H-149V84L-191 113Z M57 0H169L213 44V296L169 340H57L14 296V44Z M92 67L81 79V261L92 273H136L146 261V79L136 67Z')
 c.lineJoin='round';c.lineWidth=23;c.strokeStyle=vino;c.stroke(number)
 c.lineWidth=10;c.strokeStyle=oro;c.stroke(number)
 c.fillStyle=white;c.fill(number,'evenodd');c.restore()
}
const romaPanels=[]
export function printRoma(m,hue,skin='#d19674'){
 const rows=[[1.365,.218,.113,0],[1.272,.218,.14,174],[1.04,hue<1?.159:.194,.129,607],[.817,.204,.137,1024]]
 for(const side of [1,-1]){
  const front=side>0,idx=front?0:1
  // Each panel has its own UV origin. Crop it from one continuous design.
  if(!romaPanels[idx]){
   const kit=texture(512,1024,c=>romaKit(c,front))
   romaPanels[idx]=rows.slice(1).map((row,i)=>[0,256].map(x=>
    texture(256,i?512:128,(c,w,h)=>c.drawImage(kit.c,x,rows[i][3],256,row[3]-rows[i][3],0,0,w,h))))
  }
  const point=([y,w,d],x)=>[side*x*w*Math.sin(Math.PI/5),y*hue,-side*(d*(1-Math.abs(x)*(1-Math.cos(Math.PI/5)))+.003)]
  rows.slice(1).forEach((row,i)=>{
   const top=rows[i]
   for(let j=0;j<2;j++){
    m.quad(point(top,j-1),point(top,j),point(row,j),point(row,j-1),romaPanels[idx][i][j])
    // Continue the pinstripes under the sleeves and around the ribs.
    const rib=([y,w,d],u)=>[(j?1:-1)*w*(.59+.363*u),y*hue,-side*(d*(.81-.5*u)+.003)]
    m.quad(rib(top,.51),rib(top,.57),rib(row,.57),rib(row,.51),oro,.85)
    if(i===0)m.quad(rib(top,.01),rib(top,.63),rib([1.355,.218,.116],.59),rib([1.355,.218,.116],.01),oro,.93)
   }
  })
 }
 // The folded tips stand out slightly from the chest.
 for(const s of [-1,1]){
  const at=(x,y,z)=>[x*s,y*hue,z]
  const a=at(.056,1.423,-.072),b=at(.125,1.384,-.082),d=at(.051,1.35,-.118)
  m.quad(a,b,at(.124,1.311,-.118),d,vino)
  m.quad(at(.096,1.4,-.085),at(.104,1.396,-.085),at(.103,1.322,-.121),at(.094,1.327,-.121),oro)
  m.quad(d,at(.078,1.35,-.116),at(0,1.274,-.145),at(0,1.304,-.14),oro)
  m.quad(at(.087,1.398,.037),b,a,at(.066,1.425,.067),vino)
  m.quad(at(.087,1.398,.037),at(.066,1.425,.067),at(.088,1.38,.098),at(.091,1.371,.053),vino)
  m.quad(a,d,at(0,1.35,-.132),at(0,1.423,-.098),skin,.92)
  m.quad(d,at(0,1.305,-.138),at(0,1.305,-.138),at(0,1.35,-.132),skin,.92)
  m.quad(at(0,1.425,.101),at(.066,1.425,.067),at(.088,1.38,.098),at(0,1.38,.116),vino)
 }
}
