'use strict';
/* Part 10: what do we do (10a-10f). Calm and practical; coral only on the one mistake. */
(()=>{
/* ---------- 10a: three things, then the first ---------- */
function crowd10a(kind){
 const R=rng(kind?102:101),people=[];
 const glyph=(x,col,w)=>{setFont(x,1060,600);x.textAlign='center';x.fillStyle=x.strokeStyle=col;x.lineJoin='round';if(w){x.lineWidth=w;x.strokeText('১',960,900)}x.fillText('১',960,900)};
 const D=kind?mask(x=>glyph(x,'#000',14)):null,RIM=kind?mask(x=>glyph(x,'#000',74)):null;
 const noise=(x,k)=>Math.sin(x*.019+k)*.55+Math.sin(x*.047+k*3.1)*.3+Math.sin(x*.0071+k*5)*.4;
 const clear=(x,y)=>{if(kind)return D(x,y)>50;return Math.pow(Math.abs(x-960)/(690+noise(y*2,1)*60),4)+Math.pow(Math.abs(y-545)/(285+noise(x,2)*34),4)<1};
 const add=(x,y,dark)=>people.push({sx:x,sy:y,dir:face(960-x,545-y)+R.range(-.6,.6),v:R.int(16),col:dark?[0,0,1,1,2][R.int(5)]:[0,1,2,2,3,3,4][R.int(7)],var:R.int(12),size:R()<.07?.7:1});
 const blocked=(x,y)=>[0,-12,-24].some(dy=>clear(x,y+dy)||clear(x-7,y+dy)||clear(x+7,y+dy))||(y>1000&&y<1062&&x>1540);
 let row=0;
 for(let sy=-20;sy<H+60;sy+=22,row++)for(let sx=-30+(row%2)*12;sx<W+40;sx+=24){
  const x=sx+R.range(-5,5),y=sy+R.range(-4,4);if(blocked(x,y)||(!kind&&R()<.05))continue;add(x,y,kind&&RIM(x,y)>0)}
 if(kind){row=0;for(let sy=0;sy<H;sy+=15,row++)for(let sx=(row%2)*8;sx<W;sx+=17){const x=sx+R.range(-3,3),y=sy+R.range(-2,2);if(RIM(x,y)>0&&!blocked(x,y))add(x,y,true)}}
 const white=mk(W,H);if(kind)glyph(white.getContext('2d'),'#ffffff',8);
 return{people,white};
}
shot({id:'10a',from:['p10s01'],to:['p10s03',1],draw(g,s){
 const second=s.since('p10s03',-.06)>=0;            // cut on the word
 const L=s.once(second?'one':'ask',()=>crowd10a(second));
 const cam=camera({k:27,sun:[1.15,.6]});
 const people=s.once(second?'p1':'p0',()=>L.people.map(p=>{const[x,y]=cam.toWorld(p.sx,p.sy);return{...p,x,y}}));
 const z=second?1+.045*out(s.since('p10s03')/1.4):1.05-.05*inout(prog(s.t,0,s.cue('p10s03')));
 g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 const S=scene(cam);
 people.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i,.2)}));
 S.render(g,{shadow:.17,under:second?g=>g.drawImage(L.white,0,0,W,H):null});
 if(!second){
  text(g,[['তাহলে আমরা কী করব?',92,200]],960,412,{align:'center',in:s.since('p10s01')+.15});
  text(g,[['তিনটা ',250,150],['কথা',250,600]],960,706,{align:'center',in:s.since('p10s01',.6)});
 }
 g.restore();
 credit(g);
}});

