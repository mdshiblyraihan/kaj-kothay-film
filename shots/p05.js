'use strict';
/* Part 5 "are the factories done?": 5a .. 5f. Also exports P5K, the small solid kit that p06.js shares.
   A solid is a convex shape: {f:[{p:[[x,y,z]..], m}], v:[all corners]}. Convex means its visible faces never
   overlap each other, so only whole solids have to be ordered (far to near). */
const P5K=(()=>{
const MT=Object.assign({},MAT,{
 glass:{top:'#3d5b69',front:'#173441',side:'#0e2430'},
 steel:{top:'#e3eaed',front:'#a3b5be',side:'#708893'},
 frame:{top:'#6c8792',front:'#3a5664',side:'#24404d'},
 roof:{top:'#f4f8f9',front:'#c3d0d6',side:'#9db0b9'},
 wall:{top:'#f7fafb',front:'#d3dde1',side:'#9fb2bc'},
 copper:{top:'#d9b08c',front:'#b98763',side:'#8d6246'},
});
const mt=m=>typeof m=='string'?MT[m]:m;
const solid=(faces,m)=>{const v=[];for(const f of faces){if(!f.m)f.m=m;v.push(...f.p)}return{f:faces,v}};
/* extrude between two equal-length outlines */
function loft(a,b,m,faceM){
 const n=a.length,f=[{p:a.slice(),m:faceM?.(-1)},{p:b.slice(),m:faceM?.(-2)}];
 for(let i=0;i<n;i++){const j=(i+1)%n;f.push({p:[a[i],a[j],b[j],b[i]],m:faceM?.(i)})}
 return solid(f,m);
}
const box=(x0,x1,y0,y1,z0,z1,m)=>loft([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],m);
const prismZ=(pts,z0,z1,m,fm)=>loft(pts.map(p=>[p[0],p[1],z0]),pts.map(p=>[p[0],p[1],z1]),m,fm);
const prismY=(pts,y0,y1,m,fm)=>loft(pts.map(p=>[p[0],y0,p[1]]),pts.map(p=>[p[0],y1,p[1]]),m,fm);   // pts = [x,z]
const prismX=(pts,x0,x1,m,fm)=>loft(pts.map(p=>[x0,p[0],p[1]]),pts.map(p=>[x1,p[0],p[1]]),m,fm);   // pts = [y,z]
const circ=(a,b,r,n)=>[...Array(n)].map((_,i)=>[a+Math.cos(i/n*TAU)*r,b+Math.sin(i/n*TAU)*r]);
const cylX=(x0,x1,y,z,r,m,n=40)=>prismX(circ(y,z,r,n),x0,x1,m);
const cylY=(y0,y1,x,z,r,m,n=32)=>prismY(circ(x,z,r,n),y0,y1,m);
const cylZ=(x,y,z0,z1,r,m,n=28)=>prismZ(circ(x,y,r,n),z0,z1,m);
/* rounded rectangle outline in 2D */
function rrect(a0,b0,a1,b1,r,n=6){const o=[];for(const[cx,cy,s]of[[a1-r,b1-r,0],[a0+r,b1-r,1],[a0+r,b0+r,2],[a1-r,b0+r,3]])for(let i=0;i<=n;i++){const t=(s+i/n)*Math.PI/2;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}return o}

/* draw one solid: faces turned to the viewer, shaded by the way they face */
function paint(g,cam,s,edge){
 let cx=0,cy=0,cz=0;for(const p of s.v){cx+=p[0];cy+=p[1];cz+=p[2]}const n=s.v.length;cx/=n;cy/=n;cz/=n;
 for(const f of s.f){
  const P=f.p;let nx=0,ny=0,nz=0,mx=0,my=0,mz=0;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);mx+=a[0];my+=a[1];mz+=a[2]}
  const l=Math.hypot(nx,ny,nz);if(l<1e-9)continue;nx/=l;ny/=l;nz/=l;
  if((mx/P.length-cx)*nx+(my/P.length-cy)*ny+(mz/P.length-cz)*nz<0){nx=-nx;ny=-ny;nz=-nz}
  const rx=cam.c*nx-cam.s*ny,ry=cam.s*nx+cam.c*ny;
  if(ry*cam.CE+nz*cam.SE<=1e-4)continue;
  const m=mt(f.m);
  const t=Math.max(0,nz)**2,fr=ry>0?ry*ry:0,sd=rx>0?rx*rx:0,lf=rx<0?rx*rx:0,sum=t+fr+sd+lf||1;
  let col=m.top;
  if(fr+sd+lf>1e-6){const v=(fr*1+sd*1+lf*1);const side=mix(m.front,m.side,sd/v);const lit=mix(side,m.top,.35*lf/v);col=mix(lit,m.top,t/sum)}
  polyPath(g,P.map(p=>cam.p(p[0],p[1],p[2])));g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=.8;g.lineJoin='round';g.stroke();
  if(edge&&nz>.99&&P.length<8){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.6;g.stroke()}
 }
}
function cast(g,cam,s,floor=0){g.fillStyle='#000';polyPath(g,hull(s.v.map(p=>cam.sh(p[0],p[1],p[2],floor))));g.fill()}
const vd=(cam,s)=>{let x=0,y=0,z=0;for(const p of s.v){x+=p[0];y+=p[1];z+=p[2]}const n=s.v.length;return cam.depth(x/n,y/n)*cam.CE+z/n*cam.SE};
const far=(cam,list)=>list.map(s=>[vd(cam,s),s]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
/* flat drawing on any plane: (u,v) metres from origin o along U and V */
function plane(g,cam,o,U,V,draw){
 const col=A=>[cam.k*(cam.c*A[0]-cam.s*A[1]),cam.k*((cam.s*A[0]+cam.c*A[1])*cam.SE-A[2]*cam.CE)];
 const[a,b]=col(U),[c,d]=col(V),[e,f]=cam.p(...o);g.save();g.transform(a,b,c,d,e,f);draw(g);g.restore();
}
const fillR=(g,x,y,w,h,col,r=0)=>{g.fillStyle=col;g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
const dot=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const line3=(g,cam,pts,col,w)=>{g.strokeStyle=col;g.lineWidth=Math.max(.8,w*cam.k);g.lineCap='round';g.lineJoin='round';polyPath(g,pts.map(p=>cam.p(...p)),false);g.stroke()};
/* add an object to a scene. solids are painted in the order given; after(g,cam) adds flat detail */
function obj(S,{x,y,key,solids=[],draw=null,shadow=true,edge=true,z=0}){
 S.item({x,y,z,key,
  draw:(g,cam)=>{for(const s of solids)paint(g,cam,s,edge);if(draw)draw(g,cam)},
  shadow:shadow?(g,cam)=>{for(const s of solids)cast(g,cam,s)}:null});
}
/* screen outline of a block of flat() type: text origin world X,Y; box in text pixels */
function flatQuad(cam,X,Y,angle,x0,y0,x1,y1){
 const[ax,ay]=cam.p(X,Y),a=cam.yaw+angle,c=Math.cos(a),s=Math.sin(a);
 return[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>[ax+c*x-s*y,ay+(s*x+c*y)*cam.SE]);
}
const hits=(poly,pts)=>pts.some(p=>inPoly(p[0],p[1],poly))||poly.some(p=>inPoly(p[0],p[1],hull(pts.slice())));
/* soft smoke puffs rising from a point */
function smoke(g,cam,x,y,z,t,{n=5,r=.35,rise=2.4,drift=1.1,col='#8a9da5',speed=.45,a=.5}={}){
 for(let i=0;i<n;i++){const u=((t*speed+i/n)%1+1)%1,[px,py]=cam.p(x+drift*u,y,z+rise*u);
  g.save();g.globalAlpha=a*Math.min(1,u*5)*(1-u);const R=r*cam.k*(.5+u*1.2);dot(g,px,py,R,col);dot(g,px+R*.7,py+R*.15,R*.66,col);g.restore()}
}

/* ---------- the factory ---------- */
/* saw-tooth shed. glass faces look toward `gl` (-1 = -x, +1 = +x), pick the side the camera sees */
function factory(S,{x,y,w=10,d=7,h=2.6,teeth=4,gl=-1,chimney=true,ch=6,key,detail=true,rise=1.15,grow=1,doors=true}){
 const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2,H=h*grow,cam=S.cam;
 const solids=[box(x0,x1,y0,y1,0,H,'wall')];
 const tw=w/teeth,roof=[];
 if(grow>=1)for(let i=0;i<teeth;i++){const a=x0+i*tw,b=a+tw,hi=gl<0?a:b,lo=gl<0?b:a;
  roof.push(prismY([[hi,H],[lo,H],[hi,H+rise]],y0,y1,'roof',i=>i==2?'glass':null))}
 const all=[...solids,...roof];
 const cx=x0+w*.82,cy=y0-.55,cr=.42,CH=ch*grow;
 const chim=chimney?[cylZ(cx,cy,0,CH,cr,'wall',18),cylZ(cx,cy,CH*.82,CH*.9,cr*1.05,'frame',18),cylZ(cx,cy,CH,CH+.18,cr*1.16,'frame',18)]:[];
 S.item({x,y,key,
  shadow:(g,c)=>{for(const s of all)cast(g,c,s);for(const s of chim)cast(g,c,s)},
  draw:(g,c)=>{
   for(const s of chim)paint(g,c,s,false);
   paint(g,c,solids[0],false);
   if(detail&&grow>=1){
    plane(g,c,[x0,y1,0],[1,0,0],[0,0,1],g=>{
     const n=Math.max(2,Math.floor(w/1.25)-(doors?2:0)),dw=doors?2.3:0,left=doors?dw:.35,step=(w-left-.35)/n;
     for(let i=0;i<n;i++)fillR(g,left+i*step+.14,H*.42,step-.28,H*.34,'#35515e');
     fillR(g,0,H-.2,w,.2,'#a9bbc3');
     if(doors){fillR(g,.45,0,1.55,H*.72,'#637983');for(let k=1;k<6;k++)fillR(g,.45,H*.72*k/6,1.55,.04,'#46616d')}});
    const sx=c.s>0?x1:x0;
    if(Math.abs(c.s)>.05)plane(g,c,[sx,y0,0],[0,1,0],[0,0,1],g=>{
     const n=Math.max(2,Math.floor(d/1.5)),step=(d-.5)/n;for(let i=0;i<n;i++)fillR(g,.25+i*step+.18,H*.42,step-.36,H*.34,'#14303d');fillR(g,0,H-.2,d,.2,'#8da2ac')});
   }
   for(const s of far(c,roof)){paint(g,c,s,false);}
   if(grow>=1&&detail)for(let i=0;i<teeth;i++){const a=x0+i*tw+(gl<0?0:tw);          // glazing bars
    for(let k=1;k<d/.9;k++)line3(g,c,[[a,y0+k*.9,H+.06],[a,y0+k*.9,H+rise-.05]],'#8fa6af',.05);
    line3(g,c,[[a,y0,H+rise],[a,y1,H+rise]],'#ffffff',.07)}
  }});
 return{top:[cx,cy,CH+.3],pts:[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0],[x0,y0,H+rise],[x1,y0,H+rise],[x1,y1,H+rise],[x0,y1,H+rise],[cx,cy,CH]].map(p=>cam.p(...p))};
}
/* small lorry, nose toward +x*nose */
function truck(S,{x,y,nose=1,key}){
 const X=a=>x+a*nose,B=(a,b,y0,y1,z0,z1,m)=>box(Math.min(X(a),X(b)),Math.max(X(a),X(b)),y0,y1,z0,z1,m);
 const wheels=side=>[-1.55,-.55,1.35].map(a=>cylY(y+side*.62-.14,y+side*.62+.14,X(a),.36,.36,'ink',20));
 const solids=[...wheels(-1),B(-2.1,1.85,y-.6,y+.6,.36,.62,'frame'),B(-2.15,.7,y-.75,y+.75,.62,2.15,'white'),B(.85,1.9,y-.72,y+.72,.55,1.75,'ink'),...wheels(1)];
 obj(S,{x,y,key,solids,draw:(g,c)=>{plane(g,c,[X(1.05),y+.721,1.12],[nose,0,0],[0,0,1],g=>fillR(g,0,0,.7,.48,'#cfdbe0',.06))}});
}
/* words lying on the floor, along the world's x axis, starting at screen point (px,py) of camera `base` */
function lie(g,cam,base,px,py,draw,angle=0){const[x,y]=base.toWorld(px,py);flat(g,cam,x,y,angle,draw)}
/* words standing upright along the same axis, like lettering on a wall that runs beside the object */
function wall(g,cam,base,px,py,draw){const[x,y]=base.toWorld(px,py),[ax,ay]=cam.p(x,y);g.save();g.transform(cam.c,cam.s*cam.SE,0,1,ax,ay);draw(g);g.restore()}
return{lie,wall,MT,solid,loft,box,prismX,prismY,prismZ,cylX,cylY,cylZ,circ,rrect,paint,cast,far,plane,fillR,dot,line3,obj,flatQuad,hits,smoke,factory,truck};
})();

