import {rand} from './engine.js?v=pulizia'

export function skinTone(palette){
 const shade=rand(palette+5)
 return shade<.13?'#794b39':['#e4b497','#b67956','#d49976','#ad7248','#d19674','#dfab88'][Math.floor((shade-.13)*6/.87)]
}

function measurements([shoulder,chest,depth,waist,belly,hip,leg,arm=1,shift=0]){
 return {shoulder,chest,depth,waist,belly,hip,leg,arm,shift}
}
// Dimensions in metres at the shoulder, ribs and hips. Printed shirts and
// walking limbs take their anchors from the same measurements as the body.
export const builds=[
 // shoulder, chest, depth, waist, waist depth, hip, thigh scale
 [.184,.182,.118,.139,.103,.167,.86],
 [.198,.195,.129,.156,.113,.183,.93],
 [.218,.218,.140,.194,.129,.204,1],
 [.247,.244,.157,.171,.123,.193,1.04],
 [.233,.230,.158,.212,.155,.224,1.09],
 [.222,.227,.169,.245,.191,.234,1.14]
].map(measurements)

// Same six builds, with separate ribcage, pelvis and sleeve measurements.
// The forward shift of the chest leaves the back nearly straight.
const femaleBuilds=[
 // shoulder, chest, depth, waist, waist depth, hip, leg, arm, chest shift
 [.160,.163,.124,.119,.091,.182,.87,.72,.020],
 [.171,.174,.135,.131,.099,.197,.93,.76,.023],
 [.180,.185,.146,.148,.110,.213,1,.80,.025],
 [.196,.192,.141,.142,.105,.205,1.02,.85,.020],
 [.192,.202,.155,.171,.129,.232,1.10,.88,.025],
 [.201,.216,.169,.199,.158,.246,1.15,.96,.023]
].map(row=>({...measurements(row),fitted:true}))
export const bodyFor=p=>(p.female?femaleBuilds:builds)[p.build]

// Use the original six high bits for colours, clothing and glasses. The
// extra four bits give each palette sixteen independently shaped riders.
const profiles=[]
const pick=(u,cuts)=>cuts.reduce((index,cut)=>index+Number(u>=cut),0)
export function appearance(seed){
 const id=Math.floor(rand(seed)*1024)
 if(profiles[id])return profiles[id]
 const palette=id>>4
 const height=1.5+.05*pick(rand(id+1.317),[.02,.065,.16,.31,.50,.70,.85,.94,.98])
 // Keep length and cut stable across all poses and viewing distances.
 const hair=pick(rand(id+6.392),[.53,.67,.87])
 const female=rand(id+7.61)<(hair?.88:.18)
 return profiles[id]={
  id,palette,height,hair,female,
  bob:female&&hair===0&&!!(id&1),
  build:pick(rand(id+2.146),[.08,.29,.62,.75,.91]),
  face:Math.floor(rand(id+3.516)*6),
  nose:Math.floor(rand(id+4.831)*5),
  eyes:Math.floor(rand(id+5.057)*4),
  glasses:rand(22+palette*3.332)<.24
 }
}

// Chin height and breadth, jaw, cheekbones, temples and front-to-back radius.
// The four bands meet at the same landmarks as the original ten-sided head.
const faces=[
 [1.441,.045,.092,.107,.103,.116],  // oval
 [1.461,.056,.104,.116,.106,.112],  // round
 [1.439,.069,.112,.112,.109,.115],  // square
 [1.425,.042,.080,.094,.093,.119],  // long
 [1.434,.031,.077,.109,.112,.113],  // tapering chin
 [1.428,.064,.115,.104,.096,.117]   // broad jaw
]
// Width at the bridge and tip, bridge height, base height, projection.
const noses=[
 [.007,.014,1.552,1.517,.024],
 [.006,.012,1.562,1.506,.032],
 [.009,.020,1.547,1.516,.021],
 [.006,.013,1.544,1.520,.016],
 [.008,.016,1.563,1.513,.037]
]
// Use the guitarist's proportions. Vary size and spacing without
// tilting the eyes or pinching their corners.
const eyes=[
 // Half-width, half-height, spacing and rise of the brow at the temple.
 [.015,.006,.039,-.004],
 [.014,.0065,.037,0],
 [.016,.006,.042,.002],
 [.015,.0067,.040,-.001]
]
export const hairEnds=[1.49,1.395,1.322,1.217]
export const headWidth=p=>Math.max(faces[p.face][3],faces[p.face][4])
// Angle at the temple, half-width, back and front offsets at the hem.
const locks=[
 [1.36,0,0,0],
 [1.94,.131,.124,-.077],
 [1.42,.156,.166,-.075],
 [2.03,.157,.194,-.155]
]

