import {texture} from './engine.js'

// Entries keep their printed catalogue number even after a poster is withdrawn.
// The compact array index is used only for the rotation and texture cache.
export const campaign=[
 ['Immobiliare Lamiera','VENDESI|POSTO AUTO.','Bilocale incluso.','car',1],
 ['Doppia Fila Parking','A VOLTE|GRATIS,','a volte 42 €.','double',2],
 ['Eau de Ritardo','STO|SOTTO.','Il profumo di chi si sta ancora vestendo.','bottle',4],
 ['Fermata Facile','È PASSATO|IL BUS?','L’app che ti dice di no.','bus',5],
 ['Safari Cassia','PARTENZE|OGNI SERA','dal cassonetto.','boar',6],
 ['Gabbiano Express','TE LO|PORTO VIA.','Consegne a domicilio. Dal tuo al mio.','gull',7],
 ['Case al Centro','VISTA|CUPOLONE.','Sporgendosi dal bagno. A gennaio.','dome',8],
 ['Acque del Comune','LISCIA O|COL DITO?','Il nasone.','fountain',9],
 ['Caffè Curva Sud','AMARO?|DAL DERBY.','','coffee',13],
 ['Lido Colombo','OSTIA IN|20 MINUTI.','Dalla Colombo al mare.','sea',14],
 ['Edil Buca','ORA C’È|IL LAGO.','Abbiamo messo una papera. Problema risolto.','hole',15],
 ['Forno A Occhio','QUANTA|TE NE DO?','La pizza al taglio.','pizza',16],
 ['Pneumatici Appia','SENTI LA|STORIA.','Sanpietrino per sanpietrino.','road',17],
 ['Scuola di Romano','AHÒ.','Un corso completo in tre lettere.','talk',18],
 ['Meteo Ponentino','OTTOBRATA|ROMANA.','La stagione dei maglioni legati in vita.','sun',19],
 ['Archeoscavi Rapidi','DAL 1980','al lavoro sulla metro D.','ruins',20],
 ['Sartoria Prati','TAGLIO|SARTORIALE.','Due corsie con una sola svolta.','scooter',21],
 ['Agenzia Due Passi','VICINO|ALLA METRO.','Col binocolo si vede la M.','metro',22],
 ['Parcheggi Eredi','NON LO|MOLLARE.','Un posto sulle strisce blu. Per sette generazioni.','parking',23],
 ['Aeroporto Termini','BINARIO|29.','Per raggiungerlo, prenota un volo interno.','ticket',24],
 ['Elettrauto Aurelia','SE QUATTRO|NON BASTANO.','Otto frecce. Ora puoi stare in terza fila.','car',25],
 ['Corriere Portuense','GIÀ|PASSATO.','Ti portiamo l’avviso anche se sei in casa.','envelope',26],
 ['Palestra Spagna','STEP|ALL’APERTO.','Trinità dei Monti.','steps',27],
 ['Tevere Crociere','CENA CON|VISTA.','Il tramonto, i ponti, la sedia di plastica.','river',28],
 ['Pasticceria Notturna','A QUEST’ORA|È COLAZIONE.','Cornetti caldi. Alibi tiepidi.','croissant',29],
 ['Photobooth Trastevere ZTL','FOTO OGGI,','ti arriva tra tre mesi a casa.','camera',31],
 ['Ammortizzatori Ardeatina','LA STRADA|È TUTTA TUA.','Compresi i pezzi che si staccano.','hole',32],
 ['Osteria Er Conto','CACIO, PEPE,|CARBONARA.','Paga comodamente in tre rate.','fork',34],
 ['Condominio Pincio','OMBRA|PANORAMICA.','Affittasi sotto un pino. Resina inclusa.','pine',35],
 ['Banca di Trevi','BUTTA|UN EURO.','Rendimento garantito (zero).','coin',36],
 ['Gelateria al Centro','CONO|PICCOLO.','Accettiamo carte, contanti e piccoli terreni.','ice',38],
 ['Scuola Guida Tiburtina','METTI|LA PRIMA.','Per la seconda ci rivediamo a settembre.','road',39],
 ['Piazza Navona Tours','ROMA|SEGRETA.','Visite esclusive in gruppi di 400.','dome',40],
 ['Radio Semaforo','SUONA|SUBITO.','Il primo clacson che anticipa il verde.','light',41],
 ['Traslochi San Giovanni','PIANO|NOBILE.','Quarto senza ascensore.','steps',43],
 ['Centro Estetico EUR','TUTTO|LISCIO,','anche il travertino fuori quando piove.','rain',44],
 ['Consorzio dei Sette Colli','TUTTA|DISCESA.','Al ritorno. Forse.','bike',45],
 ['Noleggio Lungotevere','SCORRI|VELOCE.','Sei il fiume.','river',46],
 ['Tour Monte Mario','CHE FAI|A CAPODANNO?','Prenota ora.','sun',48],
 ['Servizio Giardini','L’ERBA|È ALTA?','Noleggia un cinghiale.','boar',49],
 ['Trattoria Da Nonna','AUTENTICA|CUCINA ROMANA.','How many people?','trattoria',57],
 ['Fritti da Remo','DUE SUPPLÌ','mentre decidiamo quanti supplì.','suppli',58],
 ['Cicli Porta Portese','RITROVA LA|TUA BICICLETTA.','Ogni domenica mattina.','market',62],
 ['Erasmus Tor Vergata','SEI MESI|A ROMA.','Magari un giorno riesci pure a vederla.','graduate',66],
 ['Galateo Prati','IMPARA A|DARE DEL LEI.','Li mortacci Sua.','manners',71],
 ['Clinica Ostetrica Olimpico','«È MASCHIO|O FEMMINA?»','«È della Roma.»','newborn',76],
 ['Parcheggi Cortesia',"CINQUE EURO|DOTTO'",'','tip',77],
 ['Gatti di Roma','ADOTTA UN|GATTINO','a Largo Argentina','kitten',81],
 ['Er micio der Colosseo','ERA INTERO.','Poi me so’ fatto l’unghie.','colosseum',82]
]

