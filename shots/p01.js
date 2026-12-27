'use strict';
/* Part 1: the opening question. */

/* ---------- 1a: the crowd and the number ---------- */
// each glyph placed by hand so commas are big and digits keep a lane of crowd between them
function births_digits(g,col,stroke){
 const SY=1.2,BASE=700;setFont(g,400,600,'semi-expanded');
 const chars=[...'৩,৬০,০০০'];
 const ws=chars.map(c=>{setFont(g,c==','?600:400,600,'semi-expanded');return g.measureText(c).width});
 const gap=30,total=ws.reduce((a,b)=>a+b,0)+gap*(chars.length-1),k=1780/total;
 g.save();g.translate(70,BASE);g.scale(k,k*SY);g.textBaseline='alphabetic';g.lineJoin='round';g.fillStyle=g.strokeStyle=col;
 let x=0;chars.forEach((c,i)=>{const cm=c==',';setFont(g,cm?600:400,600,'semi-expanded');const y=cm?-12:0,w=stroke+(cm?10:0);
  if(w>0){g.lineWidth=w;g.strokeText(c,x,y)}g.fillText(c,x,y);x+=ws[i]+gap});
 g.restore();
}
/* the layout in screen pixels; 1b can reuse it as "one square of three" */
function births_layout(){
 const R=rng(11),lead=[['আজ পৃথিবীতে জন্ম নেবে প্রায়',80,300]],kid=[['শিশু',210,600,INK,'expanded']];
 const LX=104,LY=176,KX=1816,KY=972;
 const D=mask(x=>births_digits(x,'#000',9)),RIM=mask(x=>births_digits(x,'#000',62));
 const KD=mask(x=>{x.filter='blur(12px)';x.lineWidth=64;x.lineJoin='round';
  setFont(x,210,600,'expanded');x.textAlign='right';x.strokeText('শিশু',KX,KY);x.fillText('শিশু',KX,KY);
  x.lineWidth=46;setFont(x,28,400);x.strokeText('সূত্র: জাতিসংঘ, World Population Prospects 2024',KX,1038);x.strokeText('© মোঃ শিবলী রায়হান',1824,1038);
  x.textAlign='left';x.strokeText('সূত্র: জাতিসংঘ, World Population Prospects 2024',96,1038)});
 const lw=textWidth(lead);
 const noise=(x,k)=>Math.sin(x*.021+k)*.5+Math.sin(x*.0093+k*2.7)*.35+Math.sin(x*.057+k*5.1)*.15;
 // the lead line sits in an irregular lane that runs out of the left edge
 const inGap=(x,y)=>{const end=LX+lw+70+noise(y*3,4)*90;if(x>end+60)return false;
  const tail=x>LX+lw?(x-LX-lw)/130:0,mid=150+noise(x*.6,1)*12;
  const top=mid-78-noise(x,2)*34+tail*tail*50,bot=mid+78+noise(x,3)*34-tail*tail*50;
  return y>top+R.range(-9,9)&&y<bot+R.range(-9,9)&&x<end+R.range(-30,30)};
 const people=[];
 const add=(x,y,dark,child)=>{const toC=face(960-x,540-y);
  people.push({sx:x,sy:y,dir:toC+R.range(-.55,.55),v:R.int(16),col:dark?[0,0,1,1,2][R.int(5)]:[0,1,2,2,3,3,4][R.int(7)],size:child?.68:1,var:R.int(12)})};
 const blocked=(x,y,child)=>{for(const[ax,ay]of[[0,2],[0,-10],[0,-20],[-6,-12],[6,-12],[0,-29]]){const px=x+ax,py=y+ay*(child?.68:1);
   if(D(px,py)>60||KD(px,py)>R.range(30,120)||inGap(px,py))return true}return false};
 const field=(dx,dy,fn)=>{let row=0;for(let sy=-30;sy<H+60;sy+=dy,row++)for(let sx=-30+(row%2)*dx/2;sx<W+40;sx+=dx)fn(sx+R.range(-dx*.22,dx*.22),sy+R.range(-dy*.22,dy*.22))};
 field(20,18,(x,y)=>{const child=R()<.09,rim=RIM(x,y)>0,edge=Math.max(Math.abs(x-960)/960,Math.abs(y-540)/540);
  const lane=rim?0:Math.max(0,edge-.7)/.3*(Math.sin(Math.atan2(y-540,(x-960)*.6)*31)>.15?.75:.1);
  if(blocked(x,y,child)||(!rim&&R()<lane+.04))return;add(x,y,rim,child)});
 field(13,12,(x,y)=>{if(RIM(x,y)>0&&!blocked(x,y,false))add(x,y,true,false)});
 return{people,lead,kid,LX,LY,KX,KY};
}


