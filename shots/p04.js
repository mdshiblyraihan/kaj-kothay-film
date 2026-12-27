'use strict';
/* Part 4: the first step. */

/* positions of the approved frame: 42 on the five standing steps, 12 waiting in front of the missing one */
function stair_cast(){
 const R=rng(42),{COLS,ROWS,DX,DY,W:AW,D:AD}=STAIR,ink=[],red=[];
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){R();R();ink.push({row:r,c,v:(r*5+c*3+((R()*3)|0))%14,col:(R()*3)|0});R()}
 // the loose crowd of the approved layout (only its 12 nearest are in this shot)
 const taken=[],s2w=(sx,sy)=>[(sx-1526)/66,(sy-600)/(66*Math.sin(EL))];
 for(const[x0,x1,y0,y1,n]of[[70,920,455,990,72],[1000,1150,450,790,6]]){let got=0,tries=0;const md=n>20?60:46;
  while(got<n&&tries<60000){tries++;const x=R.range(x0,x1),y=R.range(y0,y1),need=tries>30000?52:md;
   if(taken.some(q=>Math.hypot(x-q[0],(y-q[1])*1.35)<need))continue;taken.push([x,y]);got++;
   const v=(R()*14)|0;if(R()<.6)R();else R();red.push({a:s2w(x,y),v,sx:x,sy:y})}}
 const per=[0,9,9,8,8,8],slots=[];
 for(let i=1;i<ROWS;i++)for(let j=0;j<per[i];j++){const u=(j+.5)/per[i];slots.push({i,x:-AW/2+.55+u*(AW-1.1)+R.range(-.14,.14),y:(STAIR.strip(i)[0]+STAIR.strip(i)[1])/2+R.range(-.34,.3)})}
 const on=ink.slice().sort((p,q)=>p.row-q.row||p.c-q.c).map((p,n)=>{const s=slots[n],h=Math.PI+((n*37)%11-5)*.11;
  return{x:s.x,y:s.y,strip:s.i,v:p.v,col:p.col,var:n,dir:(n%4==0?.5-(n%3)*.4:h)-30*DEG,
   pose:n%9==4?'raise':n%11==3?'phone':'stand'}});
 const wait=[[-3.9,1.3],[-2.95,2.05],[-2.2,1.15],[-1.45,2.5],[-.75,1.2],[-3.4,3.0],[.15,2.0],[-1.95,3.7],[.95,1.15],[-.35,3.35],[1.5,2.7],[-4.6,2.5]];
 const near=red.filter(p=>p.sx<1200).sort((p,q)=>(q.sx+q.sy*.8)-(p.sx+p.sy*.8)).slice(0,12);
 const waiting=near.map((p,n)=>({x:wait[n][0]-.2,y:AD/2+wait[n][1]-.1,v:[0,9,3,11,6,13,4,8,5,2,10,1][n],col:0,red:true,var:n,dir:Math.PI+R.range(-.5,.5)-30*DEG}));
 assertCount(on.length,42,'4d stair');
 return{on,waiting};
}
shot({id:'4d',from:['p04s12'],to:['p04s13',1],draw(g,s){
 const{on,waiting}=s.once('cast',stair_cast);
 const drop=s.cue('p04s13',.56);                       // the word "প্রথম ধাপটা"
 const fall=inQ((s.t-drop)/.32),first=STAIR.STEP*(1-fall);
 const cam=STAIR.cam().zoom(.975+.025*out(s.t/(drop+.5)),1100,620);
 const S=scene(cam),steps=stairs(S,{first,outline:clamp((s.t-drop-.05)/.3)});
 on.forEach((p,i)=>S.person({...p,on:steps[p.strip],dir:p.dir+sway(s.t,i,.08)}));
 waiting.forEach((p,i)=>{
  // the three at the back are still arriving
  if(i==7||i==9||i==5){const w=walk([[p.x-.5,p.y+2],[p.x,p.y]],s.t,-.3+i*.05,1.9+i*.05,{face:p.dir});S.person({...p,...w})}
  else S.person({...p,dir:p.dir+sway(s.t,i+40,.09)})});
 S.render(g);
 // chips of the breaking step
 const f=prog(s.t,drop,drop+.65);
 if(f>0&&f<1){const[,y1]=STAIR.strip(0);for(let i=0;i<34;i++){const x=-STAIR.W/2+STAIR.W*hash(i),y=y1-hash(i+50)*.5,up=Math.max(0,STAIR.STEP*(1-f*2.2)+Math.sin(f*Math.PI)*hash(i+9)*.5);
   const[px,py]=cam.p(x,y+f*(hash(i+3)*1.6),up),r=(5+hash(i+7)*13)*(1-f);g.fillStyle=i%3?'#bccad0':PAPER;g.save();g.translate(px,py);g.rotate(f*6*(hash(i)-.5));g.fillRect(-r,-r*.6,r*2,r*1.2);g.restore()}}
 // the words lie along the edge of the steps
 flat(g,cam,-STAIR.W/2,STAIR.D/2,0,g=>{
  text(g,[['হারিয়ে যাচ্ছে',112,200]],-52,-170,{align:'right'});     // there from the first frame
  text(g,[['প্রথম ধাপটা',172,600,CORAL]],-48,-4,{align:'right',in:s.t-drop-.1});
 });
 source(g,'Stanford, আগস্ট ২০২৬ (যুক্তরাষ্ট্রের তথ্য)');credit(g);
}});