(()=>{
const{box,prismX,prismY,prismZ,cylX,cylY,cylZ,circ,rrect,paint,cast,far,plane,fillR,dot,line3,obj,flatQuad,hits,smoke,factory,truck,solid,lie,wall}=P5K;

/* ============================ 5a: an endless field of factories ============================ */
shot({id:'5a',from:['p05s01'],to:['p05s02',1],draw(g,s){
 const base=camera({k:27,yaw:-24*DEG,sx:960,sy:560});
 const cam=base.zoom(1.0+.075*(s.t/s.dur),760,700).pan(-30*(s.t/s.dur),12*(s.t/s.dur));
 const TX=base.toWorld(330,985);                                      // left end of the type on the ground
 const data=s.once('field',()=>{
  const quad=flatQuad(base,TX[0],TX[1],0,-70,-468,1530,95),R=rng(5),list=[];
  for(let r=-7;r<=7;r++)for(let c=-8;c<=8;c++){
   const x=c*12.4+(r&1)*5.1+R.range(-.5,.5),y=r*10.6+R.range(-.4,.4);
   const f={x,y,w:R.pick([8.6,9.4,10.2]),d:R.pick([6.2,7,7.4]),h:R.pick([2.3,2.7,3.0]),teeth:R.pick([3,4,4,5]),ch:R.range(4.6,7.4),chimney:R()<.75};
   const sc=base.p(x,y);if(sc[0]<-330||sc[0]>2250||sc[1]<-200||sc[1]>1330)continue;
   const pts=[];for(const a of[-1,0,1])for(const b of[-1,0,1])for(const z of[0,f.h+1.2])pts.push(base.p(x+a*f.w/2,y+b*f.d/2,z));
   if(f.chimney)pts.push(base.p(x+f.w*.32,y-f.d/2-.55,f.ch+.3));
   if(hits(quad,pts)||hits([[1340,880],[1960,880],[1960,1110],[1340,1110]],pts))continue;
   list.push(f);
  }
  const men=[];
  for(let i=0;i<260&&men.length<46;i++){const x=R.range(-55,55),y=R.range(-40,40),p=base.p(x,y);
   if(p[0]<0||p[0]>1920||p[1]<0||p[1]>1080||inPoly(p[0],p[1],quad)||(p[0]>1360&&p[1]>920))continue;
   if(list.some(f=>Math.abs(x-f.x)<f.w/2+1.3&&y>f.y-f.d/2-1&&y<f.y+f.d/2+1.8))continue;men.push([x,y,i])}
  return{list,men,quad};
 });
 const S=scene(cam),tops=[];
 data.list.forEach((f,i)=>{const sc=cam.p(f.x,f.y);if(sc[0]<-300||sc[0]>2220||sc[1]<-120||sc[1]>1300)return;const h=factory(S,f);if(f.chimney&&i%3==0)tops.push([h.top,i])});
 data.men.forEach(([x,y,i])=>{const d=i%2?face(1,0):face(-1,0),go=i%3==0;
  S.person({x:go?x+(i%2?1:-1)*s.t*.7:x,y,...look(i,4),dir:go?d:sway(s.t,i),s:go?s.t*.7:null})});
 S.render(g);
 for(const[t,i]of tops)smoke(g,cam,t[0],t[1],t[2],s.t+i*.37,{r:.42});
 flat(g,cam,TX[0],TX[1],0,g=>{
  text(g,[['কারখানা কি',150,200]],0,-270,{in:s.since('p05s01',.12)});
  text(g,[['সব হয়ে ',258,600],['গেছে?',258,600,CORAL]],-6,0,{in:s.since('p05s01',.6)});
 });
 credit(g);
}});

/* ============================ 5b: the year 2000, then what did not exist ============================ */
shot({id:'5b',from:['p05s03'],to:['p05s04',1],draw(g,s){
 const cam=camera({k:30,el:56*DEG,yaw:-17*DEG,sy:560}).zoom(1.07-.06*inout(s.u),960,560);
 const list=s.once('ring',()=>{
  const c=camera({k:30,el:56*DEG,yaw:-17*DEG,sy:560}),R=rng(17),o=[];
  const clear=[[250,170],[1670,170],[1670,900],[250,900]];
  for(let r=-6;r<=6;r++)for(let i=-4;i<=4;i++){
   const x=i*11.6+(r&1)*4.4+R.range(-.6,.6),y=r*9.4+R.range(-.4,.4),f={x,y,w:R.pick([8,8.8,9.4]),d:R.pick([5.6,6.2,6.6]),h:R.pick([2.2,2.6,3]),teeth:R.pick([3,4,4]),ch:R.range(4.4,6.6),chimney:R()<.8,gl:-1};
   const sc=c.p(x,y);if(sc[0]<-200||sc[0]>2120||sc[1]<-130||sc[1]>1250)continue;
   const pts=[];for(const a of[-1,0,1])for(const b of[-1,0,1])for(const z of[0,4])pts.push(c.p(x+a*f.w/2,y+b*f.d/2,z));
   if(f.chimney)pts.push(c.p(x+f.w*.32,y-f.d/2-.55,f.ch));
   if(hits(clear,pts)||hits([[1360,890],[1960,890],[1960,1110],[1360,1110]],pts))continue;
   o.push({...f,late:R()});
  }
  return o;
 });
 const S=scene(cam),tops=[];
 list.forEach((f,i)=>{const gr=f.late<.55?1:out(s.since('p05s04',0,(f.late-.55)*1.9)/.8);if(gr<=0)return;
  const h=factory(S,{...f,grow:gr});if(gr>=1&&f.chimney&&i%2==0)tops.push([h.top,i])});
 // the empty plots wait as outlines before the factories stand
 S.decal((g,c)=>{for(const f of list)groundPoly(g,c,rect(f.x,f.y,f.w,f.d),{fill:'#dfe7ea',stroke:'#c3d0d6',width:2})});
 S.render(g);
 for(const[t,i]of tops)smoke(g,cam,t[0],t[1],t[2],s.t+i*.29,{r:.4});
 const[wx,wy]=camera({k:30,el:56*DEG,yaw:-17*DEG,sy:560}).toWorld(960,690);
 flat(g,cam,wx,wy,0,g=>text(g,[['২০০০',500,600,CORAL]],0,0,{align:'center',in:s.t+.3}));
 flat(g,cam,wx,wy,0,g=>text(g,[['ভাবুন সেই সাল',92,200]],0,128,{align:'center',in:s.since('p05s03',.45)}));
 credit(g);
}});

/* ---- the four new things. Each builder puts one of them at (ox,oy) ---- */
function phoneAt(S,ox,oy,s,{people=true}={}){
 const w=4.6,h=9.4,d=.55,x0=ox-w/2,z=.34;
 const body=prismY(rrect(x0,z,x0+w,z+h,.62),oy-d/2,oy+d/2,'ink');
 const cradle=[box(ox-1.5,ox+1.5,oy-.75,oy+.75,0,.36,'steel')];
 const btn=[box(x0+w-.02,x0+w+.11,oy-.1,oy+.1,z+6.0,z+7.3,'frame'),box(x0+w-.02,x0+w+.11,oy-.1,oy+.1,z+5.0,z+5.6,'frame')];
 S.item({x:ox,y:oy,key:S.cam.depth(ox,oy-.2),
  shadow:(g,c)=>{for(const q of[body,...cradle])cast(g,c,q)},
  draw:(g,c)=>{for(const q of cradle)paint(g,c,q,true);for(const q of btn)paint(g,c,q,false);paint(g,c,body,false);
   plane(g,c,[x0,oy+d/2+.01,z],[1,0,0],[0,0,1],g=>{
    g.strokeStyle='#8fa6af';g.lineWidth=.07;g.beginPath();g.roundRect(.05,.05,w-.1,h-.1,.58);g.stroke();
    fillR(g,.22,.22,w-.44,h-.44,'#dbe6ea',.44);
    fillR(g,w/2-.62,h-.72,1.24,.36,'#10222b',.18);dot(g,w/2+.36,h-.54,.09,'#35515e');
    fillR(g,.55,h-1.5,1.0,.16,'#10222b',.08);fillR(g,w-1.3,h-1.55,.75,.28,'#10222b',.08);
    fillR(g,.55,h-3.2,w-1.1,1.35,'#ffffff',.22);fillR(g,.85,h-2.4,2.2,.2,'#637983',.1);fillR(g,.85,h-2.85,1.5,.2,'#b3c2c9',.1);
    const cols=['#10222b','#3f5864','#8a9da5','#223a45','#637983'];
    for(let r=0;r<4;r++)for(let i=0;i<4;i++){const on=(s.t*3.2-(r*4+i)*.16);const k=clamp(on*2,0,1);
     if(k<=0)continue;g.save();g.globalAlpha=k;fillR(g,.55+i*.93,h-4.35-r*.98,.68,.68,cols[(r*3+i*2)%5],.18);g.restore()}
    fillR(g,.42,.62,w-.84,1.05,'#ffffff',.32);for(let i=0;i<4;i++)fillR(g,.64+i*.88,.8,.68,.68,cols[(i*2+1)%5],.2);
    fillR(g,w/2-.7,.33,1.4,.11,'#10222b',.05);
   })}});
 if(people){
  const P=[[-3.7,1.9,'phone',face(1,-.4),1],[-2.7,3.0,'stand',face(.6,-1),2],[3.5,.7,'phone',face(-1,-.2),5],[-4.8,3.4,'phone',0,12]];
  P.forEach(([x,y,pose,dir,i])=>S.person({x:ox+x,y:oy+y,pose,dir:dir+sway(s.t,i),...look(i,11)}));
  const w1=walk([[ox-9,oy+4.6],[ox-2.6,oy+4.6]],s.t,0,4,{face:Math.PI});S.person({...w1,pose:'stand',...look(21,11)});
 }
}
/* a house with a flat roof and rows of solar panels on it */
function solarHouse(S,ox,oy,{w=8,d=6,h=2.6,rows=3,cols=4,men=0,t=0,lit=1,seed=1,ladderOn=false,front:gap=.45}={}){
 const x0=ox-w/2,x1=ox+w/2,y0=oy-d/2,y1=oy+d/2,c=S.cam;
 const base=box(x0,x1,y0,y1,0,h,'wall');
 const par=[box(x0,x1,y0,y0+.14,h,h+.3,'wall'),box(x0,x0+.14,y0,y1,h,h+.3,'wall'),box(x1-.14,x1,y0,y1,h,h+.3,'wall')];
 const front=box(x0,x1,y1-.14,y1,h,h+.3,'wall');
 const panels=[],pw=(w-1.0)/cols,pd=(d-.45-gap)/rows,n=Math.round(rows*cols*lit);
 let i=0;
 for(let r=0;r<rows;r++)for(let k=0;k<cols;k++,i++){
  if(i>=n)break;
  const a=x0+.5+k*pw+.05,b=a+pw-.1,ya=y0+.45+r*pd+.08,yb=ya+pd*.72,za=h+.62,zb=h+.14;
  panels.push({a,b,ya,yb,za,zb});
 }
 S.item({x:ox,y:oy,key:c.depth(ox,oy),
  shadow:(g,c)=>{cast(g,c,base)},
  draw:(g,c)=>{
   paint(g,c,base,false);
   plane(g,c,[x0,y1,0],[1,0,0],[0,0,1],g=>{const m=Math.floor(w/1.7),st=(w-.5)/m;for(let k=0;k<m;k++){fillR(g,.25+k*st+.3,h*.34,st-.6,h*.4,'#35515e');fillR(g,.25+k*st+.22,h*.3,st-.44,.09,'#8da2ac')}});
   if(Math.abs(c.s)>.05)plane(g,c,[c.s>0?x1:x0,y0,0],[0,1,0],[0,0,1],g=>{const m=Math.floor(d/1.9),st=(d-.4)/m;for(let k=0;k<m;k++)fillR(g,.2+k*st+.35,h*.34,st-.7,h*.4,'#14303d')});
   groundPoly(g,c,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],{fill:'#dde6e9',z:h});
   for(const q of par)paint(g,c,q,true);
   for(const p of panels){
    groundPoly(g,c,[[p.a+.35,p.ya+.22],[p.b+.35,p.ya+.22],[p.b+.35,p.yb+.3],[p.a+.35,p.yb+.3]],{fill:'rgba(28,64,82,.22)',z:h});
    for(const xx of[p.a+.12,p.b-.12]){line3(g,c,[[xx,p.ya+.05,h],[xx,p.ya+.05,p.za]],'#637983',.07);line3(g,c,[[xx,p.yb-.05,h],[xx,p.yb-.05,p.zb]],'#637983',.07)}
    const q=[[p.a,p.ya,p.za],[p.b,p.ya,p.za],[p.b,p.yb,p.zb],[p.a,p.yb,p.zb]].map(v=>c.p(...v));
    polyPath(g,q);g.fillStyle='#173441';g.fill();g.strokeStyle='#e9f0f2';g.lineWidth=Math.max(1,.07*c.k);g.lineJoin='round';g.stroke();
    g.strokeStyle='#5d7d8b';g.lineWidth=Math.max(.6,.022*c.k);
    for(let k=1;k<4;k++){const u=k/4;polyPath(g,[c.p(lerp(p.a,p.b,u),p.ya,p.za),c.p(lerp(p.a,p.b,u),p.yb,p.zb)],false);g.stroke()}
    polyPath(g,[c.p(p.a,(p.ya+p.yb)/2,(p.za+p.zb)/2),c.p(p.b,(p.ya+p.yb)/2,(p.za+p.zb)/2)],false);g.stroke();
   }
   paint(g,c,front,true);
   if(ladderOn){for(const a of[-.28,.28])line3(g,c,[[x0+w*.3+a,y1+.85,0],[x0+w*.3+a,y1+.02,h+.7]],INK,.07);
    for(let z=.35;z<h+.6;z+=.32)line3(g,c,[[x0+w*.3-.28,y1+.85-.83*z/(h+.7),z],[x0+w*.3+.28,y1+.85-.83*z/(h+.7),z]],INK,.05)}
  }});
}
function evAt(S,ox,oy,s,{people=true}={}){
 /* a modern electric hatchback, nose toward +x, about 2.6 times life size. All four tyres stand on z = 0;
    the wheels sit inside their arches with the tyre face flush with the body side */
 const W2=2.2,y0=oy-W2,y1=oy+W2,WR=.92,FX=3.6,RX=-3.55,P=(a,z)=>[ox+a,z];
 const lower=prismY([P(-5.45,.8),P(-5.05,.55),P(5.2,.55),P(5.7,.95),P(5.65,1.7),P(5.15,2.02),P(3.05,2.45),P(-5.25,2.62),P(-5.55,2.2)],y0,y1,'white');
 const cabin=prismY([P(-5.25,2.58),P(3.15,2.42),P(.95,3.9),P(-1.1,4.08),P(-3.9,3.98),P(-4.55,3.68)],y0+.2,y1-.2,'white',i=>i==1||i==5?'glass':null);
 const tyre=(g,c,a,side)=>paint(g,c,cylY(side>0?y1-.6:y0+.01,side>0?y1-.01:y0+.6,ox+a,WR,WR,'ink',36),false);
 S.item({x:ox,y:oy,key:S.cam.depth(ox,oy),
  shadow:(g,c)=>{for(const q of[lower,cabin,cylY(y0,y1,ox+RX,WR,WR,'ink',20),cylY(y0,y1,ox+FX,WR,WR,'ink',20)])cast(g,c,q)},
  draw:(g,c)=>{
   for(const a of[RX,FX]){tyre(g,c,a,-1);tyre(g,c,a,1)}
   paint(g,c,lower,true);paint(g,c,cabin,true);
   plane(g,c,[ox,y1+.002,0],[1,0,0],[0,0,1],g=>{
    fillR(g,RX+1.1,.55,FX-RX-2.2,.36,'#3a5664');                       // sill
    for(const a of[RX,FX]){
     g.fillStyle='#10222b';g.beginPath();g.arc(a,WR,WR+.17,0,Math.PI);g.lineTo(a-WR-.17,.55);g.lineTo(a+WR+.17,.55);g.fill();   // arch
     dot(g,a,WR,WR,'#1b313c');dot(g,a,WR,WR*.66,'#dbe6ea');
     for(let k=0;k<5;k++){const t=k/5*TAU+.5;g.fillStyle='#8da2ac';g.beginPath();g.moveTo(a,WR);g.arc(a,WR,WR*.58,t,t+.62);g.fill()}
     dot(g,a,WR,.13,'#10222b')}
    g.strokeStyle='#8da2ac';g.lineWidth=.04;g.beginPath();g.moveTo(2.35,2.4);g.lineTo(2.25,.92);g.moveTo(-.45,2.48);g.lineTo(-.45,.92);g.moveTo(-2.75,2.52);g.lineTo(-2.6,1.55);g.stroke();
    fillR(g,.2,2.05,.62,.11,'#637983',.05);fillR(g,-2.15,2.08,.62,.11,'#637983',.05);
    g.fillStyle='#eef9ff';g.beginPath();g.moveTo(4.75,1.95);g.lineTo(5.55,1.66);g.lineTo(5.55,1.45);g.lineTo(4.85,1.62);g.fill();g.strokeStyle='#637983';g.lineWidth=.05;g.stroke();   // headlamp
    fillR(g,-5.47,2.0,.66,.24,'#c2352a',.08);
    dot(g,-4.75,1.75,.23,'#c3d0d6');dot(g,-4.75,1.75,.11,'#10222b')});
   plane(g,c,[ox,y1-.19,0],[1,0,0],[0,0,1],g=>{
    g.fillStyle='#173441';g.beginPath();g.moveTo(-4.45,2.74);g.lineTo(2.55,2.6);g.lineTo(.8,3.74);g.lineTo(-1.1,3.88);g.lineTo(-3.75,3.8);g.closePath();g.fill();
    g.strokeStyle='#eef4f6';g.lineWidth=.17;g.beginPath();g.moveTo(-.55,2.6);g.lineTo(-.55,3.9);g.moveTo(-3.05,2.66);g.lineTo(-2.85,3.86);g.stroke();
    g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(.1,2.68);g.lineTo(.85,2.66);g.lineTo(.25,3.7);g.lineTo(-.35,3.72);g.fill()});
   paint(g,c,box(ox+2.45,ox+2.95,y1-.05,y1+.34,2.45,2.72,'frame'),false);   // mirror
  }});
 /* charging post beside the rear flap, cable plugged in */
 const px=ox-7.6,py=oy+2.6;
 const post=[box(px-.6,px+.6,py-.45,py+.45,0,.22,'frame'),box(px-.45,px+.45,py-.32,py+.32,.22,3.3,'white'),box(px-.52,px+.52,py-.38,py+.38,3.3,3.62,'ink')];
 S.item({x:px,y:py,key:S.cam.depth(px,py),shadow:(g,c)=>{for(const q of post)cast(g,c,q)},draw:(g,c)=>{for(const q of post)paint(g,c,q,true);
  plane(g,c,[px-.45,py+.33,.22],[1,0,0],[0,0,1],g=>{fillR(g,.12,2.05,.66,.75,'#14303d',.08);const n=1+Math.floor((s.t*2.4)%4);for(let k=0;k<4;k++)fillR(g,.18,2.11+k*.165,.54,.11,k<n?'#eef4f6':'#35515e',.03);dot(g,.45,1.55,.17,'#10222b')})}});
 S.item({x:ox-4.5,y:y1+.6,key:S.cam.depth(ox,oy)+.2,draw:(g,c)=>{
  const a=[px+.3,py+.35,1.75],b=[ox-4.75,y1+.08,1.75],pts=[];for(let i=0;i<=24;i++){const u=i/24;pts.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*.9,lerp(a[2],b[2],u)-Math.sin(u*Math.PI)*1.7])}
  line3(g,c,pts,INK,.17);const[qx,qy]=c.p(...b);dot(g,qx,qy,.2*c.k,'#10222b')}});
 if(people){
  [[-3.2,5.0,'phone',face(.3,-1),6],[2.0,4.4,'point',face(-.3,-1),9],[3.1,5.1,'stand',face(-.6,-1),1],[6.9,2.4,'wait',face(-1,-.3),14]]
   .forEach(([x,y,pose,dir,i])=>S.person({x:ox+x,y:oy+y,pose,dir:dir+sway(s.t,i),...look(i,13)}));
 }
}
/* server hall: two rows of racks with their doors toward the aisle, and chillers */
function dataAt(S,ox,oy,s,{people=true,racks=8}={}){
 const rw=1.25,rd=1.5,h=3.4;
 const row=(yy,key)=>{for(let i=0;i<racks;i++){const x0=ox-racks*rw/2+i*rw;
  const b=box(x0+.03,x0+rw-.03,yy,yy+rd,.12,h,'ink'),cap=box(x0+.2,x0+rw-.2,yy+.2,yy+rd-.2,h,h+.12,'frame');
  S.item({x:x0+rw/2,y:yy+rd/2,key:key+i*.001*Math.sign(S.cam.s||1),shadow:(g,c)=>cast(g,c,b),draw:(g,c)=>{paint(g,c,b,true);paint(g,c,cap,false);
   plane(g,c,[x0+.03,yy+rd+.002,.12],[1,0,0],[0,0,1],g=>{const W0=rw-.06;fillR(g,.08,.1,W0-.16,h-.34,'#0c1d26',.04);
    for(let k=0;k<13;k++){const z=.2+k*.225;fillR(g,.14,z,W0-.28,.17,'#24404d');
     for(let j=0;j<4;j++){const on=hash(i*31+k*7+j*3+Math.floor(s.t*5+hash(k*13+i+j)*9)*.71)>.42;fillR(g,.2+j*.12,z+.05,.07,.07,on?'#e8f6fa':'#46616d')}
     fillR(g,W0-.42,z+.055,.2,.05,'#637983')}
    fillR(g,W0-.13,h*.42,.05,.5,'#8fa6af')})}})}};
 const c=S.cam;
 row(oy-3.6,c.depth(ox,oy-3.6+rd));row(oy+1.6,c.depth(ox,oy+1.6+rd));
 /* cable tray above the back row */
 S.item({x:ox,y:oy-3,key:c.depth(ox,oy-3.6+rd)+.05,draw:(g,c)=>{const L=racks*rw/2+.3;for(const yy of[oy-3.25,oy-2.55])line3(g,c,[[ox-L,yy,h+.62],[ox+L,yy,h+.62]],'#637983',.08);
  for(let x=-L;x<=L;x+=.45)line3(g,c,[[ox+x,oy-3.25,h+.62],[ox+x,oy-2.55,h+.62]],'#8a9da5',.05)}});
 /* chillers with fans */
 for(let i=0;i<3;i++){const x=ox-4+i*4,y=oy-7.2,b=box(x-1.5,x+1.5,y-1.1,y+1.1,0,1.5,'steel');
  S.item({x,y,key:c.depth(x,y),shadow:(g,c)=>cast(g,c,b),draw:(g,c)=>{paint(g,c,b,true);
   for(const dx of[-.7,.7]){plane(g,c,[x+dx,y,1.51],[1,0,0],[0,1,0],g=>{dot(g,0,0,.62,'#24404d');g.save();g.rotate(s.t*7+i+dx);g.fillStyle='#8fa6af';for(let k=0;k<4;k++){g.rotate(TAU/4);g.beginPath();g.ellipse(.29,0,.29,.13,.3,0,TAU);g.fill()}g.restore();dot(g,0,0,.11,'#e8f0f2')})}
   plane(g,c,[x-1.5,y+1.101,0],[1,0,0],[0,0,1],g=>{for(let k=0;k<14;k++)fillR(g,.18+k*.195,.2,.08,1.05,'#708893')})}});}
 if(people){
  const w1=walk([[ox-7,oy],[ox-.8,oy]],s.t,-.6,3.6,{face:face(.3,-1)});S.person({...w1,...look(2,19)});
  S.person({x:ox+2.6,y:oy-.6,dir:Math.PI+.2+sway(s.t,3),pose:'point',...look(7,19),hair:'helmet'});
  S.person({x:ox+4.4,y:oy+.3,dir:face(-1,-.2)+sway(s.t,4),pose:'carry',...look(9,19)});
 }
}
/* big label lying on the ground */
function groundLabel(g,cam,wx,wy,lead,key,s,at,o={}){
 flat(g,cam,wx,wy,o.a||0,g=>{
  text(g,[[lead,o.ls||86,200]],o.lx||6,-(o.gap||218),{align:o.align||'left',in:at});
  text(g,[[key,o.ks||196,600]],0,0,{align:o.align||'left',in:at-.12});
 });
}

