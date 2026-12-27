'use strict';
/* Shared object kit. Every object is built from convex solids in local metres (x right, y forward, z up),
   placed at x,y with turn and scale, shaded and shadowed by the same rules as S.box, and sorted against
   people by its footprint. All take: {x,y, turn=0, scale=1, on} (on = box handle it stands on). */
class Model{
 constructor(S,{x=0,y=0,turn=0,scale=1,on=null,z=0,key=null}){
  this.key=key;this.S=S;this.cam=S.cam;this.on=on;this.z=on?on.z1:z;this.x=x;this.y=y;this.turn=turn;this.k=scale;
  this.c=Math.cos(turn);this.s=Math.sin(turn);this.parts=[];this.b=[1e9,-1e9,1e9,-1e9,0];
 }
 /* local -> world */
 w(p){const k=this.k,x=p[0]*k,y=p[1]*k;return[this.x+x*this.c-y*this.s,this.y+x*this.s+y*this.c,this.z+p[2]*k]}
 _grow(pts){const b=this.b;for(const p of pts){b[0]=Math.min(b[0],p[0]);b[1]=Math.max(b[1],p[0]);b[2]=Math.min(b[2],p[1]);b[3]=Math.max(b[3],p[1]);b[4]=Math.max(b[4],p[2])}}
 _depth(W){const c=this.cam;return W.reduce((a,p)=>a+c.depth(p[0],p[1])*c.CE+p[2]*c.SE,0)/W.length}
 /* convex solid from vertices and faces (index lists) */
 solid(verts,faces,mat,layer=0,opt={}){this._grow(verts);this.parts.push({t:'s',W:verts.map(p=>this.w(p)),faces,mat:typeof mat=='string'?MAT[mat]:mat,layer,...opt});return this}
 box(x0,x1,y0,y1,z0,z1,mat='white',layer=0,opt){
  return this.solid([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],
   [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],mat,layer,opt)}
 /* convex profile pushed along an axis: 'x' profile is [y,z]; 'y' profile is [x,z]; 'z' profile is [x,y] */
 extrude(profile,axis,from,to,mat='mid',layer=0,opt){
  const n=profile.length,at=(p,v)=>axis=='x'?[v,p[0],p[1]]:axis=='y'?[p[0],v,p[1]]:[p[0],p[1],v];
  const verts=[...profile.map(p=>at(p,from)),...profile.map(p=>at(p,to))];
  const faces=[[...Array(n).keys()],[...Array(n).keys()].map(i=>i+n),...[...Array(n).keys()].map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])];
  return this.solid(verts,faces,mat,layer,opt)}
 disc(axis,at,u,v,r,thick,mat='ink',layer=0,n=28){return this.extrude([...Array(n)].map((_,i)=>[u+Math.cos(i/n*TAU)*r,v+Math.sin(i/n*TAU)*r]),axis,at-thick/2,at+thick/2,mat,layer,{edge:false})}
 cyl(x,y,r,z0,z1,mat='mid',layer=0,n=20){return this.extrude([...Array(n)].map((_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r]),'z',z0,z1,mat,layer)}
 /* rounded link between two points of a plane across the axis (robot arms) */
 link(x,a,b,ra,rb,thick,mat='mid',layer=0){const pts=[];for(const[p,r]of[[a,ra],[b,rb]])for(let i=0;i<20;i++){const t=i/20*TAU;pts.push([p[0]+Math.cos(t)*r,p[1]+Math.sin(t)*r])}
  return this.extrude(hull(pts),'x',x-thick/2,x+thick/2,mat,layer,{edge:false})}
 bar(a,b,width,color=INK,layer=0,shadow=true){this._grow([a,b]);this.parts.push({t:'b',W:[this.w(a),this.w(b)],width:width*this.k,color,layer,shadow});return this}
 /* flat polygon; normal (local) hides it when it faces away */
 face(pts,fill,layer=0,{normal=null,stroke=null,width=1,dash=null}={}){this.parts.push({t:'f',W:pts.map(p=>this.w(p)),fill,layer,stroke,width,dash,n:normal});return this}
 custom(anchor,draw,layer=0,shadow=null){this.parts.push({t:'c',W:[this.w(anchor)],draw,layer,sh:shadow});return this}
 _normal(n){const nx=n[0]*this.c-n[1]*this.s,ny=n[0]*this.s+n[1]*this.c,c=this.cam;return[c.c*nx-c.s*ny,c.s*nx+c.c*ny,n[2]]}
 paint(g){
  const cam=this.cam,P=p=>cam.p(p[0],p[1],p[2]);
  const list=this.parts.map(q=>({q,d:this._depth(q.W)})).sort((a,b)=>a.q.layer-b.q.layer||a.d-b.d);
  for(const{q}of list){
   if(q.t=='s'){const W=q.W,m=q.mat,cen=[0,1,2].map(i=>W.reduce((a,p)=>a+p[i],0)/W.length);
    for(const f of q.faces){
     let nx=0,ny=0,nz=0;f.forEach((i,j)=>{const a=W[i],b=W[f[(j+1)%f.length]];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])});
     const l=Math.hypot(nx,ny,nz);if(l<1e-9)continue;nx/=l;ny/=l;nz/=l;
     if(nx*(W[f[0]][0]-cen[0])+ny*(W[f[0]][1]-cen[1])+nz*(W[f[0]][2]-cen[2])<0){nx=-nx;ny=-ny;nz=-nz}
     const rx=cam.c*nx-cam.s*ny,ry=cam.s*nx+cam.c*ny;if(ry*cam.CE+nz*cam.SE<=1e-4)continue;
     let col=rx>0?mix(m.front,m.side,clamp(rx*1.6)):mix(m.front,m.top,clamp(-rx*.6));
     const up=clamp(nz);col=up>.95?m.top:mix(col,m.top,up*up*.8);
     polyPath(g,f.map(i=>P(W[i])));g.fillStyle=col;g.fill();g.strokeStyle=up>.95&&q.edge!==false&&m===MAT.white?'rgba(255,255,255,.9)':col;g.lineWidth=up>.95&&m===MAT.white?1.6:.8;g.lineJoin='round';g.stroke()}
   }else if(q.t=='b'){g.strokeStyle=q.color;g.lineCap='round';g.lineWidth=Math.max(1,q.width*cam.k);polyPath(g,q.W.map(P),false);g.stroke()}
   else if(q.t=='f'){if(q.n){const[,ry,nz]=this._normal(q.n);if(ry*cam.CE+nz*cam.SE<=1e-4)continue}
    polyPath(g,q.W.map(P));if(q.fill){g.fillStyle=q.fill;g.fill()}if(q.stroke){g.strokeStyle=q.stroke;g.lineWidth=q.width;g.lineJoin='round';if(q.dash)g.setLineDash(q.dash);g.stroke();g.setLineDash([])}}
   else q.draw(g,cam,q.W[0]);
  }
 }
 cast(g,cam,floor){
  g.fillStyle=g.strokeStyle='#000';
  for(const q of this.parts){
   if(q.t=='s'){const h=hull(q.W.map(p=>cam.sh(p[0],p[1],p[2],floor)));polyPath(g,h);g.fill()}
   else if(q.t=='b'&&q.shadow){g.lineCap='round';g.lineWidth=Math.max(1,q.width*cam.k);polyPath(g,q.W.map(p=>cam.sh(p[0],p[1],p[2],floor)),false);g.stroke()}
   else if(q.t=='c'&&q.sh)q.sh(g,cam,q.W[0],floor);
  }
 }
 /* put the finished object in the scene */
 add(extra={}){
  const b=this.b,pts=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]].map(p=>this.w([p[0],p[1],0]).slice(0,2));
  let cx=0,cy=0;for(const p of pts){cx+=p[0]/4;cy+=p[1]/4}
  const h={pts,x:cx,y:cy,z0:this.z,z1:this.z+b[4]*this.k,d:this.key!=null?this.key:this.cam.depth(cx,cy),on:this.on,model:this,...extra};
  this.S.solids.push(h);return h;
 }
}
const model=(S,o)=>new Model(S,o);
const legs4=(M,w,d,z,t,mat)=>{for(const a of[-1,1])for(const b of[-1,1])M.box(a*w/2-t/2,a*w/2+t/2,b*d/2-t/2,b*d/2+t/2,0,z,mat,0,{edge:false})};