/* ---------- 4a: the shadow of a chip comes over people at work ---------- */
function p4a_desks(){
 const d=[];
 for(let r=0;r<9;r++)for(let c=0;c<13;c++){const x=(c-6)*2.75+(r%2)*1.2+(hash(r*13+c)-.5)*.3,y=(r-4)*2.55+(hash(c*7+r)-.5)*.3;d.push({x,y,i:r*13+c})}
 return d;
}
shot({id:'4a',from:['p04s01'],to:['p04s02',1],draw(g,s){
 const cam=camera({k:56,yaw:27*DEG,el:55*DEG,sx:960,sy:560}).zoom(1+.05*inout(s.u),960,540);
 const desks=s.once('d',()=>{const base=camera({k:56,yaw:27*DEG,el:55*DEG,sx:960,sy:560});
  return p4a_desks().filter(d=>{const[x,y]=base.p(d.x,d.y);return x>-90&&x<2010&&y>-60&&y<1150&&!(d.x<4.6&&d.y>-2.6&&d.y<9.6)&&!(x>1530&&y>985)})});
 const S=scene(cam).clearText();
 desks.forEach((d,n)=>{
  const q=desk(S,{x:d.x,y:d.y,screen:n%3!=1}),[x,y]=q.seat;
  chair(S,{x,y,scale:.66,turn:0,sitter:true});
  S.person({x,y,...look(d.i,81),pose:'sitchair',dir:sway(s.t,n,.12)});
 });
 S.render(g,{shadow:.17});S.checkHeights();
 // the chip itself stays out of sight: only what it casts
 const u=inout(prog(s.t,.1,s.dur+.6)),L=layer('chip4a',.07);
 L.save();L.translate(lerp(2350,1600,u),lerp(-420,470,u));L.rotate(-.22);L.fillStyle=SHADOW;
 const a=440;L.fillRect(-a,-a*.8,2*a,1.6*a);
 for(let i=0;i<7;i++){const o=-a*.8+i*a*.265;L.fillRect(o-36,-a*.8-190,72,200);L.fillRect(o-36,a*.8-10,72,200);
  if(i<6){const v=-a*.62+i*a*.25;L.fillRect(-a-190,v-36,200,72);L.fillRect(a-10,v-36,200,72)}}
 L.restore();
 g.save();g.globalAlpha=.34;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(L.canvas,0,0,W,H);g.restore();
 const lay=(y,runs,t,x=-11.6)=>flat(g,cam,x,y,0,g=>text(g,runs,0,0,{in:t}));
 lay(4.4,[['এর মধ্যে এসেছে এআই',104,200]],s.since('p04s02')<0?s.since('p04s01')+.25:-1);
 lay(1.0,[['এআই কি',150,200]],s.since('p04s02'));
 lay(4.8,[['সবার চাকরি',178,600,CORAL]],s.since('p04s02',.2));
 lay(8.5,[['খাচ্ছে?',172,600]],s.since('p04s02',.45));
 credit(g);
}});