// Ink, paper and two spot colours. The same artwork is printed on the
// in-game boards and shown at full size in the station notebook.
const swatches=[
 '142a40 fff0cd f66443 fdbb50','fff3d4 103c3f ff7752 f4d455','36152e fddab2 f34d44 ffac38',
 'fff9dc 273867 9caff7 f1663e','142c30 a6dad1 1a897e ff632f','591829 ffd45a f96b49 fff4de',
 '0e2136 d2e6f4 3483bf ef4943','fff5cf 80273b f58972 fecf62','352239 f8c1ce b33b68 ffeaa5',
 '152e32 f1e5b7 d89237 64ac92','fff5e0 35284d ec5b49 9eb8fc','1a2651 f8f1db f4b221 4b8abc'
].map(p=>p.split(' ').map(s=>'#'+s))
function art(c,kind,[k,p,a,b],n){
 const turn=2*Math.PI,white='#fff2d6',dark='#172237'
 const box=(x,y,w,h,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const circ=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const line=(col,w,...v)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...v[0]);for(const pt of v.slice(1))c.lineTo(...pt);c.stroke()}
 const path=(col,q)=>{c.fillStyle=col;c.fill(new Path2D(q))}
 const type=(text,x,y,size,col)=>{c.textAlign='center';c.fillStyle=col;c.font='italic 900 '+size+'px Title, sans-serif';c.fillText(text,x,y)}
 const wheel=(x,y,r=17)=>{circ(x,y,r,dark);circ(x,y,.51*r,white);circ(x,y,.24*r,dark)}
 c.save()
 circ(0,0,104,b)
 // A few hand-drawn bursts behind the products.
 for(const x of [-1,1]){
  line(k,4,[94*x,-54],[109*x,-65]);line(k,4,[101*x,-40],[119*x,-45])
 }
 switch(kind){
 case 'trattoria':{
  // A silver cloche on a checked tablecloth.
  box(-106,28,212,59,white)
  for(let i=0;i<11;i++)for(let j=0;j<3;j++)
   box(-106+i*19.25,28+j*19.6,19.5,20,[[white,'#f9a886'],['#f9a886','#bd3826']][i%2][j%2])
  circ(0,-66,13,dark);circ(0,-66,6,white)
  path(dark,'M-90 17A90 77 0 0 1 90 17Z')
  path('#8db6bc','M-83 12A83 66 0 0 1 83 12Z')
  path(white,'M-74 7Q-71-37-23-44Q-50-24-51 7Z')
  box(-108,16,216,14,dark,7);box(-96,19,183,4,white,2)
  for(const x of [-45,40])line(k,5,[x,-64],[x-8,-76],[x,-89])
  break
 }
 case 'suppli':{
  c.rotate(-.43)
  const crust=(x,y)=>{
   box(x,y,81,69,'#7c301c',[8,35,35,8])
   box(x+3,y+3,72,54,'#e57420',[6,27,27,6])
   for(let j=0;j<15;j++)circ(x+9+(j*13)%53,y+10+(j*11)%37,2+j%3,'#ffb438')
   box(x,y+5,16,56,'#ffcf6e',8)
  }
  for(const y of [-12,0,13])line(white,6,[-41,y],[0,y+3],[39,y])
  for(const side of [-1,1]){
   c.save();c.scale(side,1);crust(33,-35);box(28,-18,14,36,white,7);c.restore()
  }
  for(const [x,y] of [[-53,45],[-38,59],[35,52],[72,42]])circ(x,y,4,'#af421c')
  break
 }
 case 'market':{
  for(const x of [-64,64]){
   circ(x,35,44,dark);circ(x,35,36,white)
   for(let j=0;j<10;j++)line('#91afb4',2,[x,35],[x+36*Math.sin(turn*j/10),35+36*Math.cos(turn*j/10)])
   circ(x,35,6,dark)
  }
  line(dark,7,[-64,35],[-26,-22],[0,35],[-64,35])
  line(dark,7,[0,35],[40,-31],[-26,-22],[-34,-41])
  line(dark,7,[64,35],[27,-63],[52,-69])
  box(-54,-47,39,11,a,5);circ(0,35,10,a);line(dark,4,[0,35],[10,49],[18,49])
  line(dark,3,[47,-66],[81,-50])
  c.translate(81,-50);c.rotate(-.36)
  path('#da3928','M0-6L23 10V57H-23V10Z')
  circ(0,7,4,white);type('€',-1,47,38,white)
  break
 }
 case 'graduate':
  for(let j=0;j<3;j++){
   const x=-74+(j%2)*18,y=13+j*23
   box(x,y,136,23,j===1?'#bd3729':dark,7)
   box(x+10,y+6,127,11,white,3)
  }
  path(dark,'M-59-52H58V-7Q0 21-59-7Z')
  path(white,'M-106-52L0-85L106-52L0-17Z')
  path(dark,'M-110-58L0-93L110-58L0-24Z')
  line('#f4a619',5,[0,-58],[80,-34],[80,11])
  circ(0,-58,7,'#f4a619');circ(80,10,7,'#f4a619')
  path('#f4a619','M80 9L69 43H91Z')
  break
 case 'manners':
  path(dark,'M-63-93H63L52-25H-52Z')
  box(-55,-47,110,19,'#b53529');box(-88,-31,176,12,dark,6)
  circ(35,10,25,dark);circ(35,10,20,'#a8d7dc')
  line(white,5,[28,9],[39,-1]);line(dark,3,[60,12],[71,54],[90,69])
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   path(dark,'M-2 38Q7 17 34 32Q61 48 78 28Q76 63 26 55Q7 51-2 38Z')
   path('#b53529','M0 78L41 58V99Z');c.restore()
  }
  box(-11,67,22,22,dark,5)
  break
 case 'newborn':{
  const red='#9b182c',gold='#ffb817'
  circ(0,17,76,white)
  box(-65,-25,130,128,white,65)
  circ(0,-17,61,'#f2ad78')
  for(const x of [-23,23]){
   line(dark,4,[x-7,-11],[x,-7],[x+7,-11])
   circ(x*1.6,2,7,'#e58867')
  }
  circ(0,13,14,white);circ(0,13,9,red);circ(0,13,5,gold)
  circ(0,-97,16,gold)
  path(red,'M-64-30Q-54-101 0-90Q54-101 64-30Z')
  box(-69,-56,138,26,gold,10);box(-69,-48,138,11,red)
  path(gold,'M-64 23L46 80L28 96L-60 49Z')
  path(red,'M62 15L-47 75L-30 93L64 41Z')
  break
 }
 case 'tip':
  box(-95,-78,119,118,white,12);box(-89,-72,107,106,'#155689',7)
  type('P',-38,17,101,white)
  c.translate(35,28);c.rotate(-.17)
  box(-76,-44,153,95,dark,9);box(-71,-39,143,85,'#4b967b',5)
  box(-62,-31,125,69,'#d7e4ba',4)
  for(const x of [-60,61])for(const y of [-28,35])circ(x,y,13,'#4b967b')
  type('5€',-2,24,66,dark)
  break
 case 'car':case 'bus':{
  const bus=kind==='bus'
  if(bus){
   box(-96,-56,192,109,dark,15);box(-91,-50,182,96,a,10);box(-91,-40,182,45,dark)
   for(let i=0;i<5;i++)box(-84+i*35,-35,29,30,'#bfe4ef',3)
   box(-90,12,181,9,white);box(-72,6,40,41,dark);box(38,6,38,41,dark)
   box(-94,-57,78,19,dark,3);type('716',-55,-42,17,'#ffb42c')
  }else{
   path(dark,'M-108 32V4Q-110-12-85-15L-62-23Q-42-63 2-59Q43-60 62-13L91-8Q107-5 106 23V39H-102Z')
   path(a,'M-103 6L-87-8L-57-17Q-36-57 2-53Q38-52 57-8L91-2Q103 0 100 31H-102Z')
   path(dark,'M-46-15Q-27-50 1-47Q35-47 49-11Z')
   path('#bae3ee','M-36-19Q-20-42-2-41V-17ZM6-41Q29-38 39-16L6-17Z')
   box(-7,-5,16,5,white,2);box(-108,20,215,7,white,3);circ(91,6,8,'#fff5b4')
   for(const x of [-88,68]){circ(x,-3,6,'#ffca28');line(k,4,[x,-22],[x,-35])}
  }
  for(const x of [-62,62])wheel(x,bus?49:36,19)
  break
 }
 case 'double':{
  box(-97,-62,194,124,dark,14)
  for(let x=-81;x<88;x+=35)box(x,-2,19,4,white)
  for(const [x,y,tint] of [[-45,-31,'#83bdce'],[45,-31,white],[0,30,a]]){
   box(x-41,y-22,82,44,tint,10)
   box(x-26,y-19,53,38,dark,6)
   box(x-17,y-14,31,28,tint,5)
   for(const dx of [-38,38])for(const dy of [-13,13])circ(x+dx,y+dy,4,y>0?'#ffbf2c':dx>0?white:'#ef523a')
  }
  for(const side of [-1,1]){
   line(white,4,[side*48,15],[side*57,10])
   line(white,4,[side*50,29],[side*65,29])
   line(a,5,[side*47,49],[side*59,61])
  }
  break
 }
 case 'boar':
  path('#583327','M-99-27L-85-55L-73-48L-68-61L-60-52Q-27-89 29-59L48-74L51-59L75-78L69-37L94-3L116-4L113 18L68 40L38 44L36 79L21 79L9 42L-46 39L-62 78L-78 78L-73 18Z')
  path(dark,'M-38 2Q25 37 63 18L91 30L42 46L-69 36Z')
  circ(59,-18,8,white);circ(62,-18,4,dark)
  path(white,'M75 26Q103 20 94-13Q91 8 74 9Z');box(102,-6,16,24,'#ed906d',5)
  for(const x of [-59,-40,-21,-2])line('#946247',4,[x,-42],[x-11,-23])
  break
 case 'gull':
  path(white,'M-101-5Q-69-27-70-79Q-20-65 3-10L29-52Q42-81 67-70Q86-60 80-35Q42-5 45 21Q8 64-52 31L-97 38L-71 12Z')
  path('#7193a0','M20 5Q-12 22-117-61Q-74 35-8 26Z')
  path(dark,'M-84-5L-117-61L-60-17Z')
  path('#fc8d1c','M73-52L118-33L68-33Z');circ(60,-55,5,dark)
  line('#c4471d',6,[-4,39],[-18,66],[-4,65]);line('#c4471d',6,[18,33],[16,65],[32,65])
  break
 case 'dome':case 'ruins':case 'steps':
  if(kind==='dome'){
   box(-4,-107,8,41,dark);box(-13,-100,26,5,dark)
   box(-13,-85,26,31,a,3);circ(0,3,71,a)
   path(white,'M-48 18Q-48-49 0-67Q-28-39-26 16ZM45 13Q45-41 0-67Q26-41 25 11Z')
   box(-83,0,166,63,dark);box(-90,-5,180,11,white)
   for(let i=-3;i<=3;i++)box(i*22-6,14,12,43,b,5)
   box(-101,61,202,9,a)
  }else if(kind==='steps'){
   for(let j=0;j<9;j++){box(-16-11*j,-55+j*16,32+22*j,14,j%2?a:dark)}
   box(-4,-112,8,60,dark);box(-13,-83,26,20,a);box(-15,-66,30,7,white)
  }else{
   path(a,'M-107 69V7L-46-8L-45-38L108-86V69Z')
   for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
    if(j==2&&i<0)continue
    box(i*30-9,38-j*37,18,31,dark,[9,9,0,0])
   }
   for(let j of [0,1])box(-105,27-j*38,212,5,white)
  }
  break
 case 'coin':
  for(let i=0;i<4;i++)box(-109,19+i*17,218,10,i%2?'#1a627d':'#78b7c1')
  circ(-8,-27,62,'#ae6320');circ(-3,-33,62,'#ffc946');circ(-3,-33,48,white)
  type('1€',-4,-11,68,dark)
  for(const s of [-1,1])line(k,6,[65*s,22],[87*s,1],[98*s,4])
  break
 case 'fountain':
  box(-34,-73,68,158,'#385652',6);circ(0,-69,35,'#385652')
  box(-45,-76,90,9,dark);box(-11,-110,22,10,dark);box(-49,76,98,12,dark)
  circ(22,-33,15,dark);line(dark,19,[24,-32],[66,-32],[72,-19]);line('#cc8c54',11,[24,-34],[67,-34],[72,-21])
  line('#2b8ccf',7,[72,-12],[72,66])
  for(const x of [-24,1,25])box(x,58,81,4,'#2b8ccf',2)
  break
 case 'pizza':case 'croissant':case 'fork':{
  if(kind==='pizza'){
   c.rotate(.19);box(-96,-67,192,137,'#ffb03d',11);box(-86,-54,172,111,'#ce4025',4)
   for(const [x,y] of [[-43,-29],[40,-18],[0,32],[-2,-21],[10,5],[-58,28],[55,26]])circ(x,y,13,white)
   for(const [x,y] of [[-22,-34],[8,17],[53,-38]])path('#137151','M'+x+' '+y+'q-14 3 -23 -14 q18 -10 23 14Z')
   box(-101,-80,202,31,'#af4a27',12);box(-94,-77,188,19,'#ffb63b',10)
  }else if(kind==='fork'){
   circ(0,0,92,white);circ(0,0,74,'#df8530')
   for(let j=0;j<15;j++){
    c.rotate(turn/15);c.strokeStyle='#ffdc70';c.lineWidth=5;c.beginPath();c.ellipse(17,-4,52,22,0,0,turn);c.stroke()
    box(-34,28,12,19,'#a13829',3);circ(13,-52,3,dark)
   }
   c.rotate(.49);box(-6,-132,12,116,dark,6);box(-19,-38,38,22,dark,4)
   for(let x=-15;x<=15;x+=10)box(x-2,-21,5,36,dark,2)
  }else{
   path('#aa4623','M-104 78Q-122-59-38-56L-36-69H36L43-52Q112-59 106 78L45 18Q0 41-45 18Z')
   for(let j=-2;j<=2;j++){
    c.save();c.rotate(j*.45);box(-27,-72+4*Math.abs(j),54,92-Math.abs(j)*8,'#ef8b2f',16)
    box(-21,-61+3*Math.abs(j),12,48,'#ffcb64',6);c.restore()
   }
  }
  break
 }
 case 'coffee':
  circ(62,1,38,white);circ(62,1,23,b)
  box(-74,-28,142,90,white,[4,4,60,60]);box(-107,62,213,11,dark,6)
  box(-76,-35,147,10,dark,5);type('BAR',-3,23,37,'#a83322')
  for(let i=-1;i<=1;i++)line(k,6,[i*26,-52],[i*26-8,-69],[i*26+2,-89])
  break
 case 'sea':case 'river':
  for(let i=0;i<4;i++)box(-108,10+i*20,216,15,['#104d73','#2d8fa7'][i%2])
  if(kind==='sea'){
   line(dark,6,[0,27],[0,-92]);path(a,'M-99-18Q0-150 99-18Z')
   path(white,'M-57-18Q-33-76 0-84Q33-76 57-18Z')
  }else{
   for(let x of [-55,55]){circ(x,18,54,dark);circ(x,18,37,b)}
   box(-111,-42,222,21,a);box(-111,-51,222,6,dark);box(-111,19,222,13,'#278a9d')
  }
  break
 case 'road':case 'hole':
  path(dark,'M-129 87L-18-85H18L129 87Z')
  for(let i=0;i<5;i++)box(-3,-74+i*34,6,21,white)
  if(kind==='hole'){
   c.scale(1,.51);circ(1,63,86,'#497b92');circ(1,60,77,'#73bcce')
   box(-40,95,67,6,white,3);c.scale(1,1/.51)
   circ(23,1,15,'#ffb817');box(-32,10,63,28,'#ffbe21',14);circ(26,0,3,dark);box(32,3,16,5,'#c64321')
  }else for(let i=0;i<5;i++)for(let j=-i;j<=i;j++)if(j)box(21*j-9,69-25*(4-i),18,12,'#666870',3)
  break
 case 'scooter':case 'bike':
  wheel(-67,49,31);wheel(67,49,31)
  if(kind==='bike'){
   line(dark,8,[-67,49],[-35,-15],[3,48],[-67,49]);line(dark,7,[3,48],[44,-22],[-35,-15],[-41,-37])
   line(dark,7,[67,49],[35,-54],[57,-59]);box(-64,-43,40,9,a,4)
  }else{
   path(a,'M-114 37Q-103-27-28-16L-14 27H30L26-49L53-50L64 11Q100 19 102 37Z')
   box(-88,-28,79,17,dark,7);box(13,-63,46,16,dark,7);circ(57,-55,13,white);line(dark,5,[34,-60],[22,-93],[5,-98])
  }
  break
 case 'metro':case 'parking':
  box(-8,0,16,104,dark);box(-86,-88,172,156,white,9)
  box(-79,-81,158,142,kind==='parking'?'#145592':'#d73322',7)
  type(kind==='parking'?'P':'M',0,43,145,white)
  break
 case 'light':
  box(-48,-98,96,196,dark,18)
  for(const [i,col] of ['#ff4c29','#ffd74a','#129c68'].entries())circ(0,-62+i*62,24,col)
  break
 case 'sun':
  circ(0,-3,65,'#ef5c2c')
  for(let j=0;j<12;j++){c.rotate(Math.PI/6);box(-5,-123,10,46,k,4)}
  box(-60,-16,120,7,dark,2)
  for(const x of [-33,33])box(x-21,-18,42,37,dark,13)
  line(dark,6,[-14,29],[3,33],[18,26])
  break
 case 'pine':
  line('#593421',12,[4,94],[0,-46])
  for(let s of [-1,1])line('#593421',7,[2,23],[59*s,-38])
  for(let j=-2;j<=2;j++)circ(j*33,-54+6*j*j,39,'#246341')
  for(let j=-2;j<=2;j++)circ(j*28,-63+6*j*j,31,'#3b8657')
  break
 case 'rain':
  path(a,'M-102-13Q0-146 102-13Q53-33 42-7Q0-30-42-7Q-57-29-102-13')
  line(dark,8,[0,-91],[0,65],[9,77],[29,76],[39,61])
  for(let j=0;j<6;j++)line(k,5,[j*37-96,-92+24*(j%2)],[j*37-108,-75+24*(j%2)])
  break
 case 'ice':
  path('#b95928','M-61-14H61L0 114Z');path('#ffb242','M-59-15L35 11L0 109Z')
  circ(-34,-31,39,'#f9989a');circ(32,-33,41,'#406552');circ(0,-68,38,'#723219')
  break
 case 'bottle':
  box(-31,-101,62,27,dark,5);box(-16,-76,32,28,white)
  box(-67,-54,134,137,white,18);box(-57,-38,114,110,a,12)
  box(-53,-17,106,65,dark);type('N° 64',0,28,39,white)
  break
 case 'talk':
  box(-105,-68,210,119,dark,40);path(dark,'M-51 41L-86 94L-10 45Z')
  for(let x of [-52,0,52])circ(x,-6,14,white)
  break
 case 'envelope':case 'ticket':
  c.rotate(-.29);box(-102,-63,204,126,white,8)
  if(kind==='envelope')line(a,8,[-92,-54],[0,22],[92,-54])
  else{
   box(-102,-45,204,10,a);type('29',-9,44,96,dark)
   for(let j=0;j<12;j++)box(73,-52+j*10,3,6,dark)
  }
  break
 case 'camera':
  box(-98,-51,196,123,dark,21);box(-47,-69,94,38,dark,6);box(-98,-27,196,12,a)
  circ(0,16,51,white);circ(0,16,43,'#395576');circ(1,16,34,dark);circ(14,3,11,white);circ(-74,-32,7,'#ff6548')
  break
 default:throw Error('Missing artwork '+n)
 }
 c.restore()
}