/* desk. turn = heading of the person using it. Returns {seat:[x,y]} : put that person there, dir = turn */
function desk(S,{w=1.3,d=.66,h=.74,screen=false,mat='white',...o}){
 const M=model(S,o);legs4(M,w-.12,d-.12,h-.05,.07,'mid');M.box(-w/2,w/2,-d/2,d/2,h-.05,h,mat,1);
 if(screen){M.box(-.05,.05,.17,.22,h,h+.12,'ink',2);M.box(-.3,.3,.18,.22,h+.1,h+.46,'ink',3);
  M.face([[-.27,.179,h+.13],[.27,.179,h+.13],[.27,.179,h+.43],[-.27,.179,h+.43]],'#3fa39e',4,{normal:[0,-1,0]})}
 const hd=M.add(),q=M.w([0,-.62,0]);hd.seat=[q[0],q[1]];return hd;
}
/* industrial robot arm reaching toward its turn direction. a1: lean of the upper arm from vertical, a2: of the forearm (radians) */
function robotArm(S,{a1=.5,a2=1.9,grip=.5,mat='mid',...o}){
 const M=model(S,o),J0=[0,.62],J1=[J0[0]+Math.sin(a1)*1.05,J0[1]+Math.cos(a1)*1.05],J2=[J1[0]+Math.sin(a2)*.9,J1[1]+Math.cos(a2)*.9];
 M.cyl(0,0,.34,0,.16,'ink',0);M.cyl(0,0,.22,.16,.5,mat,1);
 M.link(0,J0,J1,.19,.14,.24,mat,2);M.disc('x',0,J0[0],J0[1],.17,.34,'ink',3);
 M.link(.17,J1,J2,.13,.08,.16,mat,4);M.disc('x',.1,J1[0],J1[1],.12,.36,'ink',5);
 const dx=Math.sin(a2),dz=Math.cos(a2);M.disc('x',.17,J2[0],J2[1],.09,.22,'ink',6);
 for(const s of[-1,1]){const o2=s*(.05+grip*.11),m=[J2[0]+dx*.16+dz*o2,J2[1]+dz*.16-dx*o2],e=[J2[0]+dx*.32+dz*o2*.6,J2[1]+dz*.32-dx*o2*.6];
  M.link(.17,J2,m,.04,.035,.09,'ink',7);M.link(.17,m,e,.035,.025,.09,'ink',7)}
 const h=M.add();const t=M.w([.17,J2[0]+dx*.3,J2[1]+dz*.3]);h.tip=t;return h;
}
/* a chip lying on the floor, with traces (world polylines) running out of it. signal: seconds, moves the pulses */
function chip(S,{x=0,y=0,size=2.4,h=.22,turn=0,traces=[],signal=null,width=.07,on=null}){
 S.decal((g,cam)=>{
  for(const t of traces){groundPoly(g,cam,t,{stroke:INK,width:Math.max(1.5,width*cam.k),close:false,z:on?on.z1:0});
   const e=t[t.length-1];groundPoly(g,cam,circlePts(e[0],e[1],width*1.6,16),{fill:INK,z:on?on.z1:0})}
  if(signal!=null)traces.forEach((t,i)=>{const L=pathLength(t),q=pathAt(t,((signal*1.6+hash(i)*L)%L));groundPoly(g,cam,circlePts(q[0],q[1],width*1.3,12),{fill:PAPER,stroke:INK,width:2,z:on?on.z1:0})});
 });
 const M=model(S,{x,y,turn,on}),a=size/2;
 M.box(-a,a,-a,a,0,h,'ink',0);M.box(-a*.66,a*.66,-a*.66,a*.66,h,h+.07,'mid',1);
 for(let i=0;i<7;i++){const u=-a*.78+i*a*.26;for(const s of[-1,1]){M.box(u-a*.045,u+a*.045,s*a,s*a+s*a*.14,0,h*.5,'pale',s>0?2:-1);M.box(s*a,s*a+s*a*.14,u-a*.045,u+a*.045,0,h*.5,'pale',s>0?2:-1)}}
 return M.add();
}
/* factory hall with a saw-tooth roof and chimneys */
function factory(S,{w=6,d=4,h=1.6,teeth=4,rise=.8,chimneys=1,...o}){
 const M=model(S,o);M.box(-w/2,w/2,-d/2,d/2,0,h,'white',0);
 const t=w/teeth;
 for(let i=0;i<teeth;i++){const x=-w/2+i*t;M.extrude([[x,h],[x+t,h],[x,h+rise]],'y',-d/2,d/2,'pale',1+i*.001);
  M.face([[x+t*.04,d/2+.001,h+.06],[x+t*.04,d/2+.001,h+rise*.86],[x+t*.8,d/2+.001,h+.06]],'#47a8a3',2,{normal:[0,1,0]})}
 for(let i=0;i<chimneys;i++){const x=w/2-.5-i*.75;M.cyl(x,-d/2+.45,.22,h,h+rise+1.1,'mid',3);M.cyl(x,-d/2+.45,.25,h+rise+1.1,h+rise+1.25,'ink',4)}
 const n=Math.max(2,Math.round(w/1.3));
 for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n,door=i==1,z0=door?0:h*.35,z1=door?h*.68:h*.68,a=door?.34:.3;
  M.face([[x-a,d/2+.002,z0],[x+a,d/2+.002,z0],[x+a,d/2+.002,z1],[x-a,d/2+.002,z1]],door?'#0c6a6a':'#0e827f',2,{normal:[0,1,0]});
 }
 for(let i=0;i<Math.round(d/1.3);i++){const y=-d/2+(i+.5)*d/Math.round(d/1.3);M.face([[w/2+.002,y-.3,h*.35],[w/2+.002,y+.3,h*.35],[w/2+.002,y+.3,h*.68],[w/2+.002,y-.3,h*.68]],'#0d7574',2,{normal:[1,0,0]})}
 return M.add();
}
/* apartment block; floors may be fractional while it rises (6.5 = six floors and half of the seventh) */
function apartment(S,{w=2.6,d=2.2,floors=5,floorH=.75,bays=3,tank=true,mat='white',...o}){
 const M=model(S,o),full=Math.floor(floors+1e-6),top=floors*floorH;
 for(let f=0;f<Math.ceil(floors-1e-6);f++){const z=f*floorH,z1=Math.min(z+floorH,top),L=f*3;
  M.box(-w/2,w/2,-d/2,d/2,z,z1,mat,L);
  const wz0=z+floorH*.28,wz1=Math.min(z+floorH*.78,z1-.02);
  if(wz1>wz0+.05){
   for(let i=0;i<bays;i++){const u=-w/2+(i+.5)*w/bays,a=w/bays*.27;M.face([[u-a,d/2+.002,wz0],[u+a,d/2+.002,wz0],[u+a,d/2+.002,wz1],[u-a,d/2+.002,wz1]],hash(f*7+i)<.3?'#0c6a6a':'#0e827f',L+1,{normal:[0,1,0]})}
   const nb=Math.max(1,Math.round(bays*d/w));
   for(const s of[-1,1])for(let i=0;i<nb;i++){const v=-d/2+(i+.5)*d/nb,a=d/nb*.25;M.face([[s*(w/2+.002),v-a,wz0],[s*(w/2+.002),v+a,wz0],[s*(w/2+.002),v+a,wz1],[s*(w/2+.002),v-a,wz1]],'#0d7574',L+1,{normal:[s,0,0]})}}
  if(z1>z+floorH-.01)M.box(-w/2-.07,w/2+.07,-d/2-.07,d/2+.07,z1-.07,z1,'pale',L+2,{edge:false});
 }
 if(full>=floors-1e-6&&tank&&floors>=1){const L=full*3+1;M.box(-w/2+.15,-w/2+.85,-d/2+.15,-d/2+.8,top,top+.4,'mid',L);M.cyl(w/2-.45,-d/2+.45,.28,top,top+.5,'pale',L)}
 return M.add();
}
/* exactly `count` cartons stacked on a pallet */
function pallet(S,{count=8,cols=2,rows=2,box=[.46,.46,.34],base=true,mat='pale',...o}){
 const M=model(S,o),[bw,bd,bh]=box,W_=cols*bw,D=rows*bd,z0=base?.14:0;
 if(base){for(const u of[-1,0,1])M.box(u*(W_/2-.06)-.06,u*(W_/2-.06)+.06,-D/2-.04,D/2+.04,0,.09,'mid',-2);M.box(-W_/2-.05,W_/2+.05,-D/2-.05,D/2+.05,.09,.14,'mid',-1)}
 for(let i=0;i<count;i++){const c=i%cols,r=Math.floor(i/cols)%rows,l=Math.floor(i/(cols*rows)),x=-W_/2+c*bw,y=-D/2+r*bd,z=z0+l*bh,g=.018;
  M.box(x+g,x+bw-g,y+g,y+bd-g,z,z+bh-g,mat,l);
  M.face([[x+bw*.42,y+g,z+bh-g+.001],[x+bw*.58,y+g,z+bh-g+.001],[x+bw*.58,y+bd-g,z+bh-g+.001],[x+bw*.42,y+bd-g,z+bh-g+.001]],'#47a8a3',l+.5)}
 return M.add();
}
/* sheet of paper: flat at height z (0 = on the floor), with a title and grey text lines. turn = direction of the writing.
   title size is in screen pixels (26 or more). dashed: only an empty dashed outline (a missing document) */
