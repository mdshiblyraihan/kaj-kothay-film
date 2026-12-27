'use strict';
/* A scene collects everything on the ground and paints it with one sun and correct overlap.
   const S=scene(cam); S.decal(fn); S.people(list); const step=S.box({...}); S.person({...,on:step}); S.render(g); */
const MAT={
 white:{top:PAPER,front:'#add2cf',side:'#47a8a3'},
 ink:{top:'#0d7574',front:'#063b3f',side:'#022428'},
 mid:{top:'#3fa39e',front:'#0e827f',side:'#0c6a6a'},
 pale:{top:'#d5e7e5',front:'#9cc9c6',side:'#47a8a3'},
 coral:{top:'#ffc647',front:'#f7b017',side:'#ae7500'},
};
const SHADOW='#011316';
/* a box/prism footprint: rectangle centred on x,y, turned by rot */
function rect(x,y,w,d,rot=0){const c=Math.cos(rot),s=Math.sin(rot);return[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*c-b*s,y+a*s+b*c])}
function circlePts(x,y,r,n=40){return[...Array(n)].map((_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r])}
/* draw an extruded footprint (world points, any convex or simple polygon) from z0 to z1 */
function drawPrism(g,cam,pts,z0,z1,mat,opt={}){
 const m=typeof mat=='string'?MAT[mat]:mat;
 let area=0;pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]});const or=area>0?1:-1;
 const faces=[];
 pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1;
  const nx=or*ey/l,ny=-or*ex/l,rx=cam.c*nx-cam.s*ny,ry=cam.s*nx+cam.c*ny;
  if(ry>1e-4&&z1-z0>1e-3)faces.push({a,b,rx,ry,d:cam.depth((a[0]+b[0])/2,(a[1]+b[1])/2)})});
 faces.sort((p,q)=>p.d-q.d);
 for(const f of faces){
  const col=f.rx>0?mix(m.front,m.side,clamp(f.rx*1.6)):mix(m.front,m.top,clamp(-f.rx*.6));
  polyPath(g,[cam.p(...f.a,z0),cam.p(...f.b,z0),cam.p(...f.b,z1),cam.p(...f.a,z1)]);
  g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=.8;g.lineJoin='round';g.stroke();
 }
 polyPath(g,pts.map(p=>cam.p(p[0],p[1],z1)));g.fillStyle=m.top;g.fill();
 if(opt.edge!==false&&z1-z0>.01){g.strokeStyle=opt.edge||'rgba(255,255,255,.9)';g.lineWidth=2;g.stroke()}
}
function shadowPrism(g,cam,pts,z0,z1,floor=0){
 g.fillStyle='#000';
 const lo=pts.map(p=>cam.sh(p[0],p[1],z0,floor)),hi=pts.map(p=>cam.sh(p[0],p[1],z1,floor));
 const f=a=>{polyPath(g,a);g.fill()};f(lo);f(hi);
 pts.forEach((_,i)=>{const j=(i+1)%pts.length;f([lo[i],lo[j],hi[j],hi[i]])});
}
/* flat shape lying on the ground */
function groundPoly(g,cam,pts,{fill,stroke,width=3,dash,z=0,close=true,alpha=1}={}){
 g.save();g.globalAlpha*=alpha;polyPath(g,pts.map(p=>cam.p(p[0],p[1],z)),close);
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';if(dash)g.setLineDash(dash);g.stroke()}
 g.restore();
}

