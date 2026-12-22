import {carCenter,concertCar,speakerOffset} from './carriage.js?v=pulizia'
// Draw only when a new trip starts, independently of the busker.
export const guestDraw=(random=Math.random)=>random()<.01

// One independent draw when each regular journey begins.
export const concertDraw=(random=Math.random)=>random()<.7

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
  if(u.state==='dwell'&&u.soundView!=='platform'&&!u.holds&&u.auto&&u.secondsToDeparture<4.2*u.rate)return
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
  const d=Math.abs(carCenter(u.walker.car)+u.walker.z-speakerOffset)
  return u.walker.car===concertCar ? .94+.46/(1+d/9) : .24/(1+d/14)
 }
 if(u.soundView==='platform'){
  const d=Math.hypot(u.walker.x-1,u.walker.z-speakerOffset-(u.s-u.at.s))
  return (.045+.16*u.door)/(1+d/10)
 }
 return u.soundView==='cab' ? .05 : .07
}
