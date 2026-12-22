import {giubileo,gita} from './timing.js?v=tris'
import {destra,urtima,stamattina} from './tempi.js?v=osterie'
import {osterie} from './osterie.js?v=osterie'

// Fior de limone. The other recordings supply their own vocal timings.
const chords=["G","D7","G","G","C","G","D7","G","C","G","D","D7","Em","C","D7","G"]
const lyrics=[
 "Fior de limone, fior de limone,",
 "me so’ fidato de quer tabellone!",
 "Diceva un minuto quanno so’ entrato,",
 "mo’ c’ho la barba e so’ pensionato!",
 "Aò, aò, fateme passà!",
 "So’ tre fermate che provo a smontà.",
 "Scenno a Termini, me pijo un caffè…",
 "Mo’ sto a Rebibbia, portatemelo a me!",
]
// The vocalist anticipates the downbeat in several lines.
const entrances=[0,3.75,7.81,11.77,15.92,19.87,24,27.84]
// Syllable onset and length in beats, followed by vowel opening.
const voice=[
 [0.408,0.893,0.75],[1.406,0.541,0.632],[2.01,0.381,0.409],[2.436,0.68,0.7],[3.196,0.252,0.632],[3.934,0.942,0.75],[4.986,0.55,0.632],[5.6,0.428,0.409],[6.078,0.763,0.7],[6.93,0.46,0.632],
 [7.592,0.576,0.632],[8.236,0.623,0.92],[8.932,0.34,0.409],[9.312,0.759,1],[10.16,0.823,0.651],[11.08,0.528,0.632],[11.67,0.716,0.84],[12.47,0.456,0.93],[12.98,0.553,0.632],[13.598,0.854,0.7],
 [14.552,0.614,0.632],[15.88,0.533,0.409],[16.476,0.49,0.68],[17.024,0.186,0.93],[17.232,0.46,0.419],[17.746,0.41,0.409],[18.204,0.567,0.44],[18.838,0.782,0.651],[19.712,0.558,1],[20.336,0.532,0.651],
 [20.93,0.249,0.92],[21.208,0.592,0.632],[21.87,0.904,1],[22.88,0.619,0.651],[23.674,0.494,0.92],[24.226,0.793,0.92],[25.112,0.424,0.93],[25.586,1.228,1],[26.958,0.36,0.93],[27.36,0.494,0.632],
 [27.912,0.553,0.92],[28.53,0.673,0.632],[29.282,0.516,0.651],[29.858,0.877,1],[30.838,0.55,0.651],[31.948,0.413,0.93],[32.41,0.421,0.92],[33.558,0.476,0.93],[34.09,0.734,0.92],[35.83,0.639,1],
 [36.544,0.524,0.632],[37.13,0.474,0.632],[37.66,0.75,0.93],[38.498,0.888,1],[39.896,0.648,0.92],[40.62,0.657,0.68],[41.354,0.65,0.632],[42.08,0.804,1],[42.978,0.761,0.632],[43.828,0.383,0.632],
 [44.256,0.558,0.92],[44.88,0.268,0.651],[45.18,0.313,0.93],[45.53,0.745,0.651],[46.362,1.176,1],[48.578,0.512,0.84],[49.15,0.22,0.651],[49.396,0.345,0.93],[49.782,0.845,0.84],[50.726,0.371,0.409],
 [51.14,0.193,0.409],[51.482,0.669,0.632],[52.23,0.703,0.44],[53.016,0.267,0.651],[53.314,0.388,0.419],[53.748,0.754,0.93],[54.59,0.976,0.84],[55.856,0.743,0.92],[56.686,0.229,0.92],[56.942,0.111,0.93],
 [57.066,0.385,0.632],[57.496,0.437,0.44],[57.984,0.326,0.93],[58.48,0.394,0.651],[58.92,0.494,0.87],[59.472,0.313,0.55],[59.822,0.274,0.55],[60.128,0.197,0.566],[60.348,0.333,0.809],[60.72,1.674,0.592],
]
const response='Paraponzi ponzi po’!'
export const songs=[
 {id:'limone',title:'Fior de limone',file:'canto.mp3?v=dieci',length:32,
  lyrics,entrances,voice,chords},
 {id:'giubileo',title:'Er Giubileo',file:'giubileo.mp3?v=tris',length:36,...giubileo,
  chords:['G','D7','Em','Bm','C','G','Am','D7','G','D7','Em','Bm','C','G','D7','G'],
  lyrics:[
   'A San Pietro la domenica mattina,',
   'er Papa benedice li fedeli,',
   '«Chi viene da lontano arzi la mano,',
   'che ve saluto prima de pregà!»',
   '«Io da Pechino!» «Io dall’Argentina!»',
   '«Io dall’Australia!» «Io da Tor Bella Monaca!»',
   '«E tu che c’entri, fijo mio?»',
   '«Santità, so’ partito prima io!»'
  ]},
 {id:'gita',title:'’Na gita co’ la metro',file:'gita.mp3?v=tris',length:32,...gita,
  chords:['C','G7','G7','C','F','C','D7','G7','C','E7','Am','G7','F','C','G7','C'],
  lyrics:[
   'Te porto a vede Roma, amore mio,',
   'co’ un biglietto te faccio da guida io,',
   'te porto a Spagna, a piazza Barberini,',
   'te faccio vede Roma a’ du’ quattrini!',
   'Guarda San Pietro, guarda er Cupolone,',
   'guarda che bello Castel Sant’Angelo!',
   '«Amo’ vedo solo ’na galleria!»',
   '«E ce credo stamo sott’a via!»'
  ]},
 {id:'destra',title:'Destra e sinistra',file:'destra.mp3?v=sette',length:32,...destra,
  chords:['D','A7','A7','D','G','D','E7','A7','G','D','A7','D','G','D','A7','D'],
  lyrics:[
   'Quello de destra se ne sta impalato,',
   'quello a sinistra sbuffa e vò passà,',
   'quello de centro, co’ du’ valigioni,',
   'è da vent’anni che ce blocca qua.',
   'E nun me di’ che la politica italiana',
   'è complicata e nun se pò capì,',
   'te basta fa’ la scala mobile a Tèrmini,',
   'la storia d’Italia è tutta lì!'
  ]},
 {id:'urtima',title:'L’urtima corsa',file:'urtima.mp3?v=osterie',length:40,...urtima,
  chords:['F','C7','Dm','Am','Bb','F','Gm','C7','F','Am','Bb','F','Gm','Dm','C7','F'],
  lyrics:[
   'T’ho accompagnata a piedi a la fermata',
   'pe’ la via più lunga che ce sta,',
   'e te che a Roma bella ce sei nata',
   'm’hai chiesto a ogni ’ncrocio se è de qua?',
   'Er bar già chiuso, le serrande giù,',
   'l’urtimo treno se n’è annato via.',
   'Me strigni er braccio ancora un po’ de più,',
   '«E mo’ chi m’accompagna a casa mia?»'
  ]},
 {id:'stamattina',title:'Roma, nun fa’ la stupida stamattina',file:'stamattina.mp3?v=sette',length:64,...stamattina,
  chords:['C','G7','Em','A7','Dm','G7','C','G7','C','G7','Em','A7','Dm','G7','C','C7','F','Fm','Em','A7','Dm','G7','C','G7','C','G7','E7','Am','Dm','G7','C','C'],
  lyrics:[
   'Roma, nun fa’ la stupida stamattina,',
   'famme trovà la scala che cammina,',
   'er verde a tutt’e due li semafori,',
   'e ’n autobus che se ricorda de me.',
   'Tu c’hai le chiese a tutti li cantoni,',
   'c’hai più de mille santi in Paradiso,',
   'possibile che in mezzo a tutti quanti',
   'nun ce n’è uno pe’ chi va a lavorà?'
  ]},
 {id:'osterie',title:'Le osterie',file:'osterie.mp3?v=osterie',length:64,...osterie,
  // Chord changes in a 32-beat stanza, including the instrumental response.
  beats:128,changes:[0,3,7,11,15,18,25,27,31],chords:['F','C7','F','C7','F','C7','F','C7','F'],
  lyrics:[
   'Osteria numero otto,',response,
   'stavo a Tèrmini de sotto,',response,
   'pe’ passà dall’A alla B',
   'sto a camminà da lunedì.',
   'Osteria quella a quaranta',response,
   'sulla A semo in ottanta.',response,
   'Basta ’na frenata a Spagna',
   'e te trovi ’na compagna.',
   'Osteria la settantotto,',response,
   'pe’ la C, scavanno sotto,',response,
   'fra li resti der Senato',
   'c’è ’n cartello «BUS DEVIATO».',
   'Osteria siamo a novanta,',response,
   'c’è ’sto scemo qua che canta.',response,
   '«Quanto vòi pe’ statte zitto?»',
   '«Quattrocento. C’ho l’affitto!»'
  ]}
]
export const duration=songs.reduce((start,song)=>{
 song.start=start
 return start+song.length
},0)
export const songAt=t=>songs.findLast(song=>song.start<=t%duration)
export function verseAt(t){
 const song=songAt(t),seconds=t%duration-song.start
 return song.lyrics[song.entrances.findLastIndex(time=>time<=seconds+1e-8)]
}