/* ---------- 10b: stand close to what people will always need ---------- */
function shapePts(draw,w,h,gap){
 const m=mask(g=>{g.translate(960,540);draw(g)}),o=[],R=rng(5);let row=0;
 for(let y=-h/2;y<=h/2;y+=gap*.86,row++)for(let x=-w/2+(row%2)*gap/2;x<=w/2;x+=gap){const px=x+R.range(-2,2),py=y+R.range(-2,2);if(m(960+px,540+py)>120)o.push([px,py])}
 return o;
}
const ICONS=[
 // word, cue, centre, draw
 ['খাবার',0,[262,455],g=>{g.fillRect(-11,-80,22,270);const grain=(x,y,a,rx,ry)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-ry-22);g.bezierCurveTo(rx*1.3,-ry*.45,rx*1.3,ry*.6,0,ry);g.bezierCurveTo(-rx*1.3,ry*.6,-rx*1.3,-ry*.45,0,-ry-22);g.fill();g.restore()};
   grain(0,-130,0,34,60);for(const y of[-25,108]){grain(-76,y,-.72,30,66);grain(76,y,.72,30,66)}}],
 ['পানি',.22,[614,715],g=>{g.beginPath();g.moveTo(0,-175);g.bezierCurveTo(55,-80,128,-5,128,55);g.arc(0,55,128,0,Math.PI);g.bezierCurveTo(-128,-5,-55,-80,0,-175);g.fill()}],
 ['বিদ্যুৎ',.44,[966,455],g=>{g.lineWidth=30;g.lineCap='round';g.lineJoin='round';const L=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
   L(-112,185,-20,-190);L(112,185,20,-190);L(-20,-190,20,-190);            // the tapering legs
   L(-165,-108,165,-108);L(-140,-10,140,-10);                              // two crossarms
   L(-165,-108,-165,-70);L(165,-108,165,-70);L(-140,-10,-140,28);L(140,-10,140,28);
   L(-66,0,88,88);L(66,0,-88,88);L(-90,92,90,92)}],
 ['চিকিৎসা',.62,[1318,715],g=>{g.beginPath();g.roundRect(-52,-158,104,316,16);g.roundRect(-158,-52,316,104,16);g.fill()}],
 ['যন্ত্র',.82,[1668,455],g=>{const N=8,R=182,r=128,hw=29;g.beginPath();
   for(let i=0;i<N;i++){const a=i/N*TAU,c=Math.cos(a),s=Math.sin(a),P=(d,w)=>[c*d-s*w,s*d+c*w],b=Math.asin(hw/r);
    g.arc(0,0,r,a-TAU/N+b,a-b);for(const q of[P(R,-hw),P(R,hw),P(r*Math.cos(b),hw)])g.lineTo(...q)}
   g.closePath();g.moveTo(62,0);g.arc(0,0,62,0,TAU,true);g.fill('evenodd')}],
];
shot({id:'10b',from:['p10s04'],to:['p10s05',1],draw(g,s){
 const cam=camera({k:33,sun:[1.1,.55]});
 const groups=s.once('g',()=>ICONS.map(([word,f,c,draw],j)=>{const pts=shapePts(draw,360,420,25);
   return{word,f,c,p:pts.map((q,i)=>({q,...look(i+j*97,23),col:[0,0,0,1,1,2][i%6]}))}}));
 const z=1+.035*inout(s.u);
 g.save();g.translate(960,560);g.scale(z,z);g.translate(-960,-560);
 const S=scene(cam);
 groups.forEach((G,j)=>{
  const t0=s.cue('p10s05',G.f),u=inout((s.t-t0+.15)/.7),k=lerp(1.34,1,u);   // the group closes ranks on its word
  G.p.forEach((p,i)=>{const sx=G.c[0]+p.q[0]*k,sy=G.c[1]+p.q[1]*k+12,[x,y]=cam.toWorld(sx,sy);
   const moving=u>0&&u<1,d=Math.hypot(p.q[0],p.q[1])*(1.34-k)/cam.k;
   S.person({...p,x,y,dir:moving?face(-p.q[0],-p.q[1]):sway(s.t,i+j*13,.35),s:moving?d:null})});
 });
 S.render(g,{shadow:.16});
 groups.forEach(G=>text(g,[[G.word,76,600]],G.c[0],G.c[1]+290,{align:'center',in:s.since('p10s05',G.f)+.05}));
 g.restore();
 text(g,[['প্রয়োজনের ',92,200],['কাছে থাকুন',150,600]],960,176,{align:'center',in:s.since('p10s04')+.1});
 credit(g);
}});

