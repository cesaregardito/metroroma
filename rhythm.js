// Performance cues for "Roma, canta con me". The first downbeat follows a short pickup.
const chords=['G','D','Em','C','G','D','C','D7','G']
const downbeat=.23,bpm=112
// Vowel onset (beats from the downbeat), duration, jaw opening, soft end for a tied vowel.
const phrase=[[0,1.45,.86],[1.5,.46,.88],[2,.81,1],[3,.47,.86],[3.5,.39,.61]]
const la=[[0,.48,.85],[.5,.5,.89],[1,.88,1],[2,.5,.82],[2.5,1.25,1]]
const shift=(notes,offset)=>notes.map(([b,d,v])=>[b+offset,d,v])
const voice=[
 ...phrase,[4,2.45,.68],
 [7.5,.48,.38],[8,.97,.96],[9,.49,.39],[9.5,.88,1],[10.5,.48,.42],
 [11,.47,.94],[11.48,.37,.44],[12,.49,.62],[12.57,2.42,.89],
 ...shift(la,16),...shift(la,20).slice(0,4),[22.5,1.02,.96],
 ...shift(phrase,24),[28,2.45,.71,.51],[30.45,.51,.64,.5],[30.96,.51,.69,.52],[31.47,1.57,.74]
]
// Right-hand extrema. The two silent return strokes pass above the strings.
const strum=[[-.2,.95],[.18,-1],[.39,-.88],[.77,.91],[1.15,-.88],[1.32,-.93],
 [1.71,.89],[1.86,.8],[2.22,-.8],[2.36,-.87],[2.68,.78],[2.8,.85],[3.16,-.95],
 [3.33,-.91],[3.72,.88],[3.8,.95]]
const finish=[[-.2,.95],[.18,-1],[.48,-.9],[1.11,-.39],[1.66,-.48],[2.4,-.54]]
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
 const phase=(t-downbeat)*bpm/60
 const bar=Math.min(8,Math.max(0,Math.floor((phase+.2)/4)))
 const stroke=pick(bar===8?finish:strum,phase-4*bar)*(.969+.03*Math.cos(phase*1.52))
 let mouth=0
 for(let i=0;i<voice.length;i++){
  const [start,duration,opening,end=0]=voice[i],x=phase-start
  if(x<-.1)break
  if(x>duration)continue
  const prior=voice[i-1]?.[3]||0
  const open=prior+(opening-prior)*ease((x+.1)/.2)
  const close=ease((x-duration+.2)/.2)
  mouth=Math.max(mouth,open+(end-open)*close)
 }
 mouth*=.945+.035*Math.sin(t*33)+.02*Math.cos(t*9)
 return {mouth,stroke,chord:chords[bar],phase}
}
