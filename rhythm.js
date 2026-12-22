// Fior de limone. One pass of the recording is sixteen bars in 4/4.
export const duration=32
const bpm=120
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
export const verseAt=t=>lyrics[Math.floor(t%duration/4)]
// Syllable onset and length in beats, followed by vowel opening.
const voice=[
 [0.26,0.673,0.92],[1,0.455,0.632],[1.5,0.455,0.409],[2,0.91,0.7],[3,0.582,0.632],[4,0.91,0.92],[5,0.455,0.632],[5.5,0.455,0.409],[6,0.91,0.7],[7,0.582,0.632],
 [8,0.455,0.632],[8.5,0.91,0.92],[9.5,0.455,0.409],[10,0.701,1],[10.77,0.5,0.651],[11.32,0.619,0.632],[12,0.692,0.84],[12.76,0.473,0.93],[13.28,0.655,0.632],[14,0.91,0.7],[15,0.555,0.632],
 [16,0.455,0.409],[16.5,0.455,0.68],[17,0.282,0.93],[17.31,0.346,0.419],[17.69,0.373,0.409],[18.1,0.819,0.44],[19,0.682,0.651],[19.75,0.71,1],[20.53,0.428,0.651],[21,0.419,0.92],[21.46,0.491,0.632],[22,0.91,1],[23,0.555,0.651],
 [24,0.91,0.92],[25,0.455,0.92],[25.5,0.455,0.93],[26,0.91,1],[27,0.4,0.93],[27.44,0.51,0.632],[28,0.673,0.92],[28.74,0.5,0.632],[29.29,0.646,0.651],[30,0.91,1],[31,0.555,0.651],
 [32,0.455,0.93],[32.5,1.137,0.92],[34,0.455,0.93],[34.5,1.092,0.92],[36,0.682,1],[36.75,0.437,0.632],[37.23,0.464,0.632],[37.74,0.646,0.93],[38.45,1.056,1],
 [40,0.455,0.92],[40.5,0.91,0.68],[41.5,0.455,0.632],[42,0.728,1],[42.8,0.546,0.632],[43.4,0.546,0.632],[44,0.728,0.92],[44.8,0.382,0.651],[45.22,0.464,0.93],[45.73,0.71,0.651],[46.51,1.001,1],
 [48,0.619,0.84],[48.68,0.328,0.651],[49.04,0.455,0.93],[49.54,0.883,0.84],[50.51,0.446,0.409],[51,0.364,0.409],[51.58,0.382,0.632],[52,0.582,0.44],[52.64,0.355,0.651],[53.03,0.428,0.419],[53.5,0.719,0.93],[54.29,1.201,0.84],
 [56,0.455,0.92],[56.5,0.4,0.92],[56.94,0.364,0.93],[57.34,0.601,0.632],[58,0.692,0.44],[58.76,0.473,0.93],[59.56,0.437,0.651],[60.04,0.573,1],[60.67,0.3,0.632],[61,0.309,0.632],[61.34,0.3,0.651],[61.67,0.355,0.93],[62.06,1.574,0.68],
]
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
 t%=duration
 const phase=t*bpm/60
 const bar=Math.floor((phase+.2)/4)
 const stroke=pick(strum,phase-4*bar)*(.969+.03*Math.cos(phase*Math.PI/2))
 let mouth=0
 for(const [start,length,opening] of voice){
  const x=phase-start
  if(x<-.08)break
  if(x>=length)continue
  const movement=ease((x+.08)/.19)*ease((length-x)/.16)
  mouth=Math.max(mouth,opening*movement)
 }
 mouth*=.945+.035*Math.sin(t*33)+.02*Math.cos(t*9)
 return {mouth,stroke,chord:chords[bar%chords.length],phase}
}
