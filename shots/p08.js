'use strict';
/* Part 8: our Bangladesh. 8a delta, 8b the ghat, 8c two paddy fields, 8d the certificate. One figure = 1 lakh in 8a, 8b. */
(()=>{
const PI=Math.PI;
const WATER='#b4cad4',FOAM='#f4f8f9',PLOT=['#dfe8e8','#d3e0e2','#e5ecec','#cfdde1'];
/* youth of Bangladesh: what they wear */
const youth=(i,seed)=>{const h=hash(i*4.7+seed);
 return{...look(i,seed),wear:h<.22?'salwar':h<.36?'saree':h<.50?'lungi':h<.62?'panjabi':h<.82?'shirt':'tee',hair:h<.09?'hijab':h<.17?'orna':undefined}};
/* a smooth line through screen points */
function smooth(pts,n=14){const o=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}
 o.push(pts[pts.length-1]);return o}
/* river from a centre line [x,y,halfWidth] in screen px; returns {left,right,poly,hit} */
function river(line){
 const c=smooth(line.map(p=>[p[0],p[1]])),w=line.map(p=>p[2]),left=[],right=[],mid=[];
 c.forEach((p,i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=i/(c.length-1)*(w.length-1),j=Math.min(w.length-2,u|0),
   h=lerp(w[j],w[j+1],u-j);left.push([p[0]-dy/l*h,p[1]+dx/l*h]);right.push([p[0]+dy/l*h,p[1]-dx/l*h]);mid.push([p[0],p[1],h,dx/l,dy/l])});
 const poly=left.concat(right.slice().reverse());
 return{left,right,mid,poly,hit:(x,y,m=0)=>mid.some(q=>Math.hypot(x-q[0],y-q[1])<q[2]+m)};
}
function water(g,cam,base,r,t){
 const W2=p=>{const[x,y]=base.toWorld(...p);return[x,y]};
 const L=r.left.map(W2),R=r.right.map(W2);
 groundPoly(g,cam,L.concat(R.slice().reverse()),{fill:WATER});
 for(const side of[L,R]){groundPoly(g,cam,side,{stroke:FOAM,width:9,close:false});groundPoly(g,cam,side,{stroke:'#8fa9b5',width:2,close:false})}
 // ripples drift downstream
 for(let i=0;i<70;i++){const u=(hash(i*3.3)+t*.012)%1,q=r.mid[Math.floor(u*(r.mid.length-1))],off=(hash(i*7.7)-.5)*1.5*q[2],len=14+hash(i)*30;
  const x=q[0]-q[4]*off,y=q[1]+q[3]*off;
  groundPoly(g,cam,[W2([x-q[3]*len/2,y-q[4]*len/2]),W2([x+q[3]*len/2,y+q[4]*len/2])],{stroke:'#e9f2f4',width:2.4,close:false,alpha:Math.sin(u*PI)*.9})}
}
/* a paddy plot: four world corners, rows of rice tufts */
function paddy(g,cam,q,tone,seed,dense=true){
 groundPoly(g,cam,q,{fill:PLOT[tone%4]});
 groundPoly(g,cam,q,{stroke:'#f7fafa',width:7});
 if(!dense)return;
 const len=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),dep=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]);
 const nx=Math.max(2,Math.floor(len/.55)),ny=Math.max(2,Math.floor(dep/.62)),h=cam.k*.17;
 g.save();g.strokeStyle='#8ba3ad';g.lineWidth=Math.max(1,cam.k*.028);g.lineCap='round';g.beginPath();
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=(i+.5)/nx,v=(j+.5)/ny;
  const x=lerp(lerp(q[0][0],q[1][0],u),lerp(q[3][0],q[2][0],u),v),y=lerp(lerp(q[0][1],q[1][1],u),lerp(q[3][1],q[2][1],u),v);
  const[px,py]=cam.p(x,y);if(px<-20||px>W+20||py<-20||py>H+20)continue;
  const k=.7+hash(i*13+j*7+seed)*.6;
  g.moveTo(px,py);g.lineTo(px-h*.55,py-h*k*.8);g.moveTo(px,py);g.lineTo(px,py-h*k*1.15);g.moveTo(px,py);g.lineTo(px+h*.55,py-h*k*.8)}
 g.stroke();g.restore();
}
/* country boat: pointed hull, plank deck, bamboo hood (chhoi) */
function boat(S,{x,y,a=0,len=4.4,hood=true,t=0}){
 const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
 const hull=(k,w)=>{const o=[],n=12;for(let i=0;i<=n;i++){const u=-1+2*i/n;o.push(P(u*len/2*k,(1-u*u)*w))}for(let i=n-1;i>0;i--){const u=-1+2*i/n;o.push(P(u*len/2*k,-(1-u*u)*w))}return o};
 S.item({x,y,draw:(g,cam)=>{
   // wake
   for(const d of[1,2,3])groundPoly(g,cam,[P(-len/2-d*.55,-.18*d),P(-len/2-d*.35,0),P(-len/2-d*.55,.18*d)],{stroke:FOAM,width:2.5,close:false,alpha:.9-d*.22});
   drawPrism(g,cam,hull(1,.62),0,.34,'ink',{edge:'#8a9da5'});
   groundPoly(g,cam,hull(.74,.36),{fill:'#637983',z:.35});
   for(let u=-.6;u<=.6;u+=.24)groundPoly(g,cam,[P(u*len/2,-.3),P(u*len/2,.3)],{stroke:'#3f5864',width:2,z:.36,close:false});
   if(hood){const arc=u=>[...Array(11)].map((_,i)=>{const b=i/10*PI,q=P(u,Math.cos(b)*.46);return cam.p(q[0],q[1],.34+Math.sin(b)*.62)});
    const u0=-.75,u1=.35;let prev=arc(u0);const next=arc(u1);
    for(let i=0;i<10;i++){polyPath(g,[prev[i],prev[i+1],next[i+1],next[i]]);g.fillStyle=mix('#eef3f4','#7d939c',i/10);g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=1;g.stroke()}
    for(const u of[u0,-.2,u1]){polyPath(g,arc(u),false);g.strokeStyle=INK;g.lineWidth=2;g.stroke()}}
  },shadow:(g,cam)=>shadowPrism(g,cam,hull(1,.62),0,hood?.7:.34)});
}
/* a date palm or a coconut palm, seen from above */
function palm(S,x,y,h=3.2,seed=1){
 S.item({x,y,draw:(g,cam)=>{
   const lean=(hash(seed)-.5)*.5,top=[x+lean,y,h],a=cam.p(x,y,0),m=cam.p(x+lean*.25,y,h*.55),b=cam.p(...top);
   g.lineCap='round';g.strokeStyle='#3f5864';g.lineWidth=cam.k*.17;g.beginPath();g.moveTo(...a);g.quadraticCurveTo(m[0],m[1],b[0],b[1]);g.stroke();
   for(let i=0;i<8;i++){const d=i/8*TAU+hash(seed+i),L=1.15+hash(seed*3+i)*.45,e=cam.p(top[0]+Math.cos(d)*L,y+Math.sin(d)*L,h-.45),c=cam.p(top[0]+Math.cos(d)*L*.5,y+Math.sin(d)*L*.5,h+.5);
    const nx=-(e[1]-b[1]),ny=e[0]-b[0],l=Math.hypot(nx,ny)||1,w=cam.k*.17;
    g.fillStyle=i%2?'#2a4651':'#3f5864';g.beginPath();g.moveTo(...b);g.quadraticCurveTo(c[0]+nx/l*w,c[1]+ny/l*w,e[0],e[1]);g.quadraticCurveTo(c[0]-nx/l*w,c[1]-ny/l*w,b[0],b[1]);g.fill()}},
  shadow:(g,cam)=>{g.strokeStyle='#000';g.lineWidth=cam.k*.14;polyPath(g,[cam.sh(x,y,0),cam.sh(x,y,h)],false);g.stroke();
   g.fillStyle='#000';for(let i=0;i<8;i++){const d=i/8*TAU+hash(seed+i);polyPath(g,[cam.sh(x,y,h),cam.sh(x+Math.cos(d-.2)*.8,y+Math.sin(d-.2)*.8,h),cam.sh(x+Math.cos(d)*1.5,y+Math.sin(d)*1.5,h-.4),cam.sh(x+Math.cos(d+.2)*.8,y+Math.sin(d+.2)*.8,h)]);g.fill()}}});
}

