import {Mesh,texture} from './engine.js?v=cabina3d'
// Original CAF-inspired cab drawing. The controls are arranged after the
// MA300 RA 389 and RA 392, with simplified indications for the simulator.
const caches = new WeakMap();
const PI = Math.PI;
const bound = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const sweep = value => (-1.145 + 1.29 * bound(value, 0, 1)) * PI;
const amber = '#ffd160';
const warm = '#ffb332';
const steel = '#8d9da3';

function pen(c) {
  function gradient(x,y,X,Y,...stops) {
    const g = c.createLinearGradient(x,y,X,Y);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    return g;
  }
  const vert = (y,h,...colors) => gradient(0,y,0,y+h,...colors);
  const horiz = (x,w,...colors) => gradient(x,0,x+w,0,...colors);
  function paint(fill,line,width=1) {
    if (fill) {c.fillStyle=fill; c.fill()}
    if (line) {c.strokeStyle=line; c.lineWidth=width; c.stroke()}
  }
  function box(x,y,w,h,r,fill,line,width) {
    c.beginPath();
    if (r && c.roundRect) c.roundRect(x,y,w,h,r);
    else c.rect(x,y,w,h);
    paint(fill,line,width);
  }
  function oval(x,y,r,fill,line,width,ry=r) {
    c.beginPath(); c.ellipse(x,y,r,ry,0,0,2*PI);
    paint(fill,line,width);
  }
  function path(points,fill,line,width) {
    c.beginPath(); c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(fill)c.closePath();
    paint(fill,line,width);
  }
  function text(str,x,y,size,color,weight=600,anchor='center',max=900,family='Arial, sans-serif') {
    c.font=weight+' '+size+'px '+family;
    c.textAlign=anchor; c.textBaseline='middle'; c.fillStyle=color;
    c.fillText(str,x,y,max);
  }
  function screw(x,y,r=2) {
    oval(x,y,r+.6,'#161c20','#879196',.6);
    oval(x,y,r,vert(y-r,r*2,'#c2cacb','#48545a','#819096'));
    path([x-r*.7,y-r*.5,x+r*.7,y+r*.5],null,'#252828',r*.48);
  }
  function face(x,y,w,h,body='#171b22') {
    box(x-1,y-1,w+2,h+3,4,'#080b0f','#a4aeb3',.9);
    box(x,y,w,h,3,body,'#474e53',1.3);
    for(const a of [x+5,x+w-5]) for(const b of [y+5,y+h-5])screw(a,b,1.35);
  }
  function glow(x,y,r,rgb,opacity=.23) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+opacity+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    oval(x,y,r,g);
  }
  return {gradient,vert,horiz,paint,box,oval,path,text,screw,face,glow};
}

