'use strict';
/* Part 6 "no more buildings?": 6a .. 6e. Uses the object kit and the solid kit of p05.js (P5K). */
(()=>{
const{box,prismX,prismY,prismZ,cylX,cylY,cylZ,paint,cast,far,plane,fillR,dot,line3,obj,flatQuad,hits,lie,wall}=P5K;
const WATER='#bccdd6';

/* a block of flats: the kit apartment with a rooftop stair room */
function flats(S,{x,y,w=6,d=5,floors=5,fh=1.55,bays=4,mat='white'}){
 apartment(S,{x,y,w,d,floors,floorH:fh,bays,mat});
}
/* red-bus shape in ink, heading along x */
function bus(S,x,y,nose=1){
 const W2=1.25,cam=S.cam,body=box(x-3.4,x+3.4,y-W2,y+W2,.55,3.0,'ink'),roof=box(x-3.2,x+3.2,y-W2+.15,y+W2-.15,3.0,3.18,'white');
 const wheels=s=>[-2.2,2.2].map(a=>cylY(y+s*1.1-.2,y+s*1.1+.2,x+a,.55,.55,'ink',18));
 S.item({x,y,shadow:(g,c)=>cast(g,c,body),draw:(g,c)=>{for(const q of wheels(-1))paint(g,c,q,false);paint(g,c,body,false);paint(g,c,roof,true);for(const q of wheels(1))paint(g,c,q,false);
  plane(g,c,[x-3.4,y+W2+.002,.55],[1,0,0],[0,0,1],g=>{for(let i=0;i<6;i++)fillR(g,.3+i*1.06,1.15,.82,.9,'#c9d8de',.08);fillR(g,0,.62,6.8,.16,'#e8eef0')})}});
}
function mosque(S,x,y){
 const base=box(x-4,x+4,y-3.5,y+3.5,0,4.2,'white'),drum=cylZ(x,y,4.2,5.2,2.0,'wall',24);
 const minar=[cylZ(x+4.6,y+3.0,0,9.5,.55,'wall',14),cylZ(x+4.6,y+3.0,7.6,7.9,.85,'frame',14),cylZ(x+4.6,y+3.0,9.5,9.8,.75,'frame',14)];
 S.item({x,y,shadow:(g,c)=>{for(const q of[base,drum,...minar])cast(g,c,q)},draw:(g,c)=>{
  paint(g,c,base,true);
  plane(g,c,[x-4,y+3.502,0],[1,0,0],[0,0,1],g=>{for(let i=0;i<5;i++){fillR(g,.6+i*1.5,0,.8,2.5,'#35515e');g.fillStyle='#35515e';g.beginPath();g.arc(1.0+i*1.5,2.5,.4,0,Math.PI);g.fill()}fillR(g,0,3.85,8,.2,'#a9bbc3')});
  paint(g,c,drum,false);
  const dome=(cx,cy,z,r)=>{const[px,py]=c.p(cx,cy,z),R=r*c.k;g.fillStyle='#4c6772';g.beginPath();g.ellipse(px,py,R,R*c.SE,0,0,Math.PI);g.ellipse(px,py,R,R*1.12,0,Math.PI,TAU);g.fill();
   g.save();g.clip();g.fillStyle='#637983';g.beginPath();g.arc(px-R*.3,py-R*.45,R*.8,0,TAU);g.fill();g.restore();line3(g,c,[[cx,cy,z+r*1.35],[cx,cy,z+r*1.85]],'#10222b',.14)};
  dome(x,y,5.2,2.0);for(const q of minar)paint(g,c,q,false);dome(x+4.6,y+3.0,9.8,.62);
 }});
}

/* ============================ 6a: dense Dhaka by the river ============================ */
shot({id:'6a',from:['p06s01'],to:['p06s02',1],draw(g,s){
 const base=camera({k:22,yaw:-24*DEG,el:50*DEG,sx:960,sy:540});
 const cam=base.zoom(1+.08*(s.t/s.dur),880,720).pan(-24*(s.t/s.dur),0);
 const[,ry]=base.toWorld(960,760);                                  // the river runs along world X
 const bankN=ry-18.6,bankS=ry+12;
 const city=s.once('city',()=>{
  const R=rng(61),B=[],trees=[],PX=17.6,PY=14.6,streets=[];
  const rows=[];for(let y=bankN-6.2;y>-48;y-=PY)rows.push(y);for(let y=bankS+7.4;y<52;y+=PY)rows.push(y);
  rows.forEach((yy,r)=>{for(let i=-5;i<=5;i++){const x=i*PX+(r%3)*4.6;
    const sc=base.p(x,yy);if(sc[0]<-260||sc[0]>2180||sc[1]<-140||sc[1]>1340)continue;
    if(i==1&&r==0){B.push({mosque:1,x,y:yy});continue}
    for(const dx of[-3.55,3.55])for(const dy of[-2.9,2.9]){
     if(R()<.07){trees.push([x+dx,yy+dy,R.int(99)]);continue}
     const south=yy>bankN;
     B.push({x:x+dx+R.range(-.25,.25),y:yy+dy,w:R.range(5.2,6.3),d:R.range(4.4,5),floors:south?R.pick([2,3,3,4]):R.pick([3,4,5,5,6,7,8]),mat:R()<.2?'pale':'white',bays:R.pick([3,4,4])})}
  }});
  for(const yy of rows)streets.push(yy+PY/2,yy-PY/2);
  return{B,trees,streets,rows};
 });
 const S=scene(cam);
 S.decal((g,c)=>{
  groundPoly(g,c,[[-80,bankN],[80,bankN],[80,bankS],[-80,bankS]],{fill:WATER});
  for(const[y,col]of[[bankN,'#f7fafb'],[bankS,'#f7fafb']])groundPoly(g,c,[[-80,y],[80,y]],{stroke:col,width:9,close:false});
  for(const y of city.streets)if(y<bankN-1||y>bankS+1)groundPoly(g,c,[[-80,y],[80,y]],{stroke:'#d3dee2',width:3.4*c.k*.77,close:false});
  const R=rng(9);for(let i=0;i<110;i++){const x=R.range(-60,60),y=R.range(bankN+1,bankS-1),p=c.p(x+((s.t*.55)%3),y);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+R.range(14,40),p[1]-R.range(2,9));g.stroke()}
 });
 const corner=[[1500,975],[1960,975],[1960,1100],[1500,1100]];
 for(const b of city.B){if(b.mosque){mosque(S,b.x,b.y);continue}
  const pts=[];for(const i of[-1,1])for(const j of[-1,1])for(const z of[0,b.floors*1.55+.6])pts.push(cam.p(b.x+i*b.w/2,b.y+j*b.d/2,z));
  if(!hits(corner,pts))flats(S,b)}
 for(const[x,y,k]of city.trees)tree(S,{x,y,scale:1.5,seed:k});
 /* boats stay on the water, well clear of the words */
 const bt=(px,py,dir,sp,sh)=>{const[x,y]=base.toWorld(px,py),bx=x+dir*s.t*sp;boat(S,{x:bx,y,turn:dir>0?-Math.PI/2:Math.PI/2,scale:1.45,shelter:sh});
  if(!sh)S.person({x:bx-dir*1.5,y,z:.5,dir:face(dir,0),pose:'push',...look(px,61)})};
 bt(330,830,-1,.5,true);bt(250,1010,1,.6,false);bt(520,985,-1,.45,false);
 /* rickshaws and buses on the two streets beside the river */
 const sts=city.streets.filter(y=>y<bankN-1).sort((a,b)=>b-a),st2=city.streets.filter(y=>y>bankS+1).sort((a,b)=>a-b);
 const rk=(x0,y,dir,i)=>{const d=s.t*2.1;rickshaw(S,{x:x0+dir*d,y,turn:face(dir,0),s:d,scale:1.35,driver:{v:i*3+7,col:1},passenger:i%2?{v:i+2,col:0}:null})};
 if(sts.length>1){const a=sts[1];[-34,-22,-9,3,16,27].forEach((x,i)=>rk(x,a+(i%2?.7:-.7),i%2?1:-1,i));bus(S,-28+s.t*3,sts[2]??a,1)}
 if(st2.length){const a=st2[0];[-20,-4,9,23].forEach((x,i)=>rk(x,a+(i%2?.7:-.7),i%2?1:-1,i+6));bus(S,30-s.t*3,a+.2,-1)}
 S.render(g);
 const[tx,ty]=base.toWorld(300,0);
 const[wx,wy]=[base.toWorld(0,0)[0],ry];
 const anchor=(()=>{const c=Math.cos(base.yaw),sn=Math.sin(base.yaw);const[cx]=base.toWorld(610,760);return[cx,ry+4.6]})();
 flat(g,cam,anchor[0],anchor[1],0,g=>{
  text(g,[['বাড়িঘর কি',132,200]],6,-222,{in:s.since('p06s01',.05)});
  text(g,[['আর হবে ',232,600],['না?',232,600,CORAL]],0,0,{in:s.since('p06s02',.05)});
 });
 credit(g);
}});

/* ============================ 6b: the city grows outward and up, three times ============================ */
shot({id:'6b',from:['p06s03'],to:['p06s05',1],draw(g,s){
 const base=camera({k:25,yaw:-6*DEG,el:56*DEG,sx:960,sy:540});
 const zoom=lerp(1.42,1,inout(prog(s.t,s.cue('p06s04',-.1),s.cue('p06s05',.45))));
 const cam=base.zoom(zoom,60,900);
 /* band edges in world x; the widths follow the people added: 1.74, then 1.92, then 1.34 crore (and more) */
 const X0=-37,W3=74,EDGE=[X0,X0+W3*1.74/5,X0+W3*3.66/5,X0+W3];
 const FY=650,SL=Math.tan(6*DEG)*base.SE,front=base.toWorld(960,FY)[1];
 /* buildings drawn per band, in proportion to the people added: 1.74, 1.92, 1.34 crore */
 const COUNT=[26,29,20],ADD=[1.74,1.92,1.34],ROWS=5;
 assert(COUNT.every((n,i)=>Math.abs(n/ADD[i]-15)<.2),'6b: buildings in proportion');
 const data=s.once('city',()=>{
  const R=rng(71),B=[];
  for(let band=0;band<3;band++){const a=EDGE[band]+.9,bw=EDGE[band+1]-EDGE[band]-1.8;
   for(let j=0;j<ROWS;j++){const n=Math.floor(COUNT[band]/ROWS)+((j*2+1)%ROWS<COUNT[band]%ROWS?1:0),px=bw/n;
    for(let i=0;i<n;i++){const x=a+(i+.5)*px+R.range(-.45,.45),y=front-3-j*5.2+R.range(-.6,.6);
     B.push({x,y,band,late:(x-EDGE[band])/(bw+1.8),w:R.range(2.6,3.5),d:R.range(2.4,3.1),f:[R.pick([1,2,3,4,6]),R.int(3),R.int(3)],mat:R.pick(['white','white','white','pale','mid']),tank:R()<.6,fh:R.pick([.58,.66,.74])})}}}
  assertCount(B.length,75,'6b buildings');
  return B.sort((p,q)=>p.y-q.y);
 });
 const t2=s.since('p06s04',-.05),t3=s.since('p06s05',.02);
 const S=scene(cam);
 S.decal((g,c)=>{
  const R=rng(5);
  /* paddy land the city will cover */
  for(let j=0;j<7;j++)for(let i=0;i<14;i++){const x=X0+2.8+i*5.6,y=front-2.4-j*4.6;groundPoly(g,c,rect(x,y,5.2,4.2),{fill:R()<.5?'#dbe5e7':'#e1e9ec'});
   for(let k=-1;k<=1;k++)groundPoly(g,c,[[x-2.4,y+k*1.1],[x+2.4,y+k*1.1]],{stroke:'#cbd8dc',width:2,close:false})}
  [0,1,2].forEach(i=>{if(i==1&&t2<0||i==2&&t3<0)return;
   groundPoly(g,c,[[EDGE[i]+.3,front],[EDGE[i+1]-.3,front]],{stroke:i==2?CORAL:INK,width:7,close:false,dash:i==2?[24,16]:null});
   if(i)groundPoly(g,c,[[EDGE[i],front],[EDGE[i],front-36]],{stroke:'#8da2ac',width:3,dash:[12,10],close:false})});
 });
 for(const b of data){
  const born=b.band==0?1:b.band==1?out((t2-b.late*.7)/.6):out((t3-b.late*.8)/.6);
  if(born<=0)continue;
  const up=out((t2-b.late*.5)/1.0),up3=out((t3-b.late*.5)/1.0);
  const fl=b.band==0?b.f[0]+b.f[1]*up+b.f[2]*up3:b.band==1?(b.f[0]+b.f[2]*up3)*born:b.f[0]*born;
  apartment(S,{x:b.x,y:b.y,w:b.w,d:b.d,floors:Math.max(.15,fl),floorH:b.fh,bays:3,mat:b.mat,tank:b.tank});
 }
 S.render(g);
 /* three columns on one baseline grid along the ground, equal gaps */
 const col=(X,year,num,at,color=INK,yearAt=at)=>flat(g,cam,base.toWorld(X,FY+(960-X)*SL)[0],front,0,g=>{
  text(g,[[year,58,200]],4,88,{in:yearAt});text(g,[[num,116,600,color]],0,224,{in:at-.08})});
 col(100,'বৃহত্তর ঢাকার মানুষ, ২০০০','১.৭৪ কোটি',s.since('p06s03',.55),INK,s.since('p06s03',.12));
 col(765,'এখন','৩.৬৬ কোটি',s.since('p06s04',.1));
 col(1430,'২০৫০ সালে ছাড়াবে','৫ কোটি',s.since('p06s05',.25),CORAL);
 source(g,'জাতিসংঘ, UN DESA ২০২৫');credit(g);
}});

/* ============================ 6c: new floor, every day ============================ */
const TL=1.5;                                                   // one tile, metres
shot({id:'6c',from:['p06s06'],to:['p06s06',1],draw(g,s){
 const base=camera({k:58,yaw:-34*DEG,el:52*DEG,sx:960,sy:560});
 const cam=base.zoom(1.14-.14*inout(s.u),760,520);
 const rows=s.once('rows',()=>{
  const o=[];for(let j=-16;j<=16;j++){
   const y=j*TL,[px,py]=base.toWorld(1440,560);
   /* where the laying front starts in this row: a line that leans across the frame */
   const front=Math.round((px+(y-py)*.22)/TL+(hash(j+40)-.5)*1.4);
   o.push({j,y,front,ph:hash(j*3.3+7)});
  }
  return o;
 });
 const PER=2.6,GO=1.25,DOWN=.2;
 const S=scene(cam),men=[];
 const state=rows.map(r=>{
  const u=s.t/PER+r.ph,n=Math.floor(u),f=u-n;
  const placed=r.front+n-1+(f*PER>=GO+DOWN?1:0);             // tiles laid so far in this row
  return{...r,n,f:f*PER,placed};
 });
 S.decal((g,c)=>{
  groundPoly(g,c,[[-60,-40],[60,-40],[60,40],[-60,40]],{fill:'#c5d2d7'});
  for(let i=-30;i<30;i++)groundPoly(g,c,[[i*TL,-40],[i*TL,40]],{stroke:'#b4c4ca',width:2,dash:[10,12],close:false});
  for(const r of state)groundPoly(g,c,[[-60,r.y+TL/2],[60,r.y+TL/2]],{stroke:'#b4c4ca',width:2,dash:[10,12],close:false});
  for(const r of state)for(let i=-30;i<=r.placed;i++){const x=i*TL;
   const p=c.p(x,r.y);if(p[0]<-90||p[0]>2010||p[1]<-70||p[1]>1150)continue;
   groundPoly(g,c,rect(x,r.y,TL-.05,TL-.05),{fill:hash(i*5.1+r.j)<.5?'#fbfdfd':'#f5f8f9'});}
 });
 /* one layer in each row: brings a tile to the edge, sets it, goes back for the next */
 for(const r of state){
  const edge=(r.placed+.5)*TL,t=r.f;
  const tgt=(r.front+r.n-1+.5)*TL;                            // front edge before this tile goes down
  const at=tgt+TL+.35,away=tgt+TL+2.9;
  let P;
  if(t<GO){const u=ease(t/GO),x=lerp(away,at,u);P={x,dir:face(-1,0),pose:'carry',s:u*(away-at)}}
  else if(t<GO+.45){P={x:at,dir:face(-1,0),pose:t<GO+DOWN?'carry':'stand'}}
  else if(t<PER){const u=ease((t-GO-.45)/(PER-GO-.45)),x=lerp(at,away+TL,u);P={x,dir:face(1,0),s:u*(away+TL-at)}}
  const p=c=>c;const scr=cam.p(P.x,r.y);
  if(scr[0]>-80&&scr[0]<2000&&scr[1]>-60&&scr[1]<1200&&r.j%1==0){
   S.person({...P,y:r.y,...look(r.j+40,73),wear:r.j%3?'shirt':'lungi',hair:r.j%2?'helmet':'cap',bag:'none'});}
  /* the tile dropping into place */
  if(t>=GO&&t<GO+DOWN){const h=.55*(1-inQ((t-GO)/DOWN)),x=(r.placed+1)*TL;
   S.item({x,y:r.y,key:cam.depth(x,r.y-TL),shadow:(g,c)=>{g.fillStyle='#000';polyPath(g,rect(x,r.y,TL-.05,TL-.05).map(q=>c.sh(q[0],q[1],h)));g.fill()},
    draw:(g,c)=>groundPoly(g,c,rect(x,r.y,TL-.05,TL-.05),{fill:'#ffffff',z:h,stroke:'#9fb2bc',width:2})})}
  /* the stack they fetch from */
  const sx=(r.front+5.6)*TL;
  if(r.ph>.35){const sc=cam.p(sx,r.y);if(sc[0]<2000&&sc[1]>-60&&sc[1]<1150){const k=3+((r.j*7+99)%4);
   const q=[...Array(k)].map((_,i)=>box(sx-.6,sx+.6,r.y-.6,r.y+.6,i*.13,i*.13+.1,'white'));
   S.item({x:sx,y:r.y,shadow:(g,c)=>{cast(g,c,q[k-1]);cast(g,c,q[0])},draw:(g,c)=>{for(const b of q)paint(g,c,b,true)}})}}
 }
 S.render(g);S.checkHeights();
 const[tx,ty]=base.toWorld(392,830);
 flat(g,cam,tx,ty,0,g=>{
  text(g,[['প্রতিদিন নতুন মেঝে, প্রায়',92,200]],4,-326,{in:s.since('p06s06',.14)});
  text(g,[['১.২৭ কোটি',236,600,CORAL]],-4,-92,{in:s.since('p06s06',.5)});
  text(g,[['বর্গমিটার',132,200]],2,92,{in:s.since('p06s06',.68)});
 });
 source(g,'UNEP ও GlobalABC, ২০২৬');credit(g);
}});

/* ============================ 6d: the same twelve people, twice the homes ============================ */
const HW=5.2,HD=3.9;
/* an open-roof home centred on x,y */
function home(S,x,y,{beds=2}={}){
 const c=S.cam,x0=x-HW/2,x1=x+HW/2,y0=y-HD/2,y1=y+HD/2,T=.16,H=1.25;
 S.decal((g,c)=>{groundPoly(g,c,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],{fill:'#fbfdfd'});
  for(let i=1;i<8;i++)groundPoly(g,c,[[x0+i*HW/8,y0],[x0+i*HW/8,y1]],{stroke:'#e3eaed',width:2,close:false});
  groundPoly(g,c,rect(x-.35,y+.35,2.1,1.35),{fill:'#d5dfe3'})});
 const back=box(x0-T,x1+T,y0-T,y0,0,H,'wall'),left=box(x0-T,x0,y0,y1,0,H,'wall'),right=box(x1,x1+T,y0,y1,0,H,'wall');
 S.item({x,y:y0,key:c.depth(x,y0-.5)-2,shadow:(g,c)=>{for(const q of[back,left,right])cast(g,c,q)},draw:(g,c)=>{paint(g,c,back,true);
  plane(g,c,[x0,y0+.002,0],[1,0,0],[0,0,1],g=>{for(const u of[1.0,3.3]){fillR(g,u,.42,.95,.55,'#35515e');fillR(g,u+.45,.42,.05,.55,'#c3d0d6')}});
  paint(g,c,c.s>0?right:left,true);paint(g,c,c.s>0?left:right,true)}});
 const f1=box(x0-T,x-.55,y1,y1+T,0,.34,'wall'),f2=box(x+.55,x1+T,y1,y1+T,0,.34,'wall');
 S.item({x,y:y1,key:c.depth(x,y1)+2,shadow:(g,c)=>{cast(g,c,f1);cast(g,c,f2)},draw:(g,c)=>{paint(g,c,f1,true);paint(g,c,f2,true)}});
 /* beds against the side walls */
 const bed=(bx,by)=>{const q=[box(bx-.55,bx+.55,by-.95,by+.95,0,.34,'frame'),box(bx-.5,bx+.5,by-.9,by+.9,.34,.48,'white'),box(bx-.55,bx+.55,by-1.0,by-.9,0,.8,'frame')];
  const pillow=box(bx-.34,bx+.34,by-.82,by-.46,.48,.6,'steel'),cover=box(bx-.52,bx+.52,by-.15,by+.92,.48,.52,'mid');
  S.item({x:bx,y:by,key:c.depth(bx,by-.6),shadow:(g,c)=>{for(const b of q)cast(g,c,b)},draw:(g,c)=>{for(const b of[q[2],q[0],q[1],pillow,cover])paint(g,c,b,true)}})};
 bed(x0+.65,y0+1.1);if(beds>1)bed(x1-.65,y0+1.1);
 else{const w=[box(x1-.75,x1-.12,y0+.1,y0+1.3,0,1.3,'frame')];S.item({x:x1-.45,y:y0+.7,shadow:(g,c)=>cast(g,c,w[0]),draw:(g,c)=>{paint(g,c,w[0],true);line3(g,c,[[x1-.44,y0+1.302,.1],[x1-.44,y0+1.302,1.22]],'#8da2ac',.05)}})}
 /* kitchen counter with two burners, and the eating table */
 const k=box(x-.75,x+.75,y0+.08,y0+.68,0,.72,'steel');
 S.item({x,y:y0+.4,key:c.depth(x,y0+.3),shadow:(g,c)=>cast(g,c,k),draw:(g,c)=>{paint(g,c,k,true);for(const d of[-.35,.3]){plane(g,c,[x+d,y0+.38,.722],[1,0,0],[0,1,0],g=>{dot(g,0,0,.2,'#10222b');dot(g,0,0,.09,'#8da2ac')})}
  paint(g,c,cylZ(x+.3,y0+.38,.73,.98,.19,'frame',16),false)}});
}
/* exactly twelve, the same faces in every arrangement; four of them children */
const FOLK=[...Array(12)].map((_,i)=>({...look(i,83),size:i%3==2?.68:1,bag:'none',var:i}));
function folk(S,s,pos){
 assertCount(pos.length,12,'6d people');
 pos.forEach(([x,y,dir],i)=>S.person({...FOLK[i],x,y,dir:dir+sway(s.t,i,.09),pose:FOLK[i].size<1||i%4!=1?'stand':'wait'}));
}
const HOMETEXT=camera({k:92,yaw:-11*DEG,el:52*DEG,sx:1310,sy:560});
/* lean the following words to the same slope as the walls of the homes */
const lean=(g,cam)=>{g.translate(104,600);g.transform(1,Math.tan(cam.yaw)*cam.SE,0,1,0,0);g.translate(-104,-600)};
const colText=(g,s,lead,key,at,o={})=>{
 text(g,[[lead,o.ls||70,200]],104,o.y||420,{in:at});
 text(g,[[key,o.ks||148,600,o.col||INK]],100,(o.y||420)+(o.gap||170),{in:at-.12});
};
shot({id:'6d',from:['p06s07'],to:['p06s08',1],draw(g,s){
 const base=camera({k:134,yaw:9*DEG,el:46*DEG,sx:960,sy:362});
 const cam=base.zoom(.97+.05*inout(s.u),960,362);
 const S=scene(cam);
 S.decal((g,c)=>groundPoly(g,c,circlePts(0,-.2,5.6,80).map(([x,y])=>[x,-.2+(y+.2)*.45]),{fill:'#dde6e9'}));
 folk(S,s,[[-4.6,-.7],[-3.3,.5],[-2.6,-1.3],[-1.4,.1],[-.6,-1.1],[.4,.55],[1.1,-1.35],[1.9,.05],[2.8,-.9],[3.6,.6],[4.5,-.45],[-.2,-.15]].map(([x,y],i)=>[x,y,(hash(i*9)-.5)*1.2]));
 S.render(g);S.checkHeights();
 lie(g,cam,base,215,632,g=>{
  text(g,[['মজার একটা ',106,200],['হিসাব',106,600]],6,0,{in:s.t+.4});
  text(g,[['১০ লাখ ',196,600,CORAL],['মানুষ',196,600]],0,196,{in:s.since('p06s08',.2)});
 },0);
 text(g,[['কাল্পনিক উদাহরণ',28,500,SUB]],104,1038);
 credit(g);
}});
const HOMECAM={k:92,yaw:-11*DEG,el:52*DEG,sx:1310,sy:560};
function homeSpots(){
 const c=camera(HOMECAM);
 return[[1010,335],[1575,290],[1065,765],[1630,720]].map(([x,y])=>c.toWorld(x,y));
}
shot({id:'6d2',from:['p06s09'],to:['p06s09',1],draw(g,s){
 const cam=camera(HOMECAM).zoom(1.0+.045*inout(s.u),1310,560);
 const S=scene(cam),H=homeSpots();
 S.decal((g,c)=>{for(const[x,y]of H.slice(2))groundPoly(g,c,rect(x,y,HW,HD),{stroke:'#c3d0d6',width:3,dash:[16,12]})});
 const spots=[[-1.0,-.15,.3],[.55,-.45,-.2],[1.3,.5,-.5],[-1.6,.75,.5],[-.35,.7,0],[.6,.85,-.1]];
 const pos=[];for(let h=0;h<2;h++){const[x,y]=H[h];home(S,x,y,{beds:2});for(const[a,b,d]of spots)pos.push([x+a,y+b,d])}
 folk(S,s,pos);
 S.render(g);S.checkHeights();
 g.save();lean(g,cam);
 text(g,[['১০ লাখ মানুষ, প্রতি ঘরে ৬ জন',42,500,SUB]],106,330,{in:s.since('p06s09',.02)});
 colText(g,s,'বাসা লাগে প্রায়','১,৬৭,০০০',s.since('p06s09',.55),{y:500,ks:150,gap:180,col:CORAL});
 g.restore();
 text(g,[['কাল্পনিক উদাহরণ',28,500,SUB]],104,1038);
 credit(g);
}});
shot({id:'6d3',from:['p06s10'],to:['p06s11',1],draw(g,s){
 const cam=camera(HOMECAM).zoom(1.045-.045*inout(s.u),1310,560);
 const S=scene(cam),H=homeSpots();
 const spots=[[-.95,.35,.3],[.35,-.15,-.2],[1.15,.8,-.5]];
 const pos=[];
 // same twelve, in the same order: three to a home
 for(let h=0;h<4;h++){const[x,y]=H[h];home(S,x,y,{beds:1});for(const[a,b,d]of spots)pos.push([x+a,y+b,d])}
 folk(S,s,pos);
 S.render(g);S.checkHeights();
 const two=s.since('p06s11',0)>0;
 g.save();lean(g,cam);
 if(!two){
  text(g,[['পরিবার ছোট, প্রতি ঘরে ৩ জন',42,500,SUB]],106,330,{in:s.since('p06s10',.05)});
  colText(g,s,'বাসা লাগে প্রায়','৩,৩৩,০০০',s.since('p06s10',.6),{y:500,ks:150,gap:180,col:CORAL});
 }else{
  colText(g,s,'মানুষ একই,','বাসা',s.since('p06s11',.02),{y:420,ks:196,ls:104,gap:200});
  text(g,[['দ্বিগুণ',196,600,CORAL]],100,836,{in:s.since('p06s11',.55)});
 }
 g.restore();
 text(g,[['কাল্পনিক উদাহরণ',28,500,SUB]],104,1038);
 credit(g);
}});