/* ---------- 10c: the pylon line, 13 workers ---------- */
function house(S,x,y,turn,lit){
 const M=model(S,{x,y,turn});
 M.box(-1,1,-.8,.8,0,1.25,'white',0);
 M.extrude([[-1.12,1.25],[1.12,1.25],[0,1.95]],'y',-.92,.92,'mid',1);
 for(const u of[-.5,.5])M.face([[u-.24,.802,.45],[u+.24,.802,.45],[u+.24,.802,.95],[u-.24,.802,.95]],lit?'#ffffff':'#3f5864',2,{normal:[0,1,0],stroke:INK,width:3});
 M.face([[1.002,-.3,0],[1.002,.2,0],[1.002,.2,.85],[1.002,-.3,.85]],'#4c6772',2,{normal:[1,0,0]});
 M.add();
}
const LA=-19*DEG;                                    // the line runs up to the right
shot({id:'10c',from:['p10s06'],to:['p10s06',1],draw(g,s){
 const base=camera({k:58,sx:760,sy:748});
 const along=(d,off=0)=>[d*Math.cos(LA)-off*Math.sin(LA),d*Math.sin(LA)+off*Math.cos(LA)];
 const cam=base.pan(-150*inout(s.u),52*inout(s.u)).zoom(1+.035*inout(s.u),960,640);
 const S=scene(cam);
 const P=[-10.4,.2,10.8,21.4].map(d=>{const[x,y]=along(d);return pylon(S,{x,y,h:8.2,turn:LA+Math.PI/2})});
 const strung=inout((s.t-s.cue('p10s06',.42))/3.2);
 for(let i=0;i<3;i++)for(let w=0;w<6;w++){
  const a=P[i].wireAt[w],b=P[i+1].wireAt[w],u1=i<2?1:strung;if(u1<=0)continue;
  const pts=[...Array(17)].map((_,j)=>{const u=j/16*u1;return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)-Math.sin(u*Math.PI)*.55]});
  S.rope(pts,{width:.028,color:'#3f5864',shadow:w<2});
 }
 // houses at the foot of the line: the windows come on
 const lit=s.since('p10s06',.85)>0;
 [[7.2,5.4],[10.6,5.8],[14,5.4]].forEach(([d,o])=>{const[x,y]=along(d,o);house(S,x,y,LA,lit)});
 // thirteen people, one for every lakh
 let n=0;const put=p=>{n++;S.person(p)};
 const L1=(()=>{const[x,y]=along(10.8,1.55);return ladder(S,{x,y,h:3.3,run:.9,turn:LA})})();
 put({...L1.at(.5+.35*inout(s.u*1.4)),pose:'climb',ph:(s.t*.45)%1,v:1,col:0,hair:'helmet'});
 put({...L1.at(2.1+.4*inout(s.u*1.4)),pose:'climb',ph:(s.t*.45+.5)%1,v:5,col:1,hair:'helmet'});
 {const[x,y]=along(10.0,2.5);put({x,y,v:11,col:2,pose:'raise',dir:face(1,-1.4),hair:'helmet'})}
 {const[x,y]=along(12.3,2.2);put({x,y,v:3,col:0,pose:'hips',dir:face(-1,-1),hair:'helmet'})}
 // two roll the cable drum along toward the new tower
 {const d=4.0+inout(s.u)*2.6,[x,y]=along(d,2.6),spin=(d-4)/.62;
  const M=model(S,{x,y,turn:LA});
  for(const u of[-.42,.42])M.disc('y',u,0,.62,.62,.1,'mid',u<0?0:2);
  M.disc('y',0,0,.62,.34,.74,'ink',1);
  M.face([[0,.48,.62],[Math.cos(spin)*.5,.48,.62+Math.sin(spin)*.5],[Math.cos(spin+.25)*.5,.48,.62+Math.sin(spin+.25)*.5]],PAPER,3,{normal:[0,1,0]});
  M.add();
  for(const[o,v]of[[2.3,0],[2.95,8]]){const[px,py]=along(d-1.05,o);put({x:px,y:py,v,col:o>2.5?1:0,pose:'push',s:s.u>0?inout(s.u)*2.6:0,dir:face(Math.cos(LA),Math.sin(LA)),hair:'helmet'})}}
 // two walk the line with coils
 for(const[d0,o,v]of[[-6.2,1.3,2],[-4.9,1.75,13]]){const w=walk([along(d0,o),along(d0+7,o)],s.t,0,s.dur+1,{});put({...w,v,col:2,pose:'carry',hair:'helmet'})}
 // at the lit houses
 {const[x,y]=along(8.6,7.2);put({x,y,v:4,col:1,dir:face(-.6,-1),pose:'point'})}
 {const[x,y]=along(12.2,7.3);put({x,y,v:7,col:0,dir:face(.3,-1)})}
 // two at the first tower, one with the plan
 {const[x,y]=along(1.6,1.7);put({x,y,v:10,col:0,pose:'carry',dir:face(.4,1),hair:'helmet'})}
 {const[x,y]=along(2.6,1.35);put({x,y,v:6,col:2,pose:'point',dir:face(-.2,-1),hair:'helmet'})}
 // and one at the foot of the second tower
 {const[x,y]=along(-.9,1.9);put({x,y,v:12,col:1,pose:'wait',var:2,dir:face(.6,1),hair:'helmet'})}
 assertCount(n,13,'10c workers');
 S.render(g);S.checkHeights();
 const[X,Y]=base.pan(-150*inout(s.u),52*inout(s.u)).toWorld(128,440);
 flat(g,cam,X,Y,LA,g=>{
  text(g,[['জ্বালানি খাতে ২০২৫-এ',72,200]],6,-182,{in:s.since('p10s06',.08)});
  const a=[['১৩ লাখ ',176,600]];
  text(g,a,0,0,{in:s.since('p10s06',.36)});
  text(g,[['নতুন কাজ',100,500]],textWidth(a)+4,0,{in:s.since('p10s06',.5)});
 });
 text(g,[['১ জন = ১ লাখ',30,500,SUB]],1824,982,{align:'right',in:s.since('p10s06',.36)});source(g,'IEA ২০২৬');credit(g);
}});

