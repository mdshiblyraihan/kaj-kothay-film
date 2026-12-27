'use strict';
/* Part 4: the first step. */

/* used by 11d in p11.js. positions of the approved frame: 42 on the five standing steps, 12 waiting in front of the missing one */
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
/* ---------- 4a: the shadow of a chip comes over people at work ---------- */
function p4a_desks(){
 const d=[];
 for(let r=0;r<9;r++)for(let c=0;c<13;c++){const x=(c-6)*2.75+(r%2)*1.2+(hash(r*13+c)-.5)*.3,y=(r-4)*2.55+(hash(c*7+r)-.5)*.3;d.push({x,y,i:r*13+c})}
 return d;
}
shot({id:'4a',from:['p04s02'],to:['p04s02',1],draw(g,s){
 const cam=camera({k:56,yaw:27*DEG,el:55*DEG,sx:960,sy:560}).zoom(1+.05*inout(s.u),960,540);
 const desks=s.once('d',()=>{const base=camera({k:56,yaw:27*DEG,el:55*DEG,sx:960,sy:560});
  return p4a_desks().filter(d=>{const[x,y]=base.p(d.x,d.y);return x>-90&&x<2010&&y>-60&&y<1150&&!(d.x<4.6&&d.y>-2.6&&d.y<9.6)&&!(x>1340&&y>890)})});
 const S=scene(cam).clearText();
 desks.forEach((d,n)=>{
  const q=desk(S,{x:d.x,y:d.y,screen:n%3!=1}),[x,y]=q.seat;
  chair(S,{x,y,scale:.66,turn:0,sitter:true});
  S.person({x,y,...look(d.i,81),pose:'sitchair',dir:sway(s.t,n,.12)});
 });
 S.render(g,{shadow:.17});S.checkHeights();
 // the chip itself stays out of sight: only its hard-edged shadow, which turns what it covers a darker teal
 const u=inout(prog(s.t,0,s.dur-.25)),L=layer('chip4a');
 L.save();L.translate(lerp(2130,1430,u),lerp(-250,450,u));L.rotate(-.2);
 const a=330,pitch=2*a/6;L.fillStyle='#2b8f8c';L.fillRect(-a,-a,2*a,2*a);
 for(let i=0;i<6;i++){const o=-a+pitch*(i+.5)-27;L.fillRect(o,-a-130,54,106);L.fillRect(o,a+24,54,106);L.fillRect(-a-130,o,106,54);L.fillRect(a+24,o,106,54)}
 L.strokeStyle='#ffffff';L.lineWidth=18;L.strokeRect(-a+62,-a+62,2*a-124,2*a-124);
 L.restore();
 g.save();g.globalCompositeOperation='multiply';g.drawImage(L.canvas,0,0,W,H);g.restore();
 const lay=(y,runs,t,x=-11.6)=>flat(g,cam,x,y,0,g=>text(g,runs,0,0,{in:t}));
 lay(1.0,[['এআই কি',150,200]],s.since('p04s02'));
 lay(4.8,[['সবার চাকরি',178,600,CORAL]],s.since('p04s02',.2));
 lay(8.5,[['খাচ্ছে?',172,600]],s.since('p04s02',.45));
 credit(g);
}});

/* ---------- 4b: what the payroll data says ---------- */
/* A: researchers on giant pay sheets */
function p4_sheets(g,s){
 const hit=s.since('p04s04',.15),z=inout(prog(s.t,s.cue('p04s04',0),s.cue('p04s04',.9)));
 const cam=camera({k:52,yaw:-16*DEG,sx:1345,sy:540}).zoom(1+.015*s.u+.035*z,1345,600);
 const S=scene(cam).clearText({source:P4_SRC});
 S.decal((g,cam)=>{
  [[-4.6,-.9,-.05],[4.2,.5,.04]].forEach(([sx,sy,a],n)=>{
   const c=Math.cos(a),sn=Math.sin(a),P=(u,v)=>[sx+u*c-v*sn,sy+u*sn+v*c],R=(u0,v0,u1,v1)=>[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)];
   groundPoly(g,cam,R(-3.9,-7,4.1,7.2),{fill:'#bad9d6'});groundPoly(g,cam,R(-4,-7.1,4,7.1),{fill:PAPER,stroke:'#47a8a3',width:2});
   groundPoly(g,cam,R(-3.5,-6.6,.4,-6),{fill:'#0c6a6a'});
   for(let i=0;i<15;i++){const v=-5.3+i*.8,red=n==1&&i==9&&hit>0;
    if(red)groundPoly(g,cam,R(-3.7,v-.25,-3.7+7.4*out(hit/.5),v+.43),{fill:CORAL});
    const col=red?PAPER:'#86c1bd';
    groundPoly(g,cam,R(-3.4,v,-3.4+1.5+hash(i+n*9)*1.1,v+.19),{fill:col});
    groundPoly(g,cam,R(.5,v,1.1+hash(i*3+n)*.5,v+.19),{fill:red?PAPER:'#0e827f'});
    groundPoly(g,cam,R(2.3,v,2.9+hash(i*5+n)*.5,v+.19),{fill:col});
    groundPoly(g,cam,[P(-3.5,v+.5),P(3.5,v+.5)],{stroke:'#ddecea',width:2,close:false})}
  });
 });
 const t=s.since('p04s03');
 const men=[{a:[-6.6,-3],b:[-6.3,-1.2],v:1,pose:'stand'},{a:[-3.4,3.6],b:[-3.4,3.6],v:6,pose:'point'},{a:[1.6,-3.2],b:[3.4,-3.1],v:11,pose:'stand'},{a:[6.9,3.9],b:[6.9,3.9],v:4,pose:'carry'},{a:[7.4,.9],b:[6.2,3.0],v:9,pose:'stand'}];
 men.forEach((m,i)=>{const w=walk([m.a,m.b],s.t,.3+i*.35,.3+i*.35+2.6,{face:m.pose=='point'?face(1,.3):face(-.3,.5)+(hash(i)-.5)});
  S.person({v:m.v,col:i%3,var:i,pose:m.pose,...(m.a==m.b?{x:m.a[0],y:m.a[1],dir:face(1,.2)}:w),size:1.05})});
 S.render(g);S.checkHeights();
 text(g,[['যুক্তরাষ্ট্রের বেতনের তথ্য',62,500,SUB]],98,184,{in:s.t+.25});
 text(g,[['সবার চাকরি যাচ্ছে,',82,200]],96,318,{in:s.since('p04s03',.55)});
 text(g,[['এমন প্রমাণ নেই',102,600]],94,462,{in:s.since('p04s03',.78)});
 text(g,[['কিন্তু একটা দলে ',72,200],['ধাক্কা',72,600,CORAL]],98,610,{in:s.since('p04s04',.1)});
 source(g,P4_SRC);credit(g);
}
shot({id:'4b',from:['p04s03'],to:['p04s04',1],draw:p4_sheets});