// Four bands with 14 points each replace the cap and nape (40 + 16).
// Change the part and the fall at the ears while keeping the crown fixed.
const arc=Array.from({length:14},(_,i)=>{
 const angle=(i-7)*Math.PI/7
 return {i:i-7,x:Math.sin(angle),z:-Math.cos(angle)}
})
function sweptHair(m,p,h,chin,hair,torso){
 const length=p.hair,r=headWidth(p),dir=p.id&2?1:-1
 const crop=!length&&!p.bob
 const rotate=m.transform
 const root=rotate(0,1.704*h,chin+.004)
 const rows=arc.map(({i,x,z})=>{
  const a=Math.abs(i),front=a<=2
  const cap=rotate(dir*(x*.079-.008),(1.681-.006*x)*h,chin+.008+.094*z)
  const high=rotate(dir*(x*(r+.013)-.005),(1.637-.008*x+.012*Math.max(0,-z))*h,chin+.007+z*.138)
  let mid,end
  if(front){
   // The fringe sweeps to one side from an off-centre part.
   const y=[1.527,1.585,1.608,1.619,1.567][i+2]
   mid=rotate(dir*(x*(r+.016)-.001),(1.622+.008*x)*h,chin+.004+z*.134)
   end=rotate(dir*(x*(r+.012)-.01),(y+(p.glasses&&i===-1?.009:0))*h,chin+.006+z*.124)
  }else{
   const side=a===3
   mid=rotate(dir*x*(r+(crop?.009:.019)),(1.551+.008*x)*h,chin+.012+.131*z)
   if(length){
    const [,w,d,f]=locks[length]
    const y=hairEnds[length]+(side?(length===1?-.012:.033):.008*x*x)+.009*x
    end=torso(x*w*(side?.83:1)*dir,y*h,side?f:z*d)
   }else{
    const y=crop?1.47+.053*x*x:1.446+.027*z+.013*x
    const w=crop?r-.004:r-.001
    end=rotate(dir*x*w,y*h,chin+.005+z*(crop?.092:.111)-(side?.023:0))
   }
  }
  return [root,cap,high,mid,end]
 })
 m.transform=null
 for(let i=0;i<rows.length;i++){
  const a=rows[i],b=rows[(i+1)%rows.length]
  const light=.94+.09*arc[i].x*dir+(i%2?.035:-.035)
  for(let j=0;j<4;j++)m.quad(a[j],b[j],b[j+1],a[j+1],hair,light*(1.09-j*.055))
 }
 m.transform=rotate
}

// Two strips of eight facets, from temple to temple. The ends of long
// hair rest on the shoulders even when the head turns to a neighbour.
function nape(m,p,h,chin,hair,torso){
 const length=p.hair,r=headWidth(p),end=hairEnds[length]
 const [angle,width,depth,front]=locks[length]
 const rotate=m.transform
 m.transform=null
 let prev
 for(let i=-4;i<=4;i++){
  const u=i/4,a=u*angle,x=Math.sin(a),z=Math.cos(a)
  const crown=rotate(x*(r+.01),1.622*h,chin+.008+.125*z)
  const mid=rotate(x*(r+(length?.017:.003)),1.54*h,chin+.013+.123*z)
  let tip
  if(length){
   const edge=Math.abs(i)===4
   const y=end+u*u*(length===1?-.012:.033)+(i%2?.009:0)
   tip=torso(x*width*(edge&&length===3?.79:1),y*h,edge?front:z*depth)
  }else tip=rotate(x*(r-.014),(end+.04*u*u)*h,chin+.012+.097*z)
  if(prev){
   const l=.93+.025*i-(i%2?.045:0)
   m.quad(prev[0],crown,mid,prev[1],hair,l)
   m.quad(prev[1],mid,tip,prev[2],hair,l*.95)
  }
  prev=[crown,mid,tip]
 }
 m.transform=rotate
}

// A tapered bridge in place of the old six-sided box, still six quads.
function nose(m,index,chin,depth,h,skin,scale=1){
 const [a,b,top,base,projection]=noses[index]
 const point=(x,y,d)=>[x*scale,y*h,chin-d]
 const A=point(-a,top,depth-.009),B=point(a,top,depth-.009)
 const C=point(b,base,.094),D=point(-b,base,.094)
 const E=point(-a*.72,top-.004,depth+.003),F=point(a*.72,top-.004,depth+.003)
 const G=point(b*.79,base+.008,.107+projection*scale),H=point(-b*.79,base+.008,.107+projection*scale)
 m.quad(A,B,C,D,skin)
 m.quad(A,E,F,B,skin,1.04)
 m.quad(A,D,H,E,skin,.84)
 m.quad(B,F,G,C,skin,.91)
 m.quad(E,H,G,F,skin,.97)
 m.quad(D,C,G,H,skin,.66)
}

