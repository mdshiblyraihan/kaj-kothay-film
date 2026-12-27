'use strict';
/* Part 3: the biggest gap. One figure = 1 crore. */
const P3_TOTAL=120,P3_JOBS=42;

shot({id:'3a',from:['p03s01'],to:['p03s02',1],draw(g,s){
 const cam=camera({k:66,el:55*DEG,sun:[1.25,.62]}).zoom(1+.035*inout(s.u),960,720);
 const people=s.once('people',()=>{
  const base=camera({k:66,el:55*DEG});
  const pts=loose(P3_TOTAL,[90,560,1840,978],72,{seed:21,squash:1.25,keep:(x,y)=>!(x<660&&y>955)&&!(x>1500&&y>965)});
  return pts.map((q,i)=>{const[x,y]=base.toWorld(...q);return{x,y,sx:q[0],...look(i,3)}});
 });
 assertCount(people.length,P3_TOTAL,'3a');
 const S=scene(cam).clearText({source:'বিশ্বব্যাংক',legend:'১ জন = ১ কোটি',strict:true}),t1=s.cue('p03s02',0);
 people.forEach((p,i)=>{
  // everyone walks in from the right; those in front set off first, so nobody passes anybody
  const late=(p.sx/W)*1.1,w=walk([[p.x+6.4,p.y],[p.x,p.y]],s.t,late-.1,late+4.3,{face:(hash(i)-.5)*1.3,size:1});
  S.person({...p,...w,dir:w.s!=null?w.dir:w.dir+sway(s.t,i)});
 });
 S.render(g);S.checkHeights();
 text(g,[['১০-১৫ বছরে',118,200]],100,196,{in:s.since('p03s02',.12)});
 text(g,[['১২০ কোটি ',236,600],['তরুণ',236,200]],96,424,{in:s.since('p03s02',.6)});
 legend(g,'১ জন = ১ কোটি',{in:s.since('p03s02',.66)});
 source(g,'বিশ্বব্যাংক');credit(g);
}});

/* the 42 places: 7 x 6 marks on one platform */
const PLAT={cols:7,rows:6,cell:1.32,h:.85};
PLAT.w=PLAT.cols*PLAT.cell+.3;PLAT.d=PLAT.rows*PLAT.cell+.3;
shot({id:'3b',from:['p03s03'],to:['p03s04',1],draw(g,s){
 const base=camera({k:62,yaw:-24*DEG,sx:640,sy:430,sun:[1.25,.62]});
 const cam=base.zoom(.985+.03*inout(s.u),960,540);
 const rise=PLAT.h*inout(s.since('p03s03',.28)/1.1),h=Math.max(.02,rise);
 const data=s.once('people',()=>{
  const R=rng(31),on=grid(P3_JOBS,PLAT.cols,-(PLAT.cols-1)*PLAT.cell/2,-(PLAT.rows-1)*PLAT.cell/2,PLAT.cell,PLAT.cell,{jitter:.14,seed:4})
   .map((q,i)=>({x:q[0],y:q[1],...look(i,9),dir:face(1,.25)+R.range(-.7,.7)}));
  const clear=(px,py)=>{const[x,y]=base.toWorld(px,py);return Math.abs(x)>PLAT.w/2+.9||Math.abs(y)>PLAT.d/2+.9};
  const out=loose(P3_TOTAL-P3_JOBS,[[1130,215],[1850,200],[1850,965],[1050,965],[1050,830],[1205,730],[1200,520]],62,{seed:13,squash:1.2,keep:clear})
   .map((q,i)=>{const[x,y]=base.toWorld(...q);return{x,y,sx:q[0],...look(i,17),dir:face(-x,-y)+R.range(-.6,.6)}});
  return{on,out};
 });
 assertCount(data.on.length,P3_JOBS,'3b on platform');assertCount(data.on.length+data.out.length,P3_TOTAL,'3b total');
 const S=scene(cam).clearText({source:'বিশ্বব্যাংক',legend:'১ জন = ১ কোটি',strict:true});
 const plat=S.box({x:0,y:0,w:PLAT.w,d:PLAT.d,h,mat:'white',top:(g,c,z)=>{
  for(let r=0;r<PLAT.rows;r++)for(let i=0;i<PLAT.cols;i++)groundPoly(g,c,rect((i-(PLAT.cols-1)/2)*PLAT.cell,(r-(PLAT.rows-1)/2)*PLAT.cell,PLAT.cell*.8,PLAT.cell*.8),{stroke:'#b3c2c9',width:2,z})}});
 data.on.forEach((p,i)=>S.person({...p,on:plat,dir:p.dir+sway(s.t,i)}));
 data.out.forEach((p,i)=>{
  const red=s.since('p03s04',0,((p.sx-1000)/900)*1.3+hash(i)*.25)>0;
  S.person({...p,red,dir:p.dir+sway(s.t,i+50),pose:i%5==2?'wait':'stand'});
 });
 S.render(g);S.checkHeights();
 // the words lie along the front edge of the platform, inside its width
 flat(g,cam,-PLAT.w/2,PLAT.d/2,0,g=>{
  text(g,[['৪২ কোটি',168,600]],6,182,{in:s.since('p03s03',.5)});
  text(g,[['নতুন কাজ',96,200]],10,296,{in:s.since('p03s03',.62)});
 });
 legend(g,'১ জন = ১ কোটি');
 source(g,'বিশ্বব্যাংক');credit(g);
}});

