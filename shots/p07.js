'use strict';
/* Part 7: then who buys? 7a factory floor, 7b wages against output, 7c the pile, 7d-7f one wheel seen three times. */
(()=>{
const PI=Math.PI;
const NOTE=(g,y=96)=>text(g,[['কাল্পনিক উদাহরণ',30,500,SUB]],96,y);
const lead=(g,str,x,y,size,at,opt={})=>text(g,[[str,size,200]],x,y,{in:at,...opt});
const key=(g,str,x,y,size,at,opt={},col=INK)=>text(g,[[str,size,600,col]],x,y,{in:at,...opt});

/* ---------- 7a: the whole frame is the hall; the words lie in a clearing along its rows ---------- */
const FA={dx:.90,dy:1.32,yaw:-10*DEG};
/* screen clearing for the words, measured along the hall's own axes */
const FA_TEXT={cx:600,cy:590,w:1200,h:560};
function faLayout(){
 for(let k=36;k>24;k-=.25){
  const cam=camera({k,yaw:FA.yaw,sx:960,sy:585});
  const wall=cam.toWorld(960,66)[1],[tx,ty]=cam.toWorld(FA_TEXT.cx,FA_TEXT.cy),hw=FA_TEXT.w/2/k,hh=FA_TEXT.h/2/(k*cam.SE);
  const cells=[];
  for(let r=-30;r<30;r++)for(let col=-45;col<45;col++){
   const x=col*FA.dx,y=r*FA.dy,[px,py]=cam.p(x,y);
   if(px<34||px>1886||py<150||py>1062||y<wall+1.8)continue;          // nothing runs over the roof
   if(px>1500&&py>985)continue;                                   // the credit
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
 robotArm(S,{x,y,turn:o.turn??0,scale,a1:.35+Math.sin(t*1.3+ph)*.3,a2:1.95+Math.sin(t*2.1+ph*2)*.3,grip:.5+.4*Math.sin(t*2.6+ph),...o});
}
function faFloor(g,c,L){
 groundPoly(g,c,rect(0,0,140,120),{fill:'#ebf3f1'});
 for(let i=-6;i<7;i++)groundPoly(g,c,[[i*9.9+.45,-40],[i*9.9+.45,40]],{stroke:'#d3e6e4',width:3,close:false,alpha:.7});
 // the north-light wall across the far end of the hall
 const by=L.wall,bw=4.2;
 for(let i=-9;i<9;i++){const x=i*bw,P=(a,z)=>c.p(x+a,by-((x+a)*Math.tan(0)),z);
  polyPath(g,[P(0,0),P(0,.8),P(bw*.92,2.1),P(bw*.92,0)]);g.fillStyle='#6fb8b3';g.fill();
  polyPath(g,[P(bw*.92,0),P(bw*.92,2.1),P(bw,2.1),P(bw,0)]);g.fillStyle='#0e827f';g.fill();
  polyPath(g,[P(.5,.25),P(.5,.65),P(bw*.55,.65),P(bw*.55,.25)]);g.fillStyle='#0c6a6a';g.fill();
 }
}
shot({id:'7a',from:['p07s01'],to:['p07s05',1],draw(g,s){
 const robots=s.since('p07s05')>=0,close=s.since('p07s02')<0;
 const L=s.once('layout',faLayout);
 const shown=robots?L.all.filter(p=>L.stay.has(p)):L.all;
 assertCount(shown.length,robots?300:1000,'7a workers');
 let cam=camera({k:L.k,yaw:FA.yaw,sx:960,sy:585});
 if(close)cam=cam.zoom(1.34+.1*inout(prog(s.t,0,s.cue('p07s02'))),110,FA_TEXT.cy);
 const S=scene(cam);
 S.decal((g,c)=>{faFloor(g,c,L);
  // the seven hundred places that are now empty
  if(robots)for(const p of L.all)if(!L.stay.has(p))groundPoly(g,c,rect(p.x,p.y+.08,.66,.9),{fill:'#e6f0ef',stroke:'#ffdb89',width:1,dash:[5,5]});
 });
 const on=(x,y)=>{const[a,b]=cam.p(x,y);return a>-80&&a<W+80&&b>-60&&b<H+140};
 shown.forEach((p,i)=>{if(!on(p.x,p.y))return;
  S.person({...p,dir:(hash(i+2)-.5)*.5,pose:'bench',ph:(s.t*.75+hash(i))%1});
  const[bx,by]=cam.p(p.x,p.y+.44);if(!(bx>1500&&by>985))faBench(S,p.x,p.y)});     // nothing behind the credit
 if(robots){let n=0;for(const p of L.arms)if(on(p.x,p.y))arm(S,p.x,p.y+.15,s.t,hash(n++*3.1)*TAU,1.25,{turn:(hash(n)-.5)*.5})}
 S.render(g,{shadow:.17});S.checkHeights();
 // the words, lying in the clearing along the rows
 flat(g,cam,L.tx-L.hw+100/L.k,L.ty-L.hh+34/(L.k*cam.SE),0,g=>{
  if(close){
   text(g,[['এখানেই সবচেয়ে',104,200]],0,170,{in:s.since('p07s01')+.3});
   text(g,[['গভীর ',170,600],['প্রশ্নটা',170,600,CORAL]],0,356,{in:s.since('p07s01',.3)});
   return;
  }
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

/* ---------- 7b: the money on the floor shrinks, the boxes triple (same tile, same carton: true to scale) ---------- */
const CARTON={top:'#a4cdca',front:'#1d918d',side:'#0d7574'};
function carton(g,c,x,y,z,s=.9,h=.62){
 drawPrism(g,c,rect(x,y,s,s),z,z+h,CARTON,{edge:'rgba(255,255,255,.75)'});
 groundPoly(g,c,rect(x,y,s*.2,s),{fill:'#e3efed',z:z+h});
 polyPath(g,[c.p(x-s*.1,y+s/2,z+h),c.p(x+s*.1,y+s/2,z+h),c.p(x+s*.1,y+s/2,z+h*.55),c.p(x-s*.1,y+s/2,z+h*.55)]);g.fillStyle='#bbd9d7';g.fill();
}
const MONEY={cols:20,rows:10,cell:.56,keep:9};
MONEY.w=MONEY.cols*MONEY.cell;MONEY.d=MONEY.rows*MONEY.cell;
const SIDE=[-7.0,7.0],LAYERS_B=3;
function moneyCoin(g,c,x,y){                             // one coin = one lakh taka
 const r=MONEY.cell*.43;
 drawPrism(g,c,circlePts(x,y,r,18),0,.15,{top:'#0c6a6a',front:'#063b3f',side:'#022428'},{edge:'rgba(255,255,255,.6)'});
 groundPoly(g,c,circlePts(x,y,r*.62,16),{stroke:'#bbd9d7',width:1.8,z:.15});
 groundPoly(g,c,circlePts(x,y,r*.2,10),{fill:'#bbd9d7',z:.15});
}
shot({id:'7b',from:['p07s06'],to:['p07s08',1],draw(g,s){
 const base=camera({k:66,yaw:-3*DEG,el:50*DEG,sx:960,sy:680});
 const cam=base.zoom(.99+.01*inout(s.u),960,700);
 const S=scene(cam).clearText({strict:true,legend:'১ মুদ্রা = ১ লাখ টাকা    ১ জন = ১০০ কর্মী'});
 const gone=s.since('p07s07',.35);                        // wages fall on the word
 let left=0,right=0,stacks=[0,0];
 SIDE.forEach((ox,side)=>{
  S.decal((g,c)=>{
   drawPrism(g,c,rect(ox,0,MONEY.w+.5,MONEY.d+.5),-.001,.001,'white');
   for(let r=0;r<MONEY.rows;r++)for(let i=0;i<MONEY.cols;i++){
    const x=ox+(i-(MONEY.cols-1)/2)*MONEY.cell,y=(r-(MONEY.rows-1)/2)*MONEY.cell;
    const lost=side==1&&i>=MONEY.keep;
    // the lost ones go column by column from the far right
    const u=lost?clamp((gone-(MONEY.cols-1-i)*.085-r*.008)/.3):0;
    if(u<1){if(u>0){g.save();g.globalAlpha=1-u;g.translate(0,-u*46);moneyCoin(g,c,x,y);g.restore()}else moneyCoin(g,c,x,y)}
    if(u>0)groundPoly(g,c,circlePts(x,y,MONEY.cell*.4,18),{stroke:CORAL,width:2.6,dash:[6,5],alpha:u});
   }
  });
  side==0?left=MONEY.cols*MONEY.rows:right=MONEY.keep*MONEY.rows;
  // cartons behind the money
  const xs=side==0?[0]:[-3.2,0,3.2];
  stacks[side]=xs.length;
  xs.forEach((dx,j)=>{
   const t0=side==0?-9:s.since('p07s06',j*.3+.0)+(j==0?.45:.1);
   const x=ox+dx,y=-MONEY.d/2-1.9;
   for(let l=0;l<LAYERS_B;l++){
    const u=clamp((t0-l*.09)/.32);if(u<=0)continue;
    const z=l*.8+(1-out(u))*1.1;
    S.item({x,y,key:S.cam.depth(x,y)+l*.001,draw:(g,c)=>{g.save();g.globalAlpha=clamp(u*3);carton(g,c,x,y,z,2.6,.8);g.restore()},
     shadow:(g,c)=>shadowPrism(g,c,rect(x,y,2.6,2.6),z,z+.8)});
   }
  });
 });
 assertCount(left,200,'7b wage tiles before (lakh)');assertCount(right,90,'7b wage tiles after (lakh)');
 assertCount(stacks[1],3*stacks[0],'7b output stacks');
 // the workers: one figure is a hundred people
 const crowd=[10,3];
 SIDE.forEach((ox,side)=>{for(let i=0;i<crowd[side];i++){
  const x=ox+(i-(crowd[side]-1)/2)*1.0,y=MONEY.d/2+.7+(i%2)*.18;
  S.person({x,y,...look(i+side*20,8),dir:PI+(hash(i+side)-.5)*.9+sway(s.t,i),bag:'none'});
 }});
 assertCount(crowd[0]*100,1000,'7b workers before');assertCount(crowd[1]*100,300,'7b workers after');
 S.render(g);S.checkHeights();
 // the two sums lie on the ground in front of their own money
 const lab=(side,a,b,col,at,at2)=>flat(g,cam,SIDE[side],MONEY.d/2+.7,0,g=>{
  const w=textWidth([[a,62,200],[b,128,600]],20),x=-w/2;
  const wa=textWidth([[a,62,200]]);
  text(g,[[a,62,200]],x,146,{in:at});
  text(g,[[b,128,600,col]],x+wa+20,146,{in:at2});
 });
 lab(0,'আগে','২ কোটি',INK,s.since('p07s06')+.3,s.since('p07s06')+.3);
 lab(1,'পরে','৯০ লাখ',CORAL,s.since('p07s07'),s.since('p07s07',.45));
 NOTE(g,66);
 const t8=s.since('p07s08'),t7=s.since('p07s07');
 const head=(a,b,at,at2)=>{const wa=textWidth([[a,80,200]]),wb=textWidth([[b,126,600]]),x=960-(wa+26+wb)/2;
  text(g,[[a,80,200]],x,212,{in:at});text(g,[[b,126,600]],x+wa+26,212,{in:at2})};
 if(t8>=0)head('পণ্য বাড়ল,','হাতে টাকা কমল',t8,s.since('p07s08',.4));
 else if(t7>=0)head('তবু মোট বেতন','নেমে এলো',t7,s.since('p07s07',.3));
 else head('উৎপাদন','তিনগুণ',s.since('p07s06')+.25,s.since('p07s06',.35));
 text(g,[['১ মুদ্রা = ১ লাখ টাকা    ১ জন = ১০০ কর্মী',28,500,SUB]],1824,66,{align:'right'});
 credit(g);
}});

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
const WH={R:9.4,r:5.6,walk:9.0,h:.28,gap:6*DEG,n:48,size:.85};
const ARC_MID=[-PI/2,0,PI/2,PI];                          // top, right, bottom, left (clockwise on screen)
const polar=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
function arcShape(mid,dir){                               // dir +1 clockwise, -1 the other way
 const span=PI/2-WH.gap,a0=mid-dir*span/2,a1=mid+dir*span/2,tip=dir*9*DEG,rm=(WH.R+WH.r)/2,pts=[],n=18;
 for(let i=0;i<=n;i++)pts.push(polar(WH.R,lerp(a0,a1-tip*.5,i/n)));
 pts.push(polar(rm,a1+tip*.5));
 for(let i=n;i>=0;i--)pts.push(polar(WH.r,lerp(a0,a1-tip*.5,i/n)));
 pts.push(polar(rm,a0+tip));
 return pts;
}
/* tone per arc: 0 white, 1 coral */
function wheel(g,c,{dir=1,turn=0,coral=[0,0,0,0],spokes=true,hub=true}={}){
 g.save();g.globalAlpha=.14;g.fillStyle=SHADOW;
 for(const m of ARC_MID){polyPath(g,arcShape(m,dir).map(p=>c.sh(p[0],p[1],WH.h*2.2)));g.fill()}
 g.restore();
 if(spokes){for(let i=0;i<4;i++){const a=turn+PI/4+i*PI/2,w=.16,o=polar(WH.r+.2,a),q=polar(WH.r-1.0,a),nx=-Math.sin(a)*w,ny=Math.cos(a)*w;
   drawPrism(g,c,[[q[0]+nx,q[1]+ny],[o[0]+nx,o[1]+ny],[o[0]-nx,o[1]-ny],[q[0]-nx,q[1]-ny]],0,.14,'pale',{edge:false})}}
 if(hub&&0){drawPrism(g,c,circlePts(0,0,1.25),0,.34,'pale');drawPrism(g,c,circlePts(0,0,.55),.34,.5,'mid',{edge:false})}
 ARC_MID.forEach((m,i)=>{const u=clamp(coral[i]);
  const mat={top:mix(PAPER,'#ffc647',u),front:mix('#47a8a3','#c58600',u),side:mix('#0e827f','#986400',u)};
  drawPrism(g,c,arcShape(m,dir),0,WH.h,mat,{edge:u>.5?'#ffe4a5':'#f3f7f6'});
  groundPoly(g,c,arcShape(m,dir),{stroke:u>.5?'#db9809':'#73b9b5',width:1.6,z:WH.h});
 });
}
/* distance walked along the rim: speed keyframes [t,speed], integrated */
function distance(keys,t){
 const v=x=>{if(x<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(x<keys[i][0])return lerp(keys[i-1][1],keys[i][1],ease((x-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));return keys[keys.length-1][1]};
 const n=Math.max(1,Math.ceil(Math.abs(t)/.04)),dt=t/n;let d=0;for(let i=0;i<n;i++)d+=v((i+.5)*dt)*dt;return d;
}
/* the words are written on the rim arcs: top and bottom in one line, the sides in two */
function onArc(g,cam,i,a,b,atA,atB,z=66){
 const side=i==1||i==3,[x,y]=polar(z<60?(i==2?6.35:side?7.15:6.9):i==2?6.45:7.0,ARC_MID[i]),q=z/66;
 flat(g,cam,x,y,-cam.yaw,g=>{
  if(!b){text(g,[[a,z,600]],0,22*q,{align:'center',in:atA});return}
  if(side){text(g,[[a,z,600]],0,-6*q,{align:'center',in:atA});text(g,[[b,58*q,200]],0,60*q,{align:'center',in:atB})}
  else{const w=textWidth([[a,z,600],[b,58*q,200]],14),wa=textWidth([[a,z,600]]);
   text(g,[[a,z,600]],-w/2,22*q,{in:atA});text(g,[[b,58*q,200]],-w/2+wa+14,22*q,{in:atB})}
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
 const base=camera({k:64,el:44*DEG,sx:960,sy:556});
 const cam=base.zoom(.985+.02*inout(s.u),960,556);
 const t1=s.cue('p07s11'),t2=s.cue('p07s11',.7),slow=s.cue('p07s11',.26);
 const keys=[[0,1.35],[t1,1.3],[slow+.6,.85],[t2,.75],[t2+1.6,.34]];
 const d=distance(keys,s.t),turn=d/WH.walk;
 const S=scene(cam).clearText({strict:true});
 S.decal((g,c)=>wheel(g,c,{dir:1,turn,coral:[ease(s.since('p07s11')/.4),0,0,0]}));
 let onRim=0;
 for(let i=0;i<WH.n;i++){
  const w=wave(i),leave=w==1?t1+.15+hash(i)*.25:w==2?t2+hash(i)*.2:1e9;
  const a0=i/WH.n*TAU;
  const P={...look(i,41),bag:hash(i*9)<.25?'pack':'none',size:WH.size};
  if(s.t<leave){
   const a=a0+turn,[x,y]=polar(WH.walk,a);onRim++;
   S.person({...P,x,y,z:WH.h,dir:face(-Math.sin(a),Math.cos(a)),s:(d+i*.37)/WH.size});
  }else{                                                 // steps off the rim, straight out, and stays there
   const a=a0+distance(keys,leave)/WH.walk,to=w==1?10.8:10.05;
   const path=[polar(WH.walk,a),polar(to,a)],len=to-WH.walk;
   const q=walk(path,s.t,leave,leave+len/1.15,{startFace:face(-Math.sin(a),Math.cos(a)),face:face(Math.cos(a),Math.sin(a)),size:WH.size});
   const r=Math.hypot(q.x,q.y);
   S.person({...P,...q,z:r<WH.R?WH.h:0,red:s.t>leave+.25,pose:'stand'});
  }
 }
 assert(onRim==48||onRim<=48,'7d rim');
 S.render(g);S.checkHeights();
 onArc(g,cam,0,'কাজ','কমে',s.since('p07s10')+.3,s.since('p07s11'));
 onArc(g,cam,1,'আয়','কমে',s.since('p07s10')+.4,s.since('p07s11',.26));
 onArc(g,cam,2,'কেনাকাটা','কমে',s.since('p07s10')+.5,s.since('p07s11',.45));
 onArc(g,cam,3,'বিক্রি','কমে',s.since('p07s10')+.6,s.since('p07s11',.52));
 hubText(g,cam,'চাকা',112,'ধীর হয়',150,CORAL,s.since('p07s10',.45),s.since('p07s11',.75));
 credit(g);
}});

shot({id:'7e',from:['p07s12'],to:['p07s14',1],draw(g,s){
 const base=camera({k:56,yaw:14*DEG,el:55*DEG,sx:960,sy:548});
 const u=inout(prog(s.t,0,s.cue('p07s13')));
 const cam=base.with({yaw:lerp(34,14,u)*DEG}).zoom(.93+.06*u,960,548);      // the view swings round with the turn
 const inA=s.cue('p07s14',.02),inB=s.cue('p07s14',.72);
 const keys=[[0,.35],[s.cue('p07s12',.45),.45],[s.cue('p07s13'),.8],[inA,1.05],[inB+1,1.4]];
 const d=distance(keys,s.t),turn=-d/WH.walk;              // the other way
 const S=scene(cam).clearText({strict:true});
 S.decal((g,c)=>wheel(g,c,{dir:-1,turn,coral:[0,0,0,0]}));
 let onRim=0;
 for(let i=0;i<WH.n;i++){
  const w=wave(i),a0=i/WH.n*TAU,P={...look(i,41),bag:hash(i*9)<.25?'pack':'none',size:WH.size};
  const onRimAt=a=>{const[x,y]=polar(WH.walk,a);onRim++;S.person({...P,x,y,z:WH.h,dir:face(Math.sin(a),-Math.cos(a)),s:(d+i*.37)/WH.size})};
  if(w==0){onRimAt(a0+turn);continue}
  const from=w==2?10.05:10.8,dur=(from-WH.walk)/1.15,t1=(w==2?inA:inB)+hash(i)*.3,t0=t1-dur;
  if(s.t>=t1){onRimAt(a0+turn);continue}
  const a=a0-distance(keys,t1)/WH.walk;                  // the free place will be here when they arrive
  const q=walk([polar(from,a),polar(WH.walk,a)],s.t,t0,t1,{startFace:face(-Math.cos(a),-Math.sin(a)),size:WH.size});
  const r=Math.hypot(q.x,q.y);
  S.person({...P,...q,z:r<WH.R?WH.h:0,red:s.t<t0,pose:'stand'});
 }
 S.render(g);S.checkHeights();
 onArc(g,cam,0,'দাম কমে',null,s.since('p07s13',.6),48);
 onArc(g,cam,3,'বিক্রি','বাড়ে',s.since('p07s14',.1),s.since('p07s14',.1),46);
 onArc(g,cam,2,'ব্যবসা বড় হয়',null,s.since('p07s14',.42),s.since('p07s14',.42),48);
 onArc(g,cam,1,'লোক','লাগে',s.since('p07s14',.75),s.since('p07s14',.75),46);
 hubText(g,cam,'উল্টো দিকেও',84,'ঘোরে',176,INK,s.since('p07s12',.3),s.since('p07s12',.6));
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
const ROPES=[ // group corner, word
 {G:[-17.6,9.2],w:'মজুরি'},{G:[-17.6,-7.4],w:'কর'},{G:[17.6,-7.4],w:'প্রশিক্ষণ'},{G:[17.6,9.2],w:'নীতি'}];
const PAIRS=6;
shot({id:'7f',from:['p07s15'],to:['p07s17',1],draw(g,s){
 const base=camera({k:47,el:56*DEG,sx:960,sy:556});
 const cam=base.zoom(.975+.025*inout(s.u),960,556);
 const taut=ease(s.since('p07s16',.05)/.5);
 const turn=inout(s.since('p07s17')/(s.cue('p07s17',1)-s.cue('p07s17')+.4))*11*DEG;
 const S=scene(cam);
 S.decal((g,c)=>wheel(g,c,{dir:1,turn,coral:[0,0,0,0],spokes:false}));
 let held=0;const labels=[];
 ROPES.forEach((o,i)=>{
  const[gx,gy]=o.G,D=Math.hypot(gx,gy),ga=Math.atan2(gy,gx),a0=ga-Math.acos(WH.R/D);
  const A0=polar(WH.R,a0),len=Math.hypot(gx-A0[0],gy-A0[1]),ux=(gx-A0[0])/len,uy=(gy-A0[1])/len;
  const A=polar(WH.R,a0+turn),first=len-6.3;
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
  labels.push({a:A0,ux,uy,len:first,w:o.w,i});
 });
 assertCount(held,4*PAIRS*2,'7f people on the ropes');
 S.render(g);S.checkHeights();
 labels.forEach(r=>{                                      // each word lies along its own rope, on the outer side
  const p=cam.p(r.a[0]+r.ux*r.len*.5,r.a[1]+r.uy*r.len*.5,.7),q=cam.p(r.a[0]+r.ux*(r.len*.5+1),r.a[1]+r.uy*(r.len*.5+1),.7);
  let ang=Math.atan2(q[1]-p[1],q[0]-p[0]);if(ang>PI/2)ang-=PI;if(ang<-PI/2)ang+=PI;ang=clamp(ang,-52*DEG,52*DEG);
  const nx=-Math.sin(ang),ny=Math.cos(ang),c=cam.p(0,0),out=(p[0]-c[0])*nx+(p[1]-c[1])*ny>0?1:-1;
  g.save();g.translate(p[0],p[1]);g.rotate(ang);
  text(g,[[r.w,100,600]],0,out>0?104:-34,{align:'center',in:s.since('p07s17',r.i*.25)});
  g.restore();
 });
 const b=s.since('p07s16'),[hx,hy]=cam.p(0,0);
 if(b<0){
  text(g,[['কোন দিকে ঘুরবে,',50,200]],hx,hy-62,{align:'center',in:s.since('p07s15')+.3});
  text(g,[['যন্ত্র',82,600]],hx,hy+28,{align:'center',in:s.since('p07s15',.55)});
  text(g,[['ঠিক করে না',58,600]],hx,hy+104,{align:'center',in:s.since('p07s15',.62)});
 }else{
  text(g,[['ঠিক করে',68,200]],hx,hy-48,{align:'center',in:b+.05});
  text(g,[['মানুষ',128,600,CORAL]],hx,hy+88,{align:'center',in:s.since('p07s16',.4)});
 }
 credit(g);
}});
})();