/* ---------- 8a: the delta ---------- */
const DELTA_CAM=()=>camera({k:44,el:52*DEG,sx:960,sy:540});
function delta_layout(){
 const main=river([[2010,120,62],[1640,250,70],[1330,430,66],[1240,640,80],[900,800,92],[640,1020,110],[560,1200,120]]);
 const arm=river([[1262,560,40],[1500,690,34],[1620,900,42],[1900,980,52],[2050,1000,56]]);
 const clear=(x,y)=>x<1140&&y<500;                        // the words
 const base=DELTA_CAM(),R=rng(12);
 // patchwork of plots on a sheared grid
 const plots=[];
 for(let r=-1;r<7;r++)for(let c=-1;c<8;c++){
  const P=(i,j)=>[i*290+j*55+(hash(i*9+j*31)-.5)*60-80,j*205-i*16+(hash(i*17+j*5)-.5)*40-20];
  plots.push({q:[P(c,r),P(c+1,r),P(c+1,r+1),P(c,r+1)].map(p=>base.toWorld(...p)),tone:(hash(c*3+r*11)*4)|0,seed:c+r*17});
 }
 const free=(x,y)=>!main.hit(x,y,34)&&!arm.hit(x,y,30)&&!clear(x,y-30)&&!(x<600&&y>960)&&!(x>1480&&y>955)&&!(x>1520&&y<150);
 const pts=loose(140,[60,170,1870,1040],60,{seed:5,squash:1.15,keep:free});
 const people=pts.map((q,i)=>{const[x,y]=base.toWorld(...q);return{x,y,...youth(i,3),dir:(R()-.5)*2.4}});
 const palms=[[1205,190],[1262,232],[1800,470],[1858,520],[1000,640],[110,560],[170,625],[1420,975],[1120,1000],[1530,170]].filter(p=>!pts.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<62)).map(p=>base.toWorld(...p));
 return{main,arm,plots,people,palms,base};
}
shot({id:'8a',from:['p08s01'],to:['p08s02',1],draw(g,s){
 const L=s.once('layout',delta_layout);
 const cam=L.base.zoom(1.09-.09*inout(s.u),760,300);
 assertCount(L.people.length,140,'8a youth, one = one lakh');
 const S=scene(cam);
 S.decal((g,c)=>{for(const p of L.plots)paddy(g,c,p.q,p.tone,p.seed);water(g,c,L.base,L.arm,s.t);water(g,c,L.base,L.main,s.t)});
 // boats ride the current
 [[.30,4.6,true],[.55,3.8,false],[.74,4.4,true]].forEach(([u0,len,hood],i)=>{
  const m=L.main.mid,u=clamp(u0+(i%2?-1:1)*s.t*.006,0,.999),f=u*(m.length-1),j=f|0,q=m[j],n=m[j+1];
  const p=[lerp(q[0],n[0],f-j),lerp(q[1],n[1],f-j)],[x,y]=L.base.toWorld(...p),[x2,y2]=L.base.toWorld(p[0]+q[3]*(i%2?-10:10),p[1]+q[4]*(i%2?-10:10));
  boat(S,{x,y,a:Math.atan2(y2-y,x2-x),len,hood});
 });
 L.palms.forEach((p,i)=>palm(S,p[0],p[1],2.6+hash(i)*.8,i+2));
 L.people.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i,.12),pose:i%9==4?'phone':i%7==3?'wait':'stand'}));
 S.render(g);S.checkHeights();
 const b=s.since('p08s02');
 if(b<0){
  text(g,[['এবার',118,200]],106,238,{in:s.since('p08s01')+.3});
  text(g,[['নিজের দেশে',176,600]],98,424,{in:s.since('p08s01',.4)});
 }else{
  text(g,[['১০ বছরে',104,200]],106,192,{in:b+.05});
  text(g,[['১ কোটি ৪০ লাখ',152,600]],98,360,{in:s.since('p08s02',.45)});
  text(g,[['তরুণ কাজের বাজারে',80,200]],104,462,{in:s.since('p08s02',.8)});
  legend(g,'১ জন = ১ লাখ',{pill:true,in:s.since('p08s02',.5)});
  source(g,'বিশ্বব্যাংক, মার্চ ২০২৬',{pill:true});
 }
 credit(g,{pill:true});
}});