function windscreen(c,w,h,top) {
  const {horiz,vert,box,path,oval,paint}=pen(c);
  const edge=bound(Math.min(w*.042,h*.073),12,95);
  const span=Math.min(h,w);
  const rim=bound(span*.02,5,21);
  const shade=c.createRadialGradient(w/2,h*.45,span*.22,w/2,h*.45,Math.hypot(w/2,h*.45));
  shade.addColorStop(0,'#00000000'); shade.addColorStop(.75,'#00172908'); shade.addColorStop(1,'#020a1363');
  box(0,0,w,h,0,shade);
  for (const flip of [false,true]) {
    c.save();
    if(flip){c.translate(w,0);c.scale(-1,1)}
    const pillar=(offset,color)=>{
      c.beginPath(); c.moveTo(-2,0);c.lineTo(w*.37,0);
      c.quadraticCurveTo(edge*2.9,rim+offset,edge*2.4,rim*1.6+offset);
      c.quadraticCurveTo(edge*1.2+offset,rim*2.1+offset,edge*1.1+offset,rim*4+offset);
      c.lineTo(edge*.54+offset,top*.89);
      c.quadraticCurveTo(edge*.48+offset,top,edge*3,top+rim*.65-offset);
      c.lineTo(w*.42,top+rim*.7-offset); c.lineTo(w*.42,h);
      c.lineTo(-2,h);c.closePath(); paint(color);
    };
    pillar(edge*.6,horiz(0,edge*3,'#212b3540','#b1d6e71e','#adb7bf04'));
    pillar(0,'#090d10');
    pillar(-edge*.08,'#41494f');
    pillar(-edge*.12,'#14191c');
    pillar(-edge*.22,horiz(0,edge,'#222a31','#47535c','#8c999d','#2d373f'));
    pillar(-edge*.49,horiz(0,edge,'#151c21','#3f4950'));
    c.restore();
  }
  box(0,0,w,rim,0,vert(0,rim,'#131a1f','#34393f','#080b0d'));
  // Lower windscreen gasket, parked articulated wiper and twin rubber blade.
  const k=bound(span/840,.5,1.75);
  const y=top-13*k;
  box(0,top,w,h-top,0,vert(top,24*k,'#151d22','#4a555d','#12161b'));
  const line=(p,color,width)=>path(p,null,color,width*k);
  line([w*.083,y,w*.155,y-3*k,w*.332,y-4*k,w*.473,y-2*k],'#0c1012',5.1);
  line([w*.083,y-2*k,w*.155,y-5*k,w*.332,y-6*k,w*.473,y-4*k],'#5d6a71',1.4);
  for (const x of [.171,.377]) {
    line([w*(x-.05),y-3*k,w*x,y-10*k,w*(x+.054),y-4*k],'#171c1e',3.3);
    line([w*x,y-11*k,w*.285,y-15*k],'#1b2024',4.4);
  }
  line([w*.286,y-14*k,w*.388,y-9*k,w*.54,y+20*k],'#0b1115',7.4);
  line([w*.286,y-17*k,w*.388,y-12*k,w*.54,y+16*k],'#58646e',2.2);
  line([w*.416,y-4*k,w*.54,y+19*k],'#1b232a',11);
  oval(w*.286,y-14*k,4*k,'#242f36','#7d898a',k);
}

function dial(c,x,y,r,main) {
  const {oval,path,text,vert,glow}=pen(c);
  const color=main?amber:'#e0e8e4';
  if (!main) {
    oval(x,y+1,r+5,'#14181d','#9baab0',1.2);
    oval(x,y,r+3.4,vert(y-r,2*r,'#101318','#535b60','#101419'));
    oval(x,y,r+.6,'#141c22','#05090b',1.6);
    oval(x,y,r,vert(y-r,2*r,'#7995a333','#34393809','#00000052'));
  } else glow(x,y,r*1.2,'255,172,54',.085);
  c.beginPath();c.arc(x,y,r,sweep(0),sweep(1));
  c.strokeStyle=main?warm:'#aabbbc'; c.lineWidth=main?1.4:.6;c.stroke();
  const max=main?120:10, n=main?60:25;
  for(let i=0;i<=n;i++) {
    const a=sweep(i/n), dx=Math.cos(a), dy=Math.sin(a);
    const major=i%5===0, tick=major?.14:.064;
    path([x+dx*r,y+dy*r,x+dx*r*(1-tick),y+dy*r*(1-tick)],null,color,major?(main?2:1.25):.8);
    if(major) text(String(Math.round(i*max/n)),x+dx*r*.728,y+dy*r*.728,main?9.6:5.7,color,700);
  }
  if(!main)text('bar',x,y+11,5.3,'#c3d5d9');
}