shot({id:'5b2',from:['p05s05'],to:['p05s05',1],draw(g,s){
 const cam=camera({x:0,y:0,sx:1400,sy:905,k:108,yaw:-20*DEG}).zoom(.985+.035*out(s.u),1400,600);
 const S=scene(cam);
 S.decal((g,c)=>groundPoly(g,c,circlePts(0,.4,4.6),{fill:'#dde6e9'}));
 phoneAt(S,0,0,s,{people:false});
 [[3.5,.7,face(-1,-.2),5],[-3.4,-.4,face(1,-.2),2]].forEach(([x,y,dir,i])=>S.person({x,y,pose:'phone',dir:dir+sway(s.t,i),...look(i,11)}));
 S.render(g);S.checkHeights();
 const b=camera({sx:1400,sy:905,k:108,yaw:-20*DEG});
 lie(g,cam,b,255,945,g=>{
  text(g,[['তখন হাতে ছিল না',92,200]],8,-270,{in:s.since('p05s05',.1)});
  text(g,[['স্মার্টফোন',236,600,CORAL]],0,0,{in:s.since('p05s05',.14)});
 });
 credit(g);
}});
shot({id:'5b3',from:['p05s06'],to:['p05s06',1],draw(g,s){
 const base=camera({sx:960,sy:520,k:58,yaw:28*DEG,el:52*DEG});
 const cam=base.zoom(1.0+.05*(s.u),1100,480).pan(-30*s.u,0);
 const S=scene(cam);
 const[ax,ay]=base.toWorld(1190,530);
 solarHouse(S,ax,ay,{w:10,d:7.8,h:2.6,rows:3,cols:5,ladderOn:true,front:1.9});
 const o=(px,py,opt)=>{const[x,y]=base.toWorld(px,py);solarHouse(S,x,y,opt)};
 o(330,200,{w:7,d:5.4,h:2.2,lit:0});o(870,70,{w:7.4,d:5.6,h:2.8,lit:.34});o(1830,150,{w:6.6,d:5,h:2.4,lit:0});o(1900,890,{w:6.6,d:5.2,h:2.3,lit:0});o(1340,1120,{w:7.6,d:5.4,h:2.5,lit:.25});o(110,465,{w:6,d:4.8,h:2.0,lit:0});
 const H=2.6;
 S.person({x:ax-3.2,y:ay+2.95,z:H,dir:face(1,.1)+sway(s.t,1),pose:'carry',...look(4,23),hair:'helmet'});
 S.person({x:ax+3.6,y:ay+2.9,z:H,dir:face(-1,.1)+sway(s.t,2),pose:'point',...look(8,23),hair:'helmet'});
 [[ -1.6,5.2,'stand',face(-.4,-1),5],[.3,5.6,'point',face(-.5,-1),3],[5.6,4.4,'stand',face(-1,-1),11]].forEach(([x,y,pose,dir,i])=>S.person({x:ax+x,y:ay+y,pose,dir:dir+sway(s.t,i),...look(i,23)}));
 S.render(g);S.checkHeights();
 const[wx,wy]=base.toWorld(175,880);
 flat(g,cam,wx,wy,-28*DEG,g=>{
  text(g,[['ছাদে তখন হাতে গোনা',80,200]],8,-176,{in:s.since('p05s06',.1)});
  text(g,[['সোলার',212,600,CORAL]],0,20,{in:s.since('p05s06',.18)});
 });
 credit(g);
}});
shot({id:'5b4',from:['p05s07'],to:['p05s07',.34],draw(g,s){
 const base=camera({sx:1060,sy:695,k:82,yaw:-30*DEG,el:40*DEG});
 const cam=base.zoom(.98+.04*out(s.u),1060,700);
 const S=scene(cam);
 S.decal((g,c)=>{groundPoly(g,c,rect(-.8,.6,17,7.4),{fill:'#dde6e9'});for(const x of[-6.9,6.9])groundPoly(g,c,[[x,-2.6],[x,3.8]],{stroke:PAPER,width:9,close:false})});
 evAt(S,0,0,s);
 S.render(g);S.checkHeights();
 wall(g,cam,base,150,530,g=>text(g,[['ব্যাটারির ',170,600,CORAL],['গাড়ি',170,600]],0,0,{in:s.since('p05s07',.02)}));
 credit(g);
}});
shot({id:'5b5',from:['p05s07',.34],to:['p05s07',1],draw(g,s){
 const base=camera({sx:1110,sy:560,k:66,yaw:36*DEG,el:50*DEG});
 const cam=base.zoom(1.0+.09*inout(s.u),1100,520);
 const S=scene(cam);
 S.decal((g,c)=>{groundPoly(g,c,rect(0,-2,15,14.5),{fill:'#dde6e9'});groundPoly(g,c,rect(0,0,11.5,2.6),{fill:'#cfdbe0'})});
 dataAt(S,0,0,s);
 S.render(g);S.checkHeights();
 wall(g,cam,base,170,330,g=>{
  text(g,[['এত বড় বড়',96,200]],6,0,{in:s.since('p05s07',.36)});
  text(g,[['ডেটা',196,600,CORAL]],0,205,{in:s.since('p05s07',.4)});
  text(g,[['সেন্টার',196,600,CORAL]],0,420,{in:s.since('p05s07',.42)});
 });
 credit(g);
}});
shot({id:'5b6',from:['p05s08'],to:['p05s08',1],draw(g,s){
 const base=camera({sx:960,sy:540,k:38,yaw:-12*DEG,el:50*DEG});
 const cam=base.zoom(1.06-.06*inout(s.u),960,540);
 const S=scene(cam),at=(px,py)=>base.toWorld(px,py);
 const p=at(330,460),q=at(1330,250),r=at(560,890),d=at(1560,770);
 S.decal((g,c)=>{for(const[w,rx,ry]of[[p,6,4.6],[q,8,5.4],[r,9.5,5],[d,8,7]])groundPoly(g,c,circlePts(w[0],w[1],rx,60).map(([x,y])=>[x,w[1]+(y-w[1])*ry/rx]),{fill:'#dde6e9'})});
 phoneAt(S,p[0],p[1],s,{people:false});
 solarHouse(S,q[0],q[1],{w:10,d:7,h:2.6,rows:4,cols:5});
 evAt(S,r[0],r[1],s,{people:false});
 dataAt(S,d[0],d[1]+1.5,s,{people:false,racks:6});
 const R=rng(8);
 for(let i=0;i<20;i++){const w=[p,q,r,d][i%4],x=w[0]+R.range(-4,4),y=w[1]+[3.0,4.6,3.6,4.6][i%4]+R.range(-.2,.7);S.person({x,y,dir:face(w[0]-x,w[1]-y)+sway(s.t,i),...look(i,29)})}
 S.render(g);
 lie(g,cam,base,880,545,g=>{
  text(g,[['প্রয়োজন বদলেছে,',76,200]],0,-150,{align:'center',in:s.since('p05s08',.02)});
  text(g,[['নতুন শিল্প',170,600,CORAL]],0,26,{align:'center',in:s.since('p05s08',.45)});
 });
 credit(g);
}});