/* ---------- 8b: 87 on the deck of the ghat, 53 left on the other bank ---------- */
const DECK={w:12.4,d:11.0,h:.9,cols:10,rows:9};
shot({id:'8b',from:['p08s03'],to:['p08s04',1],draw(g,s){
 const base=camera({k:56,yaw:21*DEG,sx:1350,sy:555});
 const cam=base.zoom(.985+.035*inout(s.u),1000,560);
 const data=s.once('people',()=>{
  const R=rng(41),holes=new Set([0,9,85]);
  const on=[];for(let i=0;i<DECK.cols*DECK.rows;i++){if(holes.has(i))continue;const c=i%DECK.cols,r=i/DECK.cols|0;
   on.push({x:(c-(DECK.cols-1)/2)*1.16+R.range(-.14,.14),y:(r-(DECK.rows-1)/2)*1.14+R.range(-.12,.12),...youth(i,21),dir:face(-1,.5)+R.range(-.6,.6)})}
  const ch=river([[690,-120,92],[760,230,104],[600,520,112],[700,800,120],[560,1200,130]]);
  const out=loose(53,[50,360,620,1010],66,{seed:9,squash:1.15,keep:(x,y)=>!ch.hit(x,y,36)&&!(x<470&&y>950)}).map((q,i)=>{const[x,y]=base.toWorld(...q);return{x,y,sx:q[0],...youth(i,37),dir:face(1,-.2)+R.range(-.6,.6)}});
  return{on,out,ch};
 });
 assertCount(data.on.length,87,'8b on the deck');assertCount(data.on.length+data.out.length,140,'8b total');
 const S=scene(cam);
 S.decal((g,c)=>{
  for(let r=-6;r<7;r++)for(let k=-9;k<0;k++){const P=(i,j)=>base.toWorld(i*260+j*40+200,j*190-i*20+330);paddy(g,c,[P(k+2,r),P(k+3,r),P(k+3,r+1),P(k+2,r+1)],(r*5+k*3)&3,r*7+k)}
  water(g,c,base,data.ch,s.t);
 });
 // the deck with its landing steps toward the water
 const up=DECK.h*ease(s.since('p08s03')/.01+1);
 for(const[i,h]of[[2,.3],[1,.6]])S.box({x:-DECK.w/2-i*.42+.2,y:0,w:.5,d:DECK.d*.55,h,mat:'white'});
 const deck=S.box({x:0,y:0,w:DECK.w,d:DECK.d,h:up,mat:'white'});
 data.on.forEach((p,i)=>S.person({...p,on:deck,dir:p.dir+sway(s.t,i)}));
 data.out.forEach((p,i)=>S.person({...p,red:s.since('p08s04',0,-.1+hash(i)*.45)>0,dir:p.dir+sway(s.t,i+9),pose:i%6==2?'wait':'stand'}));
 const m=data.ch.mid,j=Math.floor(m.length*.36)+0,q=m[j],[bx,by]=base.toWorld(q[0],q[1]+s.t*4),[bx2,by2]=base.toWorld(q[0]+q[3]*9,q[1]+q[4]*9+s.t*4);
 boat(S,{x:bx,y:by,a:Math.atan2(by2-by,bx2-bx),len:3.8});
 S.render(g);S.checkHeights();
 flat(g,cam,-DECK.w/2,DECK.d/2,0,g=>{
  text(g,[['৮৭ লাখ',150,600],[' নতুন কাজ',96,200]],8,DECK.h*cam.CE*cam.k/cam.SE+150,{in:s.since('p08s03',.45)});
 });
 if(s.since('p08s04')>=0){
  text(g,[['ফারাক',90,200]],100,142,{in:s.since('p08s04')});
  text(g,[['৫৩ লাখ',164,600,CORAL]],94,304,{in:s.since('p08s04',.35)});
 }
 legend(g,'১ জন = ১ লাখ',{pill:true});
 source(g,'বিশ্বব্যাংক, মার্চ ২০২৬',{pill:true});credit(g,{pill:true});
}});

