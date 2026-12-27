'use strict';
/* Part 2: behind the good news. */

/* ---------- 2a: exactly 1000 people, 49 of them without work ---------- */
function p2a_field(){
 const red=new Set([...Array(49)].map((_,j)=>Math.floor((j+.15+hash(j+5)*.7)*1000/49)));
 // shuffle places so that the coral ones are truly scattered
 const R=rng(211),order=[...Array(1000).keys()];for(let i=999;i>0;i--){const j=R.int(i+1);[order[i],order[j]]=[order[j],order[i]]}
 const bad=new Set([...red].map(i=>order[i]));
 return grid(1000,50,-24.5*.93,-9.5*1.1,.93,1.1,{jitter:.09,seed:5}).map((q,i)=>({x:q[0],y:q[1],...look(i,41),dir:R.range(-.35,.35),out:bad.has(i),late:R()}));
}
shot({id:'2a',from:['p02s01'],to:['p02s03',1],draw(g,s){
 const field=s.once('field',p2a_field);
 assertCount(field.length,1000,'2a');assertCount(field.filter(p=>p.out).length,49,'2a jobless');
 const second=s.since('p02s03',0)>=0;
 const wide=camera({k:34,yaw:-8*DEG,sx:970,sy:622});
 const cam=second?camera({k:82,yaw:14*DEG,sx:960,sy:1345}).zoom(1+.05*inout(prog(s.t,s.cue('p02s03'),s.dur)),960,620)
                 :wide.zoom(.975+.025*inout(prog(s.t,0,s.cue('p02s03'))),970,622);
 const S=second?scene(cam).clearText({source:'আন্তর্জাতিক শ্রম সংস্থা (ILO), জানুয়ারি ২০২৬'}):scene(cam),turn=s.since('p02s02',.7);
 field.forEach((p,i)=>{const red=p.out&&turn>p.late*.8;
  // in the close view nobody stands under the source or the name
  if(second){const[px,py]=cam.p(p.x,p.y);if(py>985&&py<1200&&(px<660||px>1560))return}S.person({...p,red,dir:p.dir+sway(s.t,i,.13)})});
 S.render(g,{shadow:.17});
 if(!second){
  const along=draw=>flat(g,cam,-23,-14.8,0,draw);
  if(turn<-3.2){
   along(g=>{text(g,[['প্রথমে একটা ',96,200],['ভালো খবর',150,600]],0,0,{in:s.since('p02s01',0)+.3})});
  }else{
   along(g=>{text(g,[['বিশ্বে বেকারত্ব ',96,200]],0,0,{in:turn+3.2});
    text(g,[['৪.৯%',210,600,CORAL]],textWidth([['বিশ্বে বেকারত্ব ',96,200]]),0,{in:turn});
    text(g,[['২০২৬ সালে',52,500]],4,-132,{in:s.since('p02s02',.34)});
    text(g,[['১০০০ জনে ৪৯',56,500]],1500,0,{align:'right',in:s.since('p02s02',.82)})});
  }
 }else{
  text(g,[['শুনতে খুব ',112,200],['খারাপ লাগে না',112,600]],960,206,{align:'center',in:s.since('p02s03')+.15});
 }
 source(g,'আন্তর্জাতিক শ্রম সংস্থা (ILO), জানুয়ারি ২০২৬');credit(g);
}});