/* ============================ 5c: 17 crore new, 9.2 crore may go. one person = 10 lakh ============================ */
const C5={NEW:170,GONE:92,ROWS:10};
shot({id:'5c',from:['p05s09'],to:['p05s10',1],draw(g,s){
 const base=camera({k:44,yaw:-10*DEG,el:54*DEG,sx:960,sy:520});
 const cam=base.zoom(1+.035*inout(s.u),960,520);
 const dx=1.02,dy=1.24;
 const lay=s.once('lay',()=>{
  const mk=(n,px,py,seed)=>{const[x0,y0]=base.toWorld(px,py),cols=Math.ceil(n/C5.ROWS),o=[];
   for(let i=0;i<n;i++){const c=Math.floor(i/C5.ROWS),r=i%C5.ROWS;o.push({c,r,x:x0+c*dx+(hash(i+seed)-.5)*.16,y:y0+r*dy+(hash(i*3+seed)-.5)*.16,...look(i,seed)})}
   return{o,x0,y0,cols}};
  return{a:mk(C5.NEW,150,345,3),b:mk(C5.GONE,1180,238,7)};
 });
 assertCount(lay.a.o.length,170,'5c new jobs');assertCount(lay.b.o.length,92,'5c jobs lost');
 assert(C5.NEW*10==1700&&C5.GONE*10==920,'5c legend: one person = 10 lakh');
 const S=scene(cam);
 // the marked places wait on the ground, then the people walk onto them in a single block
 S.decal((g,c)=>{for(const p of lay.a.o)groundPoly(g,c,circlePts(p.x,p.y,.2,14),{fill:'#c9d5da'});});
 const t0=.05,t1=s.cue('p05s09',.72);
 lay.a.o.forEach((p,i)=>{const off=6,w=walk([[p.x-off,p.y],[p.x,p.y]],s.t,t0,t1,{face:(hash(i)-.5)*.9});
  S.person({...p,...w,dir:w.s!=null?w.dir:w.dir+sway(s.t,i)})});
 lay.b.o.forEach((p,i)=>{const red=s.since('p05s10',.04,p.c*.09+hash(i)*.12)>0;   // the loss sweeps across today's jobs
  S.person({...p,red,col:4,dir:(hash(i+4)-.5)*.9+sway(s.t,i+9)})});
 S.render(g);S.checkHeights();
 const ay=lay.a.y0+(C5.ROWS-1)*dy,by=lay.b.y0+(C5.ROWS-1)*dy;
 flat(g,cam,lay.a.x0-.3,lay.a.y0-2.3,0,g=>text(g,[['২০৩০-এর মধ্যে',96,200]],0,0,{in:s.since('p05s09',.22)}));
 flat(g,cam,lay.a.x0-.3,ay,0,g=>{
  text(g,[['১৭ কোটি ',160,600],['নতুন কাজ',86,200]],0,206,{in:s.since('p05s09',.6)});});
 flat(g,cam,lay.b.x0-.3,by,0,g=>{
  text(g,[['৯.২ কোটি',136,600,CORAL]],0,180,{in:s.since('p05s10',.12)});
  text(g,[['হারাতে পারে',76,200]],6,270,{in:s.since('p05s10',.55)});});
 legend(g,'১ জন = ১০ লাখ');source(g,'World Economic Forum, ২০২৫');credit(g);
}});

