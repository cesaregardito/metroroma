import {clamp} from './engine.js?v=pulizia'

// Metres from the middle of the train, positive towards the leading cab.
// Rendering, boarding, seating and audio all use the same car indices.
export const carCount=6,lastCar=carCount-1
const length=18,first=lastCar*length/2
export const halfTrain=length*carCount/2
export const carCenter=j=>first-length*j
export const nearestCar=z=>clamp(Math.round((first-z)/length),0,lastCar)

// The four doors and three rows of seats alternate in each car.
export const doors=[-6,-2,2,6],seatRows=[-4,0,4]
export const doorPitch=doors[1]-doors[0]
export const nearestDoor=z=>doors[clamp(Math.round((z-doors[0])/doorPitch),0,doors.length-1)]
export function doorDistance(along){
 const local=along-carCenter(nearestCar(along))
 return Math.abs(local-nearestDoor(local))
}

// Seat zero is next to a handrail and left free for boarding.
const firstSeat=-.85,seatPitch=.566
export const seatPosition=(row,index)=>row+firstSeat+index*seatPitch
export const seatIndex=(row,z)=>Math.round((z-row-firstSeat)/seatPitch)
export const rowCenter=z=>doorPitch*Math.round(z/doorPitch)

// The speaker model and its obstacle are local to the third car. Audio
// attenuation on the platform is measured from the centre of the train.
export const concertCar=2
export const speaker={x:1.07,z:-7.06,w:.35,depth:.37}
export const speakerOffset=carCenter(concertCar)+speaker.z
