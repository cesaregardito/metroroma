// Pick a different slot in each group of five new train journeys. Persist the
// unplayed slots across reloads. Private browsers can use the in-memory copy.
export function concertDraw(store,random=Math.random){
 const key='roma-metro-concert-v1'
 let remaining=''
 return ()=>{
  try{remaining=store?.getItem(key)??remaining}catch{}
  if(!/^[01]{1,4}$/.test(remaining)||remaining.indexOf('1')!==remaining.lastIndexOf('1')){
   const slot=Math.floor(random()*5)
   remaining='0'.repeat(slot)+'1'+'0'.repeat(4-slot)
  }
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
  this.playAt=null
 }
 next(u,t,announcements,quiet,performing){
  const atDoor=u.soundView==='platform'&&u.door>.75&&Math.abs(u.walker.z-1.94)<4.4&&Math.abs(u.walker.x)<4.2
  if(this.concert&&this.playAt===null&&(u.soundView==='car'||atDoor||(u.driver&&u.state==='run')))this.playAt=t+.65
  if(!quiet||performing||u.ended)return
  const onTrain=u.soundView==='car'||(u.driver&&u.soundView==='cab')
  if(this.playAt!==null&&t>=this.playAt&&(onTrain||atDoor))return 'song'
  if(t<this.warningAt||!announcements||u.state==='opening'||u.state==='closing')return
  // Leave the departure and arrival calls clear.
  if(u.state==='dwell'&&u.soundView!=='platform'&&!u.holds&&u.auto&&7-u.timer<4.2*u.rate)return
  if(u.state==='run'&&u.dist<4.2*u.rate*(u.v+2))return
  return 'warning'
 }
 played(kind,t){
  if(kind==='song')this.playAt=t+240+this.random()*120
  else this.warningAt=t+105+this.random()*85
 }
}

// The loudspeaker is in car 3, 1.94 metres ahead of the train centre.
// Once it starts, you can still hear it through the open doors as you walk past.
export function musicLevel(u){
 if(u.soundView==='car'){
  const d=Math.abs(45-18*u.walker.car+u.walker.z-1.94)
  return .30+.46/(1+d/15)
 }
 if(u.soundView==='platform')return .36*u.door/(1+Math.hypot(u.walker.x-1,u.walker.z-1.94)/6)
 return u.soundView==='cab'?.12:.035
}