/* the new kind of work: a robot arm, a solar panel on a stand, a desk with a screen */
function robotArm(S,x,y,t,flip=1){
 const c=S.cam,base=cylZ(x,y,0,.5,.62,'ink'),turn=cylZ(x,y,.5,.85,.42,'frame');
 const a=Math.sin(t*1.6)*.12;
 const j1=[x,y,.95],j2=[x+flip*(.35+a*.4),y,2.55],j3=[x-flip*(.95-a),y+.25,2.85+a*.5],j4=[x-flip*(1.15-a),y+.3,2.2+a*.6];
 S.item({x,y,shadow:(g,c)=>{cast(g,c,base);g.strokeStyle='#000';g.lineCap='round';g.lineWidth=.34*c.k;polyPath(g,[j1,j2,j3,j4].map(p=>c.sh(...p)),false);g.stroke()},
  draw:(g,c)=>{paint(g,c,base,true);paint(g,c,turn,false);
   const seg=(p,q,w)=>{line3(g,c,[p,q],'#24404d',w);line3(g,c,[[p[0],p[1],p[2]+w*.22],[q[0],q[1],q[2]+w*.22]],'#4c6772',w*.45)};
   seg(j1,j2,.42);seg(j2,j3,.32);seg(j3,j4,.2);
   for(const[p,r]of[[j1,.3],[j2,.27],[j3,.2]]){const[px,py]=c.p(...p);dot(g,px,py,r*c.k,'#10222b');dot(g,px,py,r*.45*c.k,'#c3d0d6')}
   for(const d of[-.16,.16])line3(g,c,[j4,[j4[0]+d,j4[1],j4[2]-.08],[j4[0]+d*.8,j4[1],j4[2]-.42]],'#10222b',.08)}});
}
shot({id:'5c2',from:['p05s11'],to:['p05s11',1],draw(g,s){
 const base=camera({k:96,yaw:22*DEG,el:48*DEG,sx:960,sy:640});
 const cam=base.zoom(1+.06*inout(s.u),1150,640);
 const S=scene(cam),at=(px,py)=>base.toWorld(px,py);
 S.decal((g,c)=>{const a=at(770,1140),b=at(1350,120);groundPoly(g,c,[a,b],{stroke:CORAL,width:8,dash:[30,20],close:false});
  groundPoly(g,c,[at(1355,110),at(2100,110),at(2100,1140),at(778,1140)],{fill:'#dde6e9'})});
 const r1=at(1530,430);robotArm(S,r1[0],r1[1],s.t);
 const r2=at(1180,875);                                     // panel being mounted
 const sp=S.cam;
 S.item({x:r2[0],y:r2[1],shadow:(g,c)=>{g.fillStyle='#000';polyPath(g,[[-1.2,-.6,1.55],[1.2,-.6,1.55],[1.2,.7,.75],[-1.2,.7,.75]].map(([a,b,z])=>c.sh(r2[0]+a,r2[1]+b,z)));g.fill()},
  draw:(g,c)=>{for(const a of[-.9,.9]){line3(g,c,[[r2[0]+a,r2[1]-.4,0],[r2[0]+a,r2[1]-.4,1.45]],'#637983',.1);line3(g,c,[[r2[0]+a,r2[1]+.5,0],[r2[0]+a,r2[1]+.5,.85]],'#637983',.1)}
   const q=[[-1.2,-.6,1.55],[1.2,-.6,1.55],[1.2,.7,.75],[-1.2,.7,.75]].map(([a,b,z])=>c.p(r2[0]+a,r2[1]+b,z));polyPath(g,q);g.fillStyle='#173441';g.fill();g.strokeStyle='#eef4f6';g.lineWidth=.08*c.k;g.stroke();
   g.strokeStyle='#5d7d8b';g.lineWidth=.025*c.k;for(let k=1;k<5;k++){const u=k/5;polyPath(g,[c.p(r2[0]-1.2+2.4*u,r2[1]-.6,1.55),c.p(r2[0]-1.2+2.4*u,r2[1]+.7,.75)],false);g.stroke()}
   polyPath(g,[c.p(r2[0]-1.2,r2[1]+.05,1.15),c.p(r2[0]+1.2,r2[1]+.05,1.15)],false);g.stroke()}});
 const r3=at(1690,790);table(S,{x:r3[0],y:r3[1],w:1.9,d:.9,h:.86,mat:'white'});
 S.item({x:r3[0],y:r3[1]+.01,key:S.cam.depth(r3[0],r3[1])+.02,draw:(g,c)=>{const[x,y]=r3;
  paint(g,c,box(x-.06,x+.06,y-.2,y-.1,.86,1.02,'ink'),false);
  paint(g,c,box(x-.55,x+.55,y-.2,y-.12,1.0,1.68,'ink'),false);
  plane(g,c,[x-.55,y-.119,1.0],[1,0,0],[0,0,1],g=>{fillR(g,.05,.06,1.0,.56,'#dbe6ea');for(let i=0;i<5;i++)fillR(g,.14+(i%3)*.1,.48-i*.09,.25+.5*Math.min(1,Math.max(0,s.t*.9-i*.5))*hash(i+2),.045,i%2?'#3f5864':'#10222b')});
  paint(g,c,box(x-.4,x+.4,y+.05,y+.3,.86,.9,'frame'),false)}});
 S.person({x:r1[0]+1.0,y:r1[1]+1.0,dir:face(-1,-.6)+sway(s.t,1),pose:'point',...look(2,31)});
 S.person({x:r2[0]+1.75,y:r2[1]+.2,dir:face(-1,-.15),pose:'carry',...look(6,31),hair:'helmet'});
 S.person({x:r3[0],y:r3[1]+1.05,dir:Math.PI+sway(s.t,3),pose:'stand',...look(9,31)});
 /* the ones whose old work is gone: they look across, one steps up to the line and stops */
 const reds=[[255,695],[420,825],[565,645],[390,995],[690,775],[190,915]];
 reds.forEach(([px,py],i)=>{const[x,y]=at(px,py);S.person({x,y,red:true,dir:face(1,-.45)+sway(s.t,i*3),pose:i%3==1?'wait':'stand',...look(i,37)})});
 const a=at(640,955),b=at(800,905),w=walk([a,b],s.t,s.cue('p05s11',.1),s.cue('p05s11',.55),{face:face(1,-.55),startFace:face(1,-.3)});
 S.person({...w,red:true,...look(8,37),dir:w.dir});
 S.render(g);S.checkHeights();
 lie(g,cam,base,215,200,g=>{
  text(g,[['পুরোনো কাজ গেল,',88,200]],4,0,{in:s.since('p05s11',.12)});
  text(g,[['নতুনটা ',148,600],['অজানা',148,600,CORAL]],0,172,{in:s.since('p05s11',.55)});
 });
 credit(g);
}});