/* ---------- 10d: learn to check the machine's work ---------- */
const TW=1.3,TD=.98,TX=1.62,TY=2.0,COLN=6,ROWN=3,BAD={r:1,c:3};
function tile(g,cam,x,y,bad,red){
 const q=rect(x,y,TW,TD),z=.07;
 groundPoly(g,cam,rect(x+.09,y+.07,TW,TD),{fill:'#1c4052',alpha:.16});
 drawPrism(g,cam,q,0,z,red>0?{top:mix('#fbfdfd','#ff4d3d',red),front:mix('#bccad0','#c2352a',red),side:mix('#8da2ac','#a92b21',red)}:'white',{edge:'rgba(120,145,158,.55)'});
 const col=red>.5?'#ffffff':'#3f5864';
 const L=(a,b,c,d,w)=>groundPoly(g,cam,[[x+a,y+b],[x+c,y+d]],{stroke:col,width:w*cam.k,close:false,z});
 L(-.45,-.26,.45,-.26,.075);
 if(bad){L(-.45,.0,-.02,.0,.055);L(.14,.09,.45,-.07,.055);L(-.45,.24,.1,.24,.055)}
 else{L(-.45,0,.45,0,.055);L(-.45,.24,.16,.24,.055)}
}
shot({id:'10d',from:['p10s07'],to:['p10s10',1],draw(g,s){
 const cam=camera({k:101,yaw:17*DEG,sx:1110,sy:396}).zoom(.985+.025*inout(s.u),1000,520);
 const chipAt=[-5.6,0],S=scene(cam);
 const lay=[s.cue('p10s07',.1),s.cue('p10s09',0),s.cue('p10s09',.35)];
 const rowY=r=>(r-1)*TY,colX=c=>(c-2)*TX;
 const red=ease(s.since('p10s10',.35)/.25);
 S.decal((g,cam)=>{
  for(let r=0;r<ROWN;r++){
   groundPoly(g,cam,[[chipAt[0],r*.4-.4],[chipAt[0]+1.6,rowY(r)],[colX(0),rowY(r)]],{stroke:INK,width:.06*cam.k,close:false});
   for(let c=COLN-1;c>=0;c--){
    const u=out((s.t-lay[r]-(COLN-1-c)*.09)/.55);if(u<=0)continue;
    const x=lerp(chipAt[0],colX(c),u),y=lerp(rowY(r)*.3,rowY(r),clamp(u*2));
    tile(g,cam,x,y,r==BAD.r&&c==BAD.c,r==BAD.r&&c==BAD.c?red:0);
   }
  }
 });
 chip(S,{x:chipAt[0],y:chipAt[1],size:2.9,h:.65,signal:s.t});
 // one person walks the aisle and stops at the wrong one
 const stop=[colX(BAD.c)+.15,rowY(BAD.r)+1.0];
 const t1=s.cue('p10s10',.22),t0=s.cue('p10s09',.35);
 const w=walk([[stop[0]+4.6,stop[1]],stop],s.t,t0,t1,{face:face(-.25,-1),startFace:face(-1,0)});
 const there=s.t>t1+.1;
 S.person({...w,v:1,col:0,pose:there?'point':'stand'});
 S.render(g);S.checkHeights();
 text(g,[['২',330,600]],96,300,{in:s.since('p10s07')+.12});
 flat(g,cam,-6.9,6.35,0,g=>{
  text(g,[['এআইকে',112,200]],6,-196,{in:s.since('p10s08')});
  text(g,[['যাচাই করুন',186,600]],0,0,{in:s.since('p10s09')});
 });
 credit(g);
}});

