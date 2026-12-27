'use strict';
/* Part 7: then who buys? 7a factory floor, 7c the pile, 7d-7f one wheel seen three times. Cards are in a4.js. */
(()=>{
const PI=Math.PI;
const NOTE=(g,y=96)=>text(g,[['কাল্পনিক উদাহরণ',30,500,SUB]],96,y);
const lead=(g,str,x,y,size,at,opt={})=>text(g,[[str,size,200]],x,y,{in:at,...opt});
const key=(g,str,x,y,size,at,opt={},col=INK)=>text(g,[[str,size,600,col]],x,y,{in:at,...opt});

/* ---------- 7a: the whole frame is the hall; the words lie in a clearing along its rows ---------- */
const PITCH={dx:.90,dy:1.32,yaw:-10*DEG};
/* screen clearing for the words, measured along the hall's own axes */
const FA_TEXT={cx:600,cy:590,w:1200,h:560};
function faLayout(){
 for(let k=36;k>24;k-=.25){
  const cam=camera({k,yaw:PITCH.yaw,sx:960,sy:585});
  const wall=cam.toWorld(960,66)[1],[tx,ty]=cam.toWorld(FA_TEXT.cx,FA_TEXT.cy),hw=FA_TEXT.w/2/k,hh=FA_TEXT.h/2/(k*cam.SE);
  const cells=[];
  for(let r=-30;r<30;r++)for(let col=-45;col<45;col++){
   const x=col*PITCH.dx,y=r*PITCH.dy,[px,py]=cam.p(x,y);
   if(px<60||px>1860||py<170||py>1020||y<wall+1.8)continue;          // nothing runs over the roof
   if(px>1460&&py>945)continue;                                   // the credit
   if(Math.abs(x-tx)<hw&&Math.abs(y-ty)<hh)continue;
   cells.push({x,y,cc:col,r,px});
  }
  if(cells.length<1000)continue;
  // exactly a thousand: the surplus comes off the front rows' ends, so the hall keeps a clean shape
  cells.sort((a,b)=>a.r-b.r||a.cc-b.cc);
  const all=cells.slice(0,1000).map((q,i)=>{const h=hash(i*5.3);return{...q,...look(i,5),wear:h<.30?'salwar':h<.45?'saree':h<.8?'shirt':'tee',hair:h<.14?'hijab':h<.28?'orna':undefined,bag:'none'}});
  // the three hundred who stay are one block at the right end
  const stay=new Set(all.slice().sort((a,b)=>b.px-a.px||a.r-b.r).slice(0,300));
  // arms stand on every third empty seat, clear of the roof, the frame edge and the people who stayed
  const arms=all.filter(p=>{if(stay.has(p)||(p.r%3+3)%3||(p.cc%3+3)%3)return false;const[px,py]=cam.p(p.x,p.y+.15);
   return p.y>wall+2.4&&px>60&&px<1860&&py<1030&&!all.some(q=>stay.has(q)&&Math.abs(q.x-p.x)<2.0&&Math.abs(q.y-p.y)<1.7)});
  return{k,all,stay,arms,wall,tx,ty,hw,hh};
 }
 throw new Error('7a: no scale fits a thousand');
}
function faBench(S,x,y){
 const top=rect(x,y+.44,.72,.34);
 S.item({x,y:y+.44,draw:(g,c)=>{drawPrism(g,c,rect(x,y+.44,.62,.22),0,.62,'mid',{edge:false});drawPrism(g,c,top,.62,.76,'white',{edge:false})},
  shadow:(g,c)=>shadowPrism(g,c,top,0,.76)});
}
function limb(g,pts,w,col){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';polyPath(g,pts,false);g.stroke()}
/* the kit arm, working over the belt in front of it */
function arm(S,x,y,t,ph,scale=1,o={}){
 robotArm(S,{x,y,mat:'white',turn:o.turn??0,scale,a1:.35+Math.sin(t*1.3+ph)*.3,a2:1.95+Math.sin(t*2.1+ph*2)*.3,grip:.5+.4*Math.sin(t*2.6+ph),...o});
}
function faFloor(g,c,L){
 groundPoly(g,c,rect(0,0,140,120),{fill:'#06393e'});
 for(let i=-6;i<7;i++)groundPoly(g,c,[[i*9.9+.45,-40],[i*9.9+.45,40]],{stroke:'#0c5a5f',width:3,close:false,alpha:.7});
 // the north-light wall across the far end of the hall
 const by=L.wall,bw=4.2;
 for(let i=-9;i<9;i++){const x=i*bw,P=(a,z)=>c.p(x+a,by-((x+a)*Math.tan(0)),z);
  polyPath(g,[P(0,0),P(0,.8),P(bw*.92,2.1),P(bw*.92,0)]);g.fillStyle='#0c5a5f';g.fill();
  polyPath(g,[P(bw*.92,0),P(bw*.92,2.1),P(bw,2.1),P(bw,0)]);g.fillStyle='#0a4a50';g.fill();
  polyPath(g,[P(.5,.25),P(.5,.65),P(bw*.55,.65),P(bw*.55,.25)]);g.fillStyle='#48a8a3';g.fill();
 }
}
shot({id:'7a',from:['p07s02'],to:['p07s05',1],draw(g,s){
 const robots=s.since('p07s05')>=0;
 const L=s.once('layout',faLayout);
 const shown=robots?L.all.filter(p=>L.stay.has(p)):L.all;
 assertCount(shown.length,robots?300:1000,'7a workers');
 let cam=camera({k:L.k,yaw:PITCH.yaw,sx:960,sy:585});
 const S=scene(cam);
 S.decal((g,c)=>{faFloor(g,c,L);
  // the seven hundred places that are now empty
  if(robots)for(const p of L.all)if(!L.stay.has(p))groundPoly(g,c,rect(p.x,p.y+.08,.66,.9),{fill:'#0a4a50',stroke:'#ffc647',width:1.5,dash:[5,5]});
 });
 const on=(x,y)=>{const[a,b]=cam.p(x,y);return a>-80&&a<W+80&&b>-60&&b<H+140};
 shown.forEach((p,i)=>{if(!on(p.x,p.y))return;
  S.person({...p,dir:(hash(i+2)-.5)*.5,pose:'bench',ph:(s.t*.75+hash(i))%1});
  const[bx,by]=cam.p(p.x,p.y+.44);if(!(bx>1460&&by>945))faBench(S,p.x,p.y)});     // nothing behind the credit
 if(robots){let n=0;for(const p of L.arms)if(on(p.x,p.y))arm(S,p.x,p.y+.15,s.t,hash(n++*3.1)*TAU,1.25,{turn:(hash(n)-.5)*.5})}
 S.render(g,{shadow:.17});S.checkHeights();
 // the words, lying in the clearing along the rows
 flat(g,cam,L.tx-L.hw+100/L.k,L.ty-L.hh+34/(L.k*cam.SE),0,g=>{
  const at=robots?s.since('p07s05'):s.since('p07s02');
  text(g,[['কাল্পনিক উদাহরণ',34,500,SUB]],6,38);
  text(g,[[robots?'অটোমেশনের পর':'একটা কারখানায়',80,200]],2,136,{in:at+.2});
  text(g,[[robots?'৩০০':'১,০০০',robots?250:220,600,robots?CORAL:INK],[' কর্মী',robots?150:170,600]],0,robots?346:326,{in:robots?at+.2:s.since('p07s02',.3)});
  const small=(a,b,t)=>text(g,[[a,58,200],[b,80,600]],6,434,{gap:18,in:t});
  if(robots)small('গড় বেতন','৩০,০০০ টাকা',s.since('p07s05',.6));
  else if(s.since('p07s04')>=0)small('মাসে মোট বেতন','২ কোটি টাকা',s.since('p07s04',.3));
  else small('গড় বেতন','২০,০০০ টাকা',s.since('p07s03'));
 });
 credit(g);
}});

/* cartons: the pile in 7c */
const CARTON={top:'#a4cdca',front:'#1d918d',side:'#0d7574'};
function carton(g,c,x,y,z,s=.9,h=.62){
 drawPrism(g,c,rect(x,y,s,s),z,z+h,CARTON,{edge:'rgba(255,255,255,.75)'});
 groundPoly(g,c,rect(x,y,s*.2,s),{fill:'#e3efed',z:z+h});
 polyPath(g,[c.p(x-s*.1,y+s/2,z+h),c.p(x+s*.1,y+s/2,z+h),c.p(x+s*.1,y+s/2,z+h*.55),c.p(x-s*.1,y+s/2,z+h*.55)]);g.fillStyle='#bbd9d7';g.fill();
}

/* ---------- 7c: the pile, and six people ---------- */
shot({id:'7c',from:['p07s09'],to:['p07s09',1],draw(g,s){
 const base=camera({k:80,yaw:38*DEG,el:31*DEG,sx:1296,sy:764,sun:[1.25,.62]});
 const cam=base.zoom(1+.06*out(s.t/Math.max(.1,s.dur)),1300,700);
 const pile=s.once('pile',()=>{const o=[],R=rng(77),N=9,S0=.92,H0=.66;
  for(let l=0;l<N;l++){const n=N-l;for(let r=0;r<n;r++)for(let i=0;i<n;i++){
   if(l>=5&&R()<.14)continue;
   o.push({x:(i-(n-1)/2)*S0+R.range(-.04,.04),y:(r-(n-1)/2)*S0+R.range(-.04,.04),l,z:l*H0})}}
  // boxes that slid off and lie about
  for(const[x,y]of[[-5.3,1.6],[-4.9,3.4],[-2.6,5.3],[1.4,5.6],[5.4,2.4],[-5.6,-1.2]])o.push({x,y,l:0,z:0});
  return o});
 const S=scene(cam).clearText({strict:true});
 S.item({x:0,y:0,key:cam.depth(0,0),draw:(g,c)=>{
   pile.slice().sort((a,b)=>a.l-b.l||c.depth(a.x,a.y)-c.depth(b.x,b.y)).forEach(b=>carton(g,c,b.x,b.y,b.z,.9,.66))},
  shadow:(g,c)=>pile.forEach(b=>shadowPrism(g,c,rect(b.x,b.y,.9,.9),b.z,b.z+.66))});
 // six people in front, in screen places turned into floor places
 const six=s.once('six',()=>[[420,945],[530,985],[640,930],[750,990],[865,945],[975,1000]].map(([px,py],i)=>{
  const[x,y]=base.toWorld(px,py);return{x,y,...look(i,31),dir:face(-x,-y)+(hash(i)-.5)*.3,pose:['stand','hips','wait','stand','wait','stand'][i],bag:['none','shoulder','none','pack','none','case'][i]}}));
 assertCount(six.length,6,'7c people');
 six.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i,.05)}));
 S.render(g,{shadow:.18});S.checkHeights();
 lead(g,'কিনবে',112,330,200,s.since('p07s09')+.3);
 key(g,'কে?',96,660,330,s.since('p07s09',.3),{},CORAL);
 credit(g);
}});