/* ---------- 3c: "no": four ways on, the 78 take them ---------- */
const P3_WAYS=[   // direction of the road, how many take it, the words, when
 {d:[1,0],n:20,word:'পড়াশোনা',at:0},{d:[-1,0],n:20,word:'বিদেশ',at:.24},
 {d:[0,-1],n:19,word:'অবসরের জায়গা',at:.48},{d:[0,1],n:19,word:'নিজের উদ্যোগ',at:.76}];
const P3_ROAD=3.3;
function p3_cross(){
 return P3_WAYS.map((w,a)=>{const[dx,dy]=w.d,R=rng(331+a);
  return loose(w.n,[2.6,-1.3,8.8,1.3],.72,{seed:341+a}).map(([u,v],i)=>({x:dx*u-dy*v,y:dy*u+dx*v,u,...look(i+a*40,61),
    dir:face(-dx,-dy)+R.range(-.9,.9),late:(8.8-u)/6.5}))});
}
shot({id:'3c',from:['p03s05'],to:['p03s06',1],draw(g,s){
 const cam=camera({k:54,yaw:45*DEG,sx:960,sy:585}).zoom(1+.05*inout(s.u),960,585);
 const groups=s.once('g',p3_cross);
 assertCount(groups.reduce((a,q)=>a+q.length,0),P3_TOTAL-P3_JOBS,'3c the rest');
 const S=scene(cam).clearText({strict:true}),h=P3_ROAD/2;
 S.decal((g,cam)=>{
  for(const r of[rect(0,0,60,P3_ROAD),rect(0,0,P3_ROAD,60)])groundPoly(g,cam,r,{fill:'#d5dfe3'});
  for(const{d:[dx,dy]}of P3_WAYS){
   groundPoly(g,cam,[[dx*(h+.3),dy*(h+.3)],[dx*30,dy*30]],{stroke:PAPER,width:5,dash:[34,30],close:false});
   for(const k of[-1,1])groundPoly(g,cam,[[dx*h-dy*h*k,dy*h+dx*h*k],[dx*30-dy*h*k,dy*30+dx*h*k]],{stroke:'#8da2ac',width:3,close:false});
  }
 });
 P3_WAYS.forEach((w,a)=>{const[dx,dy]=w.d,t0=s.cue('p03s06',w.at),red=s.t<t0;
  groups[a].forEach((p,i)=>{
   // the front walkers set off first; the whole group moves by the same vector
   const m=walk([[p.x,p.y],[p.x+dx*3.6,p.y+dy*3.6]],s.t,t0+p.late*.5,t0+p.late*.5+3.4,{startFace:p.dir,face:face(dx,dy)+(hash(i)-.5)*.6});
   S.person({...p,...m,red,dir:m.s!=null?m.dir:m.dir+sway(s.t,i+a*30)});
  })});
 S.render(g);S.checkHeights();
 flat(g,cam,0,0,0,g=>text(g,[['না।',132,600,CORAL]],0,44,{align:'center',in:s.since('p03s05')+.25}),0);
 // every word lies beside its own road
 const lay=(w,X,Y,angle,align)=>flat(g,cam,X,Y,angle,g=>text(g,[[w.word,82,600]],0,0,{align,in:s.since('p03s06',w.at)}));
 lay(P3_WAYS[0],3.0,3.7,0,'left');
 lay(P3_WAYS[1],-5.2,3.9,0,'right');
 lay(P3_WAYS[2],-3.0,-3.0,-90*DEG,'left');
 lay(P3_WAYS[3],-3.0,3.6,-90*DEG,'right');
 text(g,[['১ জন = ১ কোটি',30,500,SUB]],960,104,{align:'center'});credit(g);
}});