function instruments(c,half) {
  const {vert,horiz,box,oval,path,text,screw,face,glow,gradient}=pen(c);
  const H=Math.max(362,half);
  // Raised silver cowling, its rolled lip and the recessed vertical panel.
  box(-H,0,H*2,220,16,vert(0,41,'#5f6b70','#222c31','#13191c'));
  box(-H-3,3,H*2+6,21,11,vert(2,22,'#69777b','#a3acaf','#7c8b94','#45515a','#292f34'));
  box(-H,17,H*2,156,3,horiz(-H,H*2,'#2b363e','#56646d','#687984','#495862','#303940'));
  box(-H,17,H*2,25,0,vert(17,25,'#000000bf','#00000000'));
  box(-H,16,H*2,1.5,0,'#c2cacc');
  for(const x of [-457,-210,-75,75,223,295,352]) {
    box(x,18,1,147,0,'#1b252b');
    box(x+1.1,19,.9,146,0,'#88999e');
    for(const y of [26,156])screw(x+5,y);
  }
  face(-68,24,136,135,vert(24,135,'#20272a','#171a1f','#12161a'));
  box(-64,28,128,127,3,'#101416');
  dial(c,0,101,56.5,true);
  box(-22,89,44,28,3,'#141817','#51432a',1);
  text('km/h',0,124,8.5,amber,600);
  box(-58,137,116,11,2,'#050a0d','#43423a',.6);
  for(let i=-12;i<=12;i++)box(i*4.4-1.6,139,3.3,7,.6,i<0?'#472e26':'#263831');
  // Left LCD, diagnostics, keyed selector and six rotary switches.
  face(-443,24,221,135,vert(24,135,'#272e36','#1a2025','#272d30'));
  box(-432,34,182,104,1,'#060a10','#535d62');
  for(let i=0;i<11;i++) {
    box(-431+i*16.5,141,13.3,12,2,vert(141,12,'#34393c','#151a1e'),'#849096',.7);
    text(i===10?'OK':String(i),-424.5+i*16.5,147.2,6,'#becbce');
  }
  for(let i=0;i<6;i++)oval(-236,43+i*13,2.4,i===0?'#68dda2':'#141b20','#869398',.8);
  text('SIV',-236,130,6.6,'#9babb0');
  face(-199,26,44,132,vert(26,132,'#13171a','#262c2e'));
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){
    const x=-191+16*i,y=39+j*20;
    box(x,y,12,12,2,(i||j)?'#606d73':'#cf9237','#050a0d',1.3);
    if(j>0)box(x+2,y+2,8,7,.8,i?'#c5cecb':'#1c2123');
  }
  oval(-177,131,12,'#0e1114','#788185');
  oval(-177,131,8,vert(123,14,'#b3c2c5','#536165','#a4b2b9'));
  path([-179,130,-175,128,-169,144,-176,145],'#2d3233','#12171b');
  for(let j=0;j<3;j++)for(let i=0;i<2;i++) {
    const x=-130+i*31, y=46+j*46;
    oval(x,y+3,11,'#172026','#aeb9bd');
    oval(x,y,10.4,vert(y-10,21,'#647177','#182126','#242c30'),'#0c1114');
    oval(x,y,8.5,'#191f24','#444d51');
    const a=-PI*(.5+.18*Math.sin(i+j*3));
    path([x+Math.cos(a)*2,y+Math.sin(a)*2,x+Math.cos(a)*8,y+Math.sin(a)*8],null,'#c5cece',1.5);
    box(x-12,y+15,24,7,.5,'#151c1f');
    text(['LUCI','FARI','ARIA','VETRO','RADIO','CAB.'][j*2+i],x,y+18.6,4.7,'#e2dca2',600);
  }
  // Twin brake instruments, annunciator matrix and handset on its cradle.
  for(const x of [115,184]) dial(c,x,59,25,false);
  face(84,98,131,61,'#191e22');
  for(let j=0;j<4;j++)for(let i=0;i<3;i++) {
    const x=93+i*39,y=105+j*12;
    box(x,y,35,10,1,vert(y,10,'#363c3d','#15181d','#282d30'),'#090c0d',.7);
    text(['MARCIA','FRENO','PORTE','SCMT','ATP','PNEUM.','TRAZ.','BATTERIA','RETE','ARIA','SIST.','RADIO'][j*3+i],x+17.5,y+5,5.3,'#7c8380');
  }
  face(235,26,50,128);
  box(243,28,36,118,9,horiz(243,36,'#121518','#42484a','#1d2123','#0d0f11'),'#0a0c0e');
  for(const y of [29,113]) {
    box(239,y+4,39,34,10,'#0c0f13');
    box(239,y,39,34,10,vert(y,34,'#788285','#40474a','#20272b','#111617'),'#070a0c');
    for(let i=0;i<5;i++)box(248,y+10+i*3,21,1.6,1,'#14171a');
  }
  for(let i=0;i<22;i++)oval(260+Math.sin(i/8)*8,150+i*2.4,5.2,'#191d1f','#62676a',.7,1.8);
  face(307,26,39,131,'#1b2226');
  oval(326,59,13,'#0e1214','#9aa6a9',1.5);
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=5)oval(326+x*4,59+y*4,.95,'#798488');
  oval(326,109,12,'#849294','#0b1113',2);
  oval(326,109,9,'#172127','#bac4c6');
  path([326,109,326,100],null,'#cbd6d6',2.5);
  oval(326,137,3.5,'#00d78d','#062a22');
  glow(326,137,10,'22,211,137',.25);
  // Shallow horizontal desk with raised metal-ring pushbuttons.
  box(-H,164,2*H,45,0,vert(164,42,'#263238','#7b8b92','#91a0a4','#63717b'));
  for(let i=-7;i<=7;i++){
    const x=i*31,y=186;
    const color=['#177561','#287398','#d89d38','#ae3630','#2557a1','#96a1a1','#efe3c1','#101517','#bf8f35','#47747c','#159467','#32689b','#d39936','#252f36','#277764'][i+7];
    oval(x,y+2,11,'#1c2226','#424f54',1,7.8);
    oval(x,y,11,vert(y-8,16,'#a5b4b6','#39484d','#d5d6d1'),'#171d20',.9,8);
    oval(x,y-1,8.7,color,'#161c21',1.4,6);
    oval(x,y-4,5,'#ffffff4d',null,0,1.1);
    box(x-12,y-17,24,5,.3,'#20282b');
    box(x-8,y-15,16,.7,0,'#e3ce94');
  }
  // Side mouldings and emergency stop extend beyond narrow portrait crops.
  for (const side of [-1,1]) {
    c.save();c.scale(side,1);
    const a=side<0?456:354;
    path([a,16,a+58,0,H+58,0,H+58,212,a+67,212,a+1,157],
      horiz(a,180,'#14191b','#354249','#20292e','#121618'),'#242828');
    path([a,158,a+22,80,a+89,82,a+132,210,a+38,210],
      gradient(a,105,a+42,205,'#182025','#677882','#3b444a'),'#263138');
    path([a+4,16,a+60,0,H+58,0,H+58,148,a+128,143,a+102,34,a+102,17],
      vert(0,144,'#939ea2','#4d5c66','#2f3b44','#1c252b'));
    path([a+5,16,a+102,17,a+128,143,a+111,146,a+86,36,a+5,19],
      horiz(a,126,'#b6c1c5','#6a7579','#384349'));
    for(let i=0;i<14;i++)box(a+147+i*6,33,3,88,1.5,'#172127','#5c6870',.7);
    c.restore();
  }
  oval(423,142,24,'#171e20','#99a5a9',1.4,15);
  box(409,121,28,21,3,horiz(409,28,'#121719','#525557','#151819'));
  oval(423,134,24,'#731a19','#311617',1,14);
  oval(423,128,24,vert(112,29,'#ff8480','#de2d2b','#981311'),'#461516',1,15);
  oval(420,118,12,'#ffe9d85d',null,0,3.2);
  path([-512,87,-535,195],null,'#acbbc1',17);
  path([-512,87,-535,195],null,'#0b1115',12);
  path([-505,91,-528,195],null,'#23c492',2);
}