// Only regular concerts use up a turn. A tour link can start on any song.
export function concertOpener(store){
 const key='roma-metro-opener-v4',firstSong=songs.findIndex(s=>s.id==='osterie')
 let next=firstSong
 return preview=>{
  if(preview!=null)return (songs.find(s=>s.id===preview)||songs[0]).start
  try{next=Number(store?.getItem(key)??next)}catch{store=null}
  if(!songs[next])next=firstSong
  const first=songs[next].start
  next=(next+1)%songs.length
  try{store?.setItem(key,String(next))}catch{store=null}
  return first
 }
}

// Right-hand extrema. The two silent return strokes pass above the strings.
const strum=[[-.2,.95],[.18,-1],[.39,-.88],[.77,.91],[1.15,-.88],[1.32,-.93],
 [1.71,.89],[1.86,.8],[2.22,-.8],[2.36,-.87],[2.68,.78],[2.8,.85],[3.16,-.95],
 [3.33,-.91],[3.72,.88],[3.8,.95]]
function ease(u){
 u=Math.max(0,Math.min(1,u))
 return u*u*(3-2*u)
}
function pick(points,x){
 let [a,v]=points[0]
 for(let i=1;i<points.length;i++){
  const [b,w]=points[i]
  if(x<=b)return v+(w-v)*ease((x-a)/(b-a))
  a=b;v=w
 }
 return v
}
export function playing(t){
 const song=songAt(t)
 t=t%duration-song.start
 const beats=song.beats??64,phase=t*beats/song.length
 // The four-beat strumming pattern spans two bars in 2/4.
 const cycle=Math.floor((phase+.2)/4)
 const bar=song.changes ? song.changes.findLastIndex(on=>on<=phase%32) : Math.floor((phase+.2)*song.chords.length/beats)
 const chorus=ease((phase-31.7)/.5)*ease((56.2-phase)/.5)
 let strength=1
 if(song.id==='giubileo')strength=.35+.65*chorus
 if(song.id==='urtima'||song.id==='stamattina')strength=.3
 const stroke=pick(strum,phase-4*cycle)*(.969+.03*Math.cos(phase*Math.PI/2))*strength
 let mouth=0
 for(const [start,length,opening] of song.voice){
  const x=phase-start
  if(x<-.08)break
  if(x>=length)continue
  const movement=ease((x+.08)/.19)*ease((length-x)/.16)
  mouth=Math.max(mouth,opening*movement)
 }
 mouth*=.945+.035*Math.sin(t*33)+.02*Math.cos(t*9)
 // During the guitar breaks the next vowel must not open the mouth early.
 if(song.id==='osterie'&&t%16>=12.35-1e-8)mouth=0
 return {mouth,stroke,chord:song.chords[bar%song.chords.length],phase}
}