/* ---------- 1e: the question inside a gathering of people ---------- */
function ring_layout(){
 const R=rng(5),people=[],q=(x,y)=>Math.pow(Math.abs(x-960)/760,2.6)+Math.pow(Math.abs(y-545)/320,2.6);
 // the edge of the clearing wanders: people never stand on a drawn line
 const wob=(x,y)=>{const a=Math.atan2((y-545)*2,x-960);return 1+.17*Math.sin(a*3+1.3)+.12*Math.sin(a*7+.4)+.08*Math.sin(a*13)};
 let row=0;
 for(let sy=-10;sy<H+80;sy+=33,row++)for(let sx=-40+(row%2)*20;sx<W+60;sx+=40){
  const x=sx+R.range(-12,12),y=sy+R.range(-9,9),d=q(x,y)/wob(x,y);
  if(d<1+R.range(-.04,.22)||(x>150&&x<1780&&y>365&&y<775))continue;if(d>1.3&&R()<.1)continue;if(y>925&&x>1400)continue;
  people.push({sx:x,sy:y,d,turn:R.range(-.45,.45),v:R.int(16),col:[0,0,1,1,2,3,4][R.int(7)],var:R.int(12),size:R()<.07?.7:1,late:R(),pose:R()<.16?'wait':R()<.08?'phone':'stand'});
 }
 // a few have stepped forward on their own
 for(const[x,y]of[[250,318],[1700,800],[560,838],[1310,250],[1668,318]])people.push({sx:x,sy:y,d:.9,turn:R.range(-.2,.2),v:R.int(16),col:R.int(3),var:R.int(12),size:1,late:R(),pose:'stand'});
 return people;
}


/* ---------- 1g: the empty chair (the owner's 29 s frame) ---------- */
const CHAIR_AT=[482,386];
function chairRing_layout(){
 const R=rng(7),inside=(x,y)=>Math.pow(Math.abs(x-995)/925,3.2)+Math.pow(Math.abs(y-572)/428,3.2),people=[];
 let row=0;
 for(let sy=-20;sy<H+90;sy+=36,row++)for(let sx=-40+(row%2)*22;sx<W+60;sx+=44){
  const x=sx+R.range(-10,10),y=sy+R.range(-8,8),q=inside(x,y);
  if(q<1+R.range(0,.14)&&!(q>.8&&R()<.03))continue;
  if(y>985&&y<1070&&x<560)continue;
  people.push({sx:x,sy:y,q,turn:R.range(-.22,.22),v:R.int(16),col:[0,0,1,1,2,3,4][R.int(7)],var:R.int(12),size:R()<.05?.7:1,late:R()});
 }
 return people;
}
shot({id:'1g',from:['p01s08'],to:['p01s11',1],tail:false,draw(g,s){
 const cam=camera({k:54,sun:[2.15,.92]}),[cx,cy]=cam.toWorld(...CHAIR_AT);
 const people=s.once('people',()=>chairRing_layout().map(p=>{const[x,y]=cam.toWorld(p.sx,p.sy);return{...p,x,y}}));
 const z=1+.03*inout(s.u);
 g.save();g.translate(...CHAIR_AT);g.scale(z,z);g.translate(-CHAIR_AT[0],-CHAIR_AT[1]);
 const S=scene(cam);
 chair(S,{x:cx,y:cy,scale:166/54});
 const step=s.cue('p01s10');
 people.forEach((p,i)=>{
  const dir=face(cx-p.x,cy-p.y)+p.turn+sway(s.t,i,.07);
  // the near edge on the chair's side steps closer
  if(p.q<1.35&&(p.sx<560||p.sy<200)&&p.late<.55){
   const d=Math.hypot(cx-p.x,cy-p.y),to=[p.x+(cx-p.x)/d*.85,p.y+(cy-p.y)/d*.85];
   const w=walk([[p.x,p.y],to],s.t,step+p.late*1.6,step+p.late*1.6+1.4,{startFace:dir,face:dir,size:p.size});
   S.person({...p,...w})}
  else S.person({...p,dir});
 });
 S.render(g,{shadow:.2});
 g.restore();
 const key=[['এত কাজ ',156,600],['কোথায়?',156,600,CORAL]],L=Math.round(1800-textWidth(key));
 text(g,[['এত মানুষ,',116,200]],L+4,620,{in:s.since('p01s08',0)});
 text(g,key,L,782,{in:s.since('p01s08',.6)});
 const cx2=L+414,c=s.since('p01s09',.2);
 if(c>0){g.globalAlpha=ease(c/.3);g.fillStyle=INK;g.fillRect(cx2,834,2,76);g.globalAlpha=1}
 text(g,[['© মোঃ শিবলী রায়হান',30,500]],cx2+36,864,{in:c});
 text(g,[['সহকারী প্রশিক্ষক, ইন্ডাস্ট্রিয়াল অটোমেশন',27,400,SUB]],cx2+36,904,{in:c});
 text(g,[['তথ্য কী বলছে',44,500]],L+4,880,{in:s.since('p01s11',.3)});
}});

