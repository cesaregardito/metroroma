import {speaker} from './carriage.js?v=pulizia'
import {Mesh,texture} from './engine.js?v=pulizia'

// A small battery PA in the third carriage, facing down the aisle.
let model
export function amplifier(){
 if(model)return model
 const m=new Mesh((x,y,z)=>[speaker.x+z,1.078+y,speaker.z-x])
 const body='#1f2229',trim='#454650',metal='#acb1b8',amber='#ffa13d'
 m.flat(.003,-.18,.18,-.21,.21,'#74746f')
 m.flat(.005,-.151,.151,-.177,.177,'#535451')
 const grille=texture(256,512,c=>{
  c.fillStyle='#191920';c.fillRect(0,0,256,512)
  for(const [y,r] of [[144,92],[367,97]]){
   const g=c.createRadialGradient(128,y,0,128,y,r)
   for(const [p,col] of [[0,'#383c41'],[.28,'#242b32'],[.36,'#11161b'],[.73,'#343c46'],[.84,'#11161b'],[.89,'#555459'],[.94,'#17191c'],[1,'#0f1217']])g.addColorStop(p,col)
   c.fillStyle=g;c.beginPath();c.arc(128,y,r,0,Math.PI*2);c.fill()
   c.strokeStyle=amber;c.lineWidth=4;c.stroke()
  }
  c.fillStyle='#080916'
  for(let i=0;i<512;i+=6)for(let j=(i%12?0:3);j<256;j+=6)c.fillRect(j,i,3,3)
  c.fillStyle='#ffc45a';c.fillRect(30,232,196,45)
  c.textAlign='center';c.fillStyle='#121721';c.font='900 30px sans-serif';c.fillText('ROMA',128,265,180)
 })
 m.box(0,.044,0,.298,.61,.34,body)
 m.side(-.151,.064,.155,-.155,.572,grille,1.12)
 for(const b of [-1,1]){
  m.box(0,.004,b*.125,.22,.043,.063,body)
  m.box(-.14,.056,b*.16,.023,.59,.021,trim)
  m.box(.122,.636,b*.091,.02,.57,.019,metal)
  m.box(0,.386,b*.17,.157,.052,.007,trim)
 }
 m.box(.122,1.198,0,.034,.036,.217,body)
 m.box(-.101,.654,0,.084,.013,.26,trim)
 for(let i=-2;i<=2;i++)m.box(-.102,.666,.048*i,.022,.018,.022,i===-2?amber:metal)
 // Wireless handheld mic in its clip on the trolley handle.
 m.box(.082,.812,-.09,.081,.037,.036,trim)
 m.box(.046,.729,-.09,.027,.169,.028,body)
 m.box(.046,.888,-.09,.03,.014,.031,amber)
 m.box(.046,.901,-.09,.052,.055,.052,metal)
 return model=m.seal()
}