/* ---------- 4c: the work one learned on, now on the chip ---------- */
/* ---------- 4c: three first desks where a newcomer learns; then a chip does that work ---------- */
const P4C=[{x:-3.8,t:'খসড়া রিপোর্ট'},{x:0,t:'ডেটা এন্ট্রি'},{x:3.8,t:'সাধারণ কোড'}];
function p4_chipOnDesk(S,cam,x,y,z){
 S.item({x,y,z,key:cam.depth(x,y)+.6,draw:(g,cam)=>{
  for(let i=0;i<5;i++){const u=-.4+i*.2;for(const k of[-1,1]){drawPrism(g,cam,rect(x+u,y+k*.43,.08,.14),z,z+.05,'mid',{edge:false});drawPrism(g,cam,rect(x+k*.62,y+u*.7,.14,.07),z,z+.05,'mid',{edge:false})}}
  drawPrism(g,cam,rect(x,y,1.12,.76),z,z+.12,'ink');
  groundPoly(g,cam,rect(x,y,.84,.54),{fill:'#0d7775',z:z+.12});
  flat(g,cam,x,y,0,g=>text(g,[['এআই',50,600,PAPER]],0,17,{align:'center'}),z+.12);
 },shadow:(g,cam)=>shadowPrism(g,cam,rect(x,y,1.12,.76),z,z+.12)});
}
shot({id:'4c',from:['p04s09'],to:['p04s11',1],draw(g,s){
 const taken=s.since('p04s11',.04)>=0;
 const cam=camera({k:142,yaw:-14*DEG,el:55*DEG,sx:960,sy:668})
  .zoom(taken?1.03+.025*inout(prog(s.t,s.cue('p04s11'),s.dur)):.985+.025*inout(prog(s.t,0,s.cue('p04s11'))),960,668);
 const S=scene(cam);
 P4C.forEach((w,n)=>{
  const q=desk(S,{x:w.x,y:0,w:1.7,d:.86,screen:!taken}),[x,y]=q.seat;
  chair(S,{x,y,scale:.66,turn:0,sitter:!taken});
  if(!taken){
   S.person({x,y,...look(n+1,111),pose:'sitchair',dir:sway(s.t,n,.14)});
  }else{
   // the newcomer stands aside with empty hands; the chip has the desk
   S.person({x:w.x+1.45,y:-.15,...look(n+1,111),red:true,pose:'wait',dir:face(-1,.35)+sway(s.t,n,.08)});
   const drop=out(prog(s.since('p04s11',.04),.15+n*.22,.6+n*.22));
   p4_chipOnDesk(S,cam,w.x,0,.74+1.1*(1-drop));
  }
 });
 S.render(g);S.checkHeights();
 P4C.forEach((w,n)=>flat(g,cam,w.x,1.55,0,g=>text(g,[[w.t,66,600]],0,0,{align:'center',in:taken?9:s.since('p04s10',[0,.36,.7][n])})));
 const line=(Y,runs,t)=>flat(g,cam,0,Y,0,g=>text(g,runs,0,0,{align:'center',in:t}));
 if(!taken){
  line(-3.75,[['নতুন একজন শিখতেন',96,200]],s.since('p04s09')+.2);
  line(-2.45,[['ছোট ছোট ',136,600,CORAL],['কাজ করে',136,600]],s.since('p04s09',.4));
 }else{
  line(-3.75,[['শেখার কাজ',104,200]],s.since('p04s11',.04)+.25);
  line(-2.45,[['এখন ',136,600],['এআইয়ের ',136,600,CORAL],['হাতে',136,600]],s.since('p04s11',.35));
 }
 credit(g);
}});