/* ---------- 8c: two fields of two hundred ---------- */
const FIELD={cols:20,rows:10,dx:.66,dy:.98};
FIELD.w=FIELD.cols*FIELD.dx+.7;FIELD.d=FIELD.rows*FIELD.dy+.5;
const FX=[-7.55,7.55];
shot({id:'8c',from:['p08s05'],to:['p08s07',1],draw(g,s){
 const base=camera({k:55,el:61*DEG,sx:960,sy:668});
 const cam=base.zoom(.985+.03*inout(s.u),960,668);
 const red=s.once('red',()=>[7,27].map((n,f)=>{const R=rng(61+f),set=new Set();
   // spread them: never two next to each other while there is room
   while(set.size<n){const i=R.int(200);if(![i-1,i+1,i-20,i+20].some(j=>set.has(j)))set.add(i)}return[...set]}));
 assertCount(red[0].length,7,'8c below four percent');assertCount(red[1].length,27,'8c graduates 13.5%');
 assert(red[0].length/200<.04&&Math.abs(red[1].length/200-.135)<1e-9,'8c percentages');
 const S=scene(cam);
 S.decal((g,c)=>{
  for(let r=-3;r<4;r++)for(let k=-5;k<5;k++)paddy(g,c,rect(k*6.4+1.4,r*5.2+.8,6.4,5.2),(r*3+k)&3,r*11+k,Math.abs(k*6.4+1.4)>15.5||Math.abs(r*5.2+.8)>6.5);
  for(const x of FX){drawPrism(g,c,rect(x,0,FIELD.w+.5,FIELD.d+.5),0,.16,'white');groundPoly(g,c,rect(x,0,FIELD.w,FIELD.d),{fill:'#e9eef0',z:.16})}
 });
 let n=0;
 FX.forEach((ox,f)=>{const at=f?s.since('p08s07',.15):s.since('p08s06',.65);
  for(let i=0;i<200;i++){const c=i%20,r=i/20|0,k=red[f].indexOf(i),isRed=k>=0&&at-k*(f?.035:.07)>0;
   S.person({x:ox+(c-9.5)*FIELD.dx+(hash(i+f*7)-.5)*.14,y:(r-4.5)*FIELD.dy+(hash(i*3+f)-.5)*.12,z:.16,...youth(i+f*200,13),bag:'none',red:isRed,dir:sway(s.t,i+f*31,.14)+(hash(i*2+f)-.5)*.7});n++}});
 assertCount(n,400,'8c two fields of 200');
 S.render(g,{shadow:.16});S.checkHeights();
 const head=s.since('p08s06')<0;
 const sx=i=>cam.p(FX[i],0)[0];
 if(head){
  text(g,[['আরও কষ্টের',86,200]],960,142,{align:'center',in:s.since('p08s05')+.25});
  text(g,[['একটা সংখ্যা আছে',124,600]],960,284,{align:'center',in:s.since('p08s05',.45)});
 }else{
  text(g,[['সবার মধ্যে বেকার',66,200]],sx(0),148,{align:'center',in:s.since('p08s06',.55)});
  text(g,[['৪%-এর নিচে',128,600]],sx(0),290,{align:'center',in:s.since('p08s06',.72)});
  text(g,[['স্নাতকদের মধ্যে',66,200]],sx(1),148,{align:'center',in:s.since('p08s07')});
  text(g,[['১৩.৫%',152,600,CORAL]],sx(1),296,{align:'center',in:s.since('p08s07',.35)});
 }
 source(g,'বাংলাদেশ পরিসংখ্যান ব্যুরো, ২০২৪',{pill:true});credit(g,{pill:true});
}});

