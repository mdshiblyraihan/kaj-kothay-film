'use strict';
/* Part 9: why so afraid (9a-9f). The mood turns: the sun comes up at the end. */
(()=>{
const DOORS=[['বিয়ে',0],['সন্তান',.27],['পড়াশোনা',.5],['ব্যবসা',.75]];
const angDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

/* ---------- 9a: one person, a very long shadow ---------- */
shot({id:'9a',from:['p09s01'],to:['p09s01',1],draw(g,s){
 const u=inout(s.u),sun=[4.1+.8*u,1.95+.42*u];
 const base=camera({k:108,sx:470,sy:500,sun});
 const cam=base.zoom(1.05-.05*out(s.u),470,500);
 const S=scene(cam);
 const P={x:0,y:0,v:1,col:0,var:4,dir:-.35+sway(s.t,3,.06),pose:'wait'};
 S.person(P);
 S.item({x:0,y:0,draw:()=>{},shadow:(g,cam)=>{const[x,y]=cam.p(0,0,0);for(let i=0;i<=20;i++){const f=.9+i*.01;figure(cam.with({sun:[sun[0]*f,sun[1]*f]}),P).shadow(g,x,y)}}});
 S.render(g,{shadow:.24});S.checkHeights();
 // the words run beside the shadow, on the same ground
 const a=Math.atan2(1.95+.2,4.5),[X,Y]=cam.toWorld(735,470);
 flat(g,cam,X,Y,a,g=>{
  text(g,[['এত ভয়',150,150]],6,-262,{in:s.since('p09s01')+.2});
  text(g,[['কেন?',300,600,CORAL]],0,0,{in:s.since('p09s01',.85)});
 });
 credit(g);
}});

/* ---------- 9b: four painted doorways ---------- */
const DW=4.4,DD=3.8,PITCH=5.3;
function doors_cast(){
 const R=rng(91),people=[],nInk=[11,11,11,12],nRed=[14,14,14,13];
 DOORS.forEach((d,j)=>{
  const cx=(j-1.5)*PITCH;
  const put=(i,row0,red)=>{const row=row0+Math.floor(i/4),col=i%4;
   people.push({x:cx+(col-1.5)*1.02+(row%2)*.22-.11+R.range(-.1,.1),y:.85+row*1.02+(red?.22:0)+R.range(-.1,.1),door:j,red,...look(people.length,9),dir:Math.PI+R.range(-.28,.28),delay:R()})};
  for(let i=0;i<nInk[j];i++)put(i,0,false);
  for(let i=0;i<nRed[j];i++)put(i,3,true);
 });
 assertCount(people.length,100,'9b');assertCount(people.filter(p=>p.red).length,55,'9b coral');
 return people;
}
function doorway(g,cam,cx){
 const x0=cx-DW/2,x1=cx+DW/2,arch=[[x0,0]];
 for(let i=0;i<=20;i++){const a=Math.PI+i/20*Math.PI;arch.push([cx+Math.cos(a)*DW/2,-DD+DW/2*.62+Math.sin(a)*DW/2*.62])}
 arch.push([x1,0]);
 groundPoly(g,cam,arch,{fill:'#0c5a5f'});
 groundPoly(g,cam,arch,{stroke:INK,width:9,close:false});
 // threshold and the leaf swung open to one side
 groundPoly(g,cam,[[x0-.3,0],[x1+.3,0]],{stroke:INK,width:9,close:false});
 groundPoly(g,cam,[[x0,0],[x0-.55,.55],[x0-.55,-DD+1.9],[x0,-DD+1.36]],{fill:'#9cc9c6'});
 const[kx,ky]=cam.p(x0-.4,-1.0,0);g.fillStyle=DARK;g.beginPath();g.ellipse(kx,ky,6,5,0,0,TAU);g.fill();
}
/* the doors after the others have gone through: the 55 who held back, in gold */
shot({id:'9b',from:['p09s04'],to:['p09s04',1],draw(g,s){
 const cast=s.once('cast',doors_cast);
 const cam=camera({k:57,yaw:-17*DEG,sx:1108,sy:606}).zoom(.985+.035*inout(s.u),1100,600);
 const S=scene(cam);
 S.decal((g,cam)=>{DOORS.forEach((d,j)=>doorway(g,cam,(j-1.5)*PITCH))});
 cast.forEach((p,i)=>{
  if(!p.red)S.person({...p,y:p.y-6.85,red:false,dir:Math.PI+sway(s.t,i,.14)});
  else S.person({...p,dir:p.dir+sway(s.t,i,.16),pose:i%5==0?'wait':i%7==3?'phone':'stand'});
 });
 S.render(g);S.checkHeights();
 DOORS.forEach(([word,f],j)=>{
  flat(g,cam,(j-1.5)*PITCH,-1.15,0,g=>text(g,[[word,word.length>6?56:76,600]],0,0,{align:'center',in:s.since('p09s04',f)+.04}));
 });
 text(g,[['যা যা পিছিয়ে গেল',104,200]],100,232,{in:s.t+.2});
 source(g,'Deloitte ২০২৬, ৪৪ দেশ',{pill:true});credit(g,{pill:true});
}});

/* ---------- the phone ---------- */
const PW=15.6,PD=7.8,PH=.8;
function roundRect(x0,y0,x1,y1,r){
 const o=[];for(const[cx,cy,a0]of[[x1-r,y0+r,-Math.PI/2],[x1-r,y1-r,0],[x0+r,y1-r,Math.PI/2],[x0+r,y0+r,Math.PI]])
  for(let i=0;i<=8;i++){const a=a0+i/8*Math.PI/2;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
 return o;
}
/* toy car, nose to +X */
function car(S,{x,y,z,on,alpha}){
 S.item({x,y,z,on,shadow:(g,cam)=>shadowPrism(g,cam,roundRect(x-1.6,y-.75,x+1.6,y+.75,.5),z+.15,z+1.2,z),
  draw:(g,cam)=>{g.save();g.globalAlpha=alpha;
   const wheel=(wx,wy)=>{const n=20,ring=(yy,r)=>[...Array(n)].map((_,i)=>cam.p(x+wx+Math.cos(i/n*TAU)*r,y+yy,z+.36+Math.sin(i/n*TAU)*r));
    g.fillStyle='#022023';polyPath(g,hull([...ring(wy-.14,.36),...ring(wy+.14,.36)]));g.fill();
    g.fillStyle='#3fa39e';polyPath(g,ring(wy+.15,.17));g.fill()};
   wheel(-1.0,-.66);wheel(1.05,-.66);
   drawPrism(g,cam,roundRect(x-1.7,y-.72,x+1.7,y+.72,.45),z+.36,z+.86,'ink',{edge:'rgba(255,255,255,.35)'});
   drawPrism(g,cam,roundRect(x-.95,y-.64,x+.6,y+.64,.3),z+.86,z+1.38,{top:'#0d7574',front:'#cde3e0',side:'#73b9b5'},{edge:false});
   drawPrism(g,cam,roundRect(x-.85,y-.66,x+.45,y+.66,.3),z+1.38,z+1.46,'ink',{edge:false});
   wheel(-1.0,.72);wheel(1.05,.72);g.restore()}});
}
function trophy(S,{x,y,z,on,alpha}){
 S.item({x,y,z,on,shadow:(g,cam)=>{shadowPrism(g,cam,circlePts(x,y,.7),z,z+1.25,z)},
  draw:(g,cam)=>{g.save();g.globalAlpha=alpha;
   drawPrism(g,cam,rect(x,y,1.3,1.0),z,z+.3,'ink',{edge:'rgba(255,255,255,.35)'});
   drawPrism(g,cam,circlePts(x,y,.45),z+.3,z+.55,'mid',{edge:false});
   drawPrism(g,cam,circlePts(x,y,.15),z+.55,z+1.25,'mid',{edge:false});
   const prof=[[1.2,.16],[1.4,.46],[1.65,.66],[2.0,.78],[2.45,.84]];
   const pt=(r,zz,i)=>cam.p(x+Math.cos(i/36*TAU)*r,y+Math.sin(i/36*TAU)*r,z+zz);
   const handle=side=>{g.strokeStyle='#063b3f';g.lineWidth=.14*cam.k;g.lineCap='round';g.beginPath();
    const a=cam.p(x+side*.8,y,z+2.3),b=cam.p(x+side*1.35,y,z+2.25),c=cam.p(x+side*1.25,y,z+1.6),d=cam.p(x+side*.6,y,z+1.55);
    g.moveTo(...a);g.bezierCurveTo(...b,...c,...d);g.stroke()};
   handle(-1);handle(1);
   const body=hull(prof.flatMap(([zz,r])=>[...Array(36)].map((_,i)=>pt(r,zz,i))));
   const[lx]=cam.p(x-.85,y,z+2),[rx]=cam.p(x+.85,y,z+2);
   const lg=g.createLinearGradient(lx,0,rx,0);lg.addColorStop(0,'#0d7574');lg.addColorStop(.45,'#08494e');lg.addColorStop(1,'#022428');
   g.fillStyle=lg;polyPath(g,body);g.fill();
   g.fillStyle='#0e827f';polyPath(g,[...Array(36)].map((_,i)=>pt(.84,2.45,i)));g.fill();
   g.fillStyle='#022428';polyPath(g,[...Array(36)].map((_,i)=>pt(.68,2.45,i)));g.fill();
   g.restore()}});
}
/* airliner flying to -X above the screen; height above z */
function plane(S,{x,y,z,h,on,alpha}){
 const A=z+h;
 const wing=[[-.35,0],[.75,-2.0],[1.15,-2.0],[.75,0],[1.15,2.0],[.75,2.0]];
 const tail=[[1.55,0],[2.15,-.85],[2.45,-.85],[2.25,0],[2.45,.85],[2.15,.85]];
 const W2=(p,zz)=>p.map(([a,b])=>[x+a,y+b,zz]);
 const body=(g,f,w)=>{g.lineCap='round';g.lineWidth=w;g.beginPath();g.moveTo(...f(x-2.1,y,A));g.lineTo(...f(x+2.2,y,A));g.stroke()};
 S.item({x,y,z,on,key:1e3,
  shadow:(g,cam)=>{const f=(a,b,c)=>cam.sh(a,b,c,z);g.fillStyle=g.strokeStyle='#000';for(const p of[wing,tail]){polyPath(g,W2(p,A).map(q=>f(...q)));g.fill()}body(g,f,.5*cam.k)},
  draw:(g,cam)=>{g.save();g.globalAlpha=alpha;const f=(a,b,c)=>cam.p(a,b,c);
   const flatP=(p,col)=>{polyPath(g,W2(p,A).map(q=>f(...q)));g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=.1*cam.k;g.lineJoin='round';g.stroke()};
   flatP(wing,'#0c6a6a');flatP(tail,'#0c6a6a');
   g.strokeStyle='#022428';body(g,f,.55*cam.k);
   g.strokeStyle='#0c6a6a';body(g,(a,b,c)=>f(a,b,c+.09),.32*cam.k);
   polyPath(g,[f(x+1.5,y,A+.1),f(x+2.2,y,A+1.0),f(x+2.5,y,A+1.0),f(x+2.3,y,A+.1)]);g.fillStyle='#022428';g.fill();
   g.strokeStyle=PAPER;g.lineWidth=.1*cam.k;g.lineCap='round';g.beginPath();g.moveTo(...f(x-2.05,y,A+.16));g.lineTo(...f(x-1.75,y,A+.18));g.stroke();
   g.restore()}});
}

/* ---------- 9c: everybody is a success on the phone ---------- */
function phone_crowd(){
 const R=rng(93),o=[];
 const put=(x,y,row)=>{o.push({x:x+R.range(-.12,.12),y:y+R.range(-.08,.08),dir:face(-x*.35+R.range(-.4,.4),-y),...look(o.length,31),row,pose:row?(o.length%3==0?'phone':'stand'):'push'})};
 for(let x=-6.6;x<=6.7;x+=1.32)put(x,PD/2+.5,0);              // near edge
 for(let x=-6.0;x<=6.2;x+=2.05)put(x+.3,PD/2+2.0,1);
 for(const side of[-1,1])for(let y=-2.6;y<=2.6;y+=1.35)put(side*(PW/2+.5),y,0);
 for(const side of[-1,1])for(let y=-1.8;y<=3.4;y+=2.1)put(side*(PW/2+1.9),y,1);
 return o;
}
shot({id:'9c',from:['p09s05'],to:['p09s06',1],draw(g,s){
 const crowd=s.once('c',phone_crowd);
 const cam=camera({k:61,yaw:19*DEG,sx:930,sy:710}).zoom(.97+.05*inout(s.u),960,640);
 const S=scene(cam);
 const lit=span(s.t,s.cue('p09s05',.6),s.cue('p09s05',.6)+.35);
 const ph=S.box({pts:roundRect(-PW/2,-PD/2,PW/2,PD/2,1.3),h:PH,mat:'ink',top:(g,cam,z)=>{
  groundPoly(g,cam,roundRect(-PW/2+.35,-PD/2+.35,PW/2-.35,PD/2-.35,1.0),{fill:mix('#022124','#e2eeed',lit),z});
  groundPoly(g,cam,roundRect(-PW/2+.55,-.85,-PW/2+.95,.85,.2),{fill:'#022428',z});
  if(lit>0)groundPoly(g,cam,roundRect(-2.6,PD/2-.85,2.6,PD/2-.65,.1),{fill:'#47a8a3',z,alpha:lit});
 }});
 if(lit>0){
  const drive=out(s.since('p09s06',.25)/1.6);
  car(S,{x:-4.0+drive*.7-.7,y:.7,z:PH,on:ph,alpha:lit});
  trophy(S,{x:-.3,y:-.5,z:PH,on:ph,alpha:lit});
  plane(S,{x:5.9-s.t*.18,y:-.2,z:PH,h:1.6,on:ph,alpha:lit});
 }
 crowd.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i,.07)}));
 S.render(g);S.checkHeights();
 flat(g,cam,-PW/2+.3,-PD/2-2.0,0,g=>{
  text(g,[['ফোনে',100,150]],4,-184,{in:s.since('p09s05',.1)+.05});
  text(g,[['সবাই ',190,600],['সফল',190,600,CORAL]],0,0,{in:s.since('p09s06')});
 });
 credit(g,{pill:true});
}});

