// The same meshes feed a WebGL renderer and a perspective-correct CPU rasterizer.
const near=.072, far=245, white='#ffffff';
export const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
export const mix=(a,b,t)=>a+(b-a)*t
export const rand=(n)=>{let k=Math.sin(n*173.47+18.326)*45581.454;return k-Math.floor(k)}
// Independent least-recently-used caches keep models and canvases bounded.
// A hit moves the entry to the back of the insertion-ordered map.
export function recentCache(limit){
 const entries=new Map()
 return (key,create)=>{
  let value=entries.get(key)
  if(value!==undefined)entries.delete(key)
  else{
   value=create()
   if(entries.size>=limit)entries.delete(entries.keys().next().value)
  }
  entries.set(key,value)
  return value
 }
}

const colors=new Map()
function rgb(s){
 if(!colors.has(s)){
  let n=parseInt(s.slice(1),16)
  colors.set(s,[(n>>16)/255,(n>>8&255)/255,(n&255)/255])
 }
 return colors.get(s)
}
export function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 return {c,w,h}
}
function downsample(t){
 let w=t.w,h=t.h,c=t.c
 t.levels=[]
 while(true){
  let ctx=c.getContext('2d')
  t.levels.push({w,h,data:new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)})
  if(w<=2||h<=2)break
  w>>=1;h>>=1;let d=document.createElement('canvas');d.width=w;d.height=h
  d.getContext('2d').drawImage(c,0,0,w,h);c=d
 }
 return t.levels
}
export class Mesh {
 constructor(transform){this.batches=new Map();this.transform=transform}
 quad(a,b,c,d,mat=white,l=1,u=1,v=1){
  if(mat?.fit){
   const length=p=>Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])
   mat=mat.fit(length(b),length(d))
  }
  const tx=typeof mat=='string'?null:mat, col=rgb(tx?white:mat)
  let buf=this.batches.get(tx);if(!buf)this.batches.set(tx,buf=[])
  for(const [x,y,z] of [a,b,c,d]){
   let p=this.transform?this.transform(x,y,z):[x,y,z]
   buf.push(...p)
  }
  buf.push(u,v,col[0]*l,col[1]*l,col[2]*l)
 }
 // Planes are specified from the viewer's left edge to right edge.
 side(x,y,z1,z2,h,t,l=1,u=1,v=1){
  this.quad([x,y+h,z1],[x,y+h,z2],[x,y,z2],[x,y,z1],t,l,u,v)
 }
 front(z,y,x1,x2,h,t,l=1,u=1,v=1){
  this.quad([x1,y+h,z],[x2,y+h,z],[x2,y,z],[x1,y,z],t,l,u,v)
 }
 flat(y,x1,x2,z1,z2,t,l=1,u=1,v=1){
  this.quad([x1,y,z2],[x2,y,z2],[x2,y,z1],[x1,y,z1],t,l,u,v)
 }
 box(x,y,z,w,h,d,m,l=1){
  let a=x-w/2,b=x+w/2,i=z-d/2,j=z+d/2
  this.front(i,y,a,b,h,m,l*.89);this.front(j,y,b,a,h,m,l*.92)
  this.side(a,y,j,i,h,m,l);this.side(b,y,i,j,h,m,l)
  this.flat(y+h,a,b,i,j,m,l*1.07);this.flat(y,a,b,i,j,m,l*.68)
 }
 seal(){for(let [k,v] of this.batches)this.batches.set(k,new Float32Array(v));return this}
}
const vert=`attribute vec3 p;attribute vec2 uv;attribute vec3 tint;
varying mediump vec3 col;varying ST_PRECISION vec2 st;uniform vec2 scale;
void main(){gl_Position=vec4(p.xy*scale,p.z*1.000588-.144042,p.z);col=tint;st=uv;}`
const frag=`precision mediump float;
varying mediump vec3 col;varying ST_PRECISION vec2 st;uniform sampler2D tex;uniform vec3 fog;
void main(){vec4 c=texture2D(tex,st);if(c.a<.42) discard;float k=smoothstep(56.,242.,1./gl_FragCoord.w);gl_FragColor=vec4(mix(c.rgb*col,fog,k),1.);}`
function gpu(gl){
 const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'
 const anisotropic=gl.getExtension('EXT_texture_filter_anisotropic')
 const samples=anisotropic?Math.min(8,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
 const p=gl.createProgram()
 function attach(type,src){
  let s=gl.createShader(type);gl.shaderSource(s,src.replace('ST_PRECISION',precision));gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(p,s)
 }
 attach(gl.VERTEX_SHADER,vert);attach(gl.FRAGMENT_SHADER,frag)
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(let [key,size,offset] of [['p',3,0],['uv',2,12],['tint',3,20]]){
  let a=gl.getAttribLocation(p,key);gl.vertexAttribPointer(a,size,gl.FLOAT,false,32,offset);gl.enableVertexAttribArray(a)
 }
 let s=gl.getUniformLocation(p,'scale'),f=gl.getUniformLocation(p,'fog')
 let blank=texture(2,2,c=>{c.fillStyle=white;c.fillRect(0,0,2,2)})
 let store=new Map(),seq=0
 function flush(t,b){
  if(!b.length)return
  t=t||blank
  let cached=store.get(t)
  if(!cached){
   const tx=gl.createTexture()
   cached={tx,revision:t.revision}
   store.set(t,cached)
   gl.bindTexture(gl.TEXTURE_2D,tx)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,t.c)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   // Keep the letters sharp when looking down the platform at a shallow angle.
   if(t.print&&samples>1)gl.texParameterf(gl.TEXTURE_2D,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,samples)
   gl.generateMipmap(gl.TEXTURE_2D)
  }else{
   gl.bindTexture(gl.TEXTURE_2D,cached.tx)
   if(cached.revision!==t.revision){
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,t.c)
    gl.generateMipmap(gl.TEXTURE_2D)
    cached.revision=t.revision
   }
  }
  cached.seq=seq
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b),gl.STREAM_DRAW)
  gl.drawArrays(gl.TRIANGLES,0,b.length/8)
 }
 return {start(w,h,l,col){seq++
  gl.viewport(0,0,w,h);gl.clearColor(...col,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(s,l*2/w,l*2/h);gl.uniform3fv(f,col)
  if(!(seq%100))for(let [t,s] of store)if(seq-s.seq>150){gl.deleteTexture(s.tx);store.delete(t)}
 },flush}
}
// Scanline interpolation of reciprocal depth, U/Z and V/Z. Pixel centres are half-integers.
function raster(ctx){
 let width=0,height=0,frame,pixels,depth,fl,cx,cy,fr,fg,fb
 function start(w,h,l,col){
  if(w!==width||h!==height){
   width=w;height=h;frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)
  }
  fl=l;cx=w*.5;cy=h*.5;fr=col[0]*255;fg=col[1]*255;fb=col[2]*255
  depth.fill(0);pixels.fill(0xff000000|(fb<<16)|(fg<<8)|fr)
 }
 // Bilinear sampling for opaque printed panels. Keep nearest-neighbour
 // sampling for the much larger areas of tiling, tunnel and track.
 function blend(a,b,t){
  const rb=(((a&0xff00ff)*(256-t)+(b&0xff00ff)*t)>>>8)&0xff00ff
  const g=(((a&0xff00)*(256-t)+(b&0xff00)*t)>>>8)&0xff00
  return 0xff000000|rb|g
 }
 function samplePanel(data,w,h,u,v){
  const x=clamp(u*w-.5,0,w-1),y=clamp(v*h-.5,0,h-1)
  const i=x|0,j=y|0,a=j*w+i,b=i<w-1?a+1:a,d=j<h-1?w:0
  const t=(x-i)*256|0
  return blend(blend(data[a],data[b],t),blend(data[a+d],data[b+d],t),(y-j)*256|0)
 }
 function tri(a,b,c,levels,r,g,bl,print){
  if(a[1]>b[1]){let t=a;a=b;b=t}
  if(b[1]>c[1]){let t=c;c=b;b=t}
  if(a[1]>b[1]){let t=a;a=b;b=t}
  let x=a[0],y=a[1],z=a[2],u=a[3],v=a[4],bx=b[0]-x,by=b[1]-y,dx=c[0]-x,dy=c[1]-y
  let det=bx*dy-by*dx
  if(!Number.isFinite(det)||Math.abs(det)<.01||y>=height||c[1]<0)return
  let dz=((b[2]-z)*dy-(c[2]-z)*by)/det,zy=(bx*(c[2]-z)-dx*(b[2]-z))/det
  let du=((b[3]-u)*dy-(c[3]-u)*by)/det,uy=(bx*(c[3]-u)-dx*(b[3]-u))/det
  let dv=((b[4]-v)*dy-(c[4]-v)*by)/det,vy=(bx*(c[4]-v)-dx*(b[4]-v))/det
  let data,tw,th
  if(levels){
   let area=Math.abs(((b[3]/b[2]-u/z)*(c[4]/c[2]-v/z)-(b[4]/b[2]-v/z)*(c[3]/c[2]-u/z))/det)
   let level=clamp(Math.round(.5*Math.log2(area*levels[0].w*levels[0].h)-(print?.16:.45)),0,levels.length-1)
   let mip=levels[level]||levels[0];tw=mip.w;th=mip.h;data=mip.data
  }
  let fog=clamp(((1/z+1/b[2]+1/c[2])/3-56)/186);fog*=fog*(3-2*fog)
  let ar=fr*fog,ag=fg*fog,ab=fb*fog
  r*=1-fog;g*=1-fog;bl*=1-fog
  let solid=0xff000000|Math.min(255,255*r+ar)|(Math.min(255,255*g+ag)<<8)|(Math.min(255,255*bl+ab)<<16)
  for(let k=0;k<2;k++){
   let l=k?b:a,t=k?c:b
   let start=Math.max(0,Math.ceil(l[1]-.5)),end=Math.min(height,Math.ceil(t[1]-.5))
   if(start>=end)continue
   let ma=dx/dy,mb=(t[0]-l[0])/(t[1]-l[1])
   for(let j=start;j<end;j++){
    let yy=j+.5-y,left=x+ma*yy,right=l[0]+mb*(j+.5-l[1])
    let from=Math.max(0,Math.ceil(Math.min(left,right)-.5)),to=Math.min(width,Math.ceil(Math.max(left,right)-.5))
    let xx=from+.5-x,iz=z+dz*xx+zy*yy,iu=u+du*xx+uy*yy,iv=v+dv*xx+vy*yy
    let row=j*width
    if(!levels){for(let i=row+from;i<row+to;i++,iz+=dz)if(iz>depth[i]){pixels[i]=solid;depth[i]=iz}}
    else for(let i=row+from;i<row+to;i++,iz+=dz,iu+=du,iv+=dv){
     if(iz<=depth[i])continue
     let m=1/iz
     let texel=print?samplePanel(data,tw,th,iu*m,iv*m):data[(((iv*m*th)|0)&(th-1))*tw+(((iu*m*tw)|0)&(tw-1))]
     if(!(texel&0x80000000))continue
     depth[i]=iz
     pixels[i]=0xff000000|Math.min(255,(texel&255)*r+ar)|(Math.min(255,((texel>>8)&255)*g+ag)<<8)|(Math.min(255,((texel>>16)&255)*bl+ab)<<16)
    }
   }
  }
 }
 function polygon(q,t,r,g,b){
  let vs=q
  if(q.some(v=>v[2]<near)){
   vs=[]
   for(let i=0;i<4;i++){
    let a=q[i],d=q[(i+1)%4]
    if(a[2]>=near)vs.push(a)
    if((a[2]<near)!=(d[2]<near)){
     let f=(near-a[2])/(d[2]-a[2])
     vs.push([mix(a[0],d[0],f),mix(a[1],d[1],f),near,mix(a[3],d[3],f),mix(a[4],d[4],f)])
    }
   }
  }
  for(const a of vs){
   let z=1/a[2];a[0]=cx+fl*a[0]*z;a[1]=cy-fl*a[1]*z;a[2]=z;a[3]*=z;a[4]*=z
  }
  let m=t&&(t.levels||downsample(t))
  for(let j=2;j<vs.length;j++)tri(vs[0],vs[j-1],vs[j],m,r,g,b,t?.print)
 }
 return {start,polygon,finish(){ctx.putImageData(frame,0,0)}}
}
const triangles=[0,1,2,0,2,3]
export class Renderer{
 constructor(canvas){
  this.canvas=canvas
  const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'})
  if(gl)this.gl=gpu(gl)
  else this.cpu=raster(canvas.getContext('2d',{alpha:false}))
  this.queue=new Map();this.q=Array.from({length:4},()=>[0,0,0,0,0])
 }
 begin(cam,sky,moving){
  this.cam=cam;let c=this.canvas
  let w=c.clientWidth,h=c.clientHeight
  let scale=Math.min(devicePixelRatio,Math.sqrt((this.gl?2600000:moving?510000:1170000)/(w*h)))
  w=Math.max(2,Math.round(w*scale));h=Math.max(2,Math.round(h*scale))
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  let l=Math.min(h*cam.focal,w*(cam.widthFocal??.864))*cam.zoom
  this.rx=w*.5/l;this.ry=h*.5/l
  this.sa=Math.sin(cam.yaw);this.ca=Math.cos(cam.yaw);this.sb=Math.sin(cam.pitch);this.cb=Math.cos(cam.pitch)
  ;(this.gl||this.cpu).start(w,h,l,rgb(sky));this.queue.clear()
 }
 draw(mesh,loc=null,lit=1){
  const {cam,sa,ca,sb,cb,rx,ry,q}=this
  const ox=(loc?.x||0)-cam.x,oy=(loc?.y||0)-cam.y,oz=(loc?.z||0)-cam.z
  const la=loc?Math.cos(loc.yaw):1,lb=loc?Math.sin(loc.yaw):0
  let ax=ca*la+sa*lb,az=ca*lb-sa*la,o=ca*ox-sa*oz,p=sa*ox+ca*oz
  for(const [tex,data] of mesh.batches){
   let buf
   if(this.gl){buf=this.queue.get(tex);if(!buf)this.queue.set(tex,buf=[])}
   for(let j=0;j<data.length;j+=17){
    let out=63
    for(let i=0;i<4;i++){
     let k=j+i*3,X=data[k],Y=data[k+1]+oy,Z=data[k+2],x=ax*X+az*Z+o,l=-az*X+ax*Z+p
     let y=cb*Y-sb*l,z=cb*l+sb*Y
     out&=(z<near?1:0)|(x< -rx*z?2:0)|(x>rx*z?4:0)|(y< -ry*z?8:0)|(y>ry*z?16:0)|(z>far?32:0)
     let a=q[i];a[0]=x;a[1]=y;a[2]=z;a[3]=i===1||i===2?data[j+12]:0;a[4]=i>=2?data[j+13]:0
    }
    if(out)continue
    let r=data[j+14]*lit,g=data[j+15]*lit,b=data[j+16]*lit
    if(this.gl){
     for(const k of triangles){
      let a=q[k];buf.push(a[0],a[1],a[2],a[3],a[4],r,g,b)
     }
    }else this.cpu.polygon(q,tex,r,g,b)
   }
  }
 }
 end(){
  if(this.gl){for(let [t,b] of this.queue)this.gl.flush(t,b)}
  else this.cpu.finish()
 }
}