// Match the front silhouette of the guitarist's eye beads with two
// facets each for the white, pupil and brow. Follow the cheek plane.
function eye(m,index,side,chin,depth,cheek,h,sleep,hair){
 const [w,r,spacing,rise]=eyes[index],slope=Math.tan(Math.PI/10)*depth/cheek
 const point=(x,y,d)=>[x*side,y*h,chin-depth+slope*x-d]
 const ink='#24252b'
 function oval(x,width,height,offset,color){
  const y=1.553
  const bottom=point(x,y-height,offset),top=point(x,y+height,offset)
  for(const s of [-1,1]){
   const lower=point(x+s*width*.85,y-height*.53,offset-.0007)
   const upper=point(x+s*width,y+height*.39,offset-.0007)
   m.quad(bottom,lower,upper,top,color,s===1?.92:1)
  }
 }
 if(sleep){
  let prev
  for(let i=-2;i<=2;i++){
   const x=spacing+w*i/2,y=1.549+.001*i*i
   const edge=[point(x,y,.002),point(x,y+.0025,.002)]
   if(prev)m.quad(prev[0],edge[0],edge[1],prev[1],ink)
   prev=edge
  }
 }else{
  oval(spacing,w,r,.002,'#eee4cc')
  oval(spacing-.002,r,r,.0036,ink)
 }
 const inner=spacing-.021,outer=Math.min(spacing+.022,cheek*.58)
 const y=1.575-rise*.5
 const a=point(spacing,1.573,.001),b=point(spacing,1.581,.001)
 m.quad(point(inner,y-.0045,.001),a,b,point(inner,y+.0045,.001),hair,.83)
 m.quad(a,point(outer,y+rise-.0025,.001),point(outer,y+rise+.0025,.001),b,hair,.89)
}

export function head(m,form,p,h,skin,hair,activity,k,torso){
 const [bottom,tip,width,cheek,temple,depth]=faces[p.face]
 const base=p.female?1.442+(bottom-1.44)*.42:bottom
 const point=p.female?tip*.74:tip,jaw=p.female?width*.84:width
 const chin=activity==='phone'?-.059:-.032
 const rotate=m.transform
 // Lift the jaw towards the ears, leaving the chin and lips centred.
 if(p.female)m.transform=(x,y,z)=>rotate(x,y+(y<1.52*h?.018*h*Math.max(0,1+(z-chin)/.1):0),z)
 const face=[[base,point,.072,0,-.02],[1.498,jaw,.102],[1.558,cheek,depth],[1.634,temple,.106]]
 if(!p.female)face.push([1.676,.052,.086])
 form(0,chin,face,skin,10,p.female?.88:.77)
 m.transform=rotate
 if(p.female)sweptHair(m,p,h,chin,hair,torso)
 else{
  if(p.hair===3)m.transform=(x,y,z)=>rotate(x,y+(y<1.60*h&&z<chin?.025*h*Math.max(0,1-Math.abs(x)*11):0),z)
  form(0,chin+.008,[[1.586,temple+.002,.122],[1.624,temple+.014,.127],[1.68,.084,.103,.002,.006],[1.7,.024,.044,0,0],[1.704,.002,.001]],hair,10)
  m.transform=rotate
  nape(m,p,h,chin,hair,torso)
 }
 for(const side of [-1,1]){
  eye(m,p.eyes,side,chin,depth,cheek,h,activity==='sleep',hair)
  const ear=p.hair===1||p.hair===3?.86:.95
  m.box(side*(cheek*ear),1.532*h,chin,.013,.046,.039,skin)
 }
 nose(m,p.nose,chin,depth,h,skin,p.female?.85:1)
 const talk=activity==='chat'
 const lips=.102-.01*(.013/(1.498-base))
 if(p.female){
  // Follow the two cheek planes rather than projecting a box from the face.
  const color=talk?'#643938':'#8e564a',opening=talk?.009*k:0
  for(const s of [-1,1]){
   const lip=(x,y)=>[s*x,y*h,chin-lips-.003+.43*x]
   const corner=lip(.021,1.49),a=lip(0,1.488+opening),b=lip(0,1.485-opening)
   m.quad(a,lip(0,1.492+opening),lip(.010,1.493+opening*.7),corner,color,.94)
   m.quad(a,corner,lip(.014,1.486-opening*.7),b,color,.68)
   m.quad(b,lip(.014,1.486-opening*.7),lip(.008,1.482-opening),lip(0,1.481-opening),color,1.14)
  }
 }else m.box(0,1.485*h,chin-lips+.002,.035,talk?.005+.018*k:.005,.012,talk?'#643938':'#8e564a')
 if(p.glasses){
  const frame='#302d31',z=chin-depth-.004,span=temple-.004
  m.box(0,1.572*h,z,span*2+.008,.008,.009,frame)
  for(const s of [-1,1]){
   m.box(.048*s,1.535*h,z,.071,.006,.007,frame)
   m.box(.084*s,1.537*h,z,.008,.038,.02,frame)
   m.box(.012*s,1.537*h,z,.006,.038,.006,frame)
   m.box(span*s,1.57*h,z+.071,.008,.008,.142,frame)
  }
 }
}