/* ---------- 9d: lift it: what is underneath ---------- */
const HX=-7.8;
function flatIcons(g,P){ // simple silhouettes printed on the raised screen, (u,v) in phone metres
 const poly=(pts,col)=>{polyPath(g,pts.map(p=>P(p[0],p[1])));g.fillStyle=col;g.fill()};
 const circ=(u,v,r,col)=>poly([...Array(24)].map((_,i)=>[u+Math.cos(i/24*TAU)*r,v+Math.sin(i/24*TAU)*r]),col);
 poly([[2.1,.9],[2.1,.0],[3.0,-.2],[3.6,-1.1],[5.0,-1.1],[5.6,-.2],[6.3,.0],[6.3,.9]],'#08494e');
 circ(3.0,.95,.5,'#022428');circ(5.4,.95,.5,'#022428');
 for(const d of[-1,1])poly([[8.6+d*.95,-1.55],[8.6+d*1.55,-1.5],[8.6+d*1.45,-.85],[8.6+d*.7,-.5],[8.6+d*.75,-.8],[8.6+d*1.2,-1.0],[8.6+d*1.25,-1.3],[8.6+d*.95,-1.3]],'#08494e');
 poly([[7.6,-1.7],[9.6,-1.7],[9.4,-.6],[8.9,0],[8.75,.7],[9.3,1.0],[9.3,1.35],[7.9,1.35],[7.9,1.0],[8.45,.7],[8.3,0],[7.8,-.6]],'#08494e');
 poly([[10.9,0],[11.3,-.25],[12.3,-.25],[13.0,-1.6],[13.5,-1.6],[13.1,-.25],[13.9,-.25],[14.3,-.8],[14.6,-.8],[14.4,0],[14.6,.8],[14.3,.8],[13.9,.25],[13.1,.25],[13.5,1.6],[13.0,1.6],[12.3,.25],[11.3,.25]],'#08494e');
}
function lid(S,th){
 const c=Math.cos(th),sn=Math.sin(th),T=.45,base=.04;
 const P3=(u,v,t=T)=>[HX+u*c-t*sn,v,base+u*sn+t*c];
 S.item({x:0,y:0,key:1e4,last:true,
  shadow:(g,cam)=>{g.save();polyPath(g,roundRect(HX,-PD/2,HX+PW,PD/2,1.3).map(p=>cam.p(...p)));g.clip();g.fillStyle='#000';polyPath(g,roundRect(0,-PD/2,PW,PD/2,1.3).map(([u,v])=>cam.sh(...P3(u,v,0))));g.fill();g.restore()},
  draw:(g,cam)=>{
   const out2=roundRect(0,-PD/2,PW,PD/2,1.3),pr=(u,v,t)=>cam.p(...P3(u,v,t));
   g.fillStyle='#022124';polyPath(g,hull([...out2.map(([u,v])=>pr(u,v,0)),...out2.map(([u,v])=>pr(u,v,T))]));g.fill();
   polyPath(g,out2.map(([u,v])=>pr(u,v,T)));g.fillStyle='#0d7574';g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.stroke();
   polyPath(g,roundRect(.35,-PD/2+.35,PW-.35,PD/2-.35,1.0).map(([u,v])=>pr(u,v,T)));g.fillStyle='#e2eeed';g.fill();
   flatIcons(g,(u,v)=>pr(u,v,T));
   polyPath(g,roundRect(.55,-.85,.95,.85,.2).map(([u,v])=>pr(u,v,T)));g.fillStyle='#022428';g.fill();
  }});
}
shot({id:'9d',from:['p09s07'],to:['p09s09',1],draw(g,s){
 const cam=camera({k:66,yaw:-8*DEG,sx:860,sy:700}).zoom(.97+.04*inout(s.u),960,700);
 const th=36*DEG*inout((s.since('p09s07')-.05)/1.7)+4*DEG*inout(s.u);
 const S=scene(cam);
 S.decal((g,cam)=>{groundPoly(g,cam,roundRect(HX,-PD/2,HX+PW,PD/2,1.3),{fill:'#0a5055',alpha:.2});
  groundPoly(g,cam,roundRect(HX,-PD/2,HX+PW,PD/2,1.3),{stroke:'#47a8a3',width:3})});
 // debt: an iron weight
 S.box({x:-1.9,y:2.5,w:2.2,d:1.5,h:1.05,mat:'pale'});
 S.box({x:-1.9,y:2.5,w:1.5,d:1.05,h:.5,z0:1.05,mat:'white'});
 // the family's money: stacks of coins
 [[1.45,2.1,9],[2.6,2.4,6],[1.9,3.25,4]].forEach(([x,y,n])=>{for(let i=0;i<n;i++)S.cylinder({x:x+(hash(i*3+x)-.5)*.08,y,r:.55,h:.16,z0:i*.19,mat:'white',edge:'#0e827f',key:cam.depth(x,y)+i*1e-4,noShadow:i<n-1})});
 // the failed years: blocks that fell over
 [[5.3,2.3,-.2,0],[6.5,2.6,.35,0],[5.85,2.4,.15,.62]].forEach(([x,y,r,z],i)=>S.box({x:x+.2,y,w:1.25,d:1.0,h:.6,z0:z,rot:r,mat:z?'white':'pale',key:cam.depth(x,y)+(z?1:0)}));
 lid(S,th);
 S.render(g);
 [['ঋণ',-2.2,.5,'p09s07'],['বাবার পুঁজি',1.8,.5,'p09s08'],['ব্যর্থ বছর',6.45,.4,'p09s09']].forEach(([w,x,f,id])=>{
  flat(g,cam,x,PD/2+1.3,0,g=>text(g,[[w,62,600]],0,0,{align:'center',in:s.since(id,f)}));
 });
 text(g,[['যা দেখা যায় না',112,200]],100,196,{in:s.since('p09s07',0)+.1});
 credit(g);
}});