/* ---------- 1b: the same crowd, three days: today, tomorrow, the day after. One figure = 1,000 babies ---------- */
const P1B={side:9,at:[-11,0,11],cols:20,rows:18};


/* ---------- 1c: nine stations on a line; then six of them are robot arms ---------- */
const P1C={xs:[...Array(9)].map((_,i)=>(i-4)*2.5),people:[1,4,7]};


/* ---------- 1d: eighteen desks, one clean trace each, into one chip ---------- */
/* every trace is straight, or straight - 45 degrees - straight; ordered so that none can cross */
function p1d_wires(){
 const out=[],A=3.2;
 const rows=[-4,-2.4,-.8,.8,2.4,4];                      // inner and outer columns take alternate rows
 for(const s of[-1,1])rows.forEach((y,i)=>{
  const x=s*(i%2?10.7:6.5),pin=(i-2.5)*.8,dy=y-pin,bx=s*(A+.3);
  out.push({x,y,i:out.length,path:[[s*A,pin],[bx,pin],[bx+s*Math.abs(dy),y],[x-s*.98,y]]});
 });
 for(const x of[-2.4,0,2.4])out.push({x,y:-6.7,i:out.length,path:[[x*.8,-A],[x*.8,-3.8],[x,-3.8-Math.abs(x*.2)],[x,-6.05]]});
 for(const x of[-2.4,0,2.4])out.push({x,y:6.7,i:out.length,path:[[x*.8,A],[x*.8,3.8],[x,3.8+Math.abs(x*.2)],[x,5.3]]});
 return out;
}
shot({id:'1d',from:['p01s05'],to:['p01s05',1],draw(g,s){
 const cam=camera({k:72,el:60*DEG,sx:960,sy:560}).zoom(1+.05*inout(s.u),960,560);
 const desks=s.once('desks',p1d_wires),lit=s.since('p01s05',.45);
 const S=scene(cam);
 S.decal((g,cam)=>desks.forEach((d,n)=>{
  const path=d.path,dot=(q,r,col)=>{const[px,py]=cam.p(...q);g.fillStyle=col;g.beginPath();g.arc(px,py,r,0,TAU);g.fill()};
  groundPoly(g,cam,path,{stroke:'#9cc9c6',width:5,close:false});dot(path[path.length-1],8,'#9cc9c6');
  const u=prog(lit,hash(n)*.25,hash(n)*.25+.55);
  if(u>0){const L=pathLength(path),q=[path[0]];let left=L*u;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
     if(left>=l){q.push(path[i]);left-=l}else{q.push(pathAt([path[i-1],path[i]],left).slice(0,2));break}}
   groundPoly(g,cam,q,{stroke:INK,width:5,close:false});dot(q[q.length-1],9,INK)}
 }));
 chip(S,{x:0,y:0,size:6.4,h:.5});
 desks.forEach((d,n)=>{
  const[x,y]=desk(S,{x:d.x,y:d.y+.1,w:1.5,d:.72,screen:true}).seat;
  chair(S,{x,y,scale:.66,turn:0,sitter:true});
  S.person({x,y,...look(d.i,33),pose:'sitchair',dir:sway(s.t,n,.08)});
 });
 S.render(g);S.checkHeights();
 // the word sits in the middle of the die, with room all round
 const word=[['এআই',104,600,PAPER]];
 const off=s.once('off',()=>{setFont(MEASURE,104,600);const m=MEASURE.measureText('এআই');return(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2});
 flat(g,cam,0,0,0,g=>text(g,word,0,off,{align:'center',in:s.since('p01s05',.25)}),.57);
 text(g,[['অফিসে',150,200]],96,196,{in:s.since('p01s05',0)+.25});
 credit(g);
}});