/* ============================ 6e: the need is there, the money is not ============================ */
function brick(S,x,y,nx,ny,nz){const q=[];for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)q.push(box(x+i*.56,x+i*.56+.52,y+j*.34,y+j*.34+.3,k*.2,k*.2+.18,'mid'));
 S.item({x:x+nx*.28,y:y+ny*.17,shadow:(g,c)=>{for(const b of q)cast(g,c,b)},draw:(g,c)=>{for(const b of far(c,q))paint(g,c,b,true)}})}
/* a half-built concrete frame, 12 x 9 m, `n` slabs, with bamboo scaffolding */
function tower(S,ox,oy,n=6){
 const c=S.cam,W0=12,D=9,x0=ox-W0/2,y0=oy-D/2,fh=3;
 const xs=[0,4,8,11.5].map(a=>x0+a),ys=[0,4.25,8.5].map(a=>y0+a);
 const parts=[],bars=[];
 for(let f=0;f<=n;f++){
  const z=f*fh,level=[];
  /* columns of this storey, far ones first */
  const cols=[];for(const x of xs)for(const y of ys){if(f==n&&(x==xs[3]||y==ys[2]))continue;cols.push(box(x,x+.5,y,y+.5,z,z+(f==n?1.7:fh-.3),'wall'))}
  if(f<=1){level.push(box(x0,x0+W0,y0,y0+.3,z,z+fh-.3,'pale'));
   level.push(box(x0,x0+.3,y0+.3,y0+D,z,z+fh-.3,'pale'));level.push(box(x0+W0-.3,x0+W0,y0+.3,y0+D,z,z+(f?1.4:fh-.3),'pale'))}
  level.push(...far(c,cols));
  if(f==0)level.push(box(x0,xs[2]+.5,y0+D-.3,y0+D,0,fh-.3,'mid'));
  if(f<n)level.push(box(x0-.15,x0+W0+.15,y0-.15,y0+D+.15,z+fh-.3,z+fh,f==n-1?'steel':'white'));
  parts.push(level);
  if(f==n)for(const x of xs.slice(0,3))for(const y of ys.slice(0,2))for(const a of[.1,.4])for(const b of[.1,.4])bars.push([[x+a,y+b,z+1.7],[x+a+.03*(a>.2?1:-1),y+b,z+2.6]]);
 }
 const side=c.s>0?x0+W0+.7:x0-.7;
 S.item({x:ox,y:oy,key:c.depth(ox,oy),
  shadow:(g,c)=>{for(const l of parts)for(const q of l)cast(g,c,q)},
  draw:(g,c)=>{
   parts.forEach((l,f)=>{for(const q of l)paint(g,c,q,true);
    if(f<=1)plane(g,c,[x0,y0+D+.002,f*fh],[1,0,0],[0,0,1],g=>{if(f==0){g.strokeStyle='#8a9da5';g.lineWidth=.03;for(let k=1;k<9;k++){g.beginPath();g.moveTo(0,k*.3);g.lineTo(8.5,k*.3);g.stroke()}for(const u of[1.0,4.9])fillR(g,u,.8,1.7,1.4,'#1c333e')}});
   });
   for(const b of bars)line3(g,c,b,'#24404d',.055);
   /* bamboo scaffolding on the side the camera sees */
   const yy=[0,2.1,4.2,6.3,8.4].map(a=>y0+a+.2);
   for(const y of yy)line3(g,c,[[side,y,0],[side,y,11]],'#3f5864',.09);
   for(let z=2.2;z<11;z+=2.2){line3(g,c,[[side,y0,z],[side,y0+D,z]],'#3f5864',.08);for(const y of yy)line3(g,c,[[side,y,z],[side+(c.s>0?-.7:.7),y,z]],'#3f5864',.06)}
   for(let i=0;i<4;i++)line3(g,c,[[side,yy[i],i%2?4.4:0],[side,yy[i+1],i%2?0:4.4]],'#637983',.05);
  }});
}
/* tower crane: mast at x,y, jib of length L toward -x, everything standing still */
function crane(S,x,y,{h=25,L=17,back=6}={}){
 const c=S.cam,a=.55;
 const foot=box(x-1.4,x+1.4,y-1.4,y+1.4,0,.7,'frame');
 const lines=[];
 for(const dx of[-a,a])for(const dy of[-a,a])lines.push([[x+dx,y+dy,.7],[x+dx,y+dy,h],.13]);
 for(let z=.7,i=0;z<h-1;z+=1.25,i++){const z1=Math.min(h,z+1.25),s=i%2?1:-1;
  lines.push([[x-a*s,y+a,z],[x+a*s,y+a,z1],.07],[[x+a,y+a*s,z],[x+a,y-a*s,z1],.07],[[x-a,y+a,z],[x+a,y+a,z],.07],[[x+a,y-a,z],[x+a,y+a,z],.07])}
 const jz=h+.9;
 for(const dy of[-.4,.4])lines.push([[x-L,y+dy,jz],[x+back,y+dy,jz],.14]);
 lines.push([[x-L,y,jz+1],[x-.3,y,jz+1],.11],[[x-L,y,jz+1],[x-L,y+.4,jz],.09]);
 for(let u=0,i=0;u<L-.6;u+=1.2,i++){lines.push([[x-L+u,y+.4,jz],[x-L+u+.6,y,jz+1],.055],[[x-L+u+.6,y,jz+1],[x-L+u+1.2,y+.4,jz],.055])}
 lines.push([[x,y,jz],[x,y,h+4.6],.18],[[x,y,h+4.6],[x-L*.72,y,jz+1],.045],[[x,y,h+4.6],[x+back-.4,y,jz],.045]);
 const weights=[0,1,2].map(i=>box(x+back-2.3+i*.75,x+back-1.7+i*.75,y-.7,y+.7,jz-1.1,jz-.05,'mid'));
 const cab=box(x-1.7,x-.6,y+.2,y+1.3,h-1.1,h+.3,'ink');
 const hookX=x-L*.7,hookZ=h-7.5;
 const load=box(hookX-1.3,hookX+1.3,y-.45,y+.45,hookZ-2.1,hookZ-1.7,'mid');
 S.item({x,y,key:c.depth(x,y),
  shadow:(g,c)=>{cast(g,c,foot);g.strokeStyle='#000';for(const[p,q,w]of lines){g.lineWidth=Math.max(1,w*c.k*1.4);polyPath(g,[c.sh(...p),c.sh(...q)],false);g.stroke()}},
  draw:(g,c)=>{paint(g,c,foot,true);for(const[p,q,w]of lines)line3(g,c,[p,q],'#24404d',w);for(const q of weights)paint(g,c,q,false);paint(g,c,cab,true);
   plane(g,c,[x-1.7,y+1.302,h-1.1],[1,0,0],[0,0,1],g=>fillR(g,.12,.6,.86,.65,'#c9d8de',.05));
   paint(g,c,box(hookX-.3,hookX+.3,y-.35,y+.35,jz-.3,jz-.02,'ink'),false);
   line3(g,c,[[hookX,y,jz-.3],[hookX,y,hookZ]],'#10222b',.05);
   line3(g,c,[[hookX-1.1,y,hookZ-1.7],[hookX,y,hookZ],[hookX+1.1,y,hookZ-1.7]],'#10222b',.05);
   paint(g,c,load,true);
   const[px,py]=c.p(hookX,y,hookZ);dot(g,px,py,.22*c.k,'#10222b');}});
}
/* sand, gravel, a silent mixer and stacked bricks */
function yard(S,x,y){
 const pile=(px,py,r,h,col,col2)=>S.item({x:px,y:py,shadow:(g,c)=>{g.fillStyle='#000';polyPath(g,hull([...circlePts(px,py,r,20).map(p=>c.sh(p[0],p[1],0)),c.sh(px,py,h)]));g.fill()},
  draw:(g,c)=>{const n=28,ring=circlePts(px,py,r,n),seg=ring.map((a,i)=>[a,ring[(i+1)%n]]).sort((p,q)=>c.depth(...p[0])-c.depth(...q[0]));
   for(const[a,b]of seg){const side=clamp((c.rot(...a)[0]-c.rot(px,py)[0])/r*.5+.5);const k=mix(col,col2,side);
    polyPath(g,[c.p(a[0],a[1],0),c.p(b[0],b[1],0),c.p(px,py,h)]);g.fillStyle=k;g.fill();g.strokeStyle=k;g.lineWidth=1;g.stroke()}}});
 pile(x,y,1.7,2.1,'#e3eaed','#9fb2bc');pile(x+3.4,y+.7,1.3,1.5,'#8a9da5','#637983');
 brick(S,x-4.6,y-.2,5,3,4);
 const mx=x+6.6,my=y+.2,drum=cylX(mx-.7,mx+.6,my,1.35,.8,'frame',24),lip=cylX(mx+.6,mx+.95,my,1.35,.5,'ink',20);
 const fr=box(mx-.9,mx+.7,my-.55,my+.55,.35,.55,'ink'),wh=[-.7,.5].map(a=>cylY(my+.55,my+.75,mx+a,.35,.35,'ink',16));
 S.item({x:mx,y:my,shadow:(g,c)=>{cast(g,c,drum);cast(g,c,fr)},draw:(g,c)=>{paint(g,c,fr,false);for(const q of wh)paint(g,c,q,false);paint(g,c,drum,false);paint(g,c,lip,false)}});
}
shot({id:'6e',from:['p06s12'],to:['p06s13',1],draw(g,s){
 const base=camera({k:29,yaw:-24*DEG,el:30*DEG,sx:1420,sy:770,sun:[1.0,.6]});
 const cam=base.zoom(.985+.04*inout(s.u),1420,700);
 const S=scene(cam);
 S.decal((g,c)=>groundPoly(g,c,rect(1,1,30,19),{fill:'#dde6e9'}));
 tower(S,0,0,6);
 crane(S,9.8,-1.5,{h:21,L:16,back:5.5});
 yard(S,-6.5,8);
 for(let i=0;i<7;i++)barrier(S,{x:-9.6+i*3.2,y:12.6,len:3});
 const crowd=s.once('crowd',()=>{const R=rng(91),pts=loose(44,[-12,14.1,8.2,19.2],.92,{seed:14});return pts.map(([x,y],i)=>({x,y,...look(i,91),size:i%7==3?.68:1,dir:Math.PI+R.range(-.45,.45),pose:i%5==1?'wait':'stand'}))});
 crowd.forEach((p,i)=>{const[px,py]=base.p(p.x,p.y);if(py>1045||px>1360&&py>930)return;S.person({...p,dir:p.dir+sway(s.t,i)})});   // none behind the credit
 S.render(g);S.checkHeights();
 wall(g,cam,base,150,715,g=>{
  text(g,[['তবে সাবধান',62,500,SUB]],10,-505,{in:s.since('p06s12',.05)});
  text(g,[['প্রয়োজন আছে,',132,200]],6,-345,{in:s.since('p06s13',.02)});
  text(g,[['টাকা নেই',288,600,CORAL]],0,0,{in:s.since('p06s13',.45)});
 });
 credit(g);
}});
shot({id:'6e2',from:['p06s14'],to:['p06s14',1],draw(g,s){
 const base=camera({k:66,yaw:-20*DEG,el:38*DEG,sx:760,sy:560});
 const cam=base.zoom(1+.045*inout(s.u),860,620);
 const S=scene(cam),at=(px,py)=>base.toWorld(px,py);
 const[yx,yy]=at(640,330);yard(S,yx,yy);
 /* the ground floor, silent */
 const[tx,ty]=at(260,90);tower(S,tx,ty,1);
 for(let i=0;i<8;i++){const[x,y]=at(960,520);barrier(S,{x:x-9.6+i*3.2,y,len:3})}
 const[bx,by]=at(960,520);
 [[-6.3,1.5],[-4.9,2.3],[-3.6,1.3],[-2.1,2.0],[-.8,1.2],[.6,2.4],[1.9,1.4],[3.3,2.2],[4.7,1.3],[6.1,2.1],[-5.6,3.5],[-1.4,3.6],[2.7,3.4],[5.4,3.6]].forEach(([a,b],i)=>
  S.person({x:bx+a,y:by+b,dir:Math.PI+(hash(i+2)-.5)*.8+sway(s.t,i),pose:i%3==1?'wait':'stand',...look(i,97),size:i%6==2?.68:1}));
 S.render(g);S.checkHeights();
 wall(g,cam,base,790,985,g=>{
  text(g,[['হাতে টাকা না থাকলে',84,200]],130,-172,{in:s.since('p06s14',.06)});
  text(g,[['নির্মাণ ',148,600],['থেমে',148,600,CORAL],[' যায়',148,600]],0,0,{in:s.since('p06s14',.55)});
 });
 credit(g);
}});
})();
