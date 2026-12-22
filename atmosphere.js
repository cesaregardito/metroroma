// Draw only when a new trip starts, independently of the busker.
export const guestDraw=(random=Math.random)=>random()<.01

// One busker per pair of journeys, in random order. Keep the second draw
// across reloads, or in memory if the browser blocks local storage.
export function concertDraw(store,random=Math.random){
 const key='roma-metro-concert-v2'
 let remaining=''
 return ()=>{
  try{remaining=store?.getItem(key)??remaining}catch{store=null}
  if(remaining!=='0'&&remaining!=='1')remaining=random()<.5?'10':'01'
  const picked=remaining[0]==='1'
  remaining=remaining.slice(1)
  try{store?.setItem(key,remaining)}catch{store=null}
  return picked
 }
}

// Use audio time so pausing the game freezes the schedule, and 8× driving
// never speeds up a word or fires eight times as many reminders.
export const warning='Attenzione ai borseggiatori'
export class Atmosphere{
 constructor(concert,now,random=Math.random){
  this.concert=concert
  this.random=random
  this.warningAt=now+32+random()*30
 }
 next(u,t,announcements,quiet){
  if(!quiet||u.ended)return
  if(t<this.warningAt||!announcements||u.state==='opening'||u.state==='closing')return
  // Leave the departure and arrival calls clear.
  if(u.state==='dwell'&&u.soundView!=='platform'&&!u.holds&&u.auto&&7-u.timer<4.2*u.rate)return
  if(u.state==='run'&&u.dist<4.2*u.rate*(u.v+2))return
  return 'warning'
 }
 played(kind,t){
  if(kind==='warning')this.warningAt=t+105+this.random()*85
 }
}

// The loudspeaker is in car 3, 1.94 metres ahead of the train centre.
// The walls between cars attenuate the music even near the speaker.
export function musicLevel(u){
 if(u.soundView==='car'){
  const d=Math.abs(45-18*u.walker.car+u.walker.z-1.94)
  return u.walker.car===2 ? .94+.46/(1+d/9) : .24/(1+d/14)
 }
 if(u.soundView==='platform'){
  const d=Math.hypot(u.walker.x-1,u.walker.z-1.94-(u.s-u.at.s))
  return (.045+.16*u.door)/(1+d/10)
 }
 return u.soundView==='cab' ? .05 : .07
}
