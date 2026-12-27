'use strict';
/* Part 7: then who buys? 7a factory floor, 7b wages against output, 7c the pile, 7d-7f one wheel seen three times. */
(()=>{
const PI=Math.PI;
const NOTE=(g,y=96)=>text(g,[['কাল্পনিক উদাহরণ',30,500,SUB]],96,y);
const lead=(g,str,x,y,size,at,opt={})=>text(g,[[str,size,200]],x,y,{in:at,...opt});
const key=(g,str,x,y,size,at,opt={},col=INK)=>text(g,[[str,size,600,col]],x,y,{in:at,...opt});

/* ---------- 7a: a thousand at their benches, then three hundred and the arms ---------- */
const FA={cols:40,rows:25,dx:.90,dy:1.36};
FA.w=FA.cols*FA.dx;FA.d=FA.rows*FA.dy;
const FA_KEEP=12;                                        // columns that still have people
const faX=c=>(c-(FA.cols-1)/2)*FA.dx, faY=r=>(r-(FA.rows-1)/2)*FA.dy;
const faCam=()=>camera({k:29,yaw:-11*DEG,sx:1268,sy:568});
function faBench(S,x,y){
 const top=rect(x,y+.44,.72,.34);
 S.item({x,y:y+.44,draw:(g,c)=>{drawPrism(g,c,rect(x,y+.44,.62,.22),0,.62,'mid',{edge:false});drawPrism(g,c,top,.62,.76,'white',{edge:false})},
  shadow:(g,c)=>shadowPrism(g,c,top,0,.76)});
}
function limb(g,pts,w,col){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';polyPath(g,pts,false);g.stroke()}
function robotArm(S,x,y,t,ph,scale=1,z=0){
 const pose=()=>{const a=.9+Math.sin(t*1.3+ph)*.55,c=Math.cos(a),s=Math.sin(a),r=(.52+.12*Math.sin(t*2.1+ph*2))*scale;
  return[[x,y,z+.42*scale],[x-c*.18*scale,y-s*.18*scale,z+1.32*scale],[x+c*r,y+s*r,z+1.22*scale],[x+c*(r+.06),y+s*(r+.06),z+(.80+.14*Math.sin(t*2.1+ph))*scale]]};
 S.item({x,y,draw:(g,c)=>{
   drawPrism(g,c,circlePts(x,y,.34*scale,14),z,z+.42*scale,'mid',{edge:false});
   const q=pose().map(p=>c.p(...p)),k=c.k*scale;
   limb(g,[q[0],q[1]],k*.25,'#1c333e');limb(g,[q[1],q[2]],k*.19,'#2c4956');limb(g,[q[2],q[3]],k*.10,'#1c333e');
   g.fillStyle='#8a9da5';for(const i of[0,1,2]){g.beginPath();g.arc(q[i][0],q[i][1],k*.085,0,TAU);g.fill()}
   const[a,b]=q[3];limb(g,[[a-k*.13,b+k*.12],[a-k*.11,b],[a+k*.11,b],[a+k*.13,b+k*.12]],k*.055,INK)},
  shadow:(g,c)=>{shadowPrism(g,c,circlePts(x,y,.34*scale,10),z,z+.42*scale,z);limb(g,pose().map(p=>c.sh(p[0],p[1],p[2],z)),c.k*scale*.16,'#000')}});
}
function faFloor(g,c,robots){
 const hw=FA.w/2+.9,hd=FA.d/2+.9;
 drawPrism(g,c,rect(0,0,hw*2,hd*2),-.55,0,'white');
 // the north-light back wall says factory
 const by=-hd+.15,n=10,bw=hw*2/n;
 for(let i=0;i<n;i++){const x=-hw+i*bw;
  const P=(a,z)=>c.p(x+a,by,z);
  polyPath(g,[P(0,0),P(0,1.15),P(bw*.92,2.45),P(bw*.92,0)]);g.fillStyle='#9fb1b9';g.fill();
  polyPath(g,[P(bw*.92,0),P(bw*.92,2.45),P(bw,2.45),P(bw,0)]);g.fillStyle='#637983';g.fill();
  polyPath(g,[P(.45,.35),P(.45,.95),P(bw*.55,.95),P(bw*.55,.35)]);g.fillStyle='#3f5864';g.fill();
 }
 // aisle paint
 for(let i=1;i<4;i++){const x=faX(i*10-1)+FA.dx/2;groundPoly(g,c,[[x,-hd+.6],[x,hd-.3]],{stroke:'#cdd9dd',width:3,close:false})}
 if(robots)for(let r=0;r<FA.rows;r+=2){const y=faY(r)+.95,x0=faX(FA_KEEP)-.2,x1=FA.w/2+.3;
  groundPoly(g,c,[[x0,y-.3],[x1,y-.3],[x1,y+.3],[x0,y+.3]],{fill:'#a9bbc2'});
  groundPoly(g,c,[[x0,y],[x1,y]],{stroke:'#7d939c',width:2,dash:[5,12],close:false})}
}
shot({id:'7a',from:['p07s01'],to:['p07s05',1],draw(g,s){
 const robots=s.since('p07s05')>=0,close=s.since('p07s02')<0;
 const people=s.once('people',()=>{const o=[];for(let r=0;r<FA.rows;r++)for(let c=0;c<FA.cols;c++){const i=r*FA.cols+c,h=hash(i*5.3);
  o.push({x:faX(c),y:faY(r),c,r,...look(i,5),wear:h<.30?'salwar':h<.45?'saree':h<.8?'shirt':'tee',hair:h<.14?'hijab':h<.28?'orna':undefined,bag:'none'})}return o});
 const shown=robots?people.filter(p=>p.c<FA_KEEP):people;
 assertCount(shown.length,robots?300:1000,'7a workers');
 let cam=faCam().zoom(1+.035*inout(s.u),1268,568);
 if(close){ // the question: standing at the edge of the floor, close
  const u=inout(prog(s.t,0,s.cue('p07s02')+.01)),w=faCam(),q=w.p(faX(0)-1,faY(14),0);
  cam=w.zoom(3.3+.25*u,q[0],q[1]).pan(930-q[0],640-q[1]);
 }
 const S=scene(cam);
 S.decal((g,c)=>faFloor(g,c,robots));
 const on=(x,y)=>{const[a,b]=cam.p(x,y);return a>-80&&a<W+80&&b>-60&&b<H+140};
 shown.forEach((p,i)=>{if(!on(p.x,p.y))return;
  S.person({...p,dir:(hash(i+2)-.5)*.5,pose:'bench',ph:(s.t*.75+hash(i))%1,hair:p.hair});
  faBench(S,p.x,p.y)});
 if(robots){let n=0;for(let r=0;r<FA.rows;r+=2)for(let c=FA_KEEP+1;c<FA.cols;c+=2){const x=faX(c),y=faY(r)+.25;if(on(x,y))robotArm(S,x,y,s.t,hash(n++*3.1)*TAU,1.05)}}
 S.render(g,{shadow:.17});S.checkHeights();
 if(close){
  lead(g,'এখানেই সবচেয়ে',96,478,92,s.since('p07s01')+.3);
  key(g,'গভীর প্রশ্নটা',92,650,150,s.since('p07s01',.35));
 }else{
  NOTE(g);
  const x=92;
  lead(g,robots?'অটোমেশনের পর':'একটা কারখানায়',x+4,230,64,robots?s.since('p07s05'):s.since('p07s02'));
  key(g,(robots?'৩০০':'১,০০০')+' কর্মী',x,368,124,robots?s.since('p07s05'):s.since('p07s02',.3));
  lead(g,'গড় বেতন',x+4,520,54,robots?s.since('p07s05',.55):s.since('p07s03'));
  key(g,(robots?'৩০,০০০':'২০,০০০')+' টাকা',x,618,86,robots?s.since('p07s05',.62):s.since('p07s03',.35));
  if(!robots){lead(g,'মাসে মোট বেতন',x+4,776,54,s.since('p07s04'));key(g,'২ কোটি টাকা',x,884,98,s.since('p07s04',.4))}
 }
 credit(g,{pill:true});
}});

/* ---------- 7b: the money on the floor shrinks, the boxes triple (same tile, same carton: true to scale) ---------- */
const CARTON={top:'#b4c6ce',front:'#748d99',side:'#4d6773'};
function carton(g,c,x,y,z,s=.9,h=.62){
 drawPrism(g,c,rect(x,y,s,s),z,z+h,CARTON,{edge:'rgba(255,255,255,.75)'});
 groundPoly(g,c,rect(x,y,s*.2,s),{fill:'#e4ecee',z:z+h});
 polyPath(g,[c.p(x-s*.1,y+s/2,z+h),c.p(x+s*.1,y+s/2,z+h),c.p(x+s*.1,y+s/2,z+h*.55),c.p(x-s*.1,y+s/2,z+h*.55)]);g.fillStyle='#c3d2d8';g.fill();
}
const MONEY={cols:20,rows:10,cell:.56,keep:9};
MONEY.w=MONEY.cols*MONEY.cell;MONEY.d=MONEY.rows*MONEY.cell;
const SIDE=[-7.5,7.5],LAYERS_B=4;
function moneyTile(g,c,x,y){
 const a=MONEY.cell*.84,b=MONEY.cell*.80;
 drawPrism(g,c,rect(x,y,a,b),0,.14,{top:'#4c6772',front:'#1c333e',side:'#10222b'},{edge:'rgba(255,255,255,.55)'});
 groundPoly(g,c,rect(x,y,a*.22,b),{fill:'#c3d2d8',z:.14});
}
shot({id:'7b',from:['p07s06'],to:['p07s08',1],draw(g,s){
 const base=camera({k:54,yaw:-9*DEG,el:50*DEG,sx:960,sy:668});
 const cam=base.zoom(.985+.028*inout(s.u),960,640);
 const S=scene(cam);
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
    if(u<1){if(u>0){g.save();g.globalAlpha=1-u;g.translate(0,-u*46);moneyTile(g,c,x,y);g.restore()}else moneyTile(g,c,x,y)}
    if(u>0)groundPoly(g,c,rect(x,y,MONEY.cell*.8,MONEY.cell*.76),{stroke:CORAL,width:2.6,dash:[7,5],alpha:u});
   }
  });
  side==0?left=MONEY.cols*MONEY.rows:right=MONEY.keep*MONEY.rows;
  // cartons behind the money
  const xs=side==0?[0]:[-2.1,0,2.1];
  stacks[side]=xs.length;
  xs.forEach((dx,j)=>{
   const t0=side==0?-9:s.since('p07s06',j*.3+.0)+(j==0?.45:.1);
   const x=ox+dx,y=-MONEY.d/2-1.5;
   for(let l=0;l<LAYERS_B;l++){
    const u=clamp((t0-l*.09)/.32);if(u<=0)continue;
    const z=l*.62+(1-out(u))*1.4;
    S.item({x,y,key:S.cam.depth(x,y)+l*.001,draw:(g,c)=>{g.save();g.globalAlpha=clamp(u*3);carton(g,c,x,y,z,1.3);g.restore()},
     shadow:(g,c)=>shadowPrism(g,c,rect(x,y,1.3,1.3),z,z+.62)});
   }
  });
 });
 assertCount(left,200,'7b wage tiles before (lakh)');assertCount(right,90,'7b wage tiles after (lakh)');
 assertCount(stacks[1],3*stacks[0],'7b output stacks');
 // the workers: one figure is a hundred people
 const crowd=[10,3];
 SIDE.forEach((ox,side)=>{for(let i=0;i<crowd[side];i++){
  const x=ox+(i-(crowd[side]-1)/2)*1.0,y=MONEY.d/2+1.05+(i%2)*.22;
  S.person({x,y,...look(i+side*20,8),dir:PI+(hash(i+side)-.5)*.9+sway(s.t,i),bag:'none'});
 }});
 assertCount(crowd[0]*100,1000,'7b workers before');assertCount(crowd[1]*100,300,'7b workers after');
 S.render(g);S.checkHeights();
 const lab=(side,a,b,at)=>flat(g,cam,SIDE[side]-MONEY.w/2,MONEY.d/2+2.55,0,g=>{
  const w=textWidth([[a,50,200],[b,70,600]],18);
  text(g,[[a,50,200],[b,70,600]],(MONEY.w*cam.k-w)/2,56,{gap:18,in:at});
 });
 lab(0,'আগে বেতন',' ২ কোটি',s.since('p07s06')+.3);
 lab(1,'পরে বেতন',' ৯০ লাখ',s.since('p07s07',.55));
 NOTE(g);
 const t8=s.since('p07s08'),t7=s.since('p07s07');
 if(t8>=0){
  lead(g,'পণ্য বাড়ল,',960,170,84,s.since('p07s08'),{align:'center'});
  key(g,'হাতে টাকা কমল',960,324,140,s.since('p07s08',.45),{align:'center'});
 }else if(t7>=0){
  lead(g,'মোট বেতন',960,170,84,t7,{align:'center'});
  text(g,[['২ কোটি থেকে ৯০ লাখ',128,600,CORAL]],960,316,{align:'center',in:s.since('p07s07',.35)});
 }else{
  lead(g,'উৎপাদন',960,170,84,s.since('p07s06')+.25,{align:'center'});
  key(g,'তিনগুণ',960,330,168,s.since('p07s06',.4),{align:'center'});
 }
 legend(g,'১ টুকরো = ১ লাখ টাকা   ১ জন = ১০০ কর্মী');
 credit(g);
}});