/* ---------- 9e: everyone on a path of their own ---------- */
const TRAILS=[ // screen y at x=0, x where the walker is at the start, wiggle phase
 [322,600,0],[438,1130,2.2],[554,1520,4.1],[670,760,1.3],[786,1420,5.2],[902,520,3.0],[1018,900,.6],[1134,720,2.6]];
function trails_layout(cam){
 return TRAILS.map(([y0,head,ph],i)=>{
  const pts=[];for(let x=-160;x<=2200;x+=40)pts.push(cam.toWorld(x,y0-x*.2+Math.sin(x*.0058+ph)*26+Math.sin(x*.0137+ph*2)*9));
  let d=0,at=0;for(let j=1;j<pts.length;j++){const q=cam.p(...pts[j-1],0)[0];if(q<head)at=d;d+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1])}
  return{pts,at,v:[9,2,13,6,1,11,5,3][i],col:i%3,speed:.8+hash(i+4)*.45};
 });
}
function trailUpTo(pts,d){const o=[pts[0]];for(let j=1;j<pts.length;j++){const l=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);if(d<=l){o.push([lerp(pts[j-1][0],pts[j][0],d/l),lerp(pts[j-1][1],pts[j][1],d/l)]);break}o.push(pts[j]);d-=l}return o}
shot({id:'9e',from:['p09s10'],to:['p09s10',1],draw(g,s){
 const base=camera({k:66,sun:[1.25,.62]});
 const T=s.once('t',()=>trails_layout(base));
 const cam=base.pan(-26*inout(s.u),6*inout(s.u));
 const S=scene(cam);
 const who=T.map(t=>{const d=t.at+t.speed*s.t,q=pathAt(t.pts,d);return{...t,d,x:q[0],y:q[1],dir:q[2],s:d}});
 assertCount(who.length,8,'9e');
 S.decal((g,cam)=>{for(const w of who){
  const line=trailUpTo(w.pts,w.d);
  groundPoly(g,cam,line,{stroke:PAPER,width:42,close:false});
  for(let d=w.d-.45,i=0;d>0;d-=.55,i++){const q=pathAt(w.pts,d),side=(Math.floor(w.d/.55)-i)%2?1:-1;
   const nx=Math.cos(q[2]),ny=Math.sin(q[2]),[px,py]=cam.p(q[0]+nx*.11*side,q[1]+ny*.11*side);
   const fx=-Math.sin(q[2]),fy=Math.cos(q[2]);
   g.fillStyle='#5aa9a5';g.beginPath();g.ellipse(px,py,9,4.6,Math.atan2(fy*cam.SE,fx),0,TAU);g.fill()}
 }});
 who.forEach(w=>S.person({x:w.x,y:w.y,dir:w.dir,s:w.s,v:w.v,col:w.col}));
 S.render(g);S.checkHeights();
 text(g,[['নিজের পথ',108,150]],1822,668,{align:'right',in:s.since('p09s10')+.15});
 text(g,[['হার না',236,600,CORAL]],1824,912,{align:'right',in:s.since('p09s10',.55)});
 credit(g);
}});

