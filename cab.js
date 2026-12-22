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

export function cab(canvas,state) {
  const w=canvas.clientWidth || innerWidth, h=canvas.clientHeight || innerHeight;
  const ratio=Math.min(2,globalThis.devicePixelRatio || 1,2560/Math.max(w,h));
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  const s=Math.min(h*.0012,w*.00255), top=h-s*200;
  let cache=caches.get(canvas);
  if(!cache || cache.width!==width || cache.height!==height || cache.w!==w || cache.h!==h) {
    canvas.width=width; canvas.height=height;
    const base=document.createElement('canvas');
    base.width=width; base.height=height;
    const ctx=base.getContext('2d');
    ctx.scale(ratio,ratio);
    windscreen(ctx,w,h,top);
    ctx.translate(w/2,top);
    ctx.scale(s,s);
    instruments(ctx,w/(2*s));
    cache={width,height,w,h,base};
    caches.set(canvas,cache);
  }
  const ctx=canvas.getContext('2d');
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.drawImage(cache.base,0,0);
  ctx.scale(ratio,ratio);
  ctx.fillStyle='rgba(2,10,18,'+(.055+.255*bound(state.tunnel??1,0,1))+')';
  ctx.fillRect(0,top+2,w,h-top);
  ctx.translate(w/2,top);
  ctx.scale(s,s);
  live(ctx,state);
  ctx.restore();
}