function live(c, state) {
  const {vert,box,oval,path,text,glow,gradient}=pen(c);
  const {speed=0,limit=0,power=0,distance=0,doors=false,line='A',destination='',station=''}=state;
  const v=bound(speed,0,120), effort=bound(power,-1,1);
  const excess=limit>0 && v>limit+.5;
  const light=excess?'#ff634a':amber;
  const tick=sweep(v/120), cap=sweep(limit/120);
  c.beginPath();c.arc(0,101,54,sweep(0),tick);
  c.strokeStyle=light; c.lineWidth=3.8;c.stroke();
  for(const [a,fill,r] of [[cap,'#ff553b',61],[tick,'#fff8cd',53]]) {
    c.save(); c.translate(0,101); c.rotate(a);
    path([r-8,0,r,-3.3,r,3.3],fill);
    c.restore();
  }
  glow(0,101,39,excess?'255,49,12':'251,167,10',.1);
  text(String(Math.round(v)),0,103,25,light,700,'center',40,'monospace');
  for(let i=1;i<=Math.round(Math.abs(effort)*12);i++){
    const x=Math.sign(effort)*4.4*i;
    box(x-1.6,139,3.3,7,.6,effort<0?'#ff8b42':'#70ebb0');
  }
  box(-1.6,139,3.3,7,.6,'#bbc3b6');
  // Simulated pressure needles and door/brake indicators.
  const brake=doors?.45:Math.max(0,-effort);
  for (const [x,value,ref] of [[115,.83-brake*.07,.7],[184,brake*.38,.5-brake*.16]]) {
    for(const [n,col,r] of [[ref,'#f16250',19],[value,'#f0ece4',22]]) {
      const a=sweep(n),dx=Math.cos(a),dy=Math.sin(a);
      path([x-dx*5,59-dy*5,x+dx*r,59+dy*r],null,col,1.55);
    }
    oval(x,59,3.3,'#485355','#101317');
    oval(x,59,1.35,'#b2bdbf');
  }
  const lamp=(i,j,label,col,rgb)=>{
    const x=93+i*39,y=105+j*12;
    box(x+.5,y+.5,34,9,1,'#0c1112');
    glow(x+17,y+5,23,rgb,.22);
    text(label,x+17.5,y+5.4,6.6,col,700);
  };
  if(doors)lamp(2,0,'PORTE','#ffc762','255,157,48');
  if(brake>.01)lamp(1,0,'FRENO','#ff8960','255,62,20');
  if(!doors && effort>0)lamp(0,0,'MARCIA','#89f1aa','80,246,112');
  lamp(1,1,'ATP',excess?'#ff7258':'#ffce65',excess?'255,71,35':'255,174,49');
  lamp(2,2,'RETE','#9ee3c9','93,234,167');
  const x=-513+(effort-1)*11, y=131-49*effort;
  path([x,y,x-30,y-16],null,'#171c1f',10);
  path([x,y-2,x-30,y-18],null,'#a1a392',6);
  box(x-61,y-32,49,22,10,vert(y-32,22,'#859494','#232a2c','#070a0c'),'#0b1115',2);
  // Diagnostic LCD. Values are intentionally readable without a second HUD.
  const ink='#1d282e', lcd='#dfc68b';
  box(-429,37,176,98,.3,vert(37,98,'#95a295','#b9ac80','#c2b58a'));
  box(-429,37,176,18,0,'#2d4450');
  box(-428,38,21,16,0,line==='A'?'#d36027':'#1e62a1');
  text(line,-417.5,46,11,'#fffbdd',700,'center',19);
  text(String(destination).toUpperCase(),-401,46,10,'#eee8c9',700,'left',142);
  text('FERMATA',-422,65,8.3,ink,600,'left');
  text(String(station),-422,80,15,ink,700,'left',163);
  box(-429,92,176,1,0,'#665d41');
  text(Math.round(Math.max(0,distance))+' m',-422,104,13,ink,700,'left',78,'monospace');
  text(Math.round(limit)+' km/h',-260,104,12,ink,700,'right',78,'monospace');
  box(-429,116,176,18,0,doors?'#8b4e24':'#314c4e');
  text(doors?'PORTE APERTE':'PORTE CHIUSE',-422,125,9.5,lcd,600,'left');
  text(effort<0?'FRENO':effort>0?'TRAZIONE':'NEUTRO',-259,125,9,lcd,600,'right');
  for(let i=0;i<48;i++)box(-429,38+i*2,176,1,0,'#10180d0b');
  path([-429,37,-274,37,-365,135,-429,135],gradient(-429,37,-377,135,'#f3ffff13','#ffffff02'));
  path([-63,29,60,29,-5,71,-63,91],vert(29,65,'#d7f0ff14','#ffffff01'));
}