/* ---------- 7c: the pile, and six people ---------- */
shot({id:'7c',from:['p07s09'],to:['p07s09',1],draw(g,s){
 const base=camera({k:80,yaw:38*DEG,el:31*DEG,sx:1330,sy:790,sun:[1.25,.62]});
 const cam=base.zoom(1+.06*out(s.t/Math.max(.1,s.dur)),1300,700);
 const pile=s.once('pile',()=>{const o=[],R=rng(77),N=9,S0=.92,H0=.66;
  for(let l=0;l<N;l++){const n=N-l;for(let r=0;r<n;r++)for(let i=0;i<n;i++){
   if(l>=5&&R()<.14)continue;
   o.push({x:(i-(n-1)/2)*S0+R.range(-.04,.04),y:(r-(n-1)/2)*S0+R.range(-.04,.04),l,z:l*H0})}}
  // boxes that slid off and lie about
  for(const[x,y]of[[-5.3,1.6],[-4.9,3.4],[-2.6,5.3],[1.4,5.6],[5.4,2.4],[-5.6,-1.2]])o.push({x,y,l:0,z:0});
  return o});
 const S=scene(cam);
 S.item({x:0,y:0,key:cam.depth(0,0),draw:(g,c)=>{
   pile.slice().sort((a,b)=>a.l-b.l||c.depth(a.x,a.y)-c.depth(b.x,b.y)).forEach(b=>carton(g,c,b.x,b.y,b.z,.9,.66))},
  shadow:(g,c)=>pile.forEach(b=>shadowPrism(g,c,rect(b.x,b.y,.9,.9),b.z,b.z+.66))});
 // six people in front, in screen places turned into floor places
 const six=s.once('six',()=>[[420,945],[530,985],[640,930],[750,990],[865,945],[975,1000]].map(([px,py],i)=>{
  const[x,y]=base.toWorld(px,py);return{x,y,...look(i,31),dir:face(-x,-y)+(hash(i)-.5)*.3,pose:['stand','hips','wait','stand','wait','stand'][i],bag:['none','shoulder','none','pack','none','case'][i]}}));
 assertCount(six.length,6,'7c people');
 six.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i,.05)}));
 S.render(g,{shadow:.18});S.checkHeights();
 lead(g,'কিনবে',112,330,200,s.since('p07s09')+.25);
 key(g,'কে?',96,660,330,s.since('p07s09',.6),{},CORAL);
 credit(g,{pill:true});
}});