// Special editions. Draw the lettering and the illustration in the same
// 800 × 512 space so the joke reads even on a small in-world texture.
function catPoster(c,[brand,headline,sub,kind]){
 const cream='#fff2ce',ink='#17343b',night='#111b31',gold='#ffd074',pink='#f67768'
 const shape=(d,fill,edge,width=4)=>{
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
 }
 const dot=(x,y,r,color)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 const rect=(x,y,w,h,color,r=0)=>{
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 const label=(words,x,y,color,size,width,headline=false)=>{
  c.font=headline?'italic 900 '+size+'px Title, sans-serif':'700 '+size+'px Barlow, sans-serif'
  c.fillStyle=color;c.textAlign='center';c.fillText(words,x,y,width)
 }
 const star=(x,y,s,color)=>{
  c.save();c.translate(x,y);c.scale(s,s)
  shape('M0 -1Q.09 -.08 .8 0Q.09 .11 0 1Q-.09 .11-.8 0Q-.09-.08 0-1Z',color)
  c.restore()
 }
 c.lineJoin=c.lineCap='round'
 function cat(x,y,size,ginger){
  const fur=ginger?'#ff8b38':night,shadow=ginger?'#cc4922':'#343752'
  c.save();c.translate(x,y);c.scale(size,size)
  // Tail curled round the flank, tucked haunches, white bib.
  c.save();if(ginger)c.scale(.77,1)
  shape('M-34 91C-150 116-89 16-127 51',null,night,21)
  shape('M-34 91C-150 116-89 16-127 51',null,fur,14)
  c.restore()
  shape('M-53 34Q-98 77-68 100H65Q87 71 49 34Z',fur,night,4)
  shape('M-38 96Q-36 64-16 31H24Q39 70 36 96Z',cream)
  c.save();c.rotate(ginger?-.097:.10)
  shape('M-78-11L-81-75Q-82-87-72-82L-30-56Q-4-65 30-56L76-82Q84-85 83-74L78-13C112 76-97 81-78-11Z',fur,night,5)
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   shape('M49-48L73-68L69-30Z',pink)
   shape('M77-3L54 1L79 6ZM77 12L55 13L73 20Z',shadow)
   shape('M14-57L26-55L20-34Z',shadow)
   shape('M67 18L100 10M65 25L97 29M62 31L89 43',null,night,3)
   c.restore()
  }
  shape('M-7-58H7L1-27Z',shadow)
  shape('M-48 18Q-28 15-15 2Q0-12 16 2Q32 17 51 18Q35 53 0 54Q-38 49-48 18Z',cream)
  for(const s of [-1,1]){
   dot(34*s,-7,19,ginger?cream:gold)
   dot(34*s+(ginger?-4:5),-8,13,night)
   dot(34*s+(ginger?-8:1),-13,4,'#ffffff')
   if(ginger)dot(49*s,14,6,pink)
  }
  shape('M-8 9Q0 6 8 9Q9 12 0 18Q-9 12-8 9Z',pink,night,2)
  if(!ginger)shape('M-9 24Q0 49 10 24L0 19Z',pink,night,3)
  shape('M0 17Q-5 30-15 23M0 17Q5 30 15 23',null,night,3)
  c.restore();c.restore()
 }
 function paws(x,y,size){
  c.save();c.translate(x,y);c.scale(size,size)
  for(const s of [-1,1]){
   c.save();c.translate(36*s,0)
   shape('M-22 0C-22-24 20-25 22-2Q26 18 2 17Q-22 19-22 0Z',cream,night,4)
   shape('M-7 14L-7 6M6 14L6 6',null,night,2.7)
   c.restore()
  }
  c.restore()
 }
 if(kind==='kitten'){
  rect(0,0,800,512,cream)
  dot(614,223,203,gold)
  // A row of broken travertine columns behind the kitten.
  for(const [x,y] of [[437,249],[474,181],[692,263],[742,212]]){
   rect(x,y,28,185,'#de9d63');rect(x+5,y,6,171,'#ffe19f')
   rect(x-6,y,40,9,'#d78950');rect(x-9,y-9,46,10,'#ffe19f')
  }
  cat(598,219,1.81,true)
  const red='#bd392a'
  shape('M407 88C363 56 376 20 399 40C428 7 459 40 407 88Z',red)
  star(746,43,20,red);star(350,51,13,red)
  for(const x of [51,70,89])dot(x,52,6,red)
  label(brand.toUpperCase(),224,62,red,33,210)
  const [first,article,second]=headline.split(/[ |]/)
  label(first,166,199,ink,133,267,true)
  label(article,365,199,ink,133,97,true)
  label(second,215,339,ink,167,365,true)
  rect(0,385,800,127,ink)
  paws(598,386,1.81)
  label(sub,400,476,cream,71,705)
  rect(0,0,800,7,ink)
 }else{
  const sky='#244887',stone='#fbb15e',rust='#c05437'
  rect(0,0,800,512,sky)
  dot(179,195,152,gold)
  for(const [x,y,s] of [[275,32,14],[57,70,21],[727,276,24],[681,301,10],[22,271,17],[437,291,12]])star(x,y,s,cream)
  cat(192,139,1.31,false)
  // A speech balloon addressed to the broken end of the amphitheatre.
  const balloon='M386 29H722Q775 29 775 88V183Q775 245 706 245H404Q340 245 340 187V165L286 154L340 124V79Q340 29 386 29Z'
  shape(balloon,cream,night,6)
  const [first,second]=headline.split(' ')
  label(first,428,132,night,103,113,true)
  label(second,625,132,night,103,240,true)
  label(sub,554,200,rust,48,380)
  // The incomplete outer ring, its three superposed arcades and the
  // exposed inner wall. Narrow arches toward the ends imply perspective.
  const wall='M34 495L35 296Q106 246 322 251L357 254L358 279L395 282L397 308L435 313L437 330Q675 305 766 357L775 493Q486 528 34 495Z'
  shape(wall,stone,night,8)
  c.save();c.clip(new Path2D(wall))
  shape('M437 330Q625 296 785 317V497H447Z','#dd7446')
  const cornice=(x,j)=>297+66*j+(x-298)**2*(.00035-.000102*j)
  for(let i=0;i<14;i++){
   const x=44+i*22+i*i*2.15,w=19+i*4.3
   if(x<350)rect(x+3,cornice(x,0)-29,w*.48,19,night,2)
   for(let j=0;j<3;j++){
    const mid=x+.35*w,y=cornice(mid,j)+11,r=w*.71/2
    const h=cornice(mid,j+1)-y+7
    rect(x,y,r*2,h,rust,[r,r,0,0])
    rect(x+4,y+4,r*2-4,h-4,night,[r-2,r-2,0,0])
    rect(x+w*.79,y+3,w*.12,h-6,cream)
   }
  }
  for(const j of [0,1,2]){
   const y=cornice(0,j),end=cornice(800,j),control=2*cornice(400,j)-(y+end)/2
   const d='M0 '+y+'Q400 '+control+' 800 '+end
   shape(d,null,stone,19);shape(d,null,rust,11);shape(d,null,cream,5)
  }
  c.restore()
  paws(192,263,1.31)
  for(const x of [0,32,64]){
   c.save();c.translate(x,0)
   shape('M556 279Q519 328 474 415Q497 397 504 382Z',night)
   shape('M554 284L483 406L500 384Z',cream)
   c.restore()
  }
  rect(0,477,800,35,night)
  label(brand.toUpperCase(),400,503,cream,26,373)
 }
}