/* ---------- 3d: the gap ---------- */
const P3D_CAM=()=>camera({k:50,yaw:-28*DEG,sx:960,sy:540});
const P3D_LEFT=[[760,-240],[850,40],[850,190],[935,330],[950,520],[1040,640],[1050,810],[1105,930],[1140,1320]];
const P3D_RIGHT=[[1530,1320],[1500,1000],[1440,890],[1430,700],[1330,590],[1300,420],[1200,330],[1180,120],[1120,-240]];
function p3_gap(){
 const base=P3D_CAM(),R=rng(351);
 const hole=[...P3D_LEFT,...P3D_RIGHT].map(([x,y])=>base.toWorld(x,y));
 const at=base.toWorld(1575,420);
 const rim=loose(P3_TOTAL-P3_JOBS,[[80,450],[760,450],[800,540],[905,655],[925,815],[1050,935],[1075,985],[700,985],[690,975],[80,975]],61,{seed:352,squash:1.2})
  .map(([sx,sy],i)=>{const[x,y]=base.toWorld(sx,sy),[tx,ty]=base.toWorld(1500,380);return{x,y,...look(i,71),red:true,dir:face(tx-x,ty-y)+R.range(-.45,.45),pose:i%6==1?'wait':'stand'}});
 const on=grid(P3_JOBS,PLAT.cols,-(PLAT.cols-1)*PLAT.cell/2,-(PLAT.rows-1)*PLAT.cell/2,PLAT.cell,PLAT.cell,{jitter:.14,seed:353})
  .map((q,i)=>({x:at[0]+q[0],y:at[1]+q[1],...look(i,73),dir:R.range(-.8,.8)}));
 return{hole,at,rim,on};
}
shot({id:'3d',from:['p03s07'],to:['p03s08',1],draw(g,s){
 const D=s.once('d',p3_gap),base=P3D_CAM();
 const cam=base.zoom(1.03-.03*inout(prog(s.t,-.2,1.5))+.012*s.u,900,1000);
 assertCount(D.on.length,P3_JOBS,'3d platform');assertCount(D.on.length+D.rim.length,P3_TOTAL,'3d total');
 const S=scene(cam);
 S.decal((g,cam)=>{
  const P=D.hole.map(q=>cam.p(q[0],q[1])),deep=560*cam.k/50;
  g.save();polyPath(g,P);g.clip();
  g.fillStyle='#0c1b22';g.fillRect(0,0,W,H);
  // the walls we can see hang from the far edges
  P.forEach((a,i)=>{const b=P[(i+1)%P.length];
   const band=(u0,u1,col)=>{polyPath(g,[[a[0],a[1]+deep*u0],[b[0],b[1]+deep*u0],[b[0],b[1]+deep*u1],[a[0],a[1]+deep*u1]]);g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=1;g.stroke()};
   if(i>=P3D_LEFT.length-1&&i<P.length-1){const t=i%2;
    band(0,.07,t?'#aebfc6':'#b9c9cf');band(.07,.22,t?'#7d949e':'#89a0aa');band(.22,.46,t?'#4f6a76':'#587380');band(.46,.78,t?'#2b4450':'#314c59');band(.78,1,'#172d37')}});
  g.restore();
  for(const edge of[P.slice(0,P3D_LEFT.length),P.slice(P3D_LEFT.length)]){polyPath(g,edge,false);g.strokeStyle=PAPER;g.lineWidth=5;g.lineJoin='round';g.stroke()}
 });
 const plat=S.box({x:D.at[0],y:D.at[1],w:PLAT.w,d:PLAT.d,h:PLAT.h,mat:'white'});
 D.on.forEach((p,i)=>S.person({...p,on:plat,dir:p.dir+sway(s.t,i)}));
 D.rim.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i+50)}));
 S.render(g);S.checkHeights();
 text(g,[['ফাঁকটা বিশাল',116,200]],96,184,{in:s.since('p03s07')+.3});
 text(g,[['সত্যিকারের',146,600,CORAL]],96,334,{in:s.since('p03s08',.55)});
 legend(g,'১ জন = ১ কোটি');credit(g);
}});