function screenBox(q,pad=0){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of q){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a-pad,b-pad,c+pad,d+pad]}
class Scene{
 constructor(cam){this.cam=cam;this.decals=[];this.items=[];this.solids=[];this.heights=[]}
 decal(fn){this.decals.push(fn);return this}
 /* person in world metres; on: a box handle it stands on */
 person(P){
  const cam=this.cam,z=P.z!=null?P.z:(P.on?P.on.z1:0);
  const[x,y]=cam.p(P.x,P.y,z);
  if(x<-260||x>W+160||y<-420||y>H+260)return this;
  const f=figure(cam,P),h=f.k*1.79*cam.CE;this.heights.push(h);
  if(this.avoid&&this.avoid.some(r=>x+h*.2>r[0]&&x-h*.2<r[2]&&y+h*.08>r[1]&&y-h*(1.02-(P.pose=='sitground'?.45:0))<r[3])){
   if(!this.strict)return this;
   const msg=`${window.__shot}: a counted person is under the source/credit/legend text: move the layout (person at screen ${x|0},${y|0})`;
   if(!window.LENIENT)assert(false,msg);
   const seen=window.__layout||(window.__layout=new Set());if(!seen.has(window.__shot)){seen.add(window.__shot);console.log('LAYOUT',msg)}
  }
  this.items.push({x:P.x,y:P.y,z,on:P.on,d:cam.depth(P.x,P.y),bb:[x-h*.5,y-h*1.15,x+h*.5,y+h*.25],draw:g=>{if(P.alpha!=null)g.globalAlpha=P.alpha;f.body(g,x,y);g.globalAlpha=1},shadow:g=>f.shadow(g,x,y)});
  return this;
 }
 /* clear a small patch of ground for the bottom lines (call before adding people):
    S.clearText({source:'বিশ্বব্যাংক', legend:'১ জন = ১ কোটি'}) ; strict:true for counted crowds (throws instead of dropping) */
 clearText({source=null,legend=null,credit=true,strict=false}={}){
  const a=this.avoid=[];this.strict=strict;
  if(source)a.push([70,1000,96+textWidth([['সূত্র: '+source,28,400]])+28,1052]);
  if(credit)a.push([1824-textWidth([['© মোঃ শিবলী রায়হান',26,400]])-28,1000,1850,1052]);
  if(legend)a.push([1824-textWidth([[legend,28,500]])-28,56,1850,112]);
  return this;
 }
 people(list){for(const p of list)this.person(p);return this}
 /* any custom object standing at x,y: draw(g,cam), shadow(g,cam) */
 item(o){const cam=this.cam;const[sx,sy]=cam.p(o.x,o.y,o.z||0),r=(o.r||1.3)*cam.k;
  this.items.push({x:o.x,y:o.y,z:o.z||0,on:o.on,last:o.last,bb:[sx-r,sy-r*1.8,sx+r,sy+r*.6],d:o.key!=null?o.key:cam.depth(o.x,o.y),
   draw:g=>o.draw(g,cam),shadow:o.shadow?g=>o.shadow(g,cam):null});return this}
 /* solid: {pts} footprint, or {x,y,w,d,rot}; z0 bottom, h height; returns a handle for on: */
 box(o){
  const pts=o.pts||rect(o.x,o.y,o.w,o.d,o.rot||0);const z0=o.z0||0,z1=z0+(o.h||0);
  let cx=0,cy=0;for(const p of pts){cx+=p[0]/pts.length;cy+=p[1]/pts.length}
  const b={pts,z0,z1,mat:o.mat||'white',x:cx,y:cy,d:o.key!=null?o.key:this.cam.depth(cx,cy),edge:o.edge,on:o.on,top:o.top,noShadow:o.noShadow};
  this.solids.push(b);return b;
 }
 cylinder(o){return this.box({...o,pts:circlePts(o.x,o.y,o.r,o.n||40)})}
 /* rope or cable: world points [x,y,z]; sag in metres */
 rope(points,{width=.06,color=INK,sag=0,shadow=true}={}){
  const cam=this.cam,pts=[];
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];for(let j=0;j<=20;j++){const u=j/20;pts.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)-Math.sin(u*Math.PI)*sag])}}
  const line=(g,q)=>{polyPath(g,q,false);g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(1,width*cam.k);g.stroke()};
  const m=pts[pts.length>>1];
  this.items.push({x:m[0],y:m[1],z:0,d:cam.depth(m[0],m[1]),bb:screenBox(pts.map(p=>cam.p(...p)),4),draw:g=>{g.strokeStyle=color;line(g,pts.map(p=>cam.p(...p)))},
    shadow:shadow?g=>{g.strokeStyle='#000';line(g,pts.map(p=>cam.sh(...p)))}:null});
  return this;
 }
 /* is a floor point in front of a solid (to be painted after it)? */
 front(it,b){
  let area=0;const n=b.pts.length;b.pts.forEach((a,i)=>{const c=b.pts[(i+1)%n];area+=a[0]*c[1]-c[0]*a[1]});const or=area>0?1:-1;
  let back=false;
  for(let i=0;i<n;i++){const a=b.pts[i],c=b.pts[(i+1)%n],ex=c[0]-a[0],ey=c[1]-a[1];const nx=or*ey,ny=-or*ex;
   if((it.x-a[0])*nx+(it.y-a[1])*ny>0){const ry=this.cam.s*nx+this.cam.c*ny;if(ry>1e-6)return true;back=true}}
  return!back;
 }
 shadowPass(g,fn,alpha,floor){
  const s=layer('shadow',.5);fn(s);
  s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-in';s.fillStyle='#4f9390';s.fillRect(0,0,s.canvas.width,s.canvas.height);
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=Math.min(.8,alpha*3.6);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(s.canvas,0,0,W,H);g.restore();
 }
 /* under(g): drawn over the shadows and beneath everything standing */
 render(g,{shadow=.19,under=null}={}){
  const cam=this.cam;
  for(const d of this.decals)d(g,cam);
  const loose=this.items.filter(i=>!i.on&&!i.last),last=this.items.filter(i=>i.last),solids=this.solids.filter(b=>!b.on).sort((a,b)=>a.d-b.d);
  this.shadowPass(g,s=>{for(const b of solids)this.cast(s,b,0);for(const i of [...loose,...last])if(i.shadow)i.shadow(s)},shadow);
  if(under)under(g);
  // each loose thing goes between the solids it really overlaps on screen
  const slot=new Map(solids.map((b,i)=>[b,[]]));const behind=[];
  const boxes=solids.map(b=>screenBox([...b.pts.map(p=>cam.p(p[0],p[1],b.z0)),...b.pts.map(p=>cam.p(p[0],p[1],b.z1))],2));
  for(const it of loose){
   let lo=-1,hi=solids.length,k=-1;
   for(let j=0;j<solids.length;j++){if(solids[j].d<=it.d)k=j;
    const a=it.bb,b=boxes[j];if(a&&(a[2]<b[0]||a[0]>b[2]||a[3]<b[1]||a[1]>b[3]))continue;
    if(this.front(it,solids[j]))lo=Math.max(lo,j);else hi=Math.min(hi,j)}
   k=clamp(k,lo,Math.max(lo,hi-1));
   (k<0?behind:slot.get(solids[k])).push(it)}
  const paint=list=>list.sort((a,b)=>a.d-b.d).forEach(i=>i.draw(g));
  paint(behind);
  for(const b of solids){this.drawSolid(g,b,shadow);paint(slot.get(b))}
  paint(last); // last:true = a cover over everything
  return this;
 }
 cast(s,b,floor){
  if(b.noShadow)return;
  if(b.model)b.model.cast(s,this.cam,floor);else if(b.z1>.01)shadowPrism(s,this.cam,b.pts,b.z0,b.z1,floor);
 }
 drawSolid(g,b,shadow){
  const cam=this.cam;if(b.model)b.model.paint(g);else drawPrism(g,cam,b.pts,b.z0,b.z1,b.mat,{edge:b.edge});
  if(b.top){g.save();polyPath(g,b.pts.map(p=>cam.p(p[0],p[1],b.z1)));g.clip();b.top(g,cam,b.z1);g.restore()}
  const kids=this.solids.filter(c=>c.on===b).sort((a,c)=>a.d-c.d),on=this.items.filter(i=>i.on===b);
  if(!kids.length&&!on.length)return;
  g.save();polyPath(g,b.pts.map(p=>cam.p(p[0],p[1],b.z1)));g.clip();
  this.shadowPass(g,s=>{for(const c of kids)this.cast(s,c,b.z1);
    for(const i of on)if(i.shadow)i.shadow(s)},shadow,b.z1);
  g.restore();
  for(const c of kids)this.drawSolid(g,c,shadow);
  on.sort((a,c)=>a.d-c.d).forEach(i=>i.draw(g));
 }
 /* brief: nobody taller than 20% of the frame */
 checkHeights(limit=216){const m=Math.max(0,...this.heights);assert(m<=limit*1.03,`a person is ${m|0}px tall, limit ${limit}`)}
}
const scene=cam=>new Scene(cam);