export function printPoster(c,index,w=800,h=512){
 const [brand,headline,sub,kind,number]=campaign[index]
 const id=number-1
 const palette=swatches[(id*5+Math.floor(id/8))%swatches.length], [k,p,a,b]=palette
 c.save();c.scale(w/800,h/512)
 if(kind==='kitten'||kind==='colosseum'){catPoster(c,campaign[index]);c.restore();return}
 const block=(color,x,y,W,H)=>{c.fillStyle=color;c.fillRect(x,y,W,H)}
 const text=(line,font,color,x,y,max,align='left')=>{
  c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(line,x,y,max)
 }
 block(p,0,0,800,512)
 const flip=[2,5,6].includes(id%8),poster=id%3
 c.save()
 if(flip){c.translate(800,0);c.scale(-1,1)}
 if(poster===0){c.beginPath();c.moveTo(668,0);c.lineTo(800,0);c.lineTo(800,512);c.lineTo(432,512);c.fillStyle=a;c.fill()}
 if(poster===1){
  for(let j=0;j<20;j++)block(a,548+j*11,0,5,512)
 }
 if(poster===2){
  c.fillStyle=a;c.beginPath();c.arc(731,242,219,0,Math.PI*2);c.fill()
 }
 c.restore()
 const start=flip?355:37,lines=headline.split('|')
 c.save()
 if(!sub)c.translate(0,51)
 c.save();c.translate(flip?183:615,219);c.scale(1.29,1.29)
 art(c,kind,palette,id);c.restore()
 block(k,start,46,53,10)
 text(brand.toUpperCase(),'700 31px Barlow, sans-serif',k,start+68,62,326)
 if(lines.length===1)text(headline,'italic 900 196px Title, sans-serif',k,start-4,279,410)
 else{
  for(const [j,l] of lines.entries()){
   const wide=l.length>10
   const font=wide?'italic 900 115px Title, sans-serif':'italic 900 143px Title, sans-serif'
   text(l,font,k,start-3,198+j*126,411)
  }
 }
 c.restore()
 if(sub){
  block(k,0,388,800,124)
  text(sub,'700 42px Barlow, sans-serif',p,400,462,731,'center')
 }
 c.strokeStyle=k;c.lineWidth=4;c.strokeRect(10,10,780,492)
 c.restore()
}

// One schedule per physical platform, independent of direction or time of day.
// A stride coprime to the number of posters avoids cycling through the same few designs.
export function posterNumber(code,bay,opposite=false,slot=0){
 const station=code[0]==='A'?+code.slice(1)-1:code.length===4?48+(+code.slice(2)):26+(+code.slice(1))
 const base=station*17+Number(opposite)*19+slot*13+1
 // Preserve the original placements except where a special edition is
 // scheduled. Step 8 covers all 49 designs, while step 7 covers 47.
 const special=(base+bay*8+14)%campaign.length
 return special>=47?special:(base+bay*7)%47
}
const cache=new Map()
export function poster(s,bay,opposite,slot=0){
 const id=posterNumber(s.code,bay,opposite,slot)
 let t=cache.get(id)
 if(!t){
  t=texture(512,256,(c,w,h)=>printPoster(c,id,w,h));t.ad=id
  if(cache.size>=24)cache.delete(cache.keys().next().value)
 }else cache.delete(id)
 cache.set(id,t)
 return t
}
