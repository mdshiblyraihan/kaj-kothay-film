'use strict';
/* Part 3. Built: 3a, 3b. To add: 3c (from p03s05), 3d (from p03s07). One figure = 1 crore. */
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