// The origin is at the driver's eye level. All distances are in metres.
// The apertures are cut out, so the railway and passing trains share the same projection.
function rearWall(c,w,h) {
  const {box,vert,horiz,screw,text,oval}=pen(c);
  box(0,0,w,h,0,vert(0,h,'#343c42','#8a9599','#7b8589','#535e66','#252c34'));
  for (const x of [16,218,341,682,805,1006]) {
    box(x,0,3,h,1,'#394249'); box(x+3,0,1,h,0,'#9babad');
    for(let y=64;y<h;y+=155)screw(x+9,y,2.4);
  }
  for(const x of [40,826]) {
    box(x,138,150,240,6,vert(138,240,'#7c898c','#626d72'),'#343f45',2);
    for(let i=0;i<14;i++)box(x+14,162+i*6,122,3,1,'#283438','#8d999e',.6);
    box(x+48,280,54,24,1,'#273136');
    text(x<200?'SERVIZI':'RADIO',x+75,292,11,'#ebf2ed');
    for(const i of [32,118])oval(x+i,346,5,'#dae2dd','#172028',2);
  }
  // Internal door, tinted glass, latch and kick plate.
  box(345,70,334,805,16,'#192228','#a0acad',3);
  box(355,80,314,800,11,horiz(355,314,'#566267','#8e9da1','#788689','#718183','#526069'));
  box(396,135,232,314,19,'#222b31','#a2afb1',3);
  box(406,145,212,294,12,vert(145,294,'#324048','#202d35','#11202a','#131b1f'),'#10161a',3);
  for(let i=0;i<49;i++)box(410,148+5.9*i,204,1,0,'#acccdd0b');
  box(430,478,164,44,3,'#313b40');
  text('CABINA DI GUIDA',512,492,15,'#f1f1ea');
  text('Vietato l’accesso',512,510,12,'#e3e1d3',500);
  box(620,535,25,84,5,'#262f36','#abb6ba',2);
  oval(632,555,10,'#b3bfc1');
  box(570,548,70,14,6,vert(548,14,'#b6c1c5','#676f71','#1e282c'));
  box(371,730,282,119,4,vert(730,119,'#515a60','#869396','#42494f'));
  for(const y of [195,678])box(351,y,13,51,3,'#39434a','#a7b3b2');
  box(0,0,w,28,0,'#253038');
}