/* ============================ 5d: a factory is never finished ============================ */
/* TEFC induction motor, axis along x, shaft toward +x. centre height z, frame radius r */
function motorAt(S,ox,oy,t,{sc=1}={}){
 const R=1.5*sc,L=3.6*sc,z=2.05*sc,x0=ox-L/2,x1=ox+L/2,y=oy;
 const c=S.cam;
 const feet=[];
 for(const fx of[x0+.55*sc,x1-.55*sc])feet.push(box(fx-.32*sc,fx+.32*sc,y-1.55*sc,y+1.55*sc,0,.26*sc,'frame'),prismX([[y-1.05*sc,.26*sc],[y+1.05*sc,.26*sc],[y+.6*sc,z-.7*sc],[y-.6*sc,z-.7*sc]],fx-.24*sc,fx+.24*sc,'frame'));
 const body=cylX(x0,x1,y,z,R*.9,'frame',48);
 const fins=[];for(let i=0;i<30;i++){const a=(i+.5)/30*TAU,ca=Math.cos(a),sa=Math.sin(a),th=.028;
  const q=(r,s)=>[y+ca*r-sa*s,z+sa*r+ca*s];
  fins.push({a,sh:prismX([q(R*.86,-th*sc),q(R,-th*.5*sc),q(R,th*.5*sc),q(R*.86,th*sc)],x0+.12*sc,x1-.12*sc,'steel')})}
 const cowl=cylX(x0-1.15*sc,x0+.06*sc,y,z,R*1.04,'ink',48),cowlRim=cylX(x0-1.24*sc,x0-1.15*sc,y,z,R*.9,'frame',48);
 const shield=cylX(x1,x1+.3*sc,y,z,R*.99,'mid',48),hub=cylX(x1+.3*sc,x1+.55*sc,y,z,R*.46,'frame',40),bearing=cylX(x1+.55*sc,x1+.68*sc,y,z,R*.27,'steel',32);
 const shaft=cylX(x1+.68*sc,x1+2.0*sc,y,z,R*.16,'steel',24),shaftEnd=cylX(x1+2.0*sc,x1+2.04*sc,y,z,R*.06,'ink',16);
 const tbNeck=box(ox-.55*sc,ox+.75*sc,y-.5*sc,y+.5*sc,z+R*.82,z+R*1.06,'mid');
 const tb=box(ox-.8*sc,ox+1.0*sc,y-.7*sc,y+.72*sc,z+R*1.06,z+R*1.55,'steel');
 const lid=box(ox-.72*sc,ox+.92*sc,y-.62*sc,y+.64*sc,z+R*1.55,z+R*1.63,'mid');
 S.item({x:ox,y:oy,key:c.depth(ox,oy),
  shadow:(g,c)=>{for(const q of[...feet,body,cowl,shield,hub,shaft,tb])cast(g,c,q)},
  draw:(g,c)=>{
   for(const q of far(c,feet))paint(g,c,q,false);
   paint(g,c,cowlRim,false);paint(g,c,cowl,false);
   /* cooling-air slots round the fan cover */
   for(let i=0;i<40;i++){const a=i/40*TAU,n=[0,Math.cos(a),Math.sin(a)];
    if((c.c*n[1])*c.CE+n[2]*c.SE<=.12)continue;const p=xx=>[xx,y+Math.cos(a)*R*1.045,z+Math.sin(a)*R*1.045];
    line3(g,c,[p(x0-1.02*sc),p(x0-.55*sc)],'#8fa6af',.055*sc)}
   const vis=f=>c.c*Math.cos(f.a)*c.CE+Math.sin(f.a)*c.SE;
   for(const f of fins)if(vis(f)<=0)paint(g,c,f.sh,false);
   paint(g,c,body,false);
   for(const f of fins.filter(f=>vis(f)>0).sort((p,q)=>vis(p)-vis(q)))paint(g,c,f.sh,false);
   paint(g,c,shield,false);paint(g,c,hub,false);paint(g,c,bearing,false);
   for(let i=0;i<6;i++){const a=(i+.25)/6*TAU,[px,py]=c.p(x1+.31*sc,y+Math.cos(a)*R*.8,z+Math.sin(a)*R*.8);dot(g,px,py,.085*sc*c.k,'#10222b');dot(g,px-1,py-1,.04*sc*c.k,'#c3d0d6')}
   paint(g,c,shaft,false);paint(g,c,shaftEnd,false);
   line3(g,c,[[x1+.95*sc,y+R*.02,z+R*.158],[x1+1.8*sc,y+R*.02,z+R*.158]],'#10222b',.09*sc);       // keyway
   /* rating plate, screwed to a flat pad on the near side */
   plane(g,c,[ox-.75*sc,y+R*1.003,z-.48*sc],[1,0,0],[0,0,1],g=>{g.scale(sc,sc);fillR(g,-.07,-.07,1.44,.82,'#3a5664',.05);fillR(g,0,0,1.3,.68,'#eef4f6',.04);for(let i=0;i<4;i++){fillR(g,.1,.53-i*.14,.45,.055,'#35515e');fillR(g,.68,.53-i*.14,.5-(i%2)*.18,.055,'#8a9da5')}for(const a of[.05,1.25])for(const b of[.05,.63])dot(g,a,b,.026,'#10222b')});
   paint(g,c,tbNeck,false);paint(g,c,tb,true);paint(g,c,lid,true);
   for(const a of[-.55,.75])for(const b of[-.45,.47]){const[px,py]=c.p(ox+a*sc,y+b*sc,z+R*1.63);dot(g,px,py,.07*sc*c.k,'#24404d')}
   const gl=cylY(y+.72*sc,y+1.0*sc,ox-.35*sc,z+R*1.3,.17*sc,'ink',16);paint(g,c,gl,false);
   const cab=[];for(let i=0;i<=20;i++){const u=i/20;cab.push([ox-.35*sc-u*u*3.4*sc,y+1.0*sc+Math.sin(u*Math.PI*.5)*1.0*sc,lerp(z+R*1.3,.1,1-Math.pow(1-u,2.4))])}
   line3(g,c,cab,'#10222b',.17*sc);
   /* lifting eye */
   paint(g,c,cylZ(x1-.45*sc,y,z+R*.95,z+R*1.14,.13*sc,'ink',14),false);
   plane(g,c,[x1-.45*sc,y,z+R*1.3],[1,0,0],[0,0,1],g=>{g.strokeStyle='#10222b';g.lineWidth=.1*sc;g.beginPath();g.arc(0,0,.18*sc,0,TAU);g.stroke()});
  }});
 return{box:[ox-.2*sc,oy+1.0*sc,z+R*1.55]};
}
/* a technician's ladder against a face: top rests at (x,yTop,h) */
function ladderTo(S,x,y,h,run,key){
 S.item({x,y:y+run/2,key,shadow:(g,c)=>{g.strokeStyle='#000';g.lineWidth=.07*c.k;for(const a of[-.28,.28]){polyPath(g,[c.sh(x+a,y+run,0),c.sh(x+a,y,h)],false);g.stroke()}},
  draw:(g,c)=>{for(const a of[-.28,.28])line3(g,c,[[x+a,y+run,0],[x+a,y,h]],INK,.08);for(let z=.3;z<h-.1;z+=.3)line3(g,c,[[x-.28,y+run*(1-z/h),z],[x+.28,y+run*(1-z/h),z]],INK,.055)}});
}
/* open control panel facing +y. w x h metres */
function panelAt(S,ox,oy,t,{swap=-1}={}){
 const w=3.6,h=4.2,x0=ox-w/2,z0=.35,c=S.cam;
 const back=box(x0,x0+w,oy-.55,oy-.4,z0,z0+h,'mid');
 const shell=[box(x0-.14,x0,oy-.55,oy+.35,z0,z0+h,'mid'),box(x0,x0+w,oy-.4,oy+.35,z0+h,z0+h+.14,'mid')];
 const right=box(x0+w,x0+w+.14,oy-.55,oy+.35,z0,z0+h,'mid'),floor=box(x0-.14,x0+w+.14,oy-.55,oy+.35,z0-.14,z0,'frame');
 const plinth=box(x0-.05,x0+w+.05,oy-.5,oy+.3,0,z0-.14,'ink');
 const Y=oy-.4;
 const B=(u0,u1,v0,v1,d,m)=>box(x0+u0,x0+u0+(u1-u0),Y,Y+d,z0+v0,z0+v1,m);
 const P=(d,draw)=>g=>plane(g,c,[x0,Y+d+.002,z0],[1,0,0],[0,0,1],draw);
 S.item({x:ox,y:oy,key:c.depth(ox,oy),
  shadow:(g,c)=>{for(const q of[back,...shell,right,floor,plinth])cast(g,c,q)},
  draw:(g,c)=>{
   paint(g,c,plinth,false);paint(g,c,back,false);
   plane(g,c,[x0,Y+.001,z0],[1,0,0],[0,0,1],g=>fillR(g,.06,.06,w-.12,h-.12,'#e4ecef'));
   const paintAll=list=>{for(const q of list)paint(g,c,q,true)};
   /* slotted wiring ducts */
   const duct=(u0,u1,v0,v1)=>{paintAll([B(u0,u1,v0,v1,.17,'white')]);P(.17,g=>{const horiz=u1-u0>v1-v0;g.fillStyle='#8da2ac';
     if(horiz){for(let u=u0+.05;u<u1-.04;u+=.085){g.fillRect(u,v0+.015,.035,.05);g.fillRect(u,v1-.065,.035,.05)}g.fillStyle='#c3d0d6';g.fillRect(u0,v0+(v1-v0)*.44,u1-u0,.02)}
     else{for(let v=v0+.05;v<v1-.04;v+=.085){g.fillRect(u0+.015,v,.05,.035);g.fillRect(u1-.065,v,.05,.035)}}})(g)};
   for(const v of[.62,1.55,2.62,3.82])duct(.34,w-.34,v,v+.24);
   duct(.08,.32,.62,4.06);duct(w-.32,w-.08,.62,4.06);
   const rail=v=>{paintAll([B(.36,w-.36,v,v+.1,.05,'steel')]);P(.05,g=>{g.fillStyle='#708893';for(let u=.44;u<w-.44;u+=.16)g.fillRect(u,v+.035,.07,.03)})(g)};
   /* wires (behind the devices) */
   const wires=(list,col,d=.04)=>{plane(g,c,[x0,Y+d,z0],[1,0,0],[0,0,1],g=>{g.strokeStyle=col;g.lineWidth=.028;g.lineCap='round';for(const[a,b,cc,dd]of list){g.beginPath();g.moveTo(a,b);g.lineTo(cc,dd);g.stroke()}})};
   const L=[];for(let i=0;i<14;i++)L.push([.55+i*.19,.86,.55+i*.19,1.2]);for(let i=0;i<9;i++)L.push([.62+i*.28,1.79,.62+i*.28,2.62],[.62+i*.28,.3,.62+i*.28,.62]);
   for(let i=0;i<12;i++)L.push([.55+i*.22,2.86,.55+i*.22,3.82]);
   wires(L,'#24404d');
   rail(.98);rail(1.98);rail(3.0);
   /* bottom rail: terminal blocks with end stops */
   paintAll([B(.46,.53,.9,1.18,.2,'ink')]);
   for(let i=0;i<24;i++){const u=.56+i*.092;paintAll([B(u,u+.08,.88,1.2,.19,i%8==7?'steel':i%6<3?'white':'pale')]);P(.19,g=>{dot(g,u+.04,.93,.022,'#24404d');dot(g,u+.04,1.15,.022,'#24404d');g.fillStyle='#637983';g.fillRect(u+.015,1.02,.05,.045)})(g)}
   paintAll([B(2.8,2.87,.9,1.18,.2,'ink')]);
   /* middle rail: three contactors, each with its thermal overload relay below */
   for(let i=0;i<3;i++){const u=.55+i*.62;
    paintAll([B(u,u+.5,1.88,2.0,.2,'ink')]);
    paintAll([B(u,u+.5,2.0,2.52,.36,'frame'),B(u+.09,u+.41,2.14,2.36,.45,'ink')]);
    P(.36,g=>{g.fillStyle='#e4ecef';for(let k=0;k<3;k++){dot(g,u+.11+k*.14,2.46,.032,'#e4ecef');dot(g,u+.11+k*.14,2.06,.032,'#e4ecef')}})(g);
    P(.45,g=>fillR(g,u+.13,2.2,.24,.09,'#c3d0d6'))(g);
    paintAll([B(u+.02,u+.48,1.82,1.99,.3,'steel')]);P(.3,g=>{dot(g,u+.14,1.905,.045,'#24404d');fillR(g,u+.26,1.87,.09,.07,CORAL)})(g);}
   /* power supply and a relay group */
   paintAll([B(2.5,2.86,1.84,2.5,.34,'steel')]);P(.34,g=>{for(let v=2.14;v<2.42;v+=.055)fillR(g,2.55,v,.26,.022,'#637983');dot(g,2.58,2.0,.03,'#e8f6fa')})(g);
   for(let i=0;i<3;i++){const u=2.94+i*.11;if(u>w-.4)break;paintAll([B(u,u+.09,1.92,2.34,.3,'white')]);P(.3,g=>fillR(g,u+.02,2.2,.05,.07,'#35515e'))(g)}
   /* top rail: the PLC with its I/O modules, then the breakers */
   paintAll([B(.5,1.22,2.9,3.56,.34,'ink')]);
   P(.34,g=>{fillR(g,.56,3.3,.34,.18,'#dbe6ea',.02);for(let k=0;k<5;k++)dot(g,.99+k*.047,3.45,.016,hash(k+Math.floor(t*6))>.4?'#e8f6fa':'#46616d');fillR(g,.99,3.28,.19,.09,'#35515e');
    for(let k=0;k<9;k++){fillR(g,.55+k*.071,2.93,.045,.1,'#8da2ac');fillR(g,.55+k*.071,3.5,.045,.05,'#8da2ac')}for(let k=0;k<8;k++)fillR(g,.56+k*.04,3.12,.024,.05,hash(k*3+Math.floor(t*4))>.5?'#e8f6fa':'#3a5664')})(g);
   for(let i=0;i<3;i++){const u=1.25+i*.2;paintAll([B(u,u+.18,2.9,3.56,.32,'frame')]);P(.32,g=>{for(let k=0;k<8;k++)dot(g,u+.05+(k%2)*.075,3.4-Math.floor(k/2)*.1,.015,hash(i*9+k+Math.floor(t*5))>.45?'#e8f6fa':'#14303d');fillR(g,u+.03,2.93,.12,.1,'#8da2ac')})(g)}
   /* main breaker (3 pole) and miniature breakers */
   paintAll([B(1.98,2.46,2.9,3.72,.32,'white')]);paintAll([B(2.1,2.34,3.16,3.46,.44,'ink')]);
   P(.32,g=>{for(let k=0;k<3;k++){dot(g,2.06+k*.16,3.63,.035,'#637983');dot(g,2.06+k*.16,2.98,.035,'#637983')}})(g);P(.44,g=>fillR(g,2.13,3.33,.18,.08,'#e4ecef'))(g);
   for(let i=0;i<6;i++){const u=2.54+i*.115;if(u+.1>w-.36)break;paintAll([B(u,u+.1,3.0,3.5,.25,'white')]);P(.25,g=>{fillR(g,u+.02,3.33,.06,.05,'#8da2ac')})(g);
    const up=!(i==swap&&swap>=0);paintAll([B(u+.022,u+.078,up?3.18:3.1,up?3.3:3.22,.32,'ink')])}
   /* cable glands and the incoming cables */
   for(let i=0;i<6;i++){const u=.7+i*.45;paint(g,c,cylZ(x0+u,oy-.15,z0,z0+.16,.085,'ink',14),false);line3(g,c,[[x0+u,oy-.15,z0+.16],[x0+u,oy-.3,z0+.45],[x0+u,Y+.05,z0+.62]],'#10222b',.07)}
   paint(g,c,floor,false);for(const q of shell)paint(g,c,q,true);paint(g,c,right,true);
   /* the door, swung open to the left: inner face, rim, lamp and switch backs */
   const hx=x0-.14,hy=oy+.35,a=118*DEG,ux=Math.cos(a),uy=Math.sin(a),dw=w*.56;
   const door=(u,v,off=0)=>[hx+ux*u-uy*off,hy+uy*u+ux*off,z0+v];
   const q=[door(0,0),door(dw,0),door(dw,h),door(0,h)].map(p=>c.p(...p));
   polyPath(g,q);g.fillStyle='#b3c2c9';g.fill();g.strokeStyle='#637983';g.lineWidth=.07*c.k;g.lineJoin='round';g.stroke();
   plane(g,c,[hx,hy,z0],[ux,uy,0],[0,0,1],g=>{g.strokeStyle='#dbe6ea';g.lineWidth=.05;g.strokeRect(.14,.14,dw-.28,h-.28);
    for(let r=0;r<2;r++)for(let k=0;k<3;k++){const u=.45+k*.45,v=h-.8-r*.55;dot(g,u,v,.13,'#637983');dot(g,u,v,.08,'#24404d')}
    fillR(g,.4,1.2,dw-.8,.9,'#eef4f6',.05);for(let i=0;i<5;i++)fillR(g,.5,1.9-i*.15,dw-1.0-(i%2)*.3,.045,'#8a9da5')});
   for(const v of[.6,h-.6])line3(g,c,[door(0,v-.2),door(0,v+.2)],'#10222b',.09);
  }});
}
/* belt conveyor along x with a gap [g0,g1] where a section is being changed */
function conveyorAt(S,ox,oy,t,{len=15,g0=1.0,g1=3.6,drop=1,boxes=true}={}){
 const x0=ox-len/2,x1=ox+len/2,H=1.35,w=1.5,c=S.cam,y0=oy-w/2,y1=oy+w/2;
 const legs=(a,b)=>{const o=[];for(let x=a+.3;x<=b-.2;x+=Math.max(1,(b-a-.6)/Math.max(1,Math.round((b-a)/2.4))))o.push(x);return o};
 const section=(a,b,z,key,{moving=true}={})=>{
  S.item({x:(a+b)/2,y:oy,key,
   shadow:(g,c)=>{cast(g,c,box(a,b,y0,y1,z+H-.3,z+H,'ink'));if(!z)for(const x of legs(a,b))for(const y of[y0+.1,y1-.1])cast(g,c,box(x-.07,x+.07,y-.07,y+.07,0,H,'ink'))},
   draw:(g,c)=>{
    for(const x of legs(a,b)){paint(g,c,box(x-.07,x+.07,y0+.05,y0+.19,z,z+H-.25,'mid'),false)}
    for(const x of legs(a,b)){line3(g,c,[[x,y0+.12,z+.35],[x,y1-.12,z+.35]],'#637983',.07);paint(g,c,box(x-.07,x+.07,y1-.19,y1-.05,z,z+H-.25,'frame'),false);paint(g,c,box(x-.16,x+.16,y1-.24,y1,z,z+.05,'ink'),false)}
    paint(g,c,box(a,b,y0,y0+.1,z+H-.3,z+H+.1,'steel'),true);
    for(let x=a+.25;x<b-.1;x+=.5)paint(g,c,cylY(y0+.1,y1-.1,x,z+H-.12,.11,'mid',14),false);
    paint(g,c,box(a+.04,b-.04,y0+.12,y1-.12,z+H-.04,z+H,'glass'),false);
    const off=moving?(t*.55)%.55:0;
    for(let x=a+off+.1;x<b-.05;x+=.55)line3(g,c,[[x,y0+.14,z+H+.003],[x,y1-.14,z+H+.003]],'#5d7d8b',.035);
    paint(g,c,box(a,b,y1-.1,y1,z+H-.3,z+H+.1,'steel'),true);
    for(let x=a+.2;x<b;x+=.9){const[px,py]=c.p(x,y1,z+H-.1);dot(g,px,py,.05*c.k,'#24404d')}
   }})};
 section(x0,ox+g0,0,c.depth(x0+len*.25,oy)-.01);
 section(ox+g1,x1,0,c.depth(x1-len*.15,oy));
 const z=lerp(1.9,0,inout(drop));
 section(ox+g0+.04,ox+g1-.04,z,c.depth(ox+(g0+g1)/2,oy)+.02,{moving:false});
 /* parts riding the belt */
 if(boxes)for(let i=0;i<6;i++){const x=x0+.8+((t*.55+i*2.6)%(len*.5));if(x>ox+g0-.9)continue;
  const b=box(x-.42,x+.42,oy-.4,oy+.4,H,H+.62,'steel');S.item({x,y:oy,key:c.depth(x0+len*.25,oy)+i*.001+.001,draw:(g,c)=>{paint(g,c,b,true);line3(g,c,[[x,oy-.4,H+.622],[x,oy+.4,H+.622]],'#8da2ac',.09)}})}
 /* drive: geared motor at the head end */
 const mx=x1-.7,my=y1+.55;
 const m=[box(mx-.3,mx+.3,y1,y1+.35,H-.62,H-.05,'frame'),cylY(y1+.35,y1+1.15,mx,H-.34,.34,'frame',24),cylY(y1+1.15,y1+1.4,mx,H-.34,.36,'ink',24)];
 S.item({x:mx,y:my,key:c.depth(x1-len*.15,oy)+.01,shadow:(g,c)=>{for(const q of m)cast(g,c,q)},draw:(g,c)=>{for(const q of far(c,m))paint(g,c,q,false);
  for(let i=1;i<6;i++){const y=y1+.35+i*.13;line3(g,c,[[mx-.34,y,H-.34],[mx-.2,y,H-.04],[mx+.2,y,H-.04],[mx+.34,y,H-.34]],'#a3b5be',.035)}
  paint(g,c,box(mx-.18,mx+.18,y1+.55,y1+.95,H-.02,H+.2,'steel'),true)}});
 return{H,y0,y1};
}
shot({id:'5d',from:['p05s12'],to:['p05s13',1],draw(g,s){
 const base=camera({k:52,yaw:14*DEG,el:54*DEG,sx:990,sy:495});
 const cam=base.zoom(.98+.045*inout(s.u),960,540);
 const S=scene(cam);
 S.decal((g,c)=>{groundPoly(g,c,rect(0,1.05,25,19.1),{fill:'#f4f8f9',stroke:'#b3c2c9',width:3});
  for(let x=-12.5;x<=12.5;x+=2.5)groundPoly(g,c,[[x,-8.5],[x,2.6]],{stroke:'#e3eaed',width:2,close:false});
  groundPoly(g,c,[[-12,2.9],[12,2.9]],{stroke:'#8da2ac',width:4,dash:[18,14],close:false})});
 /* the hall walls stay low so the floor reads from above */
 obj(S,{x:0,y:-8.6,key:-1e4,solids:[box(-12.8,12.8,-8.75,-8.5,0,2.6,'wall')],draw:(g,c)=>plane(g,c,[-12.8,-8.499,0],[1,0,0],[0,0,1],g=>{for(let i=0;i<12;i++)fillR(g,.6+i*2.08,1.25,1.3,.9,'#35515e')})});
 obj(S,{x:-12.6,y:0,key:-9e3,solids:[box(-12.8,-12.55,-8.5,10.6,0,1.5,'wall')]});
 motorAt(S,-6.6,-3.6,s.t,{sc:1});
 panelAt(S,2.2,-5.6,s.t);
 conveyorAt(S,2.2,1.0,s.t,{len:15,drop:1});
 [[-4.2,-1.5,'point',face(-1,-.8),1],[-8.9,-1.2,'stand',face(.6,-1),4],[4.9,-4.0,'carry',face(-1,-.5),6],[.3,-3.2,'stand',face(.7,-1),9],[10.6,-.6,'stand',face(-1,-.4),2],[9.4,3.6,'point',face(-.6,-1),11]]
  .forEach(([x,y,pose,dir,i])=>S.person({x,y,pose,dir:dir+sway(s.t,i),...look(i,41),hair:i%2?'helmet':null}));
 S.render(g);S.checkHeights();
 flat(g,cam,-11.3,5.7,0,g=>text(g,[['কারখানা একবার',96,200]],0,0,{in:s.since('p05s12',.2)}));
 flat(g,cam,-11.3,9.2,0,g=>text(g,[['বানালেই ',168,600],['শেষ না',168,600,CORAL]],0,0,{in:s.since('p05s13',.12)}));
 credit(g);
}});
shot({id:'5d2',from:['p05s13',1],to:['p05s14',1],draw(g,s){
 const base=camera({k:122,yaw:22*DEG,el:40*DEG,sx:1290,sy:690});
 const cam=base.zoom(1+.04*out(s.u),1290,600);
 const S=scene(cam);
 S.decal((g,c)=>groundPoly(g,c,rect(.3,0,9,5.2),{fill:'#dde6e9'}));
 const m=motorAt(S,0,0,s.t);
 ladderTo(S,-1.45,1.5,3.1,1.3,cam.depth(0,0)+1.2);
 S.person({x:-1.45,y:2.4,z:.75,dir:Math.PI+.15,pose:'climb',ph:s.t*.45,...look(3,43),hair:'helmet'});
 S.person({x:3.2,y:1.5,dir:face(-1,-.55)+sway(s.t,2),pose:'point',...look(6,43),hair:'helmet'});
 S.person({x:4.3,y:1.8,dir:face(-1,-.6)+sway(s.t,5),pose:'stand',...look(1,43),bag:'case'});
 S.render(g);S.checkHeights();
 smoke(g,cam,.4,0,4.4,s.t+.5,{n:7,r:.34,rise:1.9,drift:-.9,col:'#3f5864',speed:.62,a:.62});
 const t=s.t;                                          // short line: the words come with the cut
 lie(g,cam,base,215,600,g=>{
  text(g,[['মোটর',132,200]],4,0,{in:t+.12});
  text(g,[['পুড়ে ',196,600,CORAL],['যায়',196,600]],0,235,{in:t});
 });
 credit(g);
}});
shot({id:'5d3',from:['p05s15'],to:['p05s15',1],draw(g,s){
 const base=camera({k:184,yaw:-15*DEG,el:24*DEG,sx:760,sy:945,sun:[.8,.35]});
 const cam=base.zoom(1+.035*out(s.u),860,560);
 const S=scene(cam);
 S.decal((g,c)=>groundPoly(g,c,rect(0,.6,7.4,3.4),{fill:'#dde6e9'}));
 const flip=s.since('p05s15',.55)>0;
 panelAt(S,0,0,s.t,{swap:flip?-1:2});
 S.person({x:2.55,y:.95,dir:face(-1,-.55),pose:'point',...look(8,47),hair:'helmet',size:.62});
 S.render(g);
 const t=s.since('p05s15',0);
 wall(g,cam,base,1245,520,g=>{
  text(g,[['কন্ট্রোল প্যানেল',76,200]],4,-205,{in:t+.12});
  text(g,[['পুরোনো',180,600,CORAL]],0,0,{in:t});
  text(g,[['হয়',180,600]],0,190,{in:t});
 });
 credit(g);
}});
shot({id:'5d4',from:['p05s16'],to:['p05s16',1],draw(g,s){
 const base=camera({k:100,yaw:-26*DEG,el:46*DEG,sx:790,sy:435,sun:[.42,.27]});
 const cam=base.zoom(1.0+.04*s.u,900,560);
 const S=scene(cam);
 const drop=prog(s.t,.05,s.cue('p05s16',.85));
 S.decal((g,c)=>groundPoly(g,c,rect(0,.2,18,4.6),{fill:'#dde6e9'}));
 const G=conveyorAt(S,0,0,s.t,{len:15,g0:-.6,g1:2.4,drop});
 /* a portal hoist: two legs a side, a beam over the line, a chain block and two slings */
 const HX=.9,HZ=5.0;
 const leg=(side,key)=>S.item({x:HX,y:side*2.0,key,shadow:(g,c)=>{g.strokeStyle='#000';g.lineWidth=.16*c.k;for(const dx of[-.8,.8]){polyPath(g,[c.sh(HX+dx,side*2.0,0),c.sh(HX,side*2.0,HZ)],false);g.stroke()}},
  draw:(g,c)=>{for(const dx of[-.8,.8]){line3(g,c,[[HX+dx,side*2.0,0],[HX,side*2.0,HZ]],'#24404d',.15);paint(g,c,box(HX+dx-.22,HX+dx+.22,side*2.0-.16,side*2.0+.16,0,.14,'ink'),false)}
   line3(g,c,[[HX-.46,side*2.0,2.1],[HX+.46,side*2.0,2.1]],'#24404d',.09)}});
 leg(-1,cam.depth(HX,-2.0));leg(1,1e4);
 S.item({x:HX,y:0,key:1e4+1,draw:(g,c)=>{const z=lerp(1.9,0,inout(drop))+G.H+.1,hz=z+1.25;
  for(const x of[-.3,2.1])for(const y of[G.y0+.05,G.y1-.05])line3(g,c,[[x,y,z],[HX,0,hz]],'#24404d',.045);
  line3(g,c,[[HX,0,hz],[HX,0,HZ-.45]],'#10222b',.05);
  paint(g,c,box(HX-.2,HX+.2,-2.25,2.25,HZ,HZ+.3,'frame'),true);
  paint(g,c,box(HX-.3,HX+.3,-.28,.28,HZ-.45,HZ,'ink'),false);
  const[px,py]=c.p(HX,0,hz);dot(g,px,py,.11*c.k,'#10222b')}});
 [[-1.5,2.0,'raise',face(.8,-1),2],[3.3,1.9,'point',face(-.8,-1),5],[-4.6,1.8,'carry',face(1,-.3),9]].forEach(([x,y,pose,dir,i])=>S.person({x,y,pose,dir:dir+sway(s.t,i,.06),...look(i,53),hair:'helmet'}));
 S.render(g);S.checkHeights();
 const t=s.since('p05s16',0);
 lie(g,cam,base,905,965,g=>{
  text(g,[['লাইন বদলাতে হয়',80,200]],4,-190,{in:t+.12});
  text(g,[['কাজ ',166,600],['থামে না',166,600,CORAL]],0,0,{in:t-.2});
 });
 credit(g);
}});