/* ---------- 10e: show the work, not the paper ---------- */
function certificate(g,cam,x,y,turn){
 const c=Math.cos(turn),s=Math.sin(turn),P=(a,b)=>[x+a*c-b*s,y+a*s+b*c],R=(w,d)=>[P(-w/2,-d/2),P(w/2,-d/2),P(w/2,d/2),P(-w/2,d/2)];
 groundPoly(g,cam,R(3.1,2.2).map(p=>[p[0]+.14,p[1]+.1]),{fill:'#1c4052',alpha:.16});
 groundPoly(g,cam,R(3.1,2.2),{fill:PAPER,stroke:'#637983',width:3});
 groundPoly(g,cam,R(2.8,1.9),{stroke:'#4c6772',width:2});
 const L=(a,b,c2,d,w,col='#8da2ac')=>groundPoly(g,cam,[P(a,b),P(c2,d)],{stroke:col,width:w*cam.k,close:false});
 L(-.75,-.6,.75,-.6,.13,'#223a45');L(-1.0,-.24,1.0,-.24,.06);L(-.85,.04,.85,.04,.06);L(-.95,.54,-.35,.54,.04);
 const q=P(.82,.52);groundPoly(g,cam,circlePts(q[0],q[1],.3,18),{fill:'#4c6772'});groundPoly(g,cam,circlePts(q[0],q[1],.19,18),{stroke:PAPER,width:2});
 L(.72,.76,.62,1.04,.09,'#4c6772');L(.92,.76,1.02,1.04,.09,'#4c6772');
}
function blueprint(g,cam,x,y,turn){
 const c=Math.cos(turn),s=Math.sin(turn),P=(a,b)=>[x+a*c-b*s,y+a*s+b*c];
 const q=[P(-1.2,-.9),P(1.2,-.9),P(1.2,.9),P(-1.2,.9)];
 groundPoly(g,cam,q.map(p=>[p[0]+.12,p[1]+.09]),{fill:'#1c4052',alpha:.16});
 groundPoly(g,cam,q,{fill:'#3f5864'});
 const L=(pts,w=2.5)=>groundPoly(g,cam,pts.map(p=>P(...p)),{stroke:PAPER,width:w,close:false});
 for(let a=-.9;a<1;a+=.45)groundPoly(g,cam,[P(a,-.9),P(a,.9)],{stroke:'#637983',width:1,close:false});
 L([[-.8,-.45],[-.1,-.45],[-.1,.15],[-.8,.15],[-.8,-.45]]);L([[-.1,-.15],[.35,-.15],[.35,.45]]);
 L(circlePts(.35,.45,.24,20).concat([[.59,.45]]));L([[.59,.45],[.95,.45],[.95,-.5]]);L([[-.8,.55],[-.3,.55]],4);
}
function machine(S,x,y,run,lamp){
 const M=model(S,{x,y,scale:1.25});
 for(const u of[-1.9,1.9])for(const v of[-.45,.45])M.box(u-.08,u+.08,v-.08,v+.08,0,.55,'ink',0);
 M.box(-2.2,2.2,-.6,.6,.5,.72,'mid',1);
 M.face([[-2.12,-.46,.722],[2.12,-.46,.722],[2.12,.46,.722],[-2.12,.46,.722]],'#223a45',2);
 for(let i=0;i<14;i++){const u=-2.12+((i*.303+run*.75)%4.2);M.face([[u,-.46,.723],[u+.05,-.46,.723],[u+.05,.46,.723],[u,.46,.723]],'#637983',3)}
 for(const u of[-2.2,2.2])M.disc('y',0,u,.61,.17,1.24,'ink',u<0?0:4);
 // cartons ride the belt
 for(let i=0;i<3;i++){const u=-1.75+((i*1.33+run*.75)%3.5);M.box(u,u+.55,-.28,.28,.73,1.15,'pale',5+u*.001)}
 // motor with its fan, control box with the RUN lamp
 M.disc('x',2.62,.05,.5,.42,.6,'ink',6);
 M.disc('x',2.95,.05,.5,.3,.06,'mid',7);
 for(let i=0;i<4;i++){const a=run*7+i*TAU/4;M.face([[2.985,.05,.5],[2.985,.05+Math.cos(a)*.26,.5+Math.sin(a)*.26],[2.985,.05+Math.cos(a+.55)*.26,.5+Math.sin(a+.55)*.26]],'#10222b',8,{normal:[1,0,0]})}
 // the control panel, bolted to the side of the frame; lamp and label lie on its face
 M.box(.55,1.65,.6,.82,.3,1.72,'white',9);
 M.custom([1.1,.83,1.0],(g,cam)=>{const O=M.w([1.1,.825,1.72]),a=cam.p(...O),u=cam.p(...M.w([2.1,.825,1.72])),v=cam.p(...M.w([1.1,.825,.72]));
  g.save();g.transform((u[0]-a[0])/100,(u[1]-a[1])/100,(v[0]-a[0])/100,(v[1]-a[1])/100,a[0],a[1]);
  g.fillStyle=mix('#637983','#ffffff',lamp);g.strokeStyle=INK;g.lineWidth=4.5;g.beginPath();g.arc(0,44,21,0,TAU);g.fill();g.stroke();
  if(lamp>0){g.globalAlpha=lamp;g.lineCap='round';for(let i=0;i<8;i++){const q=i/8*TAU+.39;g.beginPath();g.moveTo(Math.cos(q)*27,44+Math.sin(q)*27);g.lineTo(Math.cos(q)*37,44+Math.sin(q)*37);g.stroke()}g.globalAlpha=1}
  text(g,[['RUN',38,600]],0,122,{align:'center'});g.restore()},10);
 M.add();
}
shot({id:'10e',from:['p10s11'],to:['p10s16',1],draw(g,s){
 const base=camera({k:132,yaw:-12*DEG,sx:1140,sy:660});
 const cam=base.zoom(1+.03*inout(prog(s.t,s.cue('p10s14'),s.dur)),1350,620);
 const S=scene(cam);
 const CERT=base.toWorld(340,505),PRO=base.toWorld(505,860);
 S.decal((g,cam)=>{
  certificate(g,cam,...CERT,-.04);
  const u=out(s.since('p10s13',-.1)/.55);
  if(u>0){g.save();g.globalAlpha=clamp(u*2);blueprint(g,cam,PRO[0]-(1-u)*1.2,PRO[1],.06);g.restore()}
 });
 const tm=Math.max(0,s.since('p10s14')),run=tm<.8?tm*tm/1.6:tm-.4;      // the motor eases up to speed
 machine(S,0,0,run,ease(s.since('p10s14',.9)/.15));
 // the one who built it, by the panel
 S.person({x:.55,y:1.6,v:6,col:0,dir:s.since('p10s14')>0?face(1,-.6):Math.PI,pose:s.since('p10s16')>0?'point':'stand'});
 // a few come to see it run, from below the frame and clear of the project sheet
 const go=s.cue('p10s16',.05);
 [[800,915],[1420,985],[1545,945]].forEach(([sx,sy],i)=>{
  const[x,y]=base.toWorld(sx,sy),a=base.toWorld(sx,sy+520),
   w=walk([a,[x,y]],s.t,go+i*.12-1.2,go+i*.12+.9,{startFace:face(x-a[0],y-a[1]),face:face(.6-x,-y)});
  S.person({...w,...look(i,41)});
 });
 S.render(g);S.checkHeights();
 // the repaired motor, marked on the part itself
 const ok=ease(s.since('p10s15')/.3);
 if(ok>0){const a=cam.p(3.45,.06,1.15),b=cam.p(3.45,.06,2.0);g.save();g.globalAlpha=ok;g.strokeStyle=INK;g.lineWidth=5;g.lineCap='round';
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.fillStyle=INK;g.beginPath();g.arc(a[0],a[1],9,0,TAU);g.fill();
  g.fillStyle=PAPER;g.beginPath();g.arc(b[0],b[1]-52,52,0,TAU);g.fill();g.stroke();
  g.lineWidth=12;g.beginPath();g.moveTo(b[0]-24,b[1]-52);g.lineTo(b[0]-6,b[1]-34);g.lineTo(b[0]+26,b[1]-72);g.stroke();g.restore()}
 const word=(t,x,y,a)=>flat(g,cam,x,y,0,g=>text(g,[[t,62,600]],0,0,{align:'center',in:a}));
 word('সার্টিফিকেট',CERT[0],CERT[1]+1.75,s.since('p10s12')+.05);
 word('প্রজেক্ট',PRO[0],PRO[1]+1.42,s.since('p10s13'));
 word('চালু মেশিন',-1.05,2.05,s.since('p10s14'));
 word('সমাধান',3.55,1.75,s.since('p10s15'));
 text(g,[['৩',290,600]],92,292,{in:s.since('p10s11')+.05});
 flat(g,cam,-2.6,-3.55,0,g=>{
  text(g,[['মুখে না,',110,200]],6,-190,{in:s.since('p10s16')});
  text(g,[['কাজ দেখান',180,600]],0,0,{in:s.since('p10s16',.22)});
 });
 credit(g);
}});