/* ---------- the wheel (7d, 7e, 7f): one object, three states ---------- */
const WH={R:9.5,r:5.0,walk:9.35,h:.28,gap:6*DEG,n:48,size:.72,kx:1.3};
const ARC_MID=[-PI/2,0,PI/2,PI];                          // top, right, bottom, left (clockwise on screen)
const polar=(r,a,kx=1)=>[Math.cos(a)*r*kx,Math.sin(a)*r];            // kx widens the wheel of 7d, 7e
/* metres really walked on the wide rim from angle 0, so that feet stay planted */
const RIM=(()=>{const n=720,o=[0];for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;o.push(o[i]+Math.hypot(Math.sin(a)*WH.kx,Math.cos(a))*TAU/n*WH.walk)}return o})();
const rimLen=a=>{const u=a/TAU,w=Math.floor(u),f=(u-w)*720,i=Math.floor(f);return w*RIM[720]+lerp(RIM[i],RIM[i+1],f-i)};
function arcShape(mid,dir,R=WH.R,r=WH.r,kx=1){                               // dir +1 clockwise, -1 the other way
 const span=PI/2-WH.gap,a0=mid-dir*span/2,a1=mid+dir*span/2,tip=dir*9*DEG,rm=(R+r)/2,pts=[],n=18;
 for(let i=0;i<=n;i++)pts.push(polar(R,lerp(a0,a1-tip*.5,i/n),kx));
 pts.push(polar(rm,a1+tip*.5,kx));
 for(let i=n;i>=0;i--)pts.push(polar(r,lerp(a0,a1-tip*.5,i/n),kx));
 pts.push(polar(rm,a0+tip,kx));
 return pts;
}
/* tone per arc: 0 white, 1 coral */
function wheel(g,c,{dir=1,turn=0,coral=[0,0,0,0],spokes=false,hub=false,lit=[1,1,1,1],R=WH.R,r=WH.r,kx=1}={}){
 g.save();g.globalAlpha=.14;g.fillStyle=SHADOW;
 for(const m of ARC_MID){polyPath(g,arcShape(m,dir,R,r,kx).map(p=>c.sh(p[0],p[1],WH.h*2.2)));g.fill()}
 g.restore();
 if(spokes){for(let i=0;i<4;i++){const a=turn+PI/4+i*PI/2,w=.16,o=polar(WH.r+.2,a),q=polar(WH.r-1.0,a),nx=-Math.sin(a)*w,ny=Math.cos(a)*w;
   drawPrism(g,c,[[q[0]+nx,q[1]+ny],[o[0]+nx,o[1]+ny],[o[0]-nx,o[1]-ny],[q[0]-nx,q[1]-ny]],0,.14,'pale',{edge:false})}}
 if(hub&&0){drawPrism(g,c,circlePts(0,0,1.25),0,.34,'pale');drawPrism(g,c,circlePts(0,0,.55),.34,.5,'mid',{edge:false})}
 ARC_MID.forEach((m,i)=>{const u=clamp(coral[i]),l=clamp(lit[i]),dim=c=>mix('#0f6a6a',c,l);
  const mat={top:dim(mix(PAPER,'#ffc647',u)),front:dim(mix('#47a8a3','#c58600',u)),side:dim(mix('#0e827f','#986400',u))};
  drawPrism(g,c,arcShape(m,dir,R,r,kx),0,WH.h,mat,{edge:u>.5?'#ffe4a5':dim('#f3f7f6')});
  groundPoly(g,c,arcShape(m,dir,R,r,kx),{stroke:u>.5?'#db9809':dim('#73b9b5'),width:1.6,z:WH.h});
 });
}
/* distance walked along the rim: speed keyframes [t,speed], integrated */
function distance(keys,t){
 const v=x=>{if(x<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(x<keys[i][0])return lerp(keys[i-1][1],keys[i][1],ease((x-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));return keys[keys.length-1][1]};
 const n=Math.max(1,Math.ceil(Math.abs(t)/.04)),dt=t/n;let d=0;for(let i=0;i<n;i++)d+=v((i+.5)*dt)*dt;return d;
}
/* the words are written on the rim arcs: top and bottom in one line, the sides in two */
function onArc(g,cam,i,a,b,atA,atB,z=84){
 const side=i==1||i==3,[x,y]=polar(side?7.05:i==0?7.1:6.68,ARC_MID[i],WH.kx),q=z/66;
 if(i==2)z*=.95;
 flat(g,cam,x,y,-cam.yaw,g=>{
  if(!b){text(g,[[a,z,600,DARK]],0,22*q,{align:'center',in:atA});return}
  if(side){text(g,[[a,z,600,DARK]],0,-6*q,{align:'center',in:atA});text(g,[[b,58*q,300,DARK]],0,60*q,{align:'center',in:atB})}
  else{const w=textWidth([[a,z,600],[b,58*q,300]],14),wa=textWidth([[a,z,600]]);
   text(g,[[a,z,600,DARK]],-w/2,22*q,{in:atA});text(g,[[b,58*q,300,DARK]],-w/2+wa+14,22*q,{in:atB})}
 },WH.h);
}
/* the headline sits in the clearing in the middle of the wheel */
function hubText(g,cam,a,as,b,bs,col,atA,atB){
 const[x,y]=cam.p(0,0);
 text(g,[[a,as,200]],x,y-28,{align:'center',in:atA});
 text(g,[[b,bs,600,col]],x,y-28+bs*1.04,{align:'center',in:atB});
}
const wave=i=>i%2==1?1:i%4==2?2:0;                        // 1 leaves first, 2 leaves next, 0 stays
shot({id:'7d',from:['p07s10'],to:['p07s11',1],draw(g,s){
 const cam=camera({k:55,el:50*DEG,sx:960,sy:540,sun:[.3,.16]});          // stands still: the words are fixed to their segments
 const t1=s.cue('p07s11'),t2=s.cue('p07s11',.7),slow=s.cue('p07s11',.26);
 const keys=[[0,1.35],[t1,1.3],[slow+.6,.85],[t2,.75],[t2+1.6,.34]];
 const d=distance(keys,s.t),turn=d/WH.walk;
 const S=scene(cam).clearText({strict:true});
 S.decal((g,c)=>wheel(g,c,{dir:1,turn,coral:[ease(s.since('p07s11')/.4),0,0,0],kx:WH.kx}));
 let onRim=0;
 for(let i=0;i<WH.n;i++){
  const w=wave(i),leave=w==1?t1+.15+hash(i)*.25:w==2?t2+hash(i)*.2:1e9;
  const a0=i/WH.n*TAU;
  const P={...look(i,41),bag:hash(i*9)<.25?'pack':'none',size:WH.size};
  if(s.t<leave){
   const a=a0+turn,[x,y]=polar(WH.walk,a,WH.kx);onRim++;
   S.person({...P,x,y,z:WH.h,dir:face(-Math.sin(a)*WH.kx,Math.cos(a)),s:(rimLen(a)+i*.37)/WH.size});
  }else{                                                 // steps off the rim, straight out, and stays there
   const a=a0+distance(keys,leave)/WH.walk,to=w==1?10.7:10.2;
   const path=[polar(WH.walk,a,WH.kx),polar(to,a,WH.kx)],len=Math.hypot(path[1][0]-path[0][0],path[1][1]-path[0][1]);
   const q=walk(path,s.t,leave,leave+len/1.15,{startFace:face(-Math.sin(a)*WH.kx,Math.cos(a)),face:face(Math.cos(a)*WH.kx,Math.sin(a)),size:WH.size});
   const r=Math.hypot(q.x/WH.kx,q.y);
   S.person({...P,...q,z:r<WH.R?WH.h:0,red:s.t>leave+.25,pose:'stand'});
  }
 }
 assert(onRim==48||onRim<=48,'7d rim');
 S.render(g);S.checkHeights();
 onArc(g,cam,0,'কাজ','কমে',s.since('p07s10')+.3,s.since('p07s11'));
 onArc(g,cam,1,'আয়','কমে',s.since('p07s10')+.4,s.since('p07s11',.26));
 onArc(g,cam,2,'কেনাকাটা','কমে',s.since('p07s10')+.5,s.since('p07s11',.45));
 onArc(g,cam,3,'বিক্রি','কমে',s.since('p07s10')+.6,s.since('p07s11',.52));
 hubText(g,cam,'চাকা',96,'ধীর হয়',126,CORAL,s.since('p07s10',.45),s.since('p07s11',.75));
 credit(g);
}});

shot({id:'7e',from:['p07s12'],to:['p07s14',1],draw(g,s){
 const cam=camera({k:55,el:50*DEG,sx:960,sy:540,sun:[.3,.16]});
 const inA=s.cue('p07s14',.02),inB=s.cue('p07s14',.72);
 const keys=[[0,.35],[s.cue('p07s12',.45),.45],[s.cue('p07s13'),.8],[inA,1.05],[inB+1,1.4]];
 const d=distance(keys,s.t),turn=-d/WH.walk;              // the other way
 const S=scene(cam).clearText({strict:true});
 const at=[s.since('p07s13',.35),s.since('p07s14',.72),s.since('p07s14',.4),s.since('p07s14',.08)];   // each segment lights with its word
 S.decal((g,c)=>wheel(g,c,{dir:-1,turn,lit:at.map(t=>ease(t/.3)),kx:WH.kx}));
 let onRim=0;
 for(let i=0;i<WH.n;i++){
  const w=wave(i),a0=i/WH.n*TAU,P={...look(i,41),bag:hash(i*9)<.25?'pack':'none',size:WH.size};
  const onRimAt=a=>{const[x,y]=polar(WH.walk,a,WH.kx);onRim++;S.person({...P,x,y,z:WH.h,dir:face(Math.sin(a)*WH.kx,-Math.cos(a)),s:(3*RIM[720]+i*.37-rimLen(a))/WH.size})};      // walked distance must stay positive
  if(w==0){onRimAt(a0+turn);continue}
  const from=w==2?10.2:10.7,dur=(from-WH.walk)*1.2/1.15,t1=(w==2?inA:inB)+hash(i)*.3,t0=t1-dur;
  if(s.t>=t1){onRimAt(a0+turn);continue}
  const a=a0-distance(keys,t1)/WH.walk;                  // the free place will be here when they arrive
  const q=walk([polar(from,a,WH.kx),polar(WH.walk,a,WH.kx)],s.t,t0,t1,{startFace:face(-Math.cos(a)*WH.kx,-Math.sin(a)),size:WH.size});
  const r=Math.hypot(q.x/WH.kx,q.y);
  S.person({...P,...q,z:r<WH.R?WH.h:0,red:s.t<t0,pose:'stand'});
 }
 S.render(g);S.checkHeights();
 onArc(g,cam,0,'দাম কমে',null,at[0],null,64);
 onArc(g,cam,3,'বিক্রি','বাড়ে',at[3],at[3],64);
 onArc(g,cam,2,'ব্যবসা বড় হয়',null,at[2],null,64);
 onArc(g,cam,1,'লোক','লাগে',at[1],at[1],64);
 hubText(g,cam,'উল্টো দিকেও',76,'ঘোরে',136,INK,s.since('p07s12',.06),s.since('p07s12',.4));
 credit(g);
}});

/* tug of war: the figures have no such pose, so bend their skeleton for poses 'tug0'..'tug4' only.
   Feet stay where they are; hips and shoulders go back, arms straight to the rope (var: which side it is on). */
const baseSkeleton=skeleton;
skeleton=function(P){
 const tug=/^tug(\d)$/.exec(P.pose||'');if(!tug)return baseSkeleton(P);
 const J=baseSkeleton({...P,pose:'stand',arm:'down'}),k=+tug[1]/4,a=lerp(5,27,k)*DEG,hz=lerp(.90,.82,k),hy=lerp(-.02,-.17,k);
 const up=(d,x=0)=>[x,hy-d*Math.sin(a),hz+d*Math.cos(a)];
 J.pelvis=[0,hy,hz];J.waist=up(.15);J.chest=up(.37);J.neck=up(.56);J.head=up(.755);
 J.sh=[-1,1].map(q=>up(.50,q*.185));J.hip=[-1,1].map(q=>[q*.085,hy,hz]);
 const rope=(P.var|0)%12==1?-.15:.15;
 for(let i=0;i<2;i++){
  [J.knee[i],J.ankle[i]]=ik(J.hip[i],[i?.11:-.11,i?.02:.27,.08],.43,.42,[0,1,0]);
  const sh=J.sh[i],to=[rope+(i?.04:-.04),sh[1]+(i?.54:.47),1.09];
  [J.elbow[i],J.hand[i]]=ik(sh,to,.29,.27,[i?.5:-.5,0,-1]);J.toe[i]=i?.05:-.05;
 }
 return J;
};
/* 7f: nobody on the rim and nothing in the middle; four crowds hold it by thick ropes */
const ROPES=[{G:[-17.6,9.2]},{G:[-17.6,-7.4]},{G:[17.6,-7.4]},{G:[17.6,9.2]}];   // group corners
const PAIRS=6,HUB={R:10.6,r:7.0};
shot({id:'7f',from:['p07s15'],to:['p07s15',1],draw(g,s){
 const base=camera({k:47,el:56*DEG,sx:960,sy:556});
 const cam=base.zoom(.975+.025*inout(s.u),960,556);
 const taut=ease(s.since('p07s15',.5)/.6);
 const turn=Math.sin(s.since('p07s15',.5)*2.4)*2.5*DEG*taut;          // pulled both ways, not decided yet
 const S=scene(cam);
 S.decal((g,c)=>wheel(g,c,{dir:1,turn,R:HUB.R,r:HUB.r}));
 let held=0;
 ROPES.forEach((o,i)=>{
  const[gx,gy]=o.G,D=Math.hypot(gx,gy),ga=Math.atan2(gy,gx),a0=ga-Math.acos(HUB.R/D);
  const A0=polar(HUB.R,a0),len=Math.hypot(gx-A0[0],gy-A0[1]),ux=(gx-A0[0])/len,uy=(gy-A0[1])/len;
  const A=polar(HUB.R,a0+turn),first=len-6.3;
  for(let j=0;j<PAIRS*2;j++){
   const side=j%2?1:-1,L=first+Math.floor(j/2)*1.08+(j%2)*.5,x=A0[0]+ux*L,y=A0[1]+uy*L;
   S.person({x:x-uy*side*.22,y:y+ux*side*.22,...look(i*PAIRS*2+j,53),dir:face(-ux,-uy),pose:'tug'+Math.round(taut*4),var:side>0?1:2,bag:'none',wear:['shirt','tee','salwar','shirt'][(i+j)%4],size:1.12});held++;
  }
  const end=[A0[0]+ux*(len+.2),A0[1]+uy*(len+.2)],front=[A0[0]+ux*(first+.2),A0[1]+uy*(first+.2)];
  const pt=u=>u<.6?[lerp(A[0],front[0],u/.6),lerp(A[1],front[1],u/.6),lerp(WH.h+.1,1.08,u/.6)-Math.sin(u/.6*PI)*.8*(1-taut)]
    :[lerp(front[0],end[0],(u-.6)/.4),lerp(front[1],end[1],(u-.6)/.4),1.08];
  const M=34;
  for(let k=0;k<M;k++){const a=pt(k/M),b=pt((k+1)/M),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
   S.item({x:mx,y:my,key:cam.depth(mx,my),
    draw:(g,c)=>{limb(g,[c.p(...a),c.p(...b)],c.k*.22,INK)},
    shadow:(g,c)=>limb(g,[c.sh(...a),c.sh(...b)],c.k*.18,'#000')})}
  S.decal((g,c)=>{g.fillStyle=INK;const q=c.p(A[0],A[1],WH.h);g.beginPath();g.ellipse(q[0],q[1],c.k*.5,c.k*.4,0,0,TAU);g.fill()});
 });
 assertCount(held,4*PAIRS*2,'7f people on the ropes');
 S.render(g);S.checkHeights();
 const[hx,hy]=cam.p(0,0);
 FA.line(g,s.since('p07s15'),.25,'কোন দিকে ঘুরবে,',hx,hy-80,52,200,INK,100,'center');
 FA.line(g,s.since('p07s15'),.8,'যন্ত্র',hx,hy+32,104,600,CORAL,100,'center');
 FA.line(g,s.since('p07s15'),1.05,'ঠিক করে না',hx,hy+108,56,600,INK,100,'center');
 credit(g);
}});
})();
