import {rand} from './engine.js'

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
].map(([shoulder,chest,depth,waist,belly,hip,leg])=>({shoulder,chest,depth,waist,belly,hip,leg}))

// Use the original six high bits for colours, clothing and glasses. The
// extra four bits give each palette sixteen independently shaped riders.
const profiles=[]
const pick=(u,cuts)=>cuts.reduce((index,cut)=>index+Number(u>=cut),0)
export function appearance(seed){
 const id=Math.floor(rand(seed)*1024)
 if(profiles[id])return profiles[id]
 const palette=id>>4
 const height=1.5+.05*pick(rand(id+1.317),[.02,.065,.16,.31,.50,.70,.85,.94,.98])
 return profiles[id]={
  id,palette,height,
  build:pick(rand(id+2.146),[.08,.29,.62,.75,.91]),
  face:Math.floor(rand(id+3.516)*6),
  nose:Math.floor(rand(id+4.831)*5),
  eyes:Math.floor(rand(id+5.057)*4),
  hair:pick(rand(id+6.392),[.53,.67,.87]),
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
// Half-width, open height, lift at the outer corner and spacing.
const eyes=[
 [.017,.011,.001,.041],
 [.014,.015,0,.039],
 [.020,.007,-.002,.043],
 [.018,.010,.006,.040]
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
function nose(m,index,chin,depth,h,skin){
 const [a,b,top,base,projection]=noses[index]
 const point=(x,y,d)=>[x,y*h,chin-d]
 const A=point(-a,top,depth-.009),B=point(a,top,depth-.009)
 const C=point(b,base,.094),D=point(-b,base,.094)
 const E=point(-a*.72,top-.004,depth+.003),F=point(a*.72,top-.004,depth+.003)
 const G=point(b*.79,base+.008,.107+projection),H=point(-b*.79,base+.008,.107+projection)
 m.quad(A,B,C,D,skin)
 m.quad(A,E,F,B,skin,1.04)
 m.quad(A,D,H,E,skin,.84)
 m.quad(B,F,G,C,skin,.91)
 m.quad(E,H,G,F,skin,.97)
 m.quad(D,C,G,H,skin,.66)
}

// Spend the six faces of each former eye box on three eye sections and
// their upper lids. Follow the front facets, including on wider heads.
function eye(m,index,side,chin,depth,cheek,h,sleep){
 const [w,open,lift,spacing]=eyes[index],dark='#291e1d'
 const slope=Math.tan(Math.PI/10)*depth/cheek
 let last
 for(const u of [-1,-.38,.38,1]){
  const x=spacing+w*u,z=chin-depth+slope*x-.002
  const y=1.553+u*lift*.5+(sleep?-.003*(1-u*u):0)
  const half=sleep?.0007:open*(Math.abs(u)===1?.085:.5)
  const row=[y-half,y+half,y+half+.0024].map(v=>[x*side,v*h,z])
  if(last){
   m.quad(last[0],last[1],row[1],row[0],sleep||u===.38?dark:'#ede5d8')
   m.quad(last[1],last[2],row[2],row[1],dark)
  }
  last=row
 }
}

export function head(m,form,p,h,skin,hair,activity,k,torso){
 const [base,point,jaw,cheek,temple,depth]=faces[p.face]
 const chin=activity==='phone'?-.059:-.032
 form(0,chin,[[base,point,.072,0,-.02],[1.498,jaw,.102],[1.558,cheek,depth],[1.634,temple,.106],[1.676,.052,.086]],skin,10)
 // Leave the ears visible on the tucked cut. Part the longest cut at
 // the front by lifting the centre of the existing fringe.
 const rotate=m.transform
 if(p.hair===3)m.transform=(x,y,z)=>rotate(x,y+(y<1.60*h&&z<chin?.025*h*Math.max(0,1-Math.abs(x)*11):0),z)
 form(0,chin+.008,[[1.586,temple+.002,.122],[1.624,temple+.014,.127],[1.68,.084,.103,.002,.006],[1.7,.024,.044,0,0],[1.704,.002,.001]],hair,10)
 m.transform=rotate
 nape(m,p,h,chin,hair,torso)
 for(const side of [-1,1]){
  eye(m,p.eyes,side,chin,depth,cheek,h,activity==='sleep')
  const ear=p.hair===1||p.hair===3?.86:.95
  m.box(side*(cheek*ear),1.532*h,chin,.013,.046,.039,skin)
 }
 nose(m,p.nose,chin,depth,h,skin)
 const talk=activity==='chat'
 const lips=.102-.01*(.013/(1.498-base))
 m.box(0,1.485*h,chin-lips+.002,.035,talk?.005+.018*k:.005,.012,talk?'#643938':'#8e564a')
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