function sheet(S,{x,y,z=0,w=1.6,d=2.1,turn=0,title=null,size=34,lines=5,dashed=false,color=DARK,on=null,alpha=1}){
 const c=Math.cos(turn),s=Math.sin(turn),P=(a,b)=>[x+a*c-b*s,y+a*s+b*c],Z=on?on.z1:z;
 const pts=[P(-w/2,-d/2),P(w/2,-d/2),P(w/2,d/2),P(-w/2,d/2)];
 const draw=(g,cam)=>{g.save();g.globalAlpha*=alpha;
  if(dashed)groundPoly(g,cam,pts,{stroke:color==DARK?'#0d7574':color,width:3,dash:[14,10],z:Z});
  else{groundPoly(g,cam,pts,{fill:PAPER,stroke:'#47a8a3',width:2,z:Z});
   const top=title?.34:.14;
   for(let i=0;i<lines;i++){const v=-d/2+d*top+i*d*(1-top-.08)/Math.max(1,lines),len=w*(i==lines-1?.45:.66+hash(i+x)*.16);
    groundPoly(g,cam,[P(-w/2+w*.1,v),P(-w/2+w*.1+len,v)],{stroke:'#86c1bd',width:Math.max(1.5,.05*cam.k),close:false,z:Z})}}
  if(title){const a=P(0,-d/2+d*.2);flat(g,cam,a[0],a[1],turn,g=>text(g,[[title,size,600,color]],0,0,{align:'center'}),Z)}
  g.restore()};
 if(Z<=.01&&!on)S.decal(draw);
 else S.item({x,y,z:Z,on,draw,shadow:(g,cam)=>{polyPath(g,pts.map(p=>cam.sh(p[0],p[1],Z)));g.fillStyle='#000';g.fill()}});
}
/* cycle rickshaw heading along its local +y (turn = face(dx,dy)). s: metres rolled (spins spokes).
   driver / passenger: person overrides such as {v:7,col:1}, or null */