/* ============================ 5e: ten thousand factories, 500 a year ============================ */
const E5={N:100,TOTAL:10000,YEAR:500};
shot({id:'5e',from:['p05s17'],to:['p05s19',1],draw(g,s){
 const cam=camera({k:9.2,yaw:-13*DEG,el:60*DEG,sx:1285,sy:540}).zoom(1+.03*inout(s.u),1285,540);
 const data=s.once('grid',()=>{
  const list=[],pos=i=>(i-49.5)*1+(Math.floor(i/10)-4.5)*.55;
  for(let r=0;r<E5.N;r++)for(let c=0;c<E5.N;c++)list.push([pos(c),pos(r),r*E5.N+c]);
  const order=list.map((_,i)=>i).sort((a,b)=>hash(a*1.37+5)-hash(b*1.37+5)).slice(0,E5.YEAR);
  const lit=new Set(order);
  return{list,lit};
 });
 assertCount(data.list.length,E5.TOTAL,'5e factories');assertCount(data.lit.size,E5.YEAR,'5e five per cent');assert(E5.YEAR==E5.TOTAL*.05,'5e 5%');
 /* one tiny saw-tooth shed, drawn once in each colour */
 const sprite=(key,wall,roof,dark)=>s.once(key+cam.k.toFixed(1),()=>{
  const z=4,cv=mk(20*z*SCALE,20*z*SCALE),x=cv.getContext('2d');x.scale(SCALE*z,SCALE*z);x.translate(10,13);x.scale(9.2/10,9.2/10);x.rotate(-9*DEG);
  const P=(p,f)=>{x.fillStyle=f;polyPath(x,p);x.fill()};
  P([[-4.3,1],[5.6,1],[8.2,3.2],[-1.6,3.2]],'rgba(28,64,82,.22)');
  P([[-4.5,-1.6],[4.3,-1.6],[4.3,2.4],[-4.5,2.4]],wall);
  for(let i=0;i<3;i++){const a=-4.5+i*2.95;P([[a,-1.6],[a,-5],[a+2.95,-1.6]],roof);P([[a,-1.6],[a,-5],[a+.75,-4.1],[a+.75,-1.6]],dark)}
  P([[2.7,-7.2],[4.1,-7.2],[4.1,-3],[2.7,-3]],dark);
  return cv});
 const ink=sprite('ink','#8a9da5','#c3d0d6','#24404d'),red=sprite('red','#ff4d3d','#ff786b','#a92b21');
 const sweep=s.since('p05s19',.34),dur=s.cue('p05s19',.56)-s.cue('p05s19',.34),f=cam.k/9.2;
 for(const[X,Y,i]of data.list){
  const[px,py]=cam.p(X,Y);if(px<-20||px>1940||py<-20||py>1100)continue;
  const on=data.lit.has(i)&&sweep>((X+56)/112)*dur;
  const up=on?Math.max(0,1-(sweep-((X+56)/112)*dur)/.25):0;
  const sc=on?1.32+up*.5:1;
  g.drawImage(on?red:ink,px-10*f*sc,py-13*f*sc,20*f*sc,20*f*sc);
 }
 const tilt=g=>{g.save();g.translate(66,30);g.translate(104,600);g.rotate(Math.atan(Math.tan(cam.yaw)*cam.SE));g.translate(-104,-600)};
 tilt(g);
 text(g,[['১০,০০০',168,600]],104,262,{in:s.since('p05s17',.25)});
 text(g,[['কারখানা',120,200]],112,398,{in:s.since('p05s17',.4)});
 text(g,[['নতুন একটাও হলো না',56,200]],114,492,{in:s.since('p05s18',.1)});
 text(g,[['বছরে ৫%',76,200]],112,690,{in:s.since('p05s19',.2)});
 text(g,[['৫০০',250,600,CORAL]],100,900,{in:s.since('p05s19',.56)});
 text(g,[['কারখানায় কাজ',64,200]],112,972,{in:s.since('p05s19',.68)});
 g.restore();
 text(g,[['কাল্পনিক উদাহরণ',28,500,SUB]],112,1038);
 credit(g);
}});

