// Portrait mesh of the young no. 10. The texture is unwrapped onto
// horizontal rings, with its one seam at the back of the hair.
import {texture} from './engine.js'
const columns=32,rows=24
let atlas
function material(){
 if(!atlas){
  atlas=texture(256,256,(c,w,h)=>{
   c.fillStyle='#ca916b';c.fillRect(0,0,w,h)
   c.fillStyle='#5b402a';c.fillRect(0,0,w,56)
  })
  atlas.tile=[1/columns,1/rows]
 }
 return atlas
}
export function preparePortrait(){
 const t=material()
 if(t.image)return
 const img=t.image=new Image()
 img.onload=()=>{
  t.c.getContext('2d').drawImage(img,0,0,t.w,t.h)
  t.revision=1;t.levels=null
 }
 img.onerror=()=>{t.image=null}
 img.src='./dieci.webp?v=dieci'
}
export function portrait(m,hue,skin){
 const tex=material()
 // Radius, depth, centre and nose projection, from crown to chin (mm).
 const profile=[
  [0,2,2,3,0],[1,49,60,6,0],[2,66,79,8,0],[4,84,98,8,0],
  [6,91,105,6,0],[9,96,109,6,2],[11,95,111,5,8],[12,92,107,4,12],
  [14,88,103,0,25],[15,87,102,-2,32],[16,85,101,-3,19],
  [17,82,99,-6,9],[18,80,97,-7,7],[20,75,89,-10,3],
  [21,68,80,-13,4],[22,60,69,-22,5],[23,42,46,-46,6],[24,15,20,-68,2]
 ]
 function ring(i){
  const k=profile.findIndex(p=>p[0]>=i),a=profile[Math.max(0,k-1)],b=profile[k]
  const [,r,d,z,nose]=b.map((v,j)=>a[j]+(v-a[j])*(i-a[0])/(b[0]-a[0]||1))
  return Array.from({length:columns},(_,j)=>{
   const angle=(j/columns-.5)*2*Math.PI,s=Math.sin(angle),f=Math.cos(angle)
   const tip=f>0?nose*Math.exp(-s*s*19):0
   return [s*r*.001,(1.714-i*.0114)*hue,(z-f*d-tip)*.001-.024]
  })
 }
 let a=ring(0)
 for(let row=0;row<rows;row++){
  const b=ring(row+1)
  for(let col=0;col<columns;col++){
   const j=(col+1)%columns
   m.quad(a[col],a[j],b[j],b[col],tex,1,col,row)
  }
  a=b
 }
 for(const s of [-1,1]){
  m.box(s*.092,1.52*hue,-.015,.021,.054*hue,.034,skin,.94)
  m.box(s*.096,1.538*hue,-.033,.013,.028*hue,.009,'#b87154')
 }
}
