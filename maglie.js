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
export function printShirt(m,index,hue){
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
  const a=row(1.272,.218,.14),b=row(1.04,hue<1?.159:.194,.129)
  m.quad(a[0],a[1],b[1],b[0],left,1,.5)
  m.quad(a[1],a[2],b[2],b[1],right,1,.5)
 }
}
