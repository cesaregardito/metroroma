// Use relative mouse movement so turning is not limited by the screen edges.
// The same right button returns control of the cursor to the player.
export function mouseLook(canvas,canLook,move,changed){
 let mode='off',lastX,lastY
 function setMode(next){
  if(mode===next)return
  const wasActive=mode!=='off'
  mode=next
  const active=mode!=='off'
  canvas.style.cursor=mode==='local'?'crosshair':''
  if(wasActive!==active)changed(active)
 }
 function release(){
  setMode('off')
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 // Some embedded browsers disallow pointer lock. Keep the toggle usable
 // with ordinary mouse motion over the canvas in those browsers.
 function fallback(){
  if(mode==='pending')setMode('local')
 }
 canvas.addEventListener('contextmenu',e=>{
  if(canLook()&&e.pointerType!=='touch')e.preventDefault()
 })
 canvas.addEventListener('mousedown',e=>{
  if(e.button!==2||!canLook())return
  e.preventDefault()
  if(mode!=='off'){release();return}
  lastX=e.clientX;lastY=e.clientY
  setMode('pending')
  if(!canvas.requestPointerLock){fallback();return}
  try{
   // Older versions signal success or failure only through document events.
   canvas.requestPointerLock()?.catch(fallback)
  }catch{fallback()}
 })
 document.addEventListener('pointerlockerror',fallback)
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){
   if(mode==='off'||!canLook())release()
   else setMode('locked')
  }else if(mode==='locked')setMode('off')
 })
 canvas.addEventListener('mousemove',e=>{
  if(!canLook())return
  if(mode==='locked')move(e.movementX,e.movementY)
  else if(mode==='local'){
   move(e.clientX-lastX,e.clientY-lastY)
   lastX=e.clientX;lastY=e.clientY
  }
 })
 canvas.addEventListener('mouseenter',e=>{lastX=e.clientX;lastY=e.clientY})
 window.addEventListener('keydown',e=>{
  if(mode!=='off'&&e.key==='Escape'){
   e.stopImmediatePropagation()
   release()
  }
 },true)
 window.addEventListener('blur',release)
 window.addEventListener('pagehide',release)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
 return {release,get active(){return mode!=='off'}}
}