function rickshaw(S,{s=0,driver={v:7,col:1},passenger=null,mat='ink',...o}){
 const M=model(S,o),R=.34;
 const wheel=(x,y,L)=>{M.disc('x',x,y,R,R,.07,'ink',L);
  M.custom([x,y,R],(g,cam)=>{const side=M._normal([1,0,0])[1]>0?1:-1,X=x+side*.04;g.strokeStyle='#86c1bd';g.lineWidth=Math.max(1,.018*cam.k*M.k);
   const P=(a,r)=>cam.p(...M.w([X,y+Math.cos(a)*r,R+Math.sin(a)*r]));
   polyPath(g,[...Array(24)].map((_,i)=>P(i/24*TAU,R*.72)));g.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/4-s/R;polyPath(g,[P(a,R*.72),P(a+Math.PI,R*.72)],false);g.stroke()}},L+.1)};
 wheel(-.48,-.42,0);wheel(.48,-.42,0);wheel(0,.95,0);
 M.bar([-.48,-.42,R],[.48,-.42,R],.05,INK,0,false);
 M.bar([0,-.42,R+.1],[0,.3,R],.06,INK,1);M.bar([0,.3,R],[0,.72,.95],.06,INK,1);M.bar([0,.95,R],[0,.72,.95],.05,INK,1);M.bar([0,.3,R],[0,.2,.82],.05,INK,1);
 M.bar([-.24,.68,1.02],[.24,.68,1.02],.045,INK,3);M.box(-.11,.11,.1,.34,.82,.9,'ink',2);
 M.box(-.46,.46,-.72,-.12,.62,.74,mat,2);M.box(-.46,.46,-.78,-.66,.74,1.2,mat,2);
 M.extrude([[-.84,1.2],[-.7,1.2],[-.45,1.95],[-.72,1.98],[-.86,1.72]],'x',-.48,.48,'mid',4);
 for(const x of[-.47,.47])M.bar([x,-.7,1.0],[x,-.55,1.9],.03,INK,4,false);
 const rider=(p,y,z,L)=>{const q=M.w([0,y,z]),P={pose:'sitchair',var:1,...p,x:q[0],y:q[1],dir:M.turn};
  M.custom([0,y,z+.8],(g,cam)=>{const[a,b]=cam.p(q[0],q[1],q[2]);figure(cam,P).body(g,a,b)},L,(g,cam,w,floor)=>{const[a,b]=cam.p(q[0],q[1],floor);figure(cam,P).shadow(g,a,b)})};
 if(passenger)rider(passenger,-.45,.26,3.5);
 if(driver)rider(driver,.2,.38,5);
 return M.add();
}
/* country boat along local y; shelter: the curved roof */
function boat(S,{shelter=true,oar=true,mat='ink',...o}){
 const M=model(S,o);
 const top=[[0,1.7],[.55,.8],[.55,-.8],[0,-1.7],[-.55,-.8],[-.55,.8]],low=top.map(p=>[p[0]*.55,p[1]*.78]);
 const n=top.length,V=[...low.map(p=>[p[0],p[1],0]),...top.map(p=>[p[0],p[1],.34])];
 M.solid(V,[[...Array(n).keys()],[...Array(n).keys()].map(i=>i+n),...[...Array(n).keys()].map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],mat,0);
 M.face([[0,1.38,.341],[.4,.68,.341],[.4,-.68,.341],[0,-1.38,.341],[-.4,-.68,.341],[-.4,.68,.341]],'#3fa39e',1);
 if(shelter)M.extrude([...Array(13)].map((_,i)=>{const a=i/12*Math.PI;return[Math.cos(a)*.46,.34+Math.sin(a)*.55]}),'y',-.75,.25,'mid',2);
 if(oar){M.bar([.2,-1.25,.75],[1.15,-1.9,0],.05,INK,3)}
 return M.add();
}
/* tree: trunk and a rounded crown */
function tree(S,{seed=1,...o}){
 const M=model(S,o),r=rng(seed+1);M.cyl(0,0,.12,0,1.1,'ink',0,10);
 const balls=[[0,0,1.75,.72],[-.42,.1,1.45,.48],[.45,.05,1.55,.5],[.05,-.25,2.2,.46]].map(([a,b,c,d])=>[a+r.range(-.1,.1),b,c+r.range(-.1,.1),d*r.range(.9,1.1)]);
 M._grow(balls.map(b=>[b[0],b[1],b[2]+b[3]]));
 M.custom([0,0,1.8],(g,cam)=>{
  const circ=balls.map(b=>({p:cam.p(...M.w(b)),r:b[3]*M.k*cam.k,d:cam.depth(...M.w(b))*cam.CE+b[2]*cam.SE})).sort((a,b)=>a.d-b.d);
  for(const c of circ){g.fillStyle='#0d7574';g.beginPath();g.arc(c.p[0],c.p[1],c.r,0,TAU);g.fill();
   g.save();g.clip();g.fillStyle='#0e827f';g.beginPath();g.arc(c.p[0]-c.r*.22,c.p[1]-c.r*.24,c.r*.9,0,TAU);g.fill();g.restore()}
 },1,(g,cam,w,floor)=>{for(const b of balls){const q=M.w(b),p=cam.sh(q[0],q[1],q[2],floor);g.beginPath();g.ellipse(p[0],p[1],b[3]*M.k*cam.k*1.15,b[3]*M.k*cam.k*.9,.5,0,TAU);g.fill()}});
 return M.add();
}
/* lattice power pylon, height h. wireAt: returns the world points of its six insulators */
function pylon(S,{h=7,color=INK,...o}){
 const M=model(S,o),base=h*.14,topw=h*.035;
 const leg=(a,b,z)=>{const u=z/h,w=lerp(base,topw,u);return[a*w,b*w,z]};
 const zs=[0,.22,.42,.6,.76,.9,1].map(u=>u*h);
 for(const a of[-1,1])for(const b of[-1,1])M.bar(leg(a,b,0),leg(a,b,h),h*.011,color,0);
 for(let i=0;i<zs.length-1;i++){const z0=zs[i],z1=zs[i+1];
  for(const s of[-1,1]){M.bar(leg(-1,s,z0),leg(1,s,z1),h*.005,color,0);M.bar(leg(1,s,z0),leg(-1,s,z1),h*.005,color,0,false);
   M.bar(leg(s,-1,z0),leg(s,1,z1),h*.005,color,0,false);M.bar(leg(-1,s,z1),leg(1,s,z1),h*.005,color,0);M.bar(leg(s,-1,z1),leg(s,1,z1),h*.005,color,0)}}
 const tips=[];
 for(const[u,l]of[[.62,.3],[.78,.26],[.94,.2]]){const z=u*h;for(const s of[-1,1]){const tip=[s*h*l,0,z];M.bar([0,0,z+h*.035],tip,h*.008,color,1);M.bar([0,0,z-h*.01],tip,h*.007,color,1);M.bar(tip,[tip[0],0,z-h*.045],h*.007,color,1);tips.push(M.w([tip[0],0,z-h*.05]))}}
 const hd=M.add();hd.wireAt=tips;return hd;
}
/* standing door frame; open 0..1 swings a panel (panel:false for a bare frame) */
function door(S,{w=1.1,h=2.2,open=0,panel=true,mat='ink',...o}){
 const M=model(S,o),t=.14;
 M.box(-w/2-t,-w/2,-t/2,t/2,0,h,mat,0);M.box(w/2,w/2+t,-t/2,t/2,0,h,mat,0);M.box(-w/2-t,w/2+t,-t/2,t/2,h,h+t,mat,1);
 if(panel){const a=open*1.9,c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[-w/2+u*c-v*s,u*s+v*c];
  M.extrude([p(0,-.03),p(w,-.03),p(w,.03),p(0,.03)],'z',0,h,'pale',open>.5?2:-1)}
 return M.add();
}
/* road barrier */
function barrier(S,{len=2.4,h=.9,...o}){
 const M=model(S,o);
 for(const x of[-len/2+.15,len/2-.15]){M.box(x-.06,x+.06,-.06,.06,0,h,'ink',0);M.box(x-.09,x+.09,-.3,.3,0,.08,'ink',-1)}
 const n=Math.round(len/.3);
 for(let i=0;i<n;i++)M.box(-len/2+i*len/n,-len/2+(i+1)*len/n,.06,.12,h-.24,h,i%2?'ink':'white',1,{edge:false});
 return M.add();
}