/* ---------- 4b: what the payroll data says ---------- */
const P4_SRC='Stanford, আগস্ট ২০২৬ (যুক্তরাষ্ট্রের তথ্য)';
/* A: researchers on giant pay sheets */
function p4_sheets(g,s){
 const hit=s.since('p04s04',.15),z=inout(prog(s.t,s.cue('p04s04',0),s.cue('p04s04',.9)));
 const cam=camera({k:52,yaw:-16*DEG,sx:1330,sy:540}).zoom(1+.02*s.u+.11*z,1330,600);
 const S=scene(cam).clearText({source:P4_SRC});
 S.decal((g,cam)=>{
  [[-4.6,-.9,-.05],[4.2,.5,.04]].forEach(([sx,sy,a],n)=>{
   const c=Math.cos(a),sn=Math.sin(a),P=(u,v)=>[sx+u*c-v*sn,sy+u*sn+v*c],R=(u0,v0,u1,v1)=>[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)];
   groundPoly(g,cam,R(-3.9,-7,4.1,7.2),{fill:'#c4d1d7'});groundPoly(g,cam,R(-4,-7.1,4,7.1),{fill:PAPER,stroke:'#8da2ac',width:2});
   groundPoly(g,cam,R(-3.5,-6.6,.4,-6),{fill:'#3f5864'});
   for(let i=0;i<15;i++){const v=-5.3+i*.8,red=n==1&&i==9&&hit>0;
    if(red)groundPoly(g,cam,R(-3.7,v-.25,-3.7+7.4*out(hit/.5),v+.43),{fill:CORAL});
    const col=red?PAPER:'#a9bac1';
    groundPoly(g,cam,R(-3.4,v,-3.4+1.5+hash(i+n*9)*1.1,v+.19),{fill:col});
    groundPoly(g,cam,R(.5,v,1.1+hash(i*3+n)*.5,v+.19),{fill:red?PAPER:'#637983'});
    groundPoly(g,cam,R(2.3,v,2.9+hash(i*5+n)*.5,v+.19),{fill:col});
    groundPoly(g,cam,[P(-3.5,v+.5),P(3.5,v+.5)],{stroke:'#dbe4e8',width:2,close:false})}
  });
 });
 const t=s.since('p04s03');
 const men=[{a:[-6.6,-3],b:[-6.3,-1.2],v:1,pose:'stand'},{a:[-3.4,3.6],b:[-3.4,3.6],v:6,pose:'point'},{a:[1.6,-3.2],b:[3.4,-3.1],v:11,pose:'stand'},{a:[6.9,3.9],b:[6.9,3.9],v:4,pose:'carry'},{a:[7.4,.9],b:[6.2,3.0],v:9,pose:'stand'}];
 men.forEach((m,i)=>{const w=walk([m.a,m.b],s.t,.3+i*.35,.3+i*.35+2.6,{face:m.pose=='point'?face(1,.3):face(-.3,.5)+(hash(i)-.5)});
  S.person({v:m.v,col:i%3,var:i,pose:m.pose,...(m.a==m.b?{x:m.a[0],y:m.a[1],dir:face(1,.2)}:w),size:1.05})});
 S.render(g);S.checkHeights();
 text(g,[['সবার চাকরি যাচ্ছে,',86,200]],96,318,{in:s.since('p04s03',.55)});
 text(g,[['এমন প্রমাণ নেই',114,600]],94,462,{in:s.since('p04s03',.78)});
 text(g,[['কিন্তু একটা দলে ',60,200],['ধাক্কা',60,600,CORAL]],98,600,{in:s.since('p04s04',.1)});
 source(g,P4_SRC);credit(g);
}
/* B: two columns of 22-25 year olds: 100 against 81, the missing 19 left as outlines */
const p4_slot=(i,y0,n,dx,dy)=>[(Math.floor(i/n)-(100/n-1)/2)*dx,y0+(i%n-(n-1)/2)*dy];
function p4_ghost(S,x,y,a){
 S.item({x,y,draw:(g,cam)=>{
  const[px,py]=cam.p(x,y),k=cam.k;g.save();g.globalAlpha=a;g.strokeStyle=CORAL;g.lineWidth=Math.max(2,k*.036);g.setLineDash([k*.11,k*.08]);g.lineCap='round';
  g.beginPath();g.ellipse(px,py,k*.24,k*.14,0,0,TAU);g.stroke();
  g.beginPath();g.roundRect(px-k*.19,py-k*.86,k*.38,k*.84,k*.16);g.stroke();
  g.beginPath();g.arc(px,py-k*1.03,k*.135,0,TAU);g.stroke();g.restore()}});
}
function p4_columns(g,s){
 const gap=inout(prog(s.t,s.cue('p04s06',.45),s.cue('p04s06',.95)));
 const cam=camera({k:61,yaw:-7*DEG,el:54*DEG,sx:1185,sy:515}).zoom(1+.015*prog(s.t,s.cue('p04s05'),s.cue('p04s06',1))+.04*gap,1560,600);
 const S=scene(cam).clearText({source:P4_SRC,strict:true});
 const young=(i,seed,y0)=>{const[x,y]=p4_slot(i,y0,5,.86,.84);return{x,y,...look(i,seed),dir:(hash(i+seed)-.5)*.8+sway(s.t,i+seed)}};
 let a=0,b=0;const lost=s.since('p04s06',.62);
 for(let i=0;i<100;i++){S.person(young(i,91,-3));a++}
 for(let i=0;i<100;i++){if(i<81){S.person(young(i,97,3));b++}else{const[x,y]=p4_slot(i,3,5,.86,.84);if(lost>(i-81)*.02)S.decal((g,cam)=>groundPoly(g,cam,rect(x,y,.6,.6),{fill:'#ffd9d5',stroke:CORAL,width:4,dash:[9,6]}))}}
 assertCount(a,100,'4b low exposure');assertCount(b,81,'4b high exposure');assertCount(100-b,19,'4b missing');
 S.render(g);S.checkHeights();
 text(g,[['২২-২৫ বছর',116,200]],96,180,{in:s.since('p04s05')+.25});
 const side=(y,a,b,t)=>{const py=cam.p(-9,y)[1];text(g,[[a,66,200]],96,py-18,{in:t});text(g,[[b,100,600]],94,py+84,{in:t})};
 side(-3,'এআইয়ের প্রভাব','কম',s.since('p04s05',.45));
 side(3,'এআইয়ের প্রভাব','বেশি',s.since('p04s05',.62));
 text(g,[['১৯% ',200,600,CORAL],['পিছিয়ে',120,600]],1840,950,{align:'right',in:lost});
 source(g,P4_SRC);credit(g);
}
/* C: the experienced: two equal blocks */
function p4_experienced(g,s){
 const cam=camera({k:55,yaw:28*DEG,el:54*DEG,sx:960,sy:650}).zoom(1+.04*prog(s.t,s.cue('p04s07'),s.cue('p04s07',1.1)),960,650);
 const blocks=s.once('blocks',()=>{const base=camera({k:55,yaw:28*DEG,el:54*DEG,sx:960,sy:650});
  return[[560,660],[1360,660]].map(([px,py],n)=>{const c=base.toWorld(px,py);return{c,list:[...Array(100)].map((_,i)=>({x:c[0]+(i%10-4.5)*.82,y:c[1]+(Math.floor(i/10)-4.5)*.82,...look(i,101+n*7),hair:i%7==2?'bald':undefined,dir:(hash(i+n*300)-.5)*.8}))}})});
 const S=scene(cam).clearText({source:P4_SRC,strict:true});
 blocks.forEach((b,n)=>{assertCount(b.list.length,100,'4b experienced '+n);b.list.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i+n*40)}))});
 S.render(g);S.checkHeights();
 text(g,[['অভিজ্ঞদের বেলায় ',92,200],['ফাঁক নেই',120,600]],960,196,{align:'center',in:s.since('p04s07')+.2});
 text(g,[['প্রভাব কম',48,500]],560,985,{align:'center',in:s.since('p04s07',.35)});
 text(g,[['প্রভাব বেশি',48,500]],1360,985,{align:'center',in:s.since('p04s07',.5)});
 source(g,P4_SRC);credit(g);
}
/* D: why? */
function p4_why(g,s){
 const cam=camera({k:112,yaw:-7*DEG,el:54*DEG,sx:1390,sy:600}).zoom(1+.08*prog(s.t,s.cue('p04s07',1,.1),s.cue('p04s08',1,.6)),1290,700);
 const S=scene(cam);
 for(let i=0;i<19;i++){const x=(i%7-3)*1.08,y=(Math.floor(i/7)-1)*2.5;if(i!=16)p4_ghost(S,x,y,1);else S.person({x,y,v:3,col:0,var:2,red:true,bag:'pack',dir:.1+sway(s.t,1,.08)})}
 S.render(g);S.checkHeights(230);
 text(g,[['কেন?',360,600,CORAL]],130,630,{in:s.since('p04s08',0,-.35),rise:8});
 credit(g);
}
shot({id:'4b',from:['p04s03'],to:['p04s08',1],draw(g,s){
 (s.since('p04s05')<0?p4_sheets:s.since('p04s07')<0?p4_columns:s.since('p04s07',1,.1)<0?p4_experienced:p4_why)(g,s);
}});