/* ---------- 9f: the sun comes up ---------- */
const LIGHT=face(-1,-.72);
const SUN0=[1.7,.8];
function dawn_cast(){
 const R=rng(96);
 const base=camera({k:66,sun:SUN0});
 const[wx,wy]=base.toWorld(960,540),a0=base.p(wx,wy,0),a1=base.sh(wx,wy,1.75),tip=[a1[0]-a0[0],a1[1]-a0[1]];   // the longest shadow, in px
 const WORDS=[[430,390,1490,585],[455,645,1465,745]];
 // body (with the step it may take) and shadow, each kept 50 px off both lines of words
 const hits=(x0,y0,x1,y1)=>WORDS.some(([a,b,c,d])=>x1>a-50&&x0<c+50&&y1>b-50&&y0<d+50);
 const clear=(x,y)=>{if(hits(x-58,y-106,x+22,y+10))return false;
  for(let i=0;i<=12;i++){const px=x+tip[0]*i/12,py=y+tip[1]*i/12;if(hits(px-48,py-24,px+14,py+10))return false}return true};
 const pts=loose(100,[40,150,1890,1060],84,{seed:12,squash:1.3,keep:(x,y)=>clear(x,y)&&!(x>1490&&y>985)&&!(x<440&&y>985)});
 const all=pts.map(([sx,sy],i)=>{const[x,y]=base.toWorld(sx,sy);return{x,y,...look(i,17),dir:R.range(-.95,.95),late:R(),order:R(),turn:false}});
 // more than half turn; those with room ahead also take a step
 all.slice().sort((a,b)=>a.order-b.order).slice(0,58).forEach(p=>p.turn=true);
 const step=[-.5,-.36];
 for(const p of all)if(p.turn){const q=[p.x+step[0],p.y+step[1]];p.step=all.every(o=>o==p||Math.hypot(o.x-q[0],o.y-q[1])>1.05&&Math.hypot(o.x+step[0]-q[0],o.y+step[1]-q[1])>.8)?q:null}
 assertCount(all.length,100,'9f');assert(all.filter(p=>p.turn).length>50,'9f more than half');
 return all;
}
shot({id:'9f',from:['p09s11'],to:['p09s11',1],draw(g,s){
 const cast=s.once('c',dawn_cast);
 const rise=inout(prog(s.t,.3,s.cue('p09s11',1)));
 const sun=[lerp(SUN0[0],.85,rise),lerp(SUN0[1],.42,rise)];
 const cam=camera({k:66,sun}).zoom(1.035-.035*inout(s.u),960,540);
 // the ground gets brighter from the side the sun is on
 const lg=g.createLinearGradient(0,0,1500,1080);lg.addColorStop(0,`rgba(15,138,134,${.75*rise})`);lg.addColorStop(1,`rgba(15,138,134,${.05*rise})`);
 g.fillStyle=lg;g.fillRect(0,0,W,H);
 const S=scene(cam);
 const t0=s.cue('p09s11',.36);
 cast.forEach((p,i)=>{
  let dir=p.dir+sway(s.t,i,.08),pose=i%6==1?'wait':'stand',extra={x:p.x,y:p.y};
  if(p.turn){
   const a=t0+p.late*3.6,u=inout((s.t-a)/.8);
   dir=p.dir+angDiff(p.dir,LIGHT)*u+sway(s.t,i,.05);
   if(u>0)pose='stand';
   if(p.step&&s.t>a+.6){const w=walk([[p.x,p.y],p.step],s.t,a+.6,a+1.5,{startFace:LIGHT,face:LIGHT});extra=w;dir=w.s!=null?LIGHT:dir}
  }
  S.person({...p,pose,...extra,dir});
 });
 S.render(g,{shadow:.2});S.checkHeights();
 text(g,[['অর্ধেকের বেশি',176,600,CORAL]],960,566,{align:'center',in:s.since('p09s11',.08)});
 text(g,[['সামনে ভালো দিন আশা করেন',90,200]],960,724,{align:'center',in:s.since('p09s11',.52)});
 source(g,'Deloitte ২০২৬, ৪৪ দেশ',{pill:true});credit(g,{pill:true});
}});
})();