/* ---------- 2b, 2c: the circle of those who are counted. 186 inside + 222 outside = 408 ---------- */
const P2_R=6.6,P2_IN=186,P2_ALL=408;
/* the walkers cross the line along these angles (0 = right, positive = toward the viewer) */
const P2_GO=[[-.42,0],[-.08,.2],[.24,.1],[.55,.3]];   // angle, start fraction of p02s05
function p2_inside(){
 const R=rng(221),rays=P2_GO.map(([a])=>a);
 const pts=loose(P2_IN-P2_GO.length,[-P2_R,-P2_R,P2_R,P2_R],.61,{seed:222,keep:(x,y)=>{
  const r=Math.hypot(x,y);if(r>P2_R-.4)return false;
  return!rays.some(a=>{const along=x*Math.cos(a)+y*Math.sin(a),off=Math.abs(-x*Math.sin(a)+y*Math.cos(a));return along>P2_R-2.6&&off<.75})}});
 return pts.map((q,i)=>({x:q[0],y:q[1],...look(i,51),dir:R.range(-.7,.7)}));
}
function p2_ring(g,cam){
 groundPoly(g,cam,circlePts(0,0,P2_R,120),{fill:PAPER});
 groundPoly(g,cam,circlePts(0,0,P2_R,120),{stroke:INK,width:Math.max(5,cam.k*.11)});
}
/* a whole line bent along a circle on the ground: the drawn text is moved over in thin slices, so letters stay shaped */
function p2_arcText(g,cam,runs,r,mid,alpha){
 if(alpha<=0)return;
 const t=textImage(runs,0),L=layer('arc');
 const rx=cam.k*r,ry=cam.k*r*cam.SE,[cx,cy]=cam.p(0,0);
 // arc length along the ellipse around the middle angle
 const pos=a=>[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry],step=.002,pts=[];let len=0,prev=pos(mid);
 const side=dir=>{let a=mid,d=0,p=pos(mid);const o=[];while(d<t.adv/2+20){a+=dir*step;const q=pos(a);d+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q;o.push([d*dir,a])}return o};
 const table=[...side(-1).reverse(),[0,mid],...side(1)];
 const angleAt=d=>{let lo=0,hi=table.length-1;while(hi-lo>1){const m=(lo+hi)>>1;table[m][0]<d?lo=m:hi=m}const[a,b]=[table[lo],table[hi]];return lerp(a[1],b[1],clamp((d-a[0])/((b[0]-a[0])||1)))};
 const sw=3,left=-t.adv/2;
 for(let x=-t.ox;x<t.w-t.ox;x+=sw){
  const a=angleAt(left+x+sw/2),[px,py]=pos(a),ang=Math.atan2(Math.cos(a)*ry,-Math.sin(a)*rx);
  L.save();L.translate(px,py);L.rotate(ang);
  L.drawImage(t.c,(x+t.ox)*SCALE,0,(sw+.8)*SCALE,t.c.height,-sw/2,-t.oy,sw+.8,t.h);L.restore();
 }
 g.save();g.globalAlpha=alpha;g.drawImage(L.canvas,0,0,W,H);g.restore();
}
/* people who stopped looking: sitting outside, backs to the circle */
const P2_SAT=[[8.5,-4.0],[9.4,-1.3],[8.1,1.2],[10.6,.4],[8.9,3.6],[11.2,-2.7],[11.0,2.9]];
shot({id:'2b',from:['p02s04'],to:['p02s05',1],draw(g,s){
 const inside=s.once('in',p2_inside),close=s.since('p02s05',.6)>=0;
 const cam=close?camera({k:128,yaw:-20*DEG,x:7.6,y:0,sx:690,sy:640}).zoom(1+.05*inout(prog(s.t,s.cue('p02s05',.6),s.dur)),1100,600)
                :camera({k:68,sx:715,sy:668}).zoom(.985+.035*inout(prog(s.t,0,s.cue('p02s05',.6))),715,668);
 const S=scene(cam);
 S.decal(p2_ring);
 inside.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i)}));
 P2_GO.forEach(([a,at],i)=>{
  const from=[Math.cos(a)*(P2_R-1.3),Math.sin(a)*(P2_R-1.3)],to=close?P2_SAT[i+1]:[Math.cos(a)*(P2_R+2.3),Math.sin(a)*(P2_R+2.3)];
  const L={...look(i,57),var:i};
  if(close){S.person({...L,x:to[0],y:to[1],pose:'sitground',red:true,dir:face(1,.15*(i-2)),var:[1,0,2,1][i]});return}
  const w=walk([from,to],s.t,s.cue('p02s05',at),s.cue('p02s05',at)+1.9,{startFace:(hash(i)-.5),face:face(Math.cos(a),Math.sin(a))});
  S.person({...L,...w,red:Math.hypot(w.x,w.y)>P2_R});
 });
 // those who gave up earlier
 (close?[0,5,6]:[0,5]).forEach(j=>{const[x,y]=P2_SAT[j];const q=close?[x,y]:[x+1.6,y];
  S.person({x:q[0],y:q[1],...look(j,58),pose:'sitground',red:true,var:[1,0,2,1,0,2,0][j],dir:face(1,(hash(j)-.5)*.6)})});
 S.render(g);S.checkHeights();
 if(!close)p2_arcText(g,cam,[['হিসাবের ',150,200],['বাইরে',150,600,CORAL]],P2_R+2.15,-Math.PI/2,out(s.since('p02s04',.45)/.3));
 else{const t=s.since('p02s05',.6)+.12;
  text(g,[['হিসাবের',150,200]],1836,500,{align:'right',in:t});text(g,[['বাইরে',210,600,CORAL]],1836,734,{align:'right',in:t})}
 credit(g);
}});