/* ---------- the wheel (7d, 7e, 7f): one object, three states ---------- */
const WH={R:8.7,r:6.5,walk:7.6,h:.28,gap:7*DEG,n:48};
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
 if(spokes){for(let i=0;i<4;i++){const a=turn+PI/4+i*PI/2,w=.16,o=polar(WH.r+.2,a),q=polar(1.1,a),nx=-Math.sin(a)*w,ny=Math.cos(a)*w;
   drawPrism(g,c,[[q[0]+nx,q[1]+ny],[o[0]+nx,o[1]+ny],[o[0]-nx,o[1]-ny],[q[0]-nx,q[1]-ny]],0,.14,'pale',{edge:false})}}
 if(hub){drawPrism(g,c,circlePts(0,0,1.25),0,.34,'pale');drawPrism(g,c,circlePts(0,0,.55),.34,.5,'mid',{edge:false})}
 ARC_MID.forEach((m,i)=>{const u=clamp(coral[i]);
  const mat={top:mix(PAPER,'#ff786b',u),front:mix('#8da2ac','#d93b2e',u),side:mix('#637983','#b02d23',u)};
  drawPrism(g,c,arcShape(m,dir),0,WH.h,mat,{edge:u>.5?'#ffd0ca':'#ffffff'});
  groundPoly(g,c,arcShape(m,dir),{stroke:u>.5?'#e0473a':'#9fb3bc',width:1.6,z:WH.h});
 });
}
/* distance walked along the rim: speed keyframes [t,speed], integrated */
function distance(keys,t){
 const v=x=>{if(x<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(x<keys[i][0])return lerp(keys[i-1][1],keys[i][1],ease((x-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));return keys[keys.length-1][1]};
 const n=Math.max(1,Math.ceil(Math.abs(t)/.04)),dt=t/n;let d=0;for(let i=0;i<n;i++)d+=v((i+.5)*dt)*dt;return d;
}
/* the arc labels lie inside the wheel, one in each quarter */
function quarter(g,cam,i,a,b,atA,atB,colB=INK){
 const[x,y]=polar(3.95,ARC_MID[i]);
 flat(g,cam,x,y,-cam.yaw,g=>{
  if(b){text(g,[[a,58,600]],0,-4,{align:'center',in:atA});text(g,[[b,50,200,colB]],0,56,{align:'center',in:atB})}
  else text(g,[[a,56,600]],0,18,{align:'center',in:atA});
 },WH.h*0);
}
const wave=i=>i%2==1?1:i%4==2?2:0;                        // 1 leaves first, 2 leaves next, 0 stays
shot({id:'7d',from:['p07s10'],to:['p07s11',1],draw(g,s){
 const base=camera({k:50,sx:1280,sy:552});
 const cam=base.zoom(1+.03*inout(s.u),1280,552);
 const t1=s.cue('p07s11'),t2=s.cue('p07s11',.7),slow=s.cue('p07s11',.26);
 const keys=[[0,1.35],[t1,1.3],[slow+.6,.85],[t2,.75],[t2+1.6,.34]];
 const d=distance(keys,s.t),turn=d/WH.walk;
 const S=scene(cam);
 S.decal((g,c)=>wheel(g,c,{dir:1,turn,coral:[ease(s.since('p07s11')/.4),0,0,0]}));
 let onRim=0;
 for(let i=0;i<WH.n;i++){
  const w=wave(i),leave=w==1?t1+.15+hash(i)*.25:w==2?t2+hash(i)*.2:1e9;
  const a0=i/WH.n*TAU;
  const P={...look(i,41),bag:hash(i*9)<.25?'pack':'none'};
  if(s.t<leave){
   const a=a0+turn,[x,y]=polar(WH.walk,a);onRim++;
   S.person({...P,x,y,z:WH.h,dir:face(-Math.sin(a),Math.cos(a)),s:d+i*.37});
  }else{                                                 // steps off the rim, straight out, and stays there
   const a=a0+distance(keys,leave)/WH.walk,to=w==1?11.0:9.75;
   const path=[polar(WH.walk,a),polar(to,a)],len=to-WH.walk;
   const q=walk(path,s.t,leave,leave+len/1.15,{startFace:face(-Math.sin(a),Math.cos(a)),face:face(Math.cos(a),Math.sin(a))});
   const r=Math.hypot(q.x,q.y);
   S.person({...P,...q,z:r<WH.R?WH.h:0,red:s.t>leave+.25,pose:'stand'});
  }
 }
 assert(onRim==48||onRim<=48,'7d rim');
 S.render(g);S.checkHeights();
 quarter(g,cam,0,'কাজ','কমে',s.since('p07s10')+.3,s.since('p07s11'),CORAL);
 quarter(g,cam,1,'আয়','কমে',s.since('p07s10')+.4,s.since('p07s11',.26));
 quarter(g,cam,2,'কেনাকাটা','কমে',s.since('p07s10')+.5,s.since('p07s11',.45));
 quarter(g,cam,3,'বিক্রি','কমে',s.since('p07s10')+.6,s.since('p07s11',.52));
 lead(g,'চাকা',104,500,150,s.since('p07s10',.45));
 key(g,'ধীর হয়',96,706,176,s.since('p07s11',.75));
 credit(g,{pill:true});
}});

shot({id:'7e',from:['p07s12'],to:['p07s14',1],draw(g,s){
 const base=camera({k:60,yaw:14*DEG,el:43*DEG,sx:690,sy:585});
 const cam=base.zoom(1+.035*inout(s.u),690,585);
 const inA=s.cue('p07s14',.02),inB=s.cue('p07s14',.72);
 const keys=[[0,.35],[s.cue('p07s12',.45),.45],[s.cue('p07s13'),.8],[inA,1.05],[inB+1,1.4]];
 const d=distance(keys,s.t),turn=-d/WH.walk;              // the other way
 const S=scene(cam);
 S.decal((g,c)=>wheel(g,c,{dir:-1,turn,coral:[1-ease(s.since('p07s14',.3)/.8),0,0,0]}));
 let onRim=0;
 for(let i=0;i<WH.n;i++){
  const w=wave(i),a0=i/WH.n*TAU,P={...look(i,41),bag:hash(i*9)<.25?'pack':'none'};
  const onRimAt=a=>{const[x,y]=polar(WH.walk,a);onRim++;S.person({...P,x,y,z:WH.h,dir:face(Math.sin(a),-Math.cos(a)),s:d+i*.37})};
  if(w==0){onRimAt(a0+turn);continue}
  const from=w==2?9.9:11.0,dur=(from-WH.walk)/1.15,t1=(w==2?inA:inB)+hash(i)*.3,t0=t1-dur;
  if(s.t>=t1){onRimAt(a0+turn);continue}
  const a=a0-distance(keys,t1)/WH.walk;                  // the free place will be here when they arrive
  const q=walk([polar(from,a),polar(WH.walk,a)],s.t,t0,t1,{startFace:face(-Math.cos(a),-Math.sin(a))});
  const r=Math.hypot(q.x,q.y);
  S.person({...P,...q,z:r<WH.R?WH.h:0,red:s.t<t0,pose:'stand'});
 }
 S.render(g);S.checkHeights();
 quarter(g,cam,0,'দাম কমে',null,s.since('p07s13',.6));
 quarter(g,cam,3,'বিক্রি বাড়ে',null,s.since('p07s14',.1));
 quarter(g,cam,2,'ব্যবসা বড়',null,s.since('p07s14',.42));
 quarter(g,cam,1,'লোক লাগে',null,s.since('p07s14',.75));
 lead(g,'উল্টো দিকেও',1826,420,104,s.since('p07s12',.3),{align:'right'});
 key(g,'ঘোরে',1830,666,236,s.since('p07s12',.6),{align:'right'});
 credit(g,{pill:true});
}});

/* 7f: nobody on the rim; four groups hold it by ropes */
const ROPES=[ // group corner, word
 {G:[-15.2,8.6],w:'মজুরি'},{G:[-15.2,-6.6],w:'কর'},{G:[15.2,-6.6],w:'প্রশিক্ষণ'},{G:[15.2,8.6],w:'নীতি'}];
shot({id:'7f',from:['p07s15'],to:['p07s17',1],draw(g,s){
 const base=camera({k:41,el:58*DEG,sx:960,sy:668});
 const cam=base.zoom(.98+.035*inout(s.u),960,668);
 const taut=ease(s.since('p07s16',.05)/.5);
 const turn=inout(s.since('p07s17')/(s.cue('p07s17',1)-s.cue('p07s17')+.4))*11*DEG;
 const S=scene(cam);
 S.decal((g,c)=>wheel(g,c,{dir:1,turn,coral:[0,0,0,0]}));
 robotArm(S,0,0,s.since('p07s16')<0?s.t:s.cue('p07s16'),1.2,1.55,.5);    // the machine stops; it does not decide
 let held=0;
 const ropes=ROPES.map((o,i)=>{
  const[gx,gy]=o.G,D=Math.hypot(gx,gy),ga=Math.atan2(gy,gx),a0=ga-Math.acos(WH.R/D);
  const A0=polar(WH.R,a0),len=Math.hypot(gx-A0[0],gy-A0[1]),ux=(gx-A0[0])/len,uy=(gy-A0[1])/len;
  const A=polar(WH.R,a0+turn);
  for(let j=0;j<6;j++){
   const L=len-5.6+j*1.05,x=A0[0]+ux*L,y=A0[1]+uy*L,side=(j%2?1:-1)*.2;
   S.person({x:x-uy*side,y:y+ux*side,...look(i*6+j,53),dir:face(-ux,-uy),pose:taut>.5?'push':'carry',bag:'none'});held++;
  }
  const end=[A0[0]+ux*(len+.5),A0[1]+uy*(len+.5)],front=[A0[0]+ux*(len-5.3),A0[1]+uy*(len-5.3)];
  // rope in short pieces so that each one sorts against the people
  const pt=u=>{ // from the wheel to the hand of the first person, then through the hands
   return u<.62?[lerp(A[0],front[0],u/.62),lerp(A[1],front[1],u/.62),lerp(WH.h+.1,1.0,u/.62)-Math.sin(u/.62*PI)*.75*(1-taut)]
    :[lerp(front[0],end[0],(u-.62)/.38),lerp(front[1],end[1],(u-.62)/.38),1.0]};
  const M=34;
  for(let k=0;k<M;k++){const a=pt(k/M),b=pt((k+1)/M);
   S.item({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,key:cam.depth((a[0]+b[0])/2,(a[1]+b[1])/2)+.12,
    draw:(g,c)=>limb(g,[c.p(...a),c.p(...b)],c.k*.11,INK),shadow:(g,c)=>limb(g,[c.sh(...a),c.sh(...b)],c.k*.09,'#000')})}
  S.decal((g,c)=>{g.fillStyle=INK;const q=c.p(A[0],A[1],WH.h);g.beginPath();g.ellipse(q[0],q[1],c.k*.3,c.k*.24,0,0,TAU);g.fill()});
  return{a:A,b:front,ux,uy,w:o.w};
 });
 assertCount(held,24,'7f people on the ropes');
 S.render(g);S.checkHeights();
 ropes.forEach((r,i)=>{                                    // each word lies along its own rope
  let ang=Math.atan2(r.b[1]-r.a[1],r.b[0]-r.a[0]);if(ang>PI/2)ang-=PI;if(ang<-PI/2)ang+=PI;
  const mx=lerp(r.a[0],r.b[0],.6),my=lerp(r.a[1],r.b[1],.6),below=i==0||i==3;
  flat(g,cam,mx,my,ang,g=>text(g,[[r.w,70,600]],0,below?84:-30,{align:'center',in:s.since('p07s17',i*.25)}));
 });
 const b=s.since('p07s16');
 if(b<0){
  lead(g,'কোন দিকে ঘুরবে,',960,136,80,s.since('p07s15')+.25,{align:'center'});
  key(g,'যন্ত্র ঠিক করে না',960,268,120,s.since('p07s15',.6),{align:'center'});
 }else{
  lead(g,'ঠিক করে',960,128,86,b+.05,{align:'center'});
  key(g,'মানুষ',960,296,180,s.since('p07s16',.45),{align:'center'});
 }
 credit(g,{pill:true});
}});
})();