/* ---------- 10f: thirty job ads, one list ---------- */
const HAS=(()=>{const R=rng(61),o=[...Array(30)].map((_,i)=>({i,k:R()}));o.sort((a,b)=>a.k-b.k);
 const top=new Set(o.slice(0,21).map(q=>q.i)),second=new Set(o.slice(17,26).map(q=>q.i)),third=new Set(o.slice(24,30).map(q=>q.i));return[top,second,third]})();
const NTOP=21;
/* the three demands as line styles, the same on the ads and in the list */
function demand(g,cam,x,y,kind,len){
 const L=(a,b,c,d,w,col)=>groundPoly(g,cam,[[x+a,y+b],[x+c,y+d]],{stroke:col,width:w*cam.k,close:false});
 if(kind==0){L(0,0,len,0,.085,'#10222b');L(0,.14,len,.14,.035,'#10222b')}
 if(kind==1){for(let a=0;a<len-.05;a+=.2)L(a,0,a+.1,0,.085,'#4c6772')}
 if(kind==2){L(0,0,len*.45,0,.085,'#637983');L(len*.55,0,len,0,.085,'#637983')}
}
shot({id:'10f',from:['p10s17'],to:['p10s20',1],draw(g,s){
 const cam=camera({k:80,el:64*DEG,yaw:-4*DEG,sx:545,sy:570}).zoom(.985+.03*inout(s.u),900,540);
 const S=scene(cam),SW=1.58,SD=1.84;
 const count=inout(prog(s.t,s.cue('p10s19',.12),s.cue('p10s19',.98))),shown=Math.round(NTOP*count);
 const mk_=new Set([...HAS[0]].sort((a,b)=>a-b).slice(0,shown));
 assertCount(mk_.size,shown,'10f tally = marked ads');assertCount(HAS[0].size,NTOP,'10f top demand');
 S.decal((g,cam)=>{
  let n=0;
  for(let i=0;i<30;i++){
   const c=i%6,r=Math.floor(i/6),x=(c-2.5)*1.82+(hash(i)-.5)*.1,y=(r-2)*2.14+(hash(i+40)-.5)*.1;
   const t0=r<1?-9:.05+(i-6)*.04,u=out((s.t-t0)/.45);if(u<=0)continue;
   n++;
   const ox=(1-u)*-1.1,oy=(1-u)*-1.5;
   g.save();g.globalAlpha=clamp(u*2.2);
   const q=rect(x+ox,y+oy,SW,SD,(hash(i+7)-.5)*.05+(1-u)*.3);
   groundPoly(g,cam,q.map(p=>[p[0]+.08+(1-u)*.5,p[1]+.06+(1-u)*.3]),{fill:'#1c4052',alpha:.17});
   groundPoly(g,cam,q,{fill:PAPER,stroke:'#8da2ac',width:2});
   const X=x+ox-SW/2+.2,Y=y+oy-SD/2;
   groundPoly(g,cam,[[X,Y+.3],[X+.75,Y+.3]],{stroke:'#4c6772',width:.11*cam.k,close:false});
   const slot=[(i*7)%4,(i*7+2)%4,(i*7+1)%4],occ={};for(let k=0;k<3;k++)if(HAS[k].has(i))occ[slot[k]]=k;
   [.62,.9,1.18,1.46].forEach((v,j)=>{if(occ[j]!=null){if(occ[j]==0&&mk_.has(i))groundPoly(g,cam,rect(X+.55,Y+v+.04,1.3,.3),{fill:'#a9c4cd'});demand(g,cam,X,Y+v,occ[j],1.08)}
     else groundPoly(g,cam,[[X,Y+v],[X+.7+hash(i*4+j)*.42,Y+v]],{stroke:'#b8c7cd',width:.05*cam.k,close:false})});
   g.restore();
  }
  if(s.t>1.6)assertCount(n,30,'10f ads');
 });
 // the list
 const slide=out((s.since('p10s19')+.45)/.55),LX=9.4+(1-slide)*15,LY=1.6,LW=6.3,LD=6.4;
 const write=[shown,Math.round(9*count),Math.round(6*count)];
 S.decal((g,cam)=>{
  groundPoly(g,cam,rect(LX+.16,LY+.12,LW,LD),{fill:'#1c4052',alpha:.17});
  groundPoly(g,cam,rect(LX,LY,LW,LD),{fill:PAPER,stroke:'#4c6772',width:3});
  groundPoly(g,cam,rect(LX-LW/2+1.12,LY-LD/2+2.05,1.6,.42),{fill:'#a9c4cd'});
  [0,1,2].forEach(k=>{
   const y=LY-LD/2+2.0+k*1.55,x=LX-LW/2+.45;
   demand(g,cam,x,y,k,1.35);
   for(let t=0;t<write[k];t++){const gr=Math.floor(t/5),j=t%5,x0=x+(gr%5)*.74,y0=y+.34+Math.floor(gr/5)*.52;
    groundPoly(g,cam,j<4?[[x0+j*.12,y0],[x0+j*.12-.04,y0+.4]]:[[x0-.1,y0+.3],[x0+.46,y0+.08]],{stroke:INK,width:.05*cam.k,close:false})}
  });
  const u=inout((s.t-s.cue('p10s20',.5))/.8);
  if(u>0){const y=LY-LD/2+2.0+.42,pts=[];for(let i=0;i<=48;i++){const a=-2.6+i/48*TAU*1.04*u;pts.push([LX-.45+Math.cos(a)*2.75,y+Math.sin(a)*.82+Math.cos(a*3)*.03])}
   groundPoly(g,cam,pts,{stroke:INK,width:6,close:false})}
 });
 S.person({x:LX+LW/2+.65,y:LY+LD/2-.7,v:1,col:0,dir:face(-1,-.4),pose:s.since('p10s20',.5)>0?'point':s.since('p10s19')>0?'carry':'phone'});
 S.render(g);
 flat(g,cam,LX-LW/2+.42,LY-LD/2+.95,0,g=>text(g,[['যা বারবার চায়',62,600]],0,0,{in:s.since('p10s19')}));
 flat(g,cam,6.25,-3.2,0,g=>{
  text(g,[['আজই:',100,200]],6,-150,{in:s.since('p10s17')+.1});
  text(g,[['৩০টা বিজ্ঞাপন',124,600]],0,0,{in:s.since('p10s17')+.45});
 });
 credit(g);
}});
})();