/* ---------- 4c: the work one learned on, now on the chip ---------- */
function p4_paper(S,{x,y,z=0,w,d,title,size,on=null}){
 sheet(S,{x,y,z,w,d,on,lines:0});
 const Z=on?on.z1:z;
 S.item({x,y:y+.001,z:Z,on,draw:(g,cam)=>{
  if(title)flat(g,cam,x,y,0,g=>text(g,[[title,size,600]],0,size*.34,{align:'center'}),Z);
  else for(const[v,l]of[[-.3,.72],[0,.66],[.3,.4]])groundPoly(g,cam,[[x-w*.38,y+v*d],[x-w*.38+w*l,y+v*d]],{stroke:'#a9bac1',width:Math.max(2,.05*cam.k),close:false,z:Z})}});
}
const P4C=[{x:4.2,y:-2.9,t:'খসড়া রিপোর্ট'},{x:2.6,y:.15,t:'ডেটা এন্ট্রি'},{x:4.6,y:3.2,t:'সাধারণ কোড'}];
function p4_desktop(g,cam){
 // a desk seen from above: giant keyboard and mug set the scale
 groundPoly(g,cam,rect(0,0,40,30),{fill:'#f4f7f8'});
 for(let r=0;r<3;r++)for(let i=0;i<14;i++){const x=-4.6+i*.8+r*.22,y=-6.3+r*.56;groundPoly(g,cam,rect(x,y,.68,.46),{fill:'#d5dfe3',stroke:'#b3c2c9',width:2})}
}
shot({id:'4c',from:['p04s09'],to:['p04s11',1],draw(g,s){
 const taken=s.since('p04s11',.04)>=0;
 if(!taken){
  const cam=camera({k:102,sx:930,sy:560}).zoom(1+.03*inout(prog(s.t,0,s.cue('p04s11'))),1200,560);
  const S=scene(cam);
  S.decal(p4_desktop);
  P4C.forEach((w,n)=>{
   const t0=s.cue('p04s09')+n*.15,t1=s.cue('p04s10',0,-.1)+n*.15,u=prog(s.t,t0-.2,t1),x=lerp(w.x+1.7,w.x,u*u*(3-2*u)),gone=w.x+1.7-x,moving=u>0&&u<1;
   const named=s.since('p04s10',[0,.36,.7][n]);
   p4_paper(S,{x,y:w.y,z:1.02,w:3.9,d:1.9,title:named>0?w.t:null,size:66});
   // the one in front walks forward, the one behind walks backwards
   S.person({x:x-2.38,y:w.y+.04,...look(n,111),pose:'push',dir:face(1,0),s:moving?-gone:null});
   S.person({x:x+2.38,y:w.y+.06,...look(n+9,111),pose:'push',dir:face(-1,0),s:moving?gone:null});
  });
  S.render(g);S.checkHeights();
  text(g,[['নতুন কেউ শিখতেন',88,200]],96,430,{in:s.since('p04s09')+.2});
  text(g,[['ছোট',240,600,CORAL]],88,690,{in:s.since('p04s09',.35)});
  text(g,[['কাজ করে',164,600]],96,898,{in:s.since('p04s09',.55)});
 }else{
  const cam=camera({k:78,yaw:-12*DEG,sx:1400,sy:550}).zoom(1+.05*inout(prog(s.t,s.cue('p04s11'),s.dur)),1400,550);
  const S=scene(cam);
  const lines=[...Array(10)].map((_,i)=>{const s0=i<5?-1:1,v=(i%5-2)*1.1;const e=s0<0?5.6:9;return[[s0*3.9,v],[s0*4.6,v],[s0*5.2,v*1.9],[s0*e,v*1.9]]});
  const c=chip(S,{x:0,y:0,size:7.2,h:.4,traces:lines,signal:s.t});
  P4C.forEach((w,n)=>p4_paper(S,{x:0,y:(n-1)*2.2,w:4.4,d:1.8,title:w.t,size:52,on:c}));
  [[-5,-2.4],[-5.4,.4],[-4.9,3],[5,-2.2],[5.4,.7],[4.9,3.1]].forEach(([x,y],i)=>
   S.person({x,y,...look(i,111),red:true,dir:face(-x,-y)+sway(s.t,i,.12)}));
  S.render(g);S.checkHeights();
  text(g,[['শেখার কাজ',110,200]],96,420,{in:s.since('p04s11',.04)+.25});
  text(g,[['এখন',150,600]],96,600,{in:s.since('p04s11',.35)});
  text(g,[['এআইয়ের ',128,600,CORAL],['হাতে',128,600]],96,776,{in:s.since('p04s11',.55)});
 }
 credit(g);
}});
