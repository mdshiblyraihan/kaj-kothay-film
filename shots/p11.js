'use strict';
/* Part 11: the close (11a-11e). Calm hope; coral is rare. */
(()=>{
/* ---------- 11a: the road is narrow, rising, broken ---------- */
const ROAD={L:3.3,GAP:.9,W:1.75,N:6};
const segX=i=>(i-(ROAD.N-1)/2)*(ROAD.L+ROAD.GAP);
const segH=i=>.3+i*.42;
shot({id:'11a',from:['p11s01'],to:['p11s02',1],draw(g,s){
 const cam=camera({k:73,yaw:-27*DEG,sx:850,sy:522}).zoom(1.04-.04*inout(s.u),850,522);
 const S=scene(cam);
 const seg=[...Array(ROAD.N)].map((_,i)=>S.box({x:segX(i),y:0,w:ROAD.L,d:ROAD.W,h:segH(i),mat:'white',
  top:(g,cam,z)=>groundPoly(g,cam,[[segX(i)-ROAD.L/2+.25,0],[segX(i)+ROAD.L/2-.25,0]],{stroke:'#a9bac1',width:4,dash:[18,16],close:false,z})}));
 const s2=f=>s.cue('p11s02',f);
 // [segment, from, to, across, start, seconds, look]
 [[0,-1.3,-.35,.15,0,2.2,3],[0,.15,1.25,-.3,.3,2.0,0],[1,-1.2,.0,.3,0,1.9,6],[1,.45,1.25,-.15,s2(.35),.9,1],
  [2,-.8,.55,.1,.6,2.2,11],[3,-1.25,-.05,-.25,0,2.6,8],[3,.35,1.2,.25,s2(.6),1.0,2],[4,-.6,.7,0,.8,2.6,13],[5,-1.1,-.1,.1,s2(.1),2.4,9]]
 .forEach(([i,a,b,y,t0,dur,v],j)=>{
  const w=walk([[segX(i)+a,y],[segX(i)+b,y]],s.t,t0,t0+dur,{startFace:face(1,.1),face:face(1,j%3==0?.9:-.1)});
  S.person({...w,v,col:[0,1,0,2,1][j%5],on:seg[i]});
 });
 S.render(g);S.checkHeights();
 // a piece breaks off an edge and drops into the gap
 const f=s.since('p11s02',.85)/.55;
 if(f>0&&f<1.25){for(let i=0;i<9;i++){const x=segX(3)+ROAD.L/2+.08+hash(i)*.3,y=ROAD.W/2-.05-hash(i+3)*.5,z=Math.max(0,segH(3)*(1-inQ(f*(.85+hash(i+5)*.3))));
   drawPrism(g,cam,rect(x,y,.14+hash(i+9)*.14,.12+hash(i+2)*.12,hash(i)*3),z,z+.1,'pale',{edge:false})}}
 const[X,Y]=cam.toWorld(1105,1018);
 flat(g,cam,X,Y,0,g=>{
  text(g,[['পথটা',118,200]],6,-262,{in:s.since('p11s01')+.15});
  text(g,[['কঠিন',236,600,CORAL]],0,0,{in:s.since('p11s02',.12)});
 });
 credit(g);
}});

/* ---------- 11b: look around ---------- */
function pot(S,x,y,{z=0,scale=1,on=null}={}){
 const M=model(S,{x,y,z,on,scale});
 M.custom([0,0,.2],(g,cam,w)=>{const k=cam.k*scale,[px,py]=cam.p(w[0],w[1],w[2]);
  g.fillStyle='#3f5864';g.beginPath();g.ellipse(px,py,.23*k,.2*k,0,0,TAU);g.fill();
  g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.ellipse(px-.08*k,py-.06*k,.07*k,.05*k,-.5,0,TAU);g.fill();
  g.fillStyle='#3f5864';g.fillRect(px-.085*k,py-.27*k,.17*k,.11*k);
  g.fillStyle='#637983';g.beginPath();g.ellipse(px,py-.27*k,.14*k,.07*k,0,0,TAU);g.fill();
  g.fillStyle='#10222b';g.beginPath();g.ellipse(px,py-.27*k,.085*k,.042*k,0,0,TAU);g.fill()},0,
  (g,cam,w,floor)=>{const[px,py]=cam.sh(w[0],w[1],w[2],floor),k=cam.k*scale;g.beginPath();g.ellipse(px,py,.26*k,.18*k,.4,0,TAU);g.fill()});
 M.add();
}
function tubeWell(g,s){
 const cam=camera({k:134,yaw:14*DEG,sx:1130,sy:610}).zoom(1.06-.06*inout(s.u),1100,600);
 const S=scene(cam);
 S.decal((g,cam)=>{groundPoly(g,cam,[[1.5,.2],[2.6,.9],[4.4,2.2],[8,3.0],[8,3.7],[4,2.9],[2.2,1.5],[1.2,.9]],{fill:'#d5dfe3'})});
 const slab=S.box({x:0,y:0,w:3.4,d:2.7,h:.14,mat:'pale',top:(g,cam,z)=>{groundPoly(g,cam,rect(.3,.15,2.6,2.0),{stroke:'#8da2ac',width:4,z});groundPoly(g,cam,circlePts(.82,.25,.42),{fill:'#b3c2c9',z})}});
 const P=0;                                              // the handle rests while the pots wait
 const M=model(S,{x:0,y:0,on:slab});
 M.cyl(0,.05,.2,0,.12,'mid',0).cyl(0,.05,.085,.1,1.0,'ink',1).cyl(0,.05,.15,.92,1.24,'ink',2).cyl(0,.05,.18,1.24,1.3,'mid',3);
 M.bar([.08,.1,1.08],[.62,.2,1.02],.085,INK,4).bar([.62,.2,1.02],[.74,.22,.9],.085,INK,4);
 const tip=[-.55,.12,1.03+P*.1];
 M.bar([0,.05,1.28],tip,.065,INK,5).bar([0,.05,1.28],[.2,.07,1.3-P*.05],.065,INK,5);
 M.add();
 pot(S,.84,.27,{on:slab,scale:1.15});
 // the one whose pot is filling, then the queue
 S.person({x:1.3,y:.85,on:slab,dir:face(-.7,-.7),v:2,col:1,bag:'none',pose:'wait',var:1});
 [[2.35,1.2,10,0,1],[3.25,1.75,13,2,1],[3.95,2.35,6,1,.68]].forEach(([x,y,v,col,size],i)=>{
  S.person({x,y,v,col,size,bag:'none',var:i,dir:face(-1,-.55)+sway(s.t,i,.18),pose:i%2?'wait':'stand'});
  if(size>.8)pot(S,x-.12,y+.48)});
 tree(S,{x:-4.6,y:-1.4,scale:1.15,seed:4});tree(S,{x:5.6,y:-2.2,scale:.95,seed:9});
 const H=model(S,{x:2.3,y:-3.3,turn:.05});
 H.box(-1.5,1.5,-.9,.9,0,1.5,'white',0);H.extrude([[-1.7,1.5],[1.7,1.5],[1.2,2.35],[-1.2,2.35]],'y',-1.05,1.05,'mid',1);
 H.face([[-.35,.902,0],[.35,.902,0],[.35,.902,1.1],[-.35,.902,1.1]],'#3f5864',2,{normal:[0,1,0]});
 H.face([[.75,.902,.55],[1.2,.902,.55],[1.2,.902,1.05],[.75,.902,1.05]],'#637983',2,{normal:[0,1,0]});H.add();
 S.render(g);S.checkHeights();
 flat(g,cam,...cam.toWorld(104,815),0,g=>text(g,[['নিরাপদ ',172,600],['পানি',172,600,CORAL]],0,0,{in:s.since('p11s04',.05)}));
}
function clinic(g,s){
 const cam=camera({k:104,yaw:-19*DEG,sx:870,sy:520}).zoom(1+.06*inout(prog(s.t,s.cue('p11s05'),s.cue('p11s06'))),900,560);
 const S=scene(cam);
 const C=model(S,{x:-2.4,y:-1.3});
 C.box(-2.5,2.5,-1.3,1.3,0,2.3,'white',0);C.box(-2.65,2.65,-1.45,1.45,2.3,2.5,'mid',1);
 C.face([[.35,1.302,0],[1.35,1.302,0],[1.35,1.302,1.75],[.35,1.302,1.75]],'#3f5864',2,{normal:[0,1,0]});
 for(const u of[-1.95,-.95])C.face([[u,1.302,.85],[u+.62,1.302,.85],[u+.62,1.302,1.6],[u,1.302,1.6]],'#637983',2,{normal:[0,1,0],stroke:PAPER,width:5});
 C.box(-.55,.55,-.1,.1,2.5,3.55,'white',5);
 C.face([[-.13,.102,2.65],[.13,.102,2.65],[.13,.102,2.9],[.38,.102,2.9],[.38,.102,3.16],[.13,.102,3.16],[.13,.102,3.41],[-.13,.102,3.41],[-.13,.102,3.16],[-.38,.102,3.16],[-.38,.102,2.9],[-.13,.102,2.9]],INK,6,{normal:[0,1,0]});
 C.add();
 // two benches of people waiting
 [[1.7,.35,[9,4,13]],[1.7,2.0,[2,11,6]]].forEach(([x,y,vs],r)=>{
  S.box({x,y:y-.12,w:2.7,d:.42,h:.46,mat:'mid'});
  vs.forEach((v,i)=>S.person({x:x-.9+i*.9,y,pose:'sitchair',var:i+r,v,col:(i+r)%3,bag:'none',dir:sway(s.t,i+r*5,.12)}));
 });
 // and more in a line from the door
 [[-1.5,.75],[-1.15,1.6],[-1.5,2.45],[-1.05,3.3],[-1.55,4.1]].forEach(([x,y],i)=>S.person({x,y,v:[4,7,0,10,3][i],col:i%3,size:i==3?.68:1,pose:i%2?'wait':'stand',var:i,dir:face(-.15,-1)+sway(s.t,i,.14)}));
 tree(S,{x:-6.4,y:.2,scale:1.05,seed:2});tree(S,{x:4.9,y:-1.9,scale:1.2,seed:7});
 S.render(g);S.checkHeights();
 flat(g,cam,...cam.toWorld(1130,1030),0,g=>text(g,[['চিকিৎসা',196,600]],0,0,{in:s.since('p11s05',.05)}));
}
function lathe(S,x,y,t,i){
 const M=model(S,{x,y});
 M.box(-1.25,-.85,-.38,.38,0,.8,'ink',0).box(.85,1.25,-.38,.38,0,.8,'ink',0);
 M.box(-1.35,1.35,-.34,.34,.78,.98,'mid',1);
 M.box(-1.35,-.75,-.4,.4,.98,1.5,'ink',2);M.box(.7,1.05,-.22,.22,.98,1.3,'ink',2);
 M.extrude([...Array(14)].map((_,j)=>[Math.cos(j/14*TAU)*.15,1.25+Math.sin(j/14*TAU)*.15]),'x',-.75,.7,'pale',3,{edge:false});
 // the old flywheel
 const a0=-t*2.6-i;
 M.disc('x',-1.5,0,1.22,.62,.14,'ink',4);M.disc('x',-1.58,0,1.22,.48,.03,'pale',5);
 for(let j=0;j<3;j++){const a=a0+j*TAU/3;M.bar([-1.61,-Math.cos(a)*.46,1.22-Math.sin(a)*.46],[-1.61,Math.cos(a)*.46,1.22+Math.sin(a)*.46],.07,INK,6,false)}
 M.disc('x',-1.62,0,1.22,.11,.05,'mid',7);
 // belt up to the line shaft
 M.bar([-1.5,-.56,1.25],[-1.5,-.17,3.0],.07,'#3f5864',8).bar([-1.5,.56,1.25],[-1.5,.17,3.0],.07,'#3f5864',8);
 M.add();
}
function oldHall(g,s){
 const cam=camera({k:134,yaw:15*DEG,sx:985,sy:640}).zoom(1.0+.05*inout(prog(s.t,s.cue('p11s06'),s.dur)),985,640);
 const S=scene(cam);
 S.decal((g,cam)=>{groundPoly(g,cam,rect(0,.6,18,7.4),{fill:'#dde5e8'});
  for(let x=-9;x<=9;x+=1.5)groundPoly(g,cam,[[x,-3.1],[x,4.3]],{stroke:'#c6d2d7',width:2,close:false})});
 // the old wall with its tall windows
 const Wl=model(S,{x:0,y:-2.45});
 Wl.box(-9,9,-.18,.18,0,3.1,'pale',0).box(-9,9,-.24,.24,3.1,3.3,'mid',1);
 for(let x=-7.8;x<8;x+=2.2){Wl.face([[x-.55,.182,.9],[x+.55,.182,.9],[x+.55,.182,2.55],[x-.55,.182,2.55]],'#637983',2,{normal:[0,1,0]});
  for(const[a,b,c,d]of[[x,.9,x,2.55],[x-.55,1.72,x+.55,1.72]])Wl.bar([a,.19,b],[c,.19,d],.05,'#d5dfe3',3,false)}
 Wl.add();
 // stock and drums on the floor
 [[5.9,-.95],[6.55,-1.3],[6.35,-.45]].forEach(([x,y])=>{S.cylinder({x,y,r:.34,h:.8,mat:'mid'});S.cylinder({x,y,r:.36,h:.08,z0:.8,mat:'ink'})});
 pallet(S,{x:-5.6,y:1.5,count:8,box:[.55,.55,.42]});
 const xs=[-3.9,0,3.9];
 xs.forEach((x,i)=>{
  lathe(S,x,0,s.t,i);
  S.person({x:x+.05,y:.72,pose:'bench',ph:(s.t*.5+i*.3)%1,dir:Math.PI,v:[7,11,3][i],col:i%3,wear:i==0?'lungi':null,bag:'none'});
 });
 // line shaft on posts, drawn over the hall
 const Z=3.05;
 for(const x of[-6.2,6.2])S.box({x,y:-.2,w:.22,d:.22,h:Z+.2,mat:'mid'});
 S.item({x:0,y:-.2,key:1e3,draw:(g,cam)=>{const a=cam.p(-6.2,0,Z),b=cam.p(6.2,0,Z);g.lineCap='round';g.strokeStyle=INK;g.lineWidth=.13*cam.k;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
   for(const x of xs){const ring=r=>[...Array(20)].map((_,i)=>cam.p(x-1.5,Math.cos(i/20*TAU)*r,Z+Math.sin(i/20*TAU)*r));g.fillStyle='#223a45';polyPath(g,ring(.24));g.fill();g.fillStyle='#8a9da5';polyPath(g,ring(.08));g.fill()}},
  shadow:(g,cam)=>{g.strokeStyle='#000';g.lineWidth=.12*cam.k;g.beginPath();g.moveTo(...cam.sh(-6.2,0,Z));g.lineTo(...cam.sh(6.2,0,Z));g.stroke()}});
 // one carries the parts past, in front
 const w=walk([[4.3,2.05],[1.0,2.2]],s.t,s.cue('p11s06'),s.dur+.6,{});
 S.person({...w,v:5,col:1,pose:'carry',bag:'none'});
 S.render(g);S.checkHeights();
 flat(g,cam,...cam.toWorld(96,850),0,g=>text(g,[['পুরোনো যন্ত্র',170,600]],0,0,{in:s.since('p11s06',.05)}));
}
shot({id:'11b',from:['p11s03'],to:['p11s06',1],draw(g,s){
 if(s.since('p11s06',-.08)>=0)oldHall(g,s);else if(s.since('p11s05',-.08)>=0)clinic(g,s);else tubeWell(g,s);
 credit(g);
}});

/* ---------- 11c: the world, with room still in it ---------- */
const GX=538,GY=548,GR=412;
function globe_layout(){
 const pts=[],outer=[];
 const ell=(rx,ry,n,a0=0)=>[...Array(n)].map((_,i)=>{const a=a0+i/n*TAU;return[GX+Math.cos(a)*rx,GY+Math.sin(a)*ry]});
 const add=(list)=>{for(const p of list)if(!pts.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<27))pts.push(p)};
 for(const p of ell(GR,GR,92,-Math.PI/2)){pts.push(p);outer.push(p)}
 const line=(x0,y0,x1,y1)=>{const n=Math.round(Math.hypot(x1-x0,y1-y0)/31);return[...Array(n+1)].map((_,i)=>[lerp(x0,x1,i/n),lerp(y0,y1,i/n)])};
 add(line(GX-GR,GY,GX+GR,GY));add(line(GX,GY-GR,GX,GY+GR));
 add(ell(GR*.54,GR,70,-Math.PI/2));
 for(const d of[-.52,.52]){const y=GY+d*GR,half=Math.sqrt(1-d*d)*GR;add(line(GX-half,y,GX+half,y))}
 // fourteen places still empty on the rim
 const gaps=[3,9,14,22,28,35,41,48,54,61,67,74,80,86];
 return{pts,gaps:gaps.map(i=>outer[i])};
}
shot({id:'11c',from:['p11s07'],to:['p11s08',1],draw(g,s){
 const L=s.once('l',globe_layout),base=camera({k:35,sun:[1.15,.6]});
 const cam=base.zoom(1+.045*inout(s.u),GX,GY);
 const S=scene(cam),R=rng(111);
 L.pts.forEach((p,i)=>{
  const gap=L.gaps.indexOf(p),[x,y]=base.toWorld(p[0],p[1]+14);
  if(gap<0){S.person({x,y,...look(i,51),dir:R.range(-.6,.6)+sway(s.t,i,.25)});return}
  const dx=p[0]-GX,dy=p[1]-GY,r=Math.hypot(dx,dy),[ox,oy]=base.toWorld(p[0]+dx/r*118,p[1]+dy/r*118+14);
  const t0=s.cue('p11s07',.05)+(gap*5%14)*.085,t1=Math.min(s.cue('p11s08',.5),t0+2.1);
  const w=walk([[ox,oy],[x,y]],s.t,t0,t1,{face:0,startFace:face(x-ox,y-oy)});
  S.person({...w,...look(i,51),red:true});
 });
 S.render(g,{shadow:.17});S.checkHeights();
 text(g,[['পৃথিবীর কাজ',112,200]],1822,488,{align:'right',in:s.since('p11s07',.02)});
 text(g,[['শেষ হয়ে যায়নি',122,600]],1824,660,{align:'right',in:s.since('p11s07',.35)});
 credit(g);
}});

/* ---------- 11d: the first step is back (the staircase of 4d) ---------- */
shot({id:'11d',from:['p11s09'],to:['p11s10',1],draw(g,s){
 const{on,waiting}=s.once('cast',stair_cast);
 const back=s.cue('p11s10',-.3),rise=inout((s.t-back)/1.25),first=STAIR.STEP*rise;
 const cam=STAIR.cam().zoom(.955+.045*inout(s.u),1100,620);
 const S=scene(cam),steps=stairs(S,{first,outline:1-clamp(rise*1.6)});
 on.forEach((p,i)=>S.person({...p,on:steps[p.strip],dir:p.dir+sway(s.t,i,.08)}));
 const ONE=8,[y0,y1]=STAIR.strip(0),to=[.55,(y0+y1)/2+.08];
 waiting.forEach((p,i)=>{
  if(i!=ONE){S.person({...p,red:false,col:[1,0,2][i%3],dir:p.dir+sway(s.t,i+40,.09)});return}
  const t0=back+.75,t1=back+1.8;
  const w=walk([[p.x,p.y],to],s.t,t0,t1,{startFace:p.dir,face:p.dir});
  if(s.t>=t1&&steps[0])S.person({...p,...w,on:steps[0]});
  else S.person({...p,...w,z:first*ease((y1+.3-w.y)/.5)});
 });
 S.render(g);S.checkHeights();
 flat(g,cam,-STAIR.W/2,STAIR.D/2,0,g=>{
  text(g,[['আজ শুধু',112,200]],-114,-170,{align:'right',in:s.since('p11s10')});
  text(g,[['পরের ধাপটা',172,600]],-110,-4,{align:'right',in:s.since('p11s10',.2)});
 });
 credit(g);
}});

/* ---------- 11e: the chair is no longer alone; end card ---------- */
/* a seated figure without the floor contact blob (it would float on the seat) */
function sitter(S,P,key){
 const cam=S.cam,[x,y]=cam.p(P.x,P.y,0),vr=VARIANTS[P.v%VARIANTS.length],k=cam.k*P.size*vr[0];
 S.heights.push(k*1.79*cam.CE);
 const G=projectFigure(P,P.dir+cam.yaw,k,cam.el,cam.sun);
 S.items.push({x:P.x,y:P.y,z:0,bb:[x-k*1.3,y-k*2.3,x+k*1.3,y+k*.8],d:key,
  draw:g=>{g.save();g.translate(x,y);g.ellipse=()=>{};paintFigure(g,G,colourOf(P),k);delete g.ellipse;g.restore()},
  shadow:g=>{g.save();g.translate(x,y);g.fillStyle='#000';for(const p of G.shadow)g.fill(p);g.restore()}});
}
const RING=[[962,268],[1446,394],[1684,668],[1500,980],[420,980],[232,668]];
shot({id:'11e',from:['p11s11'],to:['p11s13',1,5],tail:true,draw(g,s){
 const sun=[lerp(.72,.6,inout(prog(s.t,0,s.dur))),lerp(.36,.3,inout(prog(s.t,0,s.dur)))];
 const cam=camera({k:54,sun});
 const S=scene(cam),SC=1.85,SIZE=2.36,C=cam.toWorld(960,630);
 // the chair of 1g, still empty: yours. The view draws back and it settles among the others
 const back=inout(prog(s.t,0,.9)),main=cam.toWorld(lerp(CHAIR_AT[0],440,back),lerp(CHAIR_AT[1],356,back));
 chair(S,{x:main[0],y:main[1],scale:lerp(166/54,SC,back)});
 RING.forEach(([sx,sy],i)=>{
  const t0=s.cue('p11s11',.1)+[0,1,2,3,5,4][i]*.22,u=out((s.t-t0)/1.5);
  if(s.t<t0)return;
  const far=1-u,low=i==3||i==4,px=sx+(low?0:(sx-960)*far*1.1),py=sy+(low?far*460:(sy-600)*far*1.35)+(i==0?-far*260:0);   // the two near ones rise straight up, clear of the credit
  const[x,y]=cam.toWorld(px,py),turn=face(C[0]-x,C[1]-y);
  const taken=[0,1,2,5].includes(i);
  chair(S,{x,y,scale:SC,turn,sitter:taken,mat:taken?'mid':'ink'});
  if(!taken)return;
  const b=-.2,X=x-b*Math.sin(turn),Y=y+b*Math.cos(turn);
  sitter(S,{x:X,y:Y,size:SIZE,pose:'sitchair',var:i,v:[3,6,11,0,0,13][i],col:0,dir:turn+sway(s.t,i*3,.05),bag:'none'},cam.depth(x,y)+.01);
 });
 S.render(g,{shadow:.17});S.checkHeights();
 text(g,[['আপনার সবচেয়ে বড়',92,200]],960,446,{align:'center',in:s.since('p11s11',0)-.3});
 text(g,[['ভয়টা কী?',188,600,CORAL]],960,636,{align:'center',in:s.since('p11s11',.45)});
 text(g,[['কমেন্টে লিখুন',52,500]],960,726,{align:'center',in:s.since('p11s12')});
 const card=s.since('p11s13');
 if(card>0){g.globalAlpha=ease(card/.3);g.fillStyle=INK;g.fillRect(900,768,120,2);g.globalAlpha=1}
 text(g,[['© মোঃ শিবলী রায়হান',42,500]],960,828,{align:'center',in:card});
 text(g,[['সহকারী প্রশিক্ষক, ইন্ডাস্ট্রিয়াল অটোমেশন',30,400,SUB]],960,872,{align:'center',in:card});
 text(g,[['Music: "Delightful D" and "Voltaic" by Kevin MacLeod (incompetech.com), CC BY 4.0',26,400,SUB]],960,952,{align:'center',in:card});
 if(card<=0)credit(g);
}});
})();