function interior(){
  const shell=new Mesh(), trim='#333e45',seal='#151d22';
  const windshield=texture(2048,1024,(c,w,h)=>windscreen(c,w,h,881));
  const door=texture(1024,1024,rearWall);
  shell.front(1,-.507,-1.076,1.076,.989,windshield);
  shell.front(1.01,.47,-1.285,1.285,.38,'#46525b');
  shell.front(1.01,-1.37,-1.285,1.285,.95,trim);
  shell.box(0,.466,.957,2.49,.051,.131,seal);
  shell.front(-1.06,-1.37,1.285,-1.285,2.21,door);
  shell.flat(.82,-1.29,1.29,-1.08,1.04,'#69767d');
  shell.flat(-1.35,-1.29,1.29,-1.08,1.04,'#262e34');
  for(const s of [-1,1]){
    // Recessed side windows, gasket, locking slider and grab rail.
    const x=s*1.25;
    shell.side(x,-1.37,-1.08,1.02,.985,'#46515b');
    shell.side(x,.47,-1.08,1.02,.37,'#66737b');
    shell.side(x,-.4,-1.08,-.685,.90,'#6e7c84');
    shell.side(x,-.4,.69,1.02,.90,'#3b454d');
    shell.box(s*1.166,-.55,.974,.216,1.15,.099,trim);
    shell.box(s*1.083,-.52,.922,.039,1.05,.026,'#5e6b73');
    shell.box(s*1.14,-.50,.922,.033,.991,.018,seal);
    for(const z of [-.69,.69]){
      shell.box(s*1.227,-.44,z,.078,.961,.094,seal);
      shell.box(s*1.179,-.48,z,.03,1.04,.046,'#7e8b90');
    }
    for(const y of [-.43,.424]){
      shell.box(s*1.226,y,0,.098,.067,1.38,seal);
      shell.box(s*1.169,y-.014,0,.024,.021,1.49,'#98a3a6');
    }
    shell.box(s*1.22,-.415,-.22,.041,.88,.036,'#464f55');
    shell.box(s*1.181,-.15,-.22,.047,.147,.05,'#20272b');
    shell.box(s*1.172,-.506,0,.2,.073,1.47,trim);
    shell.box(s*1.13,-.83,-.85,.044,1.10,.046,'#c7ab58');
    for(const y of [-.80,.20])shell.box(s*1.18,y,-.85,.145,.05,.06,'#263139');
    shell.box(s*1.22,.69,0,.18,.14,2.13,trim);
    shell.box(s*.66,.783,-.01,.223,.045,1.70,'#424d52');
    shell.flat(.782,s*.572,s*.748,-.76,.751,'#e2e4d7');
    for(let i=0;i<10;i++)shell.flat(.817,s*.11,s*.265,-.47+i*.055,-.442+i*.055,'#384248');
    shell.box(s*1.084,-1.35,.859,.36,.91,.33,'#26323b');
  }
  // Cowl behind the gauges, desk and footwell below them.
  shell.quad([-.97,-.39,1.005],[.97,-.39,1.005],[.955,-.31,.782],[-.955,-.31,.782],trim);
  shell.box(0,-1.35,.73,1.918,.788,.208,trim);
  shell.box(0,-.6,.587,1.965,.04,.45,'#495862');
  shell.box(0,-.608,.362,1.979,.055,.038,seal);
  for(const s of [-1,1]){
    shell.box(s*.957,-.596,.867,.029,.276,.245,'#36444e');
    shell.flat(-.322,s*.955,s*1.21,.767,.997,trim);
    shell.box(s*.754,-.558,.527,.245,.023,.20,'#253139');
    for(let i=0;i<7;i++)shell.box(s*.754,-.535,.453+i*.023,.21,.005,.01,seal);
    shell.box(s*.23,-1.345,.531,.199,.065,.187,'#1c2226');
  }
  // Removable desk inset with faders and a key switch.
  shell.box(0,-.56,.589,.80,.008,.214,'#303b42');
  shell.flat(-.551,-.388,.388,.497,.681,'#6b777d');
  for(const s of [-1,1]){
    shell.box(s*.283,-.55,.589,.123,.012,.159,trim);
    shell.box(s*.283,-.538,.589,.021,.005,.135,seal);
    shell.box(s*.283,-.533,.582,.017,.041,.016,'#a4a8a4');
    shell.box(s*.283,-.492,.582,.10,.03,.044,seal);
    shell.flat(-.461,s*.24,s*.326,.575,.59,'#5d6a71');
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.079;
    shell.box(x,-.551,.612,.059,.009,.088,trim);
    shell.box(x,-.542,.614,.046,.017,.056,seal);
    shell.flat(-.524,x-.018,x+.018,.59,.63,['#a34834','#9b895d','#366f57','#829698','#425b6b'][i]);
  }
  const base=texture(2048,256,(c,w,h)=>{
    c.fillStyle=trim;c.fillRect(0,0,w,h);
    c.scale(w/1536,h/210);c.translate(768,0);
    instruments(c,768);
  });
  const panel=texture(base.w,base.h,()=>{});
  shell.front(.782,-.571,-.955,.955,.261,panel);
  return {mesh:shell.seal(),panel,base};
}

export function drawCab(renderer,game) {
  let cab=caches.get(renderer);
  if(!cab){cab=interior();caches.set(renderer,cab)}
  const {mesh,panel,base}=cab;
  const state={speed:Math.round(game.v*36)/10,limit:game.limit,power:game.power,
    distance:Math.round(game.dist),doors:game.door>.01,line:game.r.line,
    destination:game.r.dest,station:game.target.name};
  const light=Math.round(bound(game.tunnel,0,1)*16);
  const key=[...Object.values(state),light].join('|');
  if(key!==cab.key){
    const c=panel.c.getContext('2d');
    c.save();
    c.drawImage(base.c,0,0);
    c.fillStyle='rgba(2,10,18,'+(.055+.255*light/16)+')';
    c.fillRect(0,0,panel.w,panel.h);
    c.scale(panel.w/1536,panel.h/210);c.translate(768,0);
    live(c,state);
    c.restore();
    panel.revision=(panel.revision||0)+1;
    panel.levels=null;
    cab.key=key;
  }
  // Only the route determines the cab's orientation. Pan, tilt and zoom
  // belong to the camera, just as when looking around a passenger carriage.
  renderer.draw(mesh,game.r.pos(renderer.cam.s,0,2.43));
}