shot({id:'2c',from:['p02s06'],to:['p02s06',1],draw(g,s){
 const end=camera({k:37,el:58*DEG,yaw:-8*DEG,sx:400,sy:742});
 const data=s.once('p',()=>{
  const R=rng(231),inside=loose(P2_IN,[-P2_R,-P2_R,P2_R,P2_R],.64,{seed:233,keep:(x,y)=>Math.hypot(x,y)<P2_R-.35}).map((q,i)=>({x:q[0],y:q[1],...look(i,51),dir:R.range(-.7,.7)}));
  const out=loose(P2_ALL-P2_IN,[[1085,135],[1870,150],[1880,975],[1500,985],[700,990],[720,900],[770,640],[700,490],[1085,420]],48,
    {seed:232,squash:1.15,keep:(px,py)=>{const[x,y]=end.toWorld(px,py);return Math.hypot(x,y)>P2_R+1&&!(px>1500&&py>970)}})
   .map((q,i)=>{const[x,y]=end.toWorld(...q);return{x,y,...look(i,59),red:true,dir:R.range(-.8,.8),wait:i%4==0}});
  return{inside,out};
 });
 assertCount(data.inside.length+data.out.length,P2_ALL,'2c jobs wanted');
 const c0=end.p(0,0),near=end.zoom(1.7,c0[0]-230,c0[1]+200);
 const cam=camMix(near,end,inout(prog(s.t,-.1,2.2))).zoom(1+.02*s.u,960,620);
 const S=scene(cam);
 S.decal(p2_ring);
 data.inside.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i)}));
 data.out.forEach((p,i)=>S.person({...p,pose:p.wait?'wait':'stand',dir:p.dir+sway(s.t,i+300)}));
 S.render(g,{shadow:.18});
 flat(g,end,...end.toWorld(100,232),0,g=>{
  text(g,[['কাজ চান, কাজ নেই',84,200]],0,-20,{in:s.since('p02s06',.42)});
  text(g,[['৪০.৮ কোটি',188,600,CORAL]],-4,180,{in:s.since('p02s06',.74)})});
 legend(g,'১ জন = ১০ লাখ',{in:s.since('p02s06',.42)});
 source(g,'আন্তর্জাতিক শ্রম সংস্থা (ILO), জানুয়ারি ২০২৬');credit(g);
}});

/* ---------- 2d: a street of informal work ---------- */
function p2_line(g,cam,pts,w,col=INK,close=false){g.strokeStyle=col;g.lineWidth=Math.max(1,w*cam.k);g.lineCap='round';g.lineJoin='round';polyPath(g,pts.map(p=>cam.p(...p)),close);g.stroke()}
const P2_WORK=[   // x, the label on the empty paper
 {x:-7.6,job:'tea'},{x:-3.8,job:'sew',word:'নিয়োগপত্র',at:.3},{x:0,job:'veg',word:'ছুটি',at:.52},{x:3.8,job:'brick',word:'পেনশন',at:.7},{x:7.6,job:'rick'}];