/* ---------- 1f: full shelves, one empty trolley ---------- */
function p1f_goods(y,seed){
 const R=rng(seed),o=[];let x=-17;
 while(x<19){const w=R.range(.34,.62),n=R.int(3),m=['mid','pale','ink','white','mid','pale'][R.int(6)],h=R.range(.24,.55),round=R()<.3;
  for(let k=0;k<2+n;k++){o.push({x:x+w/2,y:y-.3,w:w*.86,h,m,round});o.push({x:x+w/2,y:y+.3,w:w*.86,h:h*.8,m,round});x+=w}
  x+=.14}
 return o;
}
function p1f_trolley(S,x,y,dir){
 const c=Math.cos(dir),sn=Math.sin(dir),P=(a,b,z)=>[x+a*c-b*sn,y+a*sn+b*c,z];
 S.item({x,y,draw:(g,cam)=>{
   const L=(pts,w=.035,col=INK)=>{g.strokeStyle=col;g.lineWidth=w*cam.k;g.lineCap='round';g.lineJoin='round';polyPath(g,pts.map(p=>cam.p(...p)),false);g.stroke()};
   const fill=(pts,col)=>{polyPath(g,pts.map(p=>cam.p(...p)));g.fillStyle=col;g.fill()};
   for(const a of[-.34,.34])for(const b of[-.45,.45]){L([P(a,b,.14),P(a*.8,b*.75,.5)],.04);const[px,py]=cam.p(...P(a,b,.1));g.fillStyle=INK;g.beginPath();g.arc(px,py,.09*cam.k,0,TAU);g.fill()}
   const top=[[-.4,-.55],[.4,-.55],[.4,.55],[-.4,.55]],bot=[[-.28,-.42],[.28,-.42],[.28,.42],[-.28,.42]];
   fill(bot.map(q=>P(...q,.52)),'rgba(61,86,99,.22)');
   for(let i=0;i<4;i++){const j=(i+1)%4;for(let k=0;k<=5;k++){const u=k/5;L([P(lerp(bot[i][0],bot[j][0],u),lerp(bot[i][1],bot[j][1],u),.52),P(lerp(top[i][0],top[j][0],u),lerp(top[i][1],top[j][1],u),.98)],.018,'#0c6a6a')}}
   L([...bot,bot[0]].map(q=>P(...q,.52)),.03);L([...top,top[0]].map(q=>P(...q,.98)),.055);
   L([P(-.36,-.55,.98),P(-.32,-.7,1.02),P(.32,-.7,1.02),P(.36,-.55,.98)],.06);
  },
  shadow:(g,cam)=>shadowPrism(g,cam,[[-.4,-.55],[.4,-.55],[.4,.55],[-.4,.55]].map(q=>P(...q,0)),.5,.98)});
}
shot({id:'1f',from:['p01s07'],to:['p01s07',1],draw(g,s){
 const cam=camera({k:92,yaw:-14*DEG,sx:960,sy:560}).zoom(1+.05*inout(s.u),760,620);
 const goods=s.once('goods',()=>[-6.3,-2.9,6.4].map((y,i)=>({y,list:p1f_goods(y,80+i)})));
 const S=scene(cam);
 S.decal((g,cam)=>{for(const y of[-4.6,-1.2])groundPoly(g,cam,[[-20,y],[22,y]],{stroke:'#c2ddda',width:3,close:false,dash:[30,22]})});
 for(const sh of goods){
  const b=S.box({x:1,y:sh.y,w:37,d:1.35,h:.72,mat:'white'});
  for(const q of sh.list){const o={x:q.x,y:q.y,z0:.72,h:q.h,mat:q.m,on:b};
   if(q.round)S.cylinder({...o,r:Math.min(.26,q.w/2),n:14});else S.box({...o,w:q.w,d:.52})}
 }
 const dir=face(1,0),x=lerp(-2.6,.1,prog(s.t,-.2,s.dur));
 S.person({x,y:.25,dir,pose:'push',s:x+9,red:true,v:3,var:1});
 p1f_trolley(S,x+1.12,.25,dir);
 S.render(g);S.checkHeights();
 flat(g,cam,-7.3,3.35,0,g=>{
  text(g,[['জিনিসপত্র',130,200]],0,-42,{in:s.since('p01s07',.12)+.1});
  text(g,[['কিনবে ',200,600],['কে?',200,600,CORAL]],620,40,{in:s.since('p01s07',.62)});
 });
 credit(g);
}});