/* ============================ 5f: built once, run every day ============================ */
shot({id:'5f',from:['p05s20'],to:['p05s20',1],draw(g,s){
 /* one turn of the sun = one day */
 const day=s.t/1.45,a=.55+day*TAU;
 const night=Math.pow(Math.max(0,-Math.sin(a+.35)),.8);
 const L=1.15+.55*(1-Math.abs(Math.sin(a+.35)));
 const base=camera({k:55,yaw:-18*DEG,el:50*DEG,sx:1370,sy:610});
 const cam=base.zoom(1+.035*inout(s.u),1370,610).with({sun:[Math.cos(a)*L,Math.sin(a)*L]});
 const S=scene(cam);
 S.decal((g,c)=>{groundPoly(g,c,rect(0,1,17,12.4),{fill:'#dde6e9'});groundPoly(g,c,rect(-1,6.4,21,1.9),{fill:'#c9d5da'});
  groundPoly(g,c,[[-11,6.4],[9,6.4]],{stroke:PAPER,width:5,dash:[26,22],close:false})});
 const F=factory(S,{x:0,y:-1.2,w:11.6,d:7.6,h:3.0,teeth:4,gl:-1,ch:7.6});
 truck(S,{x:-7.6+Math.min(2.6,s.t*.8),y:6.3,nose:1});
 /* boundary fence with the gate open */
 const fence=(x0,x1,y)=>S.item({x:(x0+x1)/2,y,draw:(g,c)=>{for(const z of[.55,.95])line3(g,c,[[x0,y,z],[x1,y,z]],'#3f5864',.06);for(let x=x0;x<=x1+.01;x+=.55)line3(g,c,[[x,y,0],[x,y,1.05]],'#3f5864',.06)},
  shadow:(g,c)=>{g.strokeStyle='#000';g.lineWidth=.06*c.k;for(let x=x0;x<=x1+.01;x+=.55){polyPath(g,[c.sh(x,y,0),c.sh(x,y,1.05)],false);g.stroke()}}});
 fence(-8.4,-2.4,5.0);fence(1.2,8.4,5.0);
 for(let i=0;i<7;i++){const x=.1+(i%2)*.6,d=(s.t*.6+i*.45)%2.6,y=5.3-d;if(y<2.95)continue;
  S.person({x:x+(i%3)*.2,y,dir:Math.PI,s:s.t*.6+i*.45,...look(i,59),hair:i%3==0?'helmet':null,bag:i%2?'case':'none'})}
 S.render(g);S.checkHeights();
 smoke(g,cam,F.top[0],F.top[1],F.top[2],s.t,{n:6,r:.5,rise:3,drift:1.4,speed:.55});
 if(night>0){g.save();g.globalCompositeOperation='multiply';g.fillStyle=mix('#ffffff','#7f9cb4',night*.85);g.fillRect(0,0,W,H);g.restore();
  /* the lights stay on through the night */
  g.save();g.globalAlpha=clamp(night*1.6);
  plane(g,cam,[-5.8,2.601,0],[1,0,0],[0,0,1],g=>{const n=Math.floor(11.6/1.25)-2,step=(11.6-2.3-.35)/n;for(let i=0;i<n;i++)fillR(g,2.3+i*step+.14,3*.42,step-.28,3*.34,'#f4fbff')});
  for(let i=0;i<4;i++){const x=-5.8+i*2.9;line3(g,cam,[[x,-4.8,3.55],[x,2.4,3.55]],'#eef9ff',.32)}
  g.restore()}
 wall(g,cam,base,170,560,g=>{
  text(g,[['বানানো একবার,',92,200]],4,-200,{in:s.since('p05s20',.06)});
  text(g,[['চালু রাখা',168,600]],0,0,{in:s.since('p05s20',.45)});
  text(g,[['প্রতিদিন',168,600,CORAL]],0,190,{in:s.since('p05s20',.68)});
 });
 credit(g);
}});
})();