shot({id:'2d',from:['p02s07'],to:['p02s08',1],draw(g,s){
 const base=camera({k:84,yaw:28*DEG,sx:1090,sy:562});
 const push=inout(prog(s.t,s.cue('p02s08',-.0,-.4),s.cue('p02s08',.2)));
 const cam=base.zoom(1+.015*s.u+.025*push,1180,330);
 const S=scene(cam);
 S.decal((g,cam)=>{
  groundPoly(g,cam,rect(0,3.25,60,2.3),{fill:'#d5dfe3'});
  groundPoly(g,cam,[[-30,3.25],[30,3.25]],{stroke:PAPER,width:5,dash:[36,30],close:false});
  for(const w of P2_WORK){if(!w.word)continue;const q=rect(w.x,.55,3.3,1.7);groundPoly(g,cam,q,{fill:PAPER});groundPoly(g,cam,q,{stroke:CORAL,width:5,dash:[18,11]})}
 });
 const man=(o,i)=>S.person({...look(i,63),...o,dir:(o.dir||0)+sway(s.t,i,.07)});
 for(const w of P2_WORK){
  const x=w.x;
  if(w.job=='tea'){
   for(const a of[-.95,.95])S.item({x:x+a,y:-2.6,draw:(g,cam)=>p2_line(g,cam,[[x+a,-2.6,0],[x+a,-2.6,1.72]],.09)});
   S.item({x,y:-2.55,draw:(g,cam)=>drawPrism(g,cam,rect(x,-2.6,2.3,.75),1.72,1.82,'mid'),shadow:(g,cam)=>shadowPrism(g,cam,rect(x,-2.6,2.3,.75),1.72,1.82)});
   man({x,y:-1.95,wear:'lungi',pose:'bench',ph:(s.t*.5)%1},0);
   const b=S.box({x,y:-1.25,w:1.9,d:.62,h:.9,mat:'mid'});
   S.cylinder({x:x-.45,y:-1.25,r:.2,z0:.9,h:.3,mat:'ink',on:b});
   for(let i=0;i<4;i++)S.cylinder({x:x+.05+i*.22,y:-1.2,r:.07,z0:.9,h:.14,mat:'white',on:b});
  }else if(w.job=='sew'){
   chair(S,{x:x,y:-1.75,scale:.66,turn:0,sitter:true});
   man({x,y:-1.75,pose:'sitchair',wear:'salwar',hair:'orna',var:2},1);
   table(S,{x,y:-1.02,w:1.5,d:.7,h:.8});
   S.item({x,y:-1.0,key:cam.depth(x,-1.0)+.02,draw:(g,cam)=>{
     drawPrism(g,cam,rect(x-.15,-1.02,.7,.24),.8,.9,'ink',{edge:false});drawPrism(g,cam,rect(x+.14,-1.02,.14,.2),.9,1.18,'ink',{edge:false});
     drawPrism(g,cam,rect(x-.16,-1.02,.72,.18),1.12,1.24,'ink',{edge:false});drawPrism(g,cam,rect(x+.45,-.95,.45,.4),.8,.85,'pale')}});
  }else if(w.job=='veg'){
   man({x:x-.1,y:-1.95,wear:'lungi',pose:'wait',var:1,hair:'cap'},2);
   S.item({x,y:-1.05,draw:(g,cam)=>{
     for(const a of[-.75,.75]){const pts=[...Array(20)].map((_,i)=>[x+a,-.72+Math.cos(i/20*TAU)*.3,.3+Math.sin(i/20*TAU)*.3]);p2_line(g,cam,pts,.07,INK,true)}
     drawPrism(g,cam,rect(x,-1.05,1.7,.85),.55,.74,'mid',{edge:false});
     const R=rng(90);for(let i=0;i<46;i++){const u=x-.72+R()*1.44,v=-1.37+i/46*.62,h=.79+R()*.09,[px,py]=cam.p(u,v,h),r=(.07+R()*.05)*cam.k;
      g.fillStyle=['#4c6772','#8a9da5','#d5dfe3','#1c333e','#b3c2c9'][i%5];g.beginPath();g.arc(px,py,r,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(px-r*.25,py-r*.3,r*.45,0,TAU);g.fill()}
    },shadow:(g,cam)=>shadowPrism(g,cam,rect(x,-1.05,1.7,.85),.3,.8)});
  }else if(w.job=='brick'){
   for(let i=0;i<4;i++)for(let j=0;j<3-(i>1);j++)for(let k=0;k<3-((i+j)%2);k++)
    S.box({x:x-.85+i*.3,y:-1.85+j*.52,w:.26,d:.46,z0:k*.16,h:.15,mat:k==1?'ink':'mid',key:cam.depth(x-.85+i*.3,-1.85+j*.52)+k*.01});
   man({x:x+.85,y:-1.05,wear:'lungi',hair:'cap',pose:'bench',ph:0,dir:-.4},3);
   S.item({x:x+.85,y:-.96,key:cam.depth(x+.85,-1.0)+.2,draw:(g,cam)=>{for(let i=0;i<2;i++)drawPrism(g,cam,rect(x+.77,-.72,.46,.26,.4),1.08+i*.14,1.2+i*.14,'ink',{edge:'#8a9da5'})}});
  }else{
   rickshaw(S,{x,y:-1.6,turn:face(1,0),driver:null});
   man({x:x+1.3,y:-.75,wear:'lungi',pose:'wait',var:0,dir:-.25},4);
  }
 }
 // one rickshaw passing on the road
 rickshaw(S,{x:-11+s.t*1.5,y:3.75,turn:face(1,0),s:s.t*1.5,driver:{v:5,col:1,wear:'lungi'}});
 S.render(g);S.checkHeights();
 for(const w of P2_WORK)if(w.word)flat(g,cam,w.x,1.08,0,g=>text(g,[[w.word,50,500]],0,0,{align:'center',in:s.since('p02s08',w.at)}));
 flat(g,cam,-8.55,5.95,0,g=>{
  text(g,[['২০০ কোটির বেশি',116,600,CORAL]],0,0,{in:s.since('p02s07',.62)});
  text(g,[['অনানুষ্ঠানিক কাজ',90,200]],4,118,{in:s.since('p02s07',.8)});
 });
 source(g,'আন্তর্জাতিক শ্রম সংস্থা (ILO), জানুয়ারি ২০২৬');credit(g);
}});

/* ---------- 2e: not just work, good work ---------- */
shot({id:'2e',from:['p02s09'],to:['p02s10',1],draw(g,s){
 const z=1+.04*inout(s.u),cam=camera({k:104,sun:[1.25,.62]});
 const lead=[['শুধু কাজ না,',210,200]],a=[['ভালো ',350,600,CORAL]],b=[['কাজ',350,600]];
 const x=Math.round(960-(textWidth(a)+textWidth(b))/2),base=900;
 const top=s.once('top',()=>{setFont(MEASURE,350,600);return base-MEASURE.measureText('কজ').actualBoundingBoxAscent});
 const stop=x+textWidth(a)+textWidth(b)*.55;
 g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 const S=scene(cam),[fx,fy]=cam.toWorld(stop,top+10),[sx0]=cam.toWorld(stop+520,top+10);
 const t1=s.cue('p02s10',0,-.05);
 const w=walk([[sx0,fy],[fx,fy]],s.t,t1-1.9,t1,{face:.15});
 S.person({...w,dir:w.s!=null?w.dir:w.dir+sway(s.t,1,.07),v:2,col:0,var:4,bag:'pack'});
 S.render(g);
 text(g,lead,x,370,{in:s.since('p02s09',0)+.3});
 const t=s.since('p02s10',0);
 text(g,a,x,base,{in:t+.15,rise:8});text(g,b,x+textWidth(a),base,{in:t+.15,rise:8});
 g.restore();
 credit(g);
}});