/* ---------- 8d: standing on the certificate; the road starts past its edge ---------- */
const CERT={w:15,d:10};
function certificate(g,c){
 const{w,d}=CERT;
 drawPrism(g,c,rect(0,0,w,d),0,.18,{top:PAPER,front:'#a9bbc2',side:'#8da2ac'});
 const z=.18,line=(pts,col,wd,close=true)=>groundPoly(g,c,pts,{stroke:col,width:wd*c.k/60,z,close});
 line(rect(0,0,w-.7,d-.7),'#3f5864',9);line(rect(0,0,w-1.1,d-1.1),'#8a9da5',2.5);
 for(const a of[-1,1])for(const b of[-1,1])groundPoly(g,c,circlePts(a*(w/2-.75),b*(d/2-.75),.34,16),{fill:'#3f5864',z});
 // the printed lines a certificate has, clear of the people
 for(const[y,len]of[[-1.55,9],[-1.0,7.4]])groundPoly(g,c,rect(0,y,len,.13),{fill:'#c3d1d6',z});
 // seal and ribbon
 const sx=5.2,sy=-2.9;
 for(const t of[-.45,.45])groundPoly(g,c,[[sx+t-.3,sy+.4],[sx+t+.3,sy+.4],[sx+t*2+.3,sy+1.9],[sx+t*2,sy+1.55],[sx+t*2-.3,sy+1.9]],{fill:'#637983',z});
 const star=[...Array(32)].map((_,i)=>{const r=i%2?.92:1.05,a=i/32*TAU;return[sx+Math.cos(a)*r,sy+Math.sin(a)*r]});
 groundPoly(g,c,star,{fill:'#2a4651',z});groundPoly(g,c,circlePts(sx,sy,.66),{stroke:'#c3d1d6',width:3,z});
}
function mortar(S,p,t){ // the board on a graduate's head
 const look_=VARIANTS[p.v%16][0],h=1.79*look_+.02,z=(p.z||0)+h;
 S.item({x:p.x,y:p.y,key:S.cam.depth(p.x,p.y)+.002,draw:(g,c)=>{
  drawPrism(g,c,circlePts(p.x,p.y,.115,12),z-.1,z,'ink',{edge:false});
  const q=rect(p.x,p.y,.44,.44,p.dir+PI/4*0);
  drawPrism(g,c,q,z,z+.035,'ink',{edge:'#8a9da5'});
  const a=c.p(p.x,p.y,z+.04),b=c.p(q[2][0],q[2][1],z+.04),e=c.p(q[2][0],q[2][1],z-.16);
  g.strokeStyle='#8a9da5';g.lineWidth=Math.max(1,c.k*.022);polyPath(g,[a,b,e],false);g.stroke()}});
}
shot({id:'8d',from:['p08s08'],to:['p08s09',1],draw(g,s){
 const base=camera({k:66,yaw:-19*DEG,el:46*DEG,sx:720,sy:640});
 const push=inout(prog(s.t,s.cue('p08s09'),s.dur));
 const cam=base.zoom(1+.035*push,900,640);
 const S=scene(cam);
 const road=[[CERT.w/2,.6],[10.6,.4],[13.0,-1.4],[14.6,-4.6],[17.5,-7.5],[22,-9]];
 S.decal((g,c)=>{
  const sm=smooth(road,16);
  groundPoly(g,c,sm,{stroke:'#8da2ac',width:2.3*c.k,close:false});groundPoly(g,c,sm,{stroke:'#c9d6da',width:2.0*c.k,close:false});
  groundPoly(g,c,sm,{stroke:PAPER,width:.12*c.k,dash:[.55*c.k,.5*c.k],close:false});
  certificate(g,c);
 });
 const data=s.once('people',()=>{const R=rng(71),o=[];
  const cols=8,rows=3;
  for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){if((r==1&&i==7))continue;
   o.push({x:-5.6+i*1.5+(r%2)*.6+R.range(-.2,.2),y:.45+r*1.35+R.range(-.2,.2),...youth(r*cols+i,29),hair:R()<.5?'short':'bun',bag:'none',dir:face(1,-.1)+R.range(-.55,.55)})}
  return o});
 const t0=s.cue('p08s09',.25);
 data.forEach((p,i)=>mortarPerson(S,{...p,z:.18,dir:p.dir+sway(s.t,i,.08),pose:i%6==1?'wait':'stand'},s));
 // one of them steps off the paper and takes the road
 const go=[[5.9,1.0],[CERT.w/2,.7],[10.6,.45],[12.9,-1.3]];
 const w=walk(go,s.t,t0,t0+6.6,{startFace:face(1,-.1)});
 mortarPerson(S,{...youth(99,29),hair:'short',bag:'pack',...w,z:w.x<CERT.w/2?.18:0},s);
 S.render(g);S.checkHeights();
 // the word printed on the certificate
 flat(g,cam,0,-2.55,-0,g=>text(g,[['সার্টিফিকেট',132,600]],0,0,{align:'center'}),.18);
 const b=s.since('p08s09');
 if(b<0){
  text(g,[['পড়াশোনা',96,200]],1824,802,{align:'right',in:s.since('p08s08')+.25});
  text(g,[['বৃথা না',156,600]],1826,962,{align:'right',in:s.since('p08s08',.55)});
 }else{
  text(g,[['শুধু সার্টিফিকেট',88,200]],1824,802,{align:'right',in:b+.05});
  text(g,[['যথেষ্ট না',168,600,CORAL]],1826,968,{align:'right',in:s.since('p08s09',.45)});
 }
 credit(g,{alpha:1,pill:true});
}});
function mortarPerson(S,p,s){S.person(p);mortar(S,p)}
})();
