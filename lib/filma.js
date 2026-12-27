/* Film A's drawing kit (flat blocks, giant type), kept in its own scope. */
const FA=(()=>{

let H=1080;const W=1920,M=110,R=W-M;
const TEAL='#06363b',WHITE='#f3f7f6',GOLD='#ffb71b',MID='#0f8a86';
let seed=1;const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647);
const rr=(a,b)=>a+rnd()*(b-a);
const ST={75:'condensed',87:'semi-condensed',100:'normal',112:'semi-expanded',125:'expanded'};
function font(c,size,wt=400,st=100){c.font=`${wt} ${size}px "Anek Bangla"`;c.fontStretch=ST[st];}
function text(c,s,x,y,size,wt,col,st=100,al='left'){font(c,size,wt,st);c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,y);}
function ink(c,s,size,wt,st){font(c,size,wt,st);c.textAlign='left';const m=c.measureText(s);return{l:-m.actualBoundingBoxLeft,r:m.actualBoundingBoxRight,a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent};}
// draw a whole word so that its ink box is exactly x,y,w,h
function fit(c,s,x,y,w,h,wt,col,st){const m=ink(c,s,400,wt,st),sx=w/(m.r-m.l),sy=h/(m.a+m.d);c.save();c.translate(x-m.l*sx,y+m.a*sy);c.scale(sx,sy);text(c,s,0,0,400,wt,col,st);c.restore();}
// size so ink width = w, returns drawing info
function wide(c,s,w,wt,st){const m=ink(c,s,400,wt,st),size=400*w/(m.r-m.l);return{size,off:-m.l*size/400};}

/* ---------- figures ---------- */
function limb(c,pts,w){for(let i=0;i<pts.length-1;i++){const a=w[i],b=w[i+1],[x0,y0]=pts[i],[x1,y1]=pts[i+1],n=Math.atan2(y1-y0,x1-x0)+Math.PI/2,X=Math.cos(n)/2,Y=Math.sin(n)/2;
c.beginPath();c.moveTo(x0+X*a,y0+Y*a);c.lineTo(x1+X*b,y1+Y*b);c.lineTo(x1-X*b,y1-Y*b);c.lineTo(x0-X*a,y0-Y*a);c.fill();
c.beginPath();c.arc(x0,y0,a/2,0,7);c.fill();c.beginPath();c.arc(x1,y1,b/2,0,7);c.fill();}}
const PT=(c,d)=>c.fill(new Path2D(d));
const LN=(c,d,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(d));};
// head in profile facing +x, tilt<0 = chin up
function head(c,x,y,tilt,hair,col){c.save();c.translate(x,y);c.rotate(tilt);c.fillStyle=col;
 PT(c,'M0,-27C14,-27 21,-18 21,-9L21,-4L27,6Q27,9 21,9L22,13L20,15Q21,24 14,26C8,27 2,24 -3,20L-14,17C-23,9 -25,-4 -21,-13C-17,-23 -10,-27 0,-27Z');
 if(hair==='short'){PT(c,'M24,-15C31,-30 16,-42 0,-36C-19,-35 -31,-19 -27,-3C-26,8 -21,15 -15,19L-10,0L2,-17Q12,-14 24,-15Z');LN(c,'M22,-13Q8,-13 3,-6Q4,2 -2,6M-2,6Q-12,0 -10,14',3.2,TEAL);}
 if(hair==='curly'){for(const [a,b,r] of [[-17,-20,11],[-4,-27,11],[10,-24,10],[-23,-7,10],[-21,6,8]]){c.beginPath();c.arc(a,b,r,0,7);c.fill();}}
 if(hair==='bun'){PT(c,'M20,-14C18,-30 -4,-34 -17,-25C-28,-17 -28,2 -18,14L-6,-10Q6,-20 20,-14Z');c.beginPath();c.arc(-27,8,13,0,7);c.fill();}
 if(hair==='long')PT(c,'M21,-13C20,-31 -3,-35 -17,-27C-33,-16 -28,8 -31,26C-33,42 -40,50 -40,58C-27,60 -12,50 -9,32L-8,4Q0,-18 21,-13Z');
 if(hair==='pony')PT(c,'M21,-13C19,-31 -8,-34 -20,-22C-24,-18 -25,-12 -25,-10C-42,-8 -45,14 -40,32C-34,22 -33,8 -20,6L-6,-12Q8,-20 21,-13Z');
 c.restore();}
function leg(c,h,k,f,toe){limb(c,[h,k,f],[31,19,11]);c.beginPath();const [x,y]=f;c.moveTo(x-7,y-3);c.quadraticCurveTo(x+4,y-6,x+toe*11,y+3);c.quadraticCurveTo(x+toe*22,y+6,x+toe*20,y+12);c.lineTo(x-9,y+12);c.closePath();c.fill();}
function arm(c,pts,col,bg){c.fillStyle=bg;limb(c,pts,[27,21,16]);c.fillStyle=col;limb(c,pts,[19,13,9]);const [a,b]=pts[1],[x,y]=pts[2];c.save();c.translate(x,y);c.rotate(Math.atan2(y-b,x-a)-Math.PI/2);c.beginPath();c.ellipse(0,9,5.5,11,0,0,7);c.fill();c.restore();}
// drawn in a 400-unit tall space, feet at 0, facing +x
const FIG={
 man(c,col,bg,o){ // shirt and trousers, weight on the far leg
  leg(c,[-13,-200],[-17,-108],[-18,-12],1);leg(c,[15,-198],[29,-107],[35,-15],1);
  PT(c,'M-9,-326C-28,-322 -41,-318 -42,-300C-41,-276 -30,-256 -27,-238L-33,-190Q0,-181 33,-194L27,-240C30,-262 39,-276 40,-298C40,-316 28,-320 10,-325Q1,-316 -9,-326Z');
  LN(c,'M-28,-207Q0,-200 29,-211',4,bg);LN(c,'M1,-316L4,-212',2.5,bg);
  if(o.strap){LN(c,'M-27,-316C-6,-290 18,-250 29,-214',9,bg);}
  arm(c,o.a1||[[-35,-304],[-46,-251],[-44,-196]],col,bg);arm(c,o.a2||[[34,-302],[46,-252],[43,-199]],col,bg);
  if(o.strap){c.fillStyle=col;PT(c,'M-52,-236Q-58,-200 -40,-194L-20,-198L-24,-240Z');}},
 woman(c,col,bg,o){ // kameez, salwar, orna
  leg(c,[-11,-160],[-13,-84],[-14,-12],1);leg(c,[14,-160],[22,-86],[27,-14],1);
  PT(c,'M-8,-322C-24,-318 -33,-314 -34,-298C-33,-276 -23,-260 -22,-242C-24,-218 -40,-180 -47,-120Q0,-103 49,-122C40,-182 26,-218 23,-242C24,-262 33,-276 33,-297C32,-313 22,-317 9,-322Q1,-314 -8,-322Z');
  LN(c,'M-37,-146L-32,-118M36,-148L33,-119',3,bg);
  arm(c,o.a1||[[-28,-303],[-42,-252],[-40,-200]],col,bg);arm(c,o.a2||[[27,-302],[38,-254],[22,-222]],col,bg);
  const orna='M15,-322C8,-290 -12,-262 -32,-250C-46,-222 -55,-172 -72,-136Q-52,-126 -36,-134C-28,-178 -24,-216 -10,-240C10,-256 28,-288 30,-314Z';
  LN(c,orna,8,bg);c.fillStyle=col;PT(c,orna);LN(c,'M19,-305C8,-278 -10,-256 -26,-245',2.5,bg);},
};
function person(c,x,y,h,who,col,o={}){const bg=o.bg||TEAL,s=h/400;
 const k=document.createElement('canvas');k.width=Math.ceil(300*s)+20;k.height=Math.ceil(450*s)+20;const g=k.getContext('2d');
 const ox=k.width/2,oy=k.height-10-12*s;g.translate(ox,oy);g.scale(s*(o.flip||1),s);g.fillStyle=col;
 FIG[who](g,col,bg,o);g.fillStyle=col;limb(g,[[0,-316],[o.hx||3,-341]],[20,15]);head(g,(o.hx||3)+2,-359,o.tilt||0,o.hair||'short',col);
 if(o.halo!==0){const t=document.createElement('canvas');t.width=k.width;t.height=k.height;const q=t.getContext('2d');q.drawImage(k,0,0);q.globalCompositeOperation='source-in';q.fillStyle=bg;q.fillRect(0,0,t.width,t.height);
  for(let i=0;i<12;i++)c.drawImage(t,x-ox+Math.cos(i*.524)*3.5,y-oy-12*s+Math.sin(i*.524)*3.5);}
 c.drawImage(k,x-ox,y-oy-12*s);}
// the student: three-quarter back view, backpack, head turned up to the steps
function student(c,x,y,h,col,bg=TEAL){const s=h/400;c.save();c.translate(x,y-12*s);c.scale(s,s);c.fillStyle=col;
 leg(c,[-15,-200],[-22,-108],[-27,-12],1);leg(c,[14,-199],[27,-108],[33,-22],1);
 PT(c,'M-10,-327C-32,-323 -46,-316 -46,-296C-44,-272 -32,-256 -30,-236L-34,-188Q-2,-178 32,-190L28,-238C32,-262 42,-276 42,-298C41,-316 28,-322 11,-327Z');
 arm(c,[[-39,-303],[-54,-252],[-52,-197]],col,bg);arm(c,[[35,-303],[49,-254],[54,-202]],col,bg);
 const bag='M-37,-300C-36,-318 -20,-322 -4,-320C16,-318 24,-306 24,-288L21,-222Q20,-208 4,-207L-27,-209Q-41,-210 -40,-226Z';
 LN(c,bag,10,bg);c.fillStyle=col;PT(c,bag);
 LN(c,'M-31,-252Q-6,-244 17,-253M-12,-320Q-4,-333 8,-319',4,bg);LN(c,'M-30,-318C-30,-312 -30,-308 -29,-304M15,-314L13,-300',7,bg);
 limb(c,[[0,-321],[6,-340]],[23,18]);head(c,10,-354,-.46,'short',col);c.restore();}
// very small person for dense packing
function dot(c,x,y,s,col,rot){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();c.arc(0,-s*.27,s*.25,0,7);c.fill();c.beginPath();c.ellipse(0,s*.22,s*.36,s*.30,0,0,7);c.fill();c.restore();}

/* ---------- scene 1 ---------- */
let pack1;
function packNumber(){
 const m=document.createElement('canvas');m.width=W;m.height=H;const c=m.getContext('2d',{willReadFrequently:true});
 const box={x:M,y:292,w:R-M,h:462};fit(c,'৩,৬০,০০০',box.x,box.y,box.w,box.h,600,'#000',75);
 const d=c.getImageData(0,0,W,H).data,inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[((y|0)*W+(x|0))*4+3]>128;
 const core=(x,y,r)=>{if(!inside(x,y))return false;for(let k=0;k<8;k++)if(!inside(x+Math.cos(k*.785)*r,y+Math.sin(k*.785)*r))return false;return true;};
 const grid=new Map(),P=[],C=12;
 const tryAdd=(x,y,s)=>{const gx=x/C|0,gy=y/C|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of grid.get((gx+i)+','+(gy+j))||[])if(Math.hypot(q.x-x,q.y-y)<(q.s+s)*.40)return;const q={x,y,s};P.push(q);const k=gx+','+gy;(grid.get(k)||grid.set(k,[]).get(k)).push(q);};
 seed=11;
 // contour first so every edge is crisp
 const edge=[];for(let y=box.y-4;y<box.y+box.h+4;y++)for(let x=box.x-4;x<box.x+box.w+4;x++)if(core(x,y,3.4)&&!core(x,y,4.8))edge.push([x,y]);
 for(let i=edge.length-1;i>0;i--){const j=rnd()*(i+1)|0;[edge[i],edge[j]]=[edge[j],edge[i]];}
 for(const [x,y] of edge)tryAdd(x,y,8.6);
 for(let i=0;i<500000;i++){const x=rr(box.x,box.x+box.w),y=rr(box.y,box.y+box.h);const s=i<60000?rr(9,13):rr(7.4,9);if(core(x,y,s*.45))tryAdd(x,y,s);}
 return{P,box};}
function scene1(c){
 c.fillStyle=TEAL;c.fillRect(0,0,W,H);
 pack1=pack1||packNumber();const {P,box}=pack1;seed=5;
 const zx=box.x+box.w-94,level=box.y+168; // last zero, filled up to a flat level
 for(const q of P){const last=q.x>zx-110,a=rr(-.25,.25);
  if(last&&q.y<level){c.fillStyle=MID;c.beginPath();c.arc(q.x,q.y,q.s*.27,0,7);c.fill();continue;}
  dot(c,q.x,q.y,q.s*1.08,last&&q.y<level+34?GOLD:WHITE,a);}
 // round dots pouring straight down, thickest where they land
 c.fillStyle=GOLD;const dots=[];
 for(let i=0;i<900;i++){const t=Math.pow(rnd(),1.9),y=level-6-t*(level+20),w=62-t*14+t*t*26,x=zx+(rnd()+rnd()-1)*w+Math.sin(t*3)*16*t,r=rr(2.2,4.4)+(rnd()<.06?rr(1.5,4):0);
  if(dots.some(d=>Math.hypot(d[0]-x,d[1]-y)<(d[2]+r)*.82))continue;dots.push([x,y,r]);c.beginPath();c.arc(x,y,r,0,7);c.fill();}
 text(c,'আজ পৃথিবীতে জন্ম নেবে প্রায়',M,226,82,200,WHITE);
 const s=wide(c,'শিশু',470,600,100);text(c,'শিশু',M+s.off,990,s.size,600,GOLD);
 text(c,'সূত্র: UN WPP 2024',R,962,28,400,'#a9c6c5',100,'right');
 credit(c,'#a9c6c5');}
function credit(c,col){text(c,'© মোঃ শিবলী রায়হান',R,1022,26,400,col,100,'right');}

/* ---------- scene 2 ---------- */
// uniform size only: the width axis does the condensing
const MX=960;let H42=H*42/120;
function num120(c,dy=0){const n=wide(c,'১২০',866,600,75);text(c,'১২০',48+n.off,H-330+dy,n.size,600,TEAL,75);return n;}
const CROWD=[ // x, height, figure, options (back row first)
 [1030,206,'man',{hair:'curly',tilt:-.45,back:1}],[1112,214,'man',{hair:'short',flip:-1,tilt:-.1,back:1}],[1196,200,'woman',{hair:'pony',tilt:-.5,back:1}],[1268,210,'man',{hair:'short',tilt:-.35,flip:-1,back:1}],
 [996,186,'woman',{hair:'bun',tilt:-.15}],[1066,192,'man',{hair:'short',strap:1,tilt:-.5}],[1146,180,'woman',{hair:'long',tilt:-.42}],[1224,188,'man',{hair:'curly',flip:-1,strap:1}],[1300,172,'man',{hair:'short',tilt:-.55,a2:[[34,-302],[52,-258],[30,-226]]}]];
function scene2(c,o={}){const {l=1,r=1,cap=1,num=1,ppl=1}=o;
 c.fillStyle=TEAL;c.fillRect(0,0,W,H);
 const lh=H*l,rh=H42*r;
 c.fillStyle=WHITE;c.fillRect(0,H-lh,MX,lh);
 c.fillStyle=GOLD;c.fillRect(MX,H-rh,W-MX,rh);
 c.save();c.beginPath();c.rect(0,H-lh,MX,lh);c.clip();
 if(num){num120(c,(1-l)*H);const k=wide(c,'কোটি তরুণ',700,500,87);text(c,'কোটি তরুণ',M+k.off,H-124+(1-l)*H,k.size,500,TEAL,87);}
 c.restore();
 c.save();c.beginPath();c.rect(MX,H-rh,W-MX,rh);c.clip();
 if(num){const top=H-H42+34+(1-r)*H42,n=wide(c,'৪২',392,600,75),m=ink(c,'৪২',n.size,600,75);text(c,'৪২',MX+50+n.off,top+m.a,n.size,600,TEAL,75);
  if(r===1)text(c,'কোটি',1530,H-240+(1-r)*H42,128,300,TEAL,87);if(r===1)text(c,'নতুন কাজ',1530,H-124+(1-r)*H42,82,600,TEAL,75);
  if(r===1)text(c,'© মোঃ শিবলী রায়হান',R,H-58,26,400,TEAL,100,'right');}
 c.restore();
 if(cap){const x=MX+100;text(c,'আগামী ১০-১৫ বছরে',x,150,78,200,WHITE);text(c,'উন্নয়নশীল দেশে',x,244,92,500,WHITE);
  text(c,'সূত্র: World Bank',x,304,28,400,'#a9c6c5');}
 if(ppl)for(const [x,h,who,q] of CROWD)person(c,x,H-rh+2-(q.back?8:0),h,who,q.back?'#a9c6c5':WHITE,q);}

/* ---------- scene 3 ---------- */
const STEPS=[{x:330,w:390,y:842,t:'প্রথম ধাপ'},{x:720,w:370,y:724,t:'অভিজ্ঞতা'},{x:1090,w:360,y:590,t:'দায়িত্ব'},{x:1450,w:470,y:438,t:'নেতৃত্ব'}];
function stepOne(c){const s=STEPS[0];c.fillStyle=GOLD;c.fillRect(s.x,s.y,s.w,H-s.y);text(c,s.t,s.x+s.w-24,s.y+96,74,600,TEAL,87,'right');}
function breaking(c,amt){
 const s=STEPS[0],off=document.createElement('canvas');off.width=W;off.height=H;stepOne(off.getContext('2d'));
 const C=34;seed=23;const bits=[];
 for(let j=0;s.y+j*C<H;j++)for(let i=0;i<7;i++){const x=s.x+i*C,y=s.y+j*C,depth=j*C/(H-s.y);
  // eaten edge: wider toward the floor
  const top=j<4,lim=top?.9:1.6+(j-3)*.9,u=i-lim+(top?rr(-.5,.5):rr(-1.8,1.8));
  if(u<0&&amt>0){bits.push({x,y,u,j});}else c.drawImage(off,x,y,C,C,x,y,C,C);}
 c.drawImage(off,s.x+7*C,s.y,s.w-7*C,H-s.y,s.x+7*C,s.y,s.w-7*C,H-s.y);
 for(const b of bits){if(rnd()<.34)continue;const k=Math.min(1,(-b.u)/6+rnd()*.35)*amt,z=C*(1-.72*k);
  const nx=b.x-k*rr(130,330),ny=b.y+k*rr(-190,60)+ (b.j<3?-k*60:0);
  c.save();c.translate(nx+C/2,ny+C/2);c.rotate(k*rr(-1.6,1.6));c.drawImage(off,b.x,b.y,C,Math.min(C,H-b.y),-z/2,-z/2,z,z);c.restore();}
 for(let i=0;i<13*amt;i++){const z=rr(18,36);c.save();c.translate(rr(262,322),H-230+i*17+rr(-12,12));c.rotate(rr(-.7,.7));c.fillStyle=GOLD;c.fillRect(-z/2,-z/2,z,z);c.restore();}
 c.fillStyle=GOLD;for(let i=0;i<30*amt;i++){const z=rr(5,17);c.save();c.translate(rr(20,420),rr(H-520,H-40));c.rotate(rr(0,1.5));c.fillRect(0,0,z,z);c.restore();}}
function upperSteps(c){for(let i=1;i<4;i++){const s=STEPS[i];c.fillStyle=MID;c.fillRect(s.x+8,s.y,s.w-(i<3?8:0),H-s.y);
 c.fillStyle=WHITE;c.fillRect(s.x+8,s.y,s.w-(i<3?8:0),10);text(c,s.t,s.x+36,s.y+104,82,500,WHITE,87);}}
function headline3(c,a=1){c.globalAlpha=a;text(c,'হারিয়ে যাচ্ছে',M,206,112,200,WHITE);const s=wide(c,'প্রথম ধাপটা',1000,600,87);text(c,'প্রথম ধাপটা',M+s.off,206+s.size*.93,s.size,600,GOLD,87);c.globalAlpha=1;}
function scene3(c){c.fillStyle=TEAL;c.fillRect(0,0,W,H);upperSteps(c);breaking(c,1);headline3(c);
 student(c,168,H+2,352,WHITE);
 text(c,'সূত্র: Stanford, আগস্ট ২০২৬',R,H-154,26,500,WHITE,100,'right');text(c,'(যুক্তরাষ্ট্রের তথ্য)',R,H-118,26,500,WHITE,100,'right');
 c.save();c.translate(0,H-1080);credit(c,WHITE);c.restore();}

/* ---------- scene 4 ---------- */
function scene4(c){c.fillStyle=TEAL;c.fillRect(0,0,W,H);
 const one='এত মানুষ,',a=wide(c,one,R-M,600,75),base=456;
 // crowd: rows of heads and shoulders, back to front
 const k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d');seed=41;
 for(let row=0,y=30;y<618;row++,y+=27){for(let x=-20+(row%2)*19;x<W+30;x+=rr(32,42)){const s=rr(.86,1.14),px=x+rr(-5,5),py=y+rr(-9,9);
   const col=rnd()<.09?'#5fb0ac':(rnd()<.5?MID:'#0c716f');
   g.lineWidth=5;g.strokeStyle=TEAL;g.fillStyle=col;
   g.beginPath();g.moveTo(px-23*s,py+52*s);g.bezierCurveTo(px-23*s,py+12*s,px-12*s,py+12*s,px,py+12*s);g.bezierCurveTo(px+12*s,py+12*s,px+23*s,py+12*s,px+23*s,py+52*s);g.closePath();g.stroke();g.fill();
   g.beginPath();g.ellipse(px,py,11*s,13*s,rr(-.2,.2),0,7);g.stroke();g.fill();}}
 g.globalCompositeOperation='destination-out';font(g,a.size,600,75);g.lineWidth=30;g.lineJoin='round';g.textAlign='left';g.strokeText(one,M+a.off,base);g.fillText(one,M+a.off,base);
 c.drawImage(k,0,0);
 text(c,one,M+a.off,base,a.size,600,WHITE,75);
 const two='এত কাজ ',three='কোথায়?',sz=202,by=828;
 font(c,sz,200,100);const w2=c.measureText(two).width;
 text(c,two,M,by,sz,200,WHITE);text(c,three,M+w2,by,sz,600,GOLD);
 text(c,'পুরো ভিডিও আসছে',M,1022,54,500,WHITE);
 text(c,'© মোঃ শিবলী রায়হান',R,978,34,500,WHITE,100,'right');
 text(c,'সহকারী প্রশিক্ষক, ইন্ডাস্ট্রিয়াল অটোমেশন',R,1022,28,300,'#a9c6c5',100,'right');}

/* ---------- motion sheet ---------- */
const lerp=(a,b,t)=>a+(b-a)*t;
function m1(c){scene2(c,{l:.56,r:0,cap:0,num:0,ppl:0});seed=61;
 for(let i=0;i<3600;i++){const t=Math.pow(rnd(),2),y=H*.44-t*H*.46,x=rr(8,MX-8)+(rnd()-.5)*t*260;dot(c,x,y,rr(15,26),rnd()<.04?GOLD:WHITE,rr(-1,1)*t*2);}}
function m2(c){scene2(c,{l:1,r:.45,cap:0,ppl:0});}
// the tall block parts along the gaps between its own digits
function slabs(c){const n=wide(c,'১২০',866,600,75);font(c,n.size,600,75);const a=c.measureText('১').width,b=c.measureText('১২').width,x=48+n.off;return[[0,x+a],[x+a,x+b],[x+b,MX]];}
function m4(c){c.fillStyle=TEAL;c.fillRect(0,0,W,H);c.fillStyle=GOLD;c.fillRect(MX,H-H42,W-MX,H42);
 slabs(c).forEach(([x0,x1],i)=>{const dy=[330,180,0][i];c.save();c.beginPath();c.rect(x0+(i?11:0),dy,x1-x0-(i?11:0)-(i<2?11:0),H);c.clip();c.translate(0,dy);
  c.fillStyle=WHITE;c.fillRect(0,0,MX,H);num120(c);c.restore();});}
// slabs travel right into step positions while the headline rises into the open air above
function m5(c){c.fillStyle=TEAL;c.fillRect(0,0,W,H);const t=.68;
 slabs(c).forEach(([x,x1],i)=>{const s=STEPS[i+1],nx=lerp(x,s.x+8,t),ny=lerp([330,180,0][i],s.y,t),nw=lerp(x1-x,s.w-8,t);
  c.fillStyle=['#62a8a6','#4a9d9b','#329290'][i];c.fillRect(nx,ny,nw,H);c.fillStyle=WHITE;c.fillRect(nx,ny,nw,10);
  c.save();c.beginPath();c.rect(nx,ny,nw,H-ny);c.clip();text(c,s.t,nx+32,ny+104+(1-t)*90,82,500,WHITE,87);c.restore();});
 const a=STEPS[0],gy=lerp(H-H42,a.y,.7);c.save();c.translate(0,190);headline3(c);c.restore();
 c.fillStyle=GOLD;c.fillRect(lerp(MX,a.x,.7),gy,lerp(MX,a.w,.7),H);}
function motion(c){const gap=6,pw=(W-2*gap)/3,ph=(1080-gap)/2,PH=Math.ceil(ph*W/pw),tmp=document.createElement('canvas');tmp.width=W;tmp.height=PH;const t=tmp.getContext('2d');
 c.fillStyle='#f3f7f6';c.fillStyle='#000f11';c.fillRect(0,0,W,1080);
 const ys=STEPS.map(s=>s.y);
 [m1,m2,x=>scene2(x),m4,m5,scene3].forEach((f,i)=>{H=PH;H42=H*42/120;STEPS.forEach((s,j)=>s.y=H-(1080-ys[j])*1.45);
  t.clearRect(0,0,W,H);t.save();f(t);t.restore();const x=(i%3)*(pw+gap),y=(i/3|0)*(ph+gap);c.drawImage(tmp,0,0,W,PH,x,y,pw,ph);
  c.fillStyle='#000f11';c.fillRect(x,y,44,42);text(c,'১২৩৪৫৬'[i],x+22,y+32,28,600,WHITE,100,'center');});
 H=1080;H42=H*42/120;STEPS.forEach((s,j)=>s.y=ys[j]);}

async function render(n){await Promise.all([200,300,400,500,600].map(w=>document.fonts.load(`${w} 40px "Anek Bangla"`,'অ১©A')));await document.fonts.ready;
 const c=document.getElementById('c').getContext('2d');c.save();
 ({1:scene1,2:scene2,3:scene3,4:scene4,motion})[n](c);c.restore();return c.canvas.toDataURL('image/png');}

// 30 s film built on the approved frames (frames.js). Everything is a pure function of t: seek(t).
const FPS=30,DIM='#a9c6c5',INK='#021d20';
const cl=v=>v<0?0:v>1?1:v,P=(t,a,b)=>cl((t-a)/(b-a));
const out=x=>1-Math.pow(1-x,4),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,inn=x=>x*x*x;
const back=x=>{const k=1.4;return 1+(k+1)*Math.pow(x-1,3)+k*Math.pow(x-1,2);};
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const can=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k;};
const fill=(c,col,x=0,y=0,w=W,h=H)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
// one smooth tapered arm: no elbow or shoulder joints
arm=function(c,pts,col,bg){const [a,m,b]=pts,q=[2*m[0]-(a[0]+b[0])/2,2*m[1]-(a[1]+b[1])/2],N=24,L=[],Rr=[];
 for(let i=0;i<=N;i++){const u=i/N,v=1-u,x=v*v*a[0]+2*v*u*q[0]+u*u*b[0],y=v*v*a[1]+2*v*u*q[1]+u*u*b[1],dx=v*(q[0]-a[0])+u*(b[0]-q[0]),dy=v*(q[1]-a[1])+u*(b[1]-q[1]),d=Math.hypot(dx,dy)||1,w=(18-9*u)/2;
  L.push([x-dy/d*w,y+dx/d*w]);Rr.push([x+dy/d*w,y-dx/d*w]);}
 c.strokeStyle=bg;c.lineWidth=3.5;c.lineCap='round';for(const s of [L,Rr]){c.beginPath();s.slice(7).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}
 c.fillStyle=col;c.beginPath();L.concat(Rr.reverse()).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();
 c.save();c.translate(...b);c.rotate(Math.atan2(b[1]-m[1],b[0]-m[0])-Math.PI/2);c.beginPath();c.ellipse(0,7,5,10,0,0,7);c.fill();c.restore();};

// a whole line rising out of its own baseline slot
function rise(c,p,y,size,draw){if(p<=0)return;c.save();c.beginPath();c.rect(0,y-size*1.15,W,size*1.6);c.clip();c.translate(0,(1-out(p))*size*1.5);draw();c.restore();}
function line(c,t,at,s,x,y,size,wt,col,st=100,al='left'){rise(c,P(t,at,at+.55),y,size,()=>text(c,s,x,y,size,wt,col,st,al));}

/* sprites */
const SPR={};
function init(){
 pack1=packNumber();
 for(const [n,col] of [['w',WHITE],['g',GOLD]]){const k=can(40,40);dot(k.getContext('2d'),20,20,30,col,0);SPR[n]=k;}
 SPR.bust=[MID,'#0c716f','#5fb0ac',GOLD].map(col=>{const k=can(64,84),g=k.getContext('2d');g.translate(32,18);g.lineWidth=5;g.strokeStyle=TEAL;g.fillStyle=col;
  g.beginPath();g.moveTo(-23,62);g.bezierCurveTo(-23,12,-12,12,0,12);g.bezierCurveTo(12,12,23,12,23,62);g.closePath();g.stroke();g.fill();
  g.beginPath();g.ellipse(0,0,11,13,0,0,7);g.stroke();g.fill();return k;});
}
const spr=(c,k,x,y,s,rot=0)=>{const z=s*40/30;if(rot){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(k,-z/2,-z/2,z,z);c.restore();}else c.drawImage(k,x-z/2,y-z/2,z,z);};
function bust(c,x,y,s,k){c.drawImage(SPR.bust[k],x-32*s,y-18*s,64*s,84*s);}
function crowdSlots(y0,y1,sd,g=1){const a=[];let n=sd;for(let row=0,y=y0;y<y1;row++,y+=30*g){for(let x=-20+(row%2)*19*g;x<W+30;){n++;const h=hash(n);x+=(34+hash(n+.3)*9)*g;a.push({x,y:y+(hash(n+.7)-.5)*16,s:(.88+hash(n+.1)*.28)*g,k:h<.09?2:h<.55?0:1,n});}}return a;}

/* 0 - 1.5 : three close-ups */
function beam(c,a,b,w0,w1,col){const n=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,X=Math.cos(n)/2,Y=Math.sin(n)/2;c.fillStyle=col;c.beginPath();
 c.moveTo(a[0]+X*w0,a[1]+Y*w0);c.lineTo(b[0]+X*w1,b[1]+Y*w1);c.lineTo(b[0]-X*w1,b[1]-Y*w1);c.lineTo(a[0]-X*w0,a[1]-Y*w0);c.fill();}
function joint(c,p,r){c.fillStyle=TEAL;c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill();c.strokeStyle=WHITE;c.lineWidth=10;c.beginPath();c.arc(p[0],p[1],r*.58,0,7);c.stroke();c.fillStyle=GOLD;c.beginPath();c.arc(p[0],p[1],r*.24,0,7);c.fill();}
function robot(c,u){
 const drop=inn(P(u,0,.5)),set=P(u,.5,.85),dy=-180*(1-drop)-Math.sin(set*Math.PI)*16*(1-set),let_=out(P(u,.66,1));
 const bx=70,bw=1330,by=440+dy,bh=570,cx=780;
 fill(c,TEAL,-100,1010,W+200,200);
 // block with its lug
 fill(c,GOLD,bx,by,bw,bh);fill(c,TEAL,cx-80,by-62,160,62);
 const s=wide(c,'রোবট',1150,600,87),m=ink(c,'রোবট',s.size,600,87);text(c,'রোবট',bx+90+s.off,by+(bh+m.a-m.d)/2,s.size,600,TEAL,87);
 // two-segment arm, solved to the wrist
 const S=[1735,850],Wr=[cx,by-175-let_*55],L1=690,L2=710,dx=Wr[0]-S[0],ey=Wr[1]-S[1],d=Math.hypot(dx,ey),a=(L1*L1-L2*L2+d*d)/(2*d),q=Math.sqrt(Math.max(0,L1*L1-a*a)),E=[S[0]+dx/d*a-ey/d*q,S[1]+ey/d*a+dx/d*q];
 c.fillStyle=TEAL;c.beginPath();c.moveTo(1555,1012);c.lineTo(1610,900);c.lineTo(1860,900);c.lineTo(1915,1012);c.fill();fill(c,TEAL,1630,830,210,80);
 beam(c,S,E,185,135,TEAL);beam(c,[S[0],S[1]],[E[0],E[1]],34,24,MID);
 beam(c,E,Wr,130,92,TEAL);beam(c,E,Wr,24,18,MID);
 // gripper
 const open=let_*34,gy=Wr[1];fill(c,TEAL,cx-44,gy,88,66);fill(c,TEAL,cx-150,gy+52,300,44);
 for(const k of [-1,1]){const x=cx+k*(108+open);fill(c,TEAL,x-27,gy+90,54,112);fill(c,TEAL,k<0?x-27:x-55,gy+176,82,34);}
 joint(c,S,112);joint(c,E,92);joint(c,Wr,62);
 if(u>.5&&u<.8){c.strokeStyle=TEAL;c.lineWidth=14;c.lineCap='round';const g=out(P(u,.5,.8));for(const k of [-1,1]){const x=k<0?bx:bx+bw;c.beginPath();c.moveTo(x+k*(12+g*30),985);c.lineTo(x+k*(30+g*75),955-g*20);c.stroke();}}}
function open(c,t){const i=t<.5?0:t<1?1:2,u=(t-i*.5)/.5,z=1.02+.07*out(u);
 fill(c,[TEAL,WHITE,GOLD][i]);c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);
 if(i===0){const r=330+260*out(u);c.fillStyle=GOLD;c.beginPath();c.arc(1520-60*u,260+90*out(u),r,0,7);c.fill();
  const s=wide(c,'জন্ম',1900,600,87);text(c,'জন্ম',-40+s.off-70*u,850,s.size,600,WHITE,87);}
 if(i===1)robot(c,u);
 if(i===2){const s=wide(c,'এআই',1500,600,100),q=out(P(u,0,.75)),x=110+1560*q;
  c.save();c.beginPath();c.rect(0,0,x,H);c.clip();text(c,'এআই',150+s.off,800,s.size,600,TEAL,100);c.restore();
  fill(c,WHITE,x,170,190,800);}
 c.restore();}

/* 1.5 - 5 : births */
const LEAD=['আজ','পৃথিবীতে','জন্ম','নেবে','প্রায়'];
function births(c,t,{num=1,txt=1}={}){const {P:D,box}=pack1,zx=box.x+box.w-94,level=box.y+168;
 fill(c,TEAL);
 const fillY=lerp(box.y+box.h-60,box.y-24,io(P(t,2.9,4.0))),tail=P(t,3.55,4.0);
 if(num)for(let i=0;i<D.length;i++){const q=D[i],last=q.x>zx-110,d=1.55+(q.x-box.x)/box.w*.75+hash(i)*.35,u=out(P(t,d,d+.85));if(u<=0)continue;
  const a=hash(i+.5)*6.283,r=(1-u)*(120+hash(i+.2)*420),x=lerp(W/2,q.x,u)+Math.cos(a)*r*u*1.4,y=lerp(H/2,q.y,u)+Math.sin(a)*r*u*1.4;
  if(last&&q.y<fillY&&u>.95){c.fillStyle=MID;c.beginPath();c.arc(x,y,q.s*.27,0,7);c.fill();continue;}
  spr(c,SPR[last&&t<4.0&&q.y<fillY+34||u<.55?'g':'w'],x,y,q.s*1.08,(hash(i+.9)-.5)*.5+(1-u)*3);}
 const pour=P(t,2.6,3.0)*(num?1:0);
 c.fillStyle=GOLD;if(pour>0)for(let i=0;i<330;i++){const ph=(hash(i)+t*(.55+hash(i+.4)*.25))%1;if(ph<tail*1.02)continue;const y=-20+(fillY+14)*Math.pow(ph,1.7),w=62-(1-ph)*14+(1-ph)**2*26,x=zx+(hash(i+.1)+hash(i+.2)-1)*w+Math.sin((1-ph)*3)*16*(1-ph),r=(2.2+hash(i+.3)*2.4+(hash(i+.6)<.06?3:0))*pour;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
 if(!txt)return;
 let x=M;font(c,82,200,100);const sp=c.measureText(' ').width;
 LEAD.forEach((s,i)=>{font(c,82,200,100);const w=c.measureText(s).width;line(c,t,2.0+i*.13,s,x,226,82,200,WHITE);x+=w+sp;});
 const s=wide(c,'শিশু',470,600,100),fall=P(t,3.2,3.5),after=P(t,3.5,3.95);
 if(fall>0){const sq=t>3.5?Math.sin(after*Math.PI*2)*(1-after)*.09:0;c.save();c.translate(M+235,990+(1-back(fall))*300);c.scale(1+sq,1-sq);text(c,'শিশু',-235+s.off,0,s.size,600,GOLD);c.restore();}
 c.globalAlpha=P(t,3.6,4.1);text(c,'সূত্র: UN WPP 2024',R,962,30,400,DIM,100,'right');c.globalAlpha=1;credit(c,DIM);}

/* 5 - 7.5 : the births become the crowd */
let CR;
function crowdScene(c,t){CR=CR||crowdSlots(690,1130,900,1.4);const {P:D}=pack1;
 fill(c,TEAL);
 const exit=P(t,5.0,5.6),go=P(t,7.35,7.8);
 if(exit<1){c.globalAlpha=1-exit;c.save();c.translate(0,-exit*140);births(c,5.0,{num:0});c.restore();c.globalAlpha=1;fill(c,TEAL,0,H*(1-out(exit)),W,H*out(exit));}
 // number dots that have no seat shrink away
 if(t<5.7)for(let i=0;i<D.length;i+=1){if(i%8===0)continue;const q=D[i],u=P(t,5.0+hash(i)*.2,5.45+hash(i)*.2);if(u<1)spr(c,SPR.w,q.x,q.y+inn(u)*300,q.s*1.08*(1-u));}
 CR.forEach((q,i)=>{const d=D[(i*8)%D.length],u=io(P(t,5.05+hash(q.n)*.55,5.85+hash(q.n)*.65));
  let x=lerp(d.x,q.x,u),y=lerp(d.y,q.y,u)-Math.sin(u*Math.PI)*90*hash(q.n+.4);
  y+=Math.sin(t*2.1+q.n)*1.8;
  const g=io(P(t,7.3+hash(q.n+.5)*.15,7.75+hash(q.n+.5)*.2));
  if(g>0){const tx=hash(q.n+.2)*(MX-40)+20,ty=H-40-hash(q.n+.8)*640;spr(c,SPR.w,lerp(x,tx,g),lerp(y+10,ty,g),lerp(34,22,g),g*3);}
  else if(u>.8)bust(c,x,y,q.s*(.6+.4*P(u,.8,1)),q.k);else spr(c,SPR.w,x,y,lerp(9,26,u));});
 c.save();c.translate(0,-go*go*640);
 const a=wide(c,'এত মানুষ',1280,600,87),push=out(P(t,5.95,6.3));
 rise(c,P(t,5.72,6.02),340+(1-push)*170,a.size,()=>text(c,'এত মানুষ',M+a.off,340+(1-push)*170,a.size,600,WHITE,87));
 const base2=Math.round(340+ink(c,'এত মানুষ',a.size,600,87).d+40+ink(c,'কাজ করবে কোথায়?',156,600,100).a);
 font(c,156,200,100);const w=c.measureText('কাজ করবে ').width;
 line(c,t,6.04,'কাজ করবে',M,base2,156,200,WHITE);line(c,t,6.36,'কোথায়?',M+w,base2,156,600,GOLD);
 c.restore();}

/* 7.5 - 12 : the gap */
function figures(c,t){for(let i=0;i<CROWD.length;i++){const [x,h,who,q]=CROWD[i],u=back(P(t,10.0+i*.07,10.55+i*.07));if(u<=0)continue;
  const look=io(P(t,10.7+hash(i)*.4,11.2+hash(i)*.4));
  c.save();c.beginPath();c.rect(0,0,W,H-H42);c.clip();
  person(c,x+Math.sin(t*1.7+i)*1.2,H-H42+2-(q.back?8:0)+(1-u)*(h+30),h,who,q.back?DIM:WHITE,{...q,tilt:(q.tilt||0)*look});c.restore();}}
function gap(c,t){
 fill(c,TEAL);
 const level=out(P(t,7.5,8.15));
 // the poured dots form the column
 const top=H-(H*level);fill(c,WHITE,0,t<7.75?H-640*level:top*(1)+(t<8.15?(1-P(t,7.75,8.15))*(H-640*level-top):0),MX,H);
 if(t<7.8){c.fillStyle=WHITE;const y0=t<7.75?H-640*level:top;for(let i=0;i<500;i++)spr(c,SPR.w,hash(i)*(MX-24)+12,y0+10-Math.pow(hash(i+.5),2)*90,(14+hash(i+.2)*14)*(1-P(t,7.62,7.85)));}
 c.save();c.beginPath();c.rect(0,0,MX,H);c.clip();
 const n=wide(c,'১২০',866,600,75),u=P(t,8.0,8.6);
 if(u>0)text(c,'১২০',48+n.off,750+(1-back(u))*820,n.size,600,TEAL,75);
 const k=wide(c,'কোটি তরুণ',700,500,87);line(c,t,8.5,'কোটি তরুণ',M+k.off,956,k.size,500,TEAL,87);
 c.restore();
 // 42 rises as one solid block and seats
 const g=P(t,9.0,9.45),rh=H42*(g<1?out(g):1),dy=H42-rh+(t>9.45?-Math.sin(P(t,9.45,9.75)*Math.PI)*0:0);
 if(rh>0){fill(c,GOLD,MX,H-rh,W-MX,rh);c.save();c.beginPath();c.rect(MX,H-rh,W-MX,rh);c.clip();
  const m=ink(c,'৪২',400,600,75),sz=400*292/(m.a+m.d),mm=ink(c,'৪২',sz,600,75),y=740+dy+(1-out(P(t,9.3,9.8)))*90;
  text(c,'৪২',MX+90-mm.l,y+mm.a,sz,600,TEAL,75);
  line(c,t,9.6,'কোটি',1470,840+dy,128,300,TEAL,87);line(c,t,9.75,'নতুন কাজ',1470,956+dy,82,600,TEAL,75);
  if(g>=1)text(c,'© মোঃ শিবলী রায়হান',R,1022,26,400,TEAL,100,'right');c.restore();}
 line(c,t,8.15,'আগামী ১০-১৫ বছরে',MX+100,150,78,200,WHITE);line(c,t,8.35,'উন্নয়নশীল দেশে',MX+100,244,92,500,WHITE);
 c.globalAlpha=P(t,8.7,9.1);text(c,'সূত্র: World Bank',MX+100,306,30,400,DIM);c.globalAlpha=1;
 figures(c,t);}

/* 11.6 - 12.5 : the tall block slices into the stairs */
function slice(c,t){fill(c,TEAL);
 const cut=out(P(t,11.6,11.85)),mv=io(P(t,11.8,12.45));
 // caption leaves upward, ledge people drop behind their block
 c.save();c.translate(0,-inn(P(t,11.6,12.0))*420);text(c,'আগামী ১০-১৫ বছরে',MX+100,150,78,200,WHITE);text(c,'উন্নয়নশীল দেশে',MX+100,244,92,500,WHITE);c.restore();
 slabs(c).forEach(([x,x1],i)=>{const s=STEPS[i+1],gapx=12*cut,x0=x+(i?gapx:0),w0=x1-x-(i?gapx:0)-(i<2?gapx:0),nx=lerp(x0,s.x+8,mv),ny=lerp([230,120,0][i]*cut,s.y,mv),nw=lerp(w0,s.w-(i<2?8:0),mv);
  const k=P(t,11.95,12.35),col=`rgb(${Math.round(lerp(243,15,k))},${Math.round(lerp(247,138,k))},${Math.round(lerp(246,134,k))})`;
  c.fillStyle=col;c.fillRect(nx,ny,nw,H-ny);fill(c,WHITE,nx,ny,nw,10);
  c.save();c.beginPath();c.rect(nx,ny,nw,H-ny);c.clip();
  if(t<12.1){c.translate(nx-x0,ny+inn(P(t,11.75,12.1))*900);const n=wide(c,'১২০',866,600,75);text(c,'১২০',48+n.off,750,n.size,600,TEAL,75);}
  else text(c,s.t,nx+28,ny+104+(1-out(P(t,12.1,12.6)))*140,82,500,WHITE,87);
  c.restore();});
 const a=STEPS[0],gx=lerp(MX,a.x,mv),gy=lerp(H-H42,a.y,mv),gw=lerp(W-MX,a.w,mv);fill(c,GOLD,gx,gy,gw,H-gy);
 if(t<12.0){c.save();c.beginPath();c.rect(0,0,W,H-H42);c.clip();c.translate(0,inn(P(t,11.6,11.95))*260);figures(c,11.6);c.restore();}
 if(t>12.25){c.save();c.beginPath();c.rect(gx,gy,gw,H-gy);c.clip();text(c,a.t,gx+a.w-24,gy+96+(1-out(P(t,12.25,12.7)))*140,74,600,TEAL,87,'right');c.restore();}
 heads3(c,t);}

/* 12 - 16 : the first step vanishes */
function heads3(c,t){
 rise(c,P(t,12.1,12.55),206,112,()=>text(c,'হারিয়ে যাচ্ছে',M,206,112,200,WHITE));
 const s=wide(c,'প্রথম ধাপটা',1000,600,87),y=206+s.size*.93;rise(c,P(t,12.18,12.68),y,s.size,()=>text(c,'প্রথম ধাপটা',M+s.off,y,s.size,600,GOLD,87));
 const st=out(P(t,12.25,12.85));if(st>0)student(c,168+Math.sin(t*1.4)*1.5,H+2+(1-st)*420,352+Math.sin(t*2.2)*1.5,WHITE);}
function stairs(c,t){fill(c,TEAL);upperSteps(c);
 const amt=out(P(t,13.5,14.9))*.94+.06*P(t,14.9,16),shake=t>13.5&&t<13.8?Math.sin(t*90)*7*(1-P(t,13.5,13.8)):0;
 c.save();c.translate(shake,0);if(amt>0)breaking(c,amt);else stepOne(c);c.restore();
 if(amt>0){c.fillStyle=GOLD;for(let i=0;i<14;i++){const u=(t*.22+hash(i))%1,z=(6+hash(i+.3)*10)*Math.sin(u*Math.PI)*amt;c.fillRect(340-u*300,800+hash(i+.6)*240-u*160,z,z);}}
 heads3(c,t);
 c.globalAlpha=P(t,12.8,13.3);text(c,'সূত্র: Stanford, আগস্ট ২০২৬',R,H-158,30,500,WHITE,100,'right');text(c,'(যুক্তরাষ্ট্রের তথ্য)',R,H-118,30,500,WHITE,100,'right');c.globalAlpha=1;credit(c,WHITE);}

/* 16 - 20 : Bangladesh, 140 tiles = 1 crore 40 lakh, 87 become work */
const GX=746,GY=165,TS=66,TP=76;
const tile=i=>({x:GX+(i%14)*TP,y:GY+(i/14|0)*TP});
let FROM;
function fromSteps(){const a=[],per=[24,32,40,44];STEPS.forEach((s,k)=>{const n=per[k],h=H-s.y,cols=Math.max(1,Math.round(Math.sqrt(n*s.w/h))),rows=Math.ceil(n/cols),x0=s.x+(k?8:0),w=s.w-(k&&k<3?8:0);
  for(let i=0;i<n;i++){const cw=w/cols,ch=h/rows,col=i%cols,row=i/cols|0,lastw=row===rows-1?w/(n-cols*(rows-1)):cw;a.push({x:x0+col*lastw,y:s.y+row*ch,w:lastw+1,h:ch+1,col:k?MID:GOLD});}});
 return a.sort((p,q)=>(p.x-q.x)*.6+(p.y-q.y));}
function bdText(c,t){
 line(c,t,16.2,'বাংলাদেশে ১০ বছরে',M,228,68,200,WHITE);
 line(c,t,16.75,'১ কোটি ৪০ লাখ',M,392,126,600,WHITE,75);line(c,t,16.95,'তরুণ',M,536,140,300,WHITE,87);
 const m=ink(c,'৮৭ লাখ',230,600,75);
 line(c,t,17.9,'৮৭ লাখ',M,760,590/(m.r-m.l)*230,600,GOLD,75);line(c,t,18.0,'কাজ',M,900,130,300,GOLD,87);}
function bangladesh(c,t){FROM=FROM||fromSteps();fill(c,TEAL);
 const o=P(t,15.55,15.9);if(o<1){c.save();c.translate(0,-inn(o)*620);headline3(c);c.restore();c.save();c.translate(-inn(o)*520,0);student(c,168,H+2,352,WHITE);c.restore();}
 FROM.forEach((f,i)=>{const q=tile(i),u=io(P(t,15.6+i/140*.35,16.25+i/140*.55)),x=lerp(f.x,q.x,u),y=lerp(f.y,q.y,u),w=lerp(f.w,TS,u),h=lerp(f.h,TS,u);
  const col=i%14,row=i/14|0,rank=row*14+col,fl=P(t,18.0+(col*.03+row*.012),18.3+(col*.03+row*.012)),job=rank<87;
  let color=u<.5?f.col:WHITE;if(fl>.5)color=job?GOLD:INK;
  const sx=1,pop=fl>0&&fl<1?Math.sin(fl*Math.PI)*12:0,breathe=(fl>=1&&job?Math.sin(t*3-col*.5-row*.3)*1.5:0)+(job?pop:0);
  fill(c,color,x+w*(1-sx)/2-breathe/2,y-breathe/2,w*sx+breathe,h+breathe);
  if(fl>=.5&&!job){c.strokeStyle=MID;c.lineWidth=2;c.strokeRect(x+w*(1-sx)/2+1,y+1,w*sx-2,h-2);}});
 bdText(c,t);
 c.globalAlpha=P(t,17.2,17.6);text(c,'সূত্র: World Bank, মার্চ ২০২৬',R,962,30,400,DIM,100,'right');c.globalAlpha=1;credit(c,DIM);}

/* 20 - 23.5 : still, the world's work has not run out */
const FIELDS=[['পানি',MID,WHITE,WHITE],['বিদ্যুৎ',GOLD,TEAL,WHITE],['চিকিৎসা',WHITE,TEAL,GOLD],['কারখানা','#0c5a5f',WHITE,GOLD]];
const FY=470;
function shape(c,k,col){c.fillStyle=col;c.beginPath();
 if(k===0){c.moveTo(0,-250);c.bezierCurveTo(70,-130,190,-20,190,80);c.arc(0,80,190,0,Math.PI);c.bezierCurveTo(-190,-20,-70,-130,0,-250);}
 if(k===1){c.moveTo(60,-280);c.lineTo(-170,60);c.lineTo(-20,60);c.lineTo(-90,300);c.lineTo(180,-60);c.lineTo(30,-60);c.lineTo(150,-280);}
 if(k===2){c.rect(-70,-220,140,440);c.rect(-220,-70,440,140);}
 if(k===3){c.moveTo(-260,260);c.lineTo(-260,-40);c.lineTo(-140,40);c.lineTo(-140,-40);c.lineTo(-20,40);c.lineTo(-20,-40);c.lineTo(100,40);c.lineTo(100,-220);c.lineTo(190,-220);c.lineTo(190,260);}
 c.closePath();c.fill();}
const AT=[21,21.5,22,22.2];
function field(c,t,k){const [w,bg,fg,sc]=FIELDS[k],at=AT[k],u=out(P(t,at-.15,at+.4)),x=k*480;
 const h=lerp(120,H-FY,u);if(u<=0)return;
 fill(c,bg,x,H-h,480,h);c.save();c.beginPath();c.rect(x,H-h,480,h);c.clip();
 const drop=back(P(t,at-.05,at+.55));c.save();c.translate(x+300,H-150+(1-drop)*520+Math.sin(t*1.8+k)*6);if(k===2)c.rotate((1-drop)*.8+Math.sin(t*.9)*.03);shape(c,k,sc);
 if(k===3){c.fillStyle=WHITE;for(let j=0;j<4;j++){const p=((t*.6+j*.25)%1);c.beginPath();c.arc(145+p*70,-250-p*200,18+p*34,0,7);c.globalAlpha=1-p;c.fill();}c.globalAlpha=1;}
 c.restore();
 line(c,t,at,w,x+52,H-h+130,92,600,fg,87);c.restore();}
function work(c,t){fill(c,TEAL);
 const g=io(P(t,19.6,20.45));
 // tiles leave the grid and stack into four blocks
 for(let i=0;i<140;i++){const q=tile(i),col=i%14,row=i/14|0,job=row*14+col<87,k=i%4,j=i/4|0,tx=k*480+(j%7)*(480/7),ty=H-120+(j/7|0)*24,u=io(P(t,19.6+hash(i)*.3,20.3+hash(i)*.4));
  if(t<AT[k]+.1)fill(c,u>.6?FIELDS[k][1]:job?GOLD:INK,lerp(q.x,tx,u),lerp(q.y,ty,u),lerp(TS,480/7+1,u),lerp(TS,25,u));}
 if(t<20.1){c.save();c.translate(-inn(P(t,19.75,20.1))*900,0);bdText(c,19.6);c.restore();}
 line(c,t,20.2,'তবু পৃথিবীর কাজ',M,196,96,200,WHITE);
 const s=wide(c,'শেষ হয়ে যায়নি',1340,600,87);line(c,t,20.45,'শেষ হয়ে যায়নি',M+s.off,392,s.size,600,GOLD,87);
 for(let k=0;k<4;k++)field(c,t,k);}

/* 23.5 - 26 : the kind of work changes - the word itself changes form */
function stretchWord(c,s,x,base,width,pct,wt,col){ // width axis changes the glyphs; size keeps the line inside its measure
 const K=[75,87,100,112,125],nat=k=>{const m=ink(c,s,400,wt,k);return m.r-m.l;};
 let n=0;while(n<3&&pct>K[n+1])n++;const u=cl((pct-K[n])/(K[n+1]-K[n])),st=u<.5?K[n]:K[n+1],size=400*width/lerp(nat(K[n]),nat(K[n+1]),u);
 const m=ink(c,s,size,wt,st),sx=width/(m.r-m.l);c.save();c.translate(x-m.l*sx,base);c.scale(sx,1);text(c,s,0,0,size,wt,col,st);c.restore();return size;}
function change(c,t){
 work(c,23.6);
 const u=io(P(t,23.65,24.1));fill(c,GOLD,lerp(480,0,u),lerp(FY,0,u),lerp(480,W,u),lerp(H-FY,H,u));
 const W1=1700,S='কাজের ধরন',f=ink(c,S,400,600,100),size=400*W1/(f.r-f.l),F=ink(c,S,size,600,100),h=ink(c,'বদলে যাচ্ছে',140,200,100);
 const top=Math.round((H-(h.a+h.d+30+F.a+F.d))/2),y1=top+h.a,base=y1+h.d+30+F.a;
 line(c,t,23.95,'বদলে যাচ্ছে',M,y1,140,200,TEAL);
 const a=io(P(t,24.1,24.32)),b=io(P(t,24.32,24.55));
 const pct=lerp(lerp(75,125,a),100,b),wt=Math.round(lerp(lerp(600,200,a),600,b)),wd=lerp(1150,W1,a);
 rise(c,P(t,24.02,24.3),base,size,()=>stretchWord(c,S,M,base,wd,pct,wt,TEAL));}

/* 26 - 30 : end title */
let END;
function end(c,t){END=END||crowdSlots(30,618,5000);
 const one='এত মানুষ,',a=wide(c,one,R-M,600,75),base=456;
 const open=io(P(t,25.75,26.0));
 if(open<1)change(c,25.7);
 fill(c,TEAL,0,H*(1-open),W,H*open);if(t<25.75)return;
 const k=END.k||(END.k=can(W,H)),g=k.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
 END.forEach(q=>{const u=out(P(t,25.75+hash(q.n)*.35,26.35+hash(q.n)*.55));if(u<=0)return;
  const dx=q.x<W/2?-1:1,x=q.x+(1-u)*dx*(500+hash(q.n+.3)*900),y=q.y+(1-u)*(hash(q.n+.6)-.3)*500+Math.sin(t*1.9+q.n)*1.8;bust(g,x+Math.sin(t*.8+q.n*2)*1.2,y,q.s,q.k);});
 const land=out(P(t,26.0,26.55)),z=lerp(1.35,1,land);
 const title=(cx,fn)=>{cx.save();cx.translate(W/2,300);cx.scale(z,z);cx.translate(-W/2,-300);fn();cx.restore();};
 if(t>=26){g.globalCompositeOperation='destination-out';title(g,()=>{font(g,a.size,600,75);g.lineWidth=30;g.lineJoin='round';g.textAlign='left';g.strokeText(one,M+a.off,base);g.fillText(one,M+a.off,base);});}
 c.drawImage(k,0,0);
 if(t>=26)title(c,()=>{text(c,one,M+a.off,base,a.size,600,WHITE,75);c.globalAlpha=1;});
 font(c,202,200,100);const w2=c.measureText('এত কাজ ').width;
 line(c,t,27.0,'এত কাজ',M,828,202,200,WHITE);line(c,t,27.4,'কোথায়?',M+w2,828,202,600,GOLD);
 line(c,t,27.5,'পুরো ভিডিও আসছে',M,1022,54,500,WHITE);
 c.globalAlpha=P(t,27.5,28);text(c,'© মোঃ শিবলী রায়হান',R,978,34,500,WHITE,100,'right');text(c,'সহকারী প্রশিক্ষক, ইন্ডাস্ট্রিয়াল অটোমেশন',R,1022,28,300,DIM,100,'right');c.globalAlpha=1;}

let ctx;
function seek(t){const c=ctx;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 // slow camera drift on each settled scene, never on a cut between shapes
 const push=(a,b,k=.014)=>{const s=1+k*Math.sin(Math.PI*P(t,a,b));c.translate(W/2,H/2);c.scale(s,s);c.translate(-W/2,-H/2);};
 if(t<1.5)open(c,t);
 else if(t<5.0){push(1.6,5);births(c,t);
  if(t<1.95){const r=1250*Math.pow(1-out(P(t,1.5,1.95)),1.6);c.fillStyle=GOLD;c.beginPath();c.arc(W/2,H/2,r,0,7);c.fill();}}
 else if(t<7.5){crowdScene(c,t);}
 else if(t<11.6){if(t<7.8){crowdScene(c,t);const l=out(P(t,7.5,8.15));fill(c,WHITE,0,H-640*l,MX,640*l);}else{push(9.8,11.6,.01);gap(c,t);}}
 else if(t<12.7)slice(c,t);
 else if(t<15.55){push(12.7,15.55);stairs(c,t);}
 else if(t<19.6){push(16.8,19.6,.01);bangladesh(c,t);}
 else if(t<23.65){push(20.8,23.6,.008);work(c,t);}
 else if(t<25.75)change(c,t);
 else end(c,t);
 c.restore();}
async function ready(){await Promise.all([200,300,400,500,600].map(w=>document.fonts.load(`${w} 40px "Anek Bangla"`,'অ১©A')));await document.fonts.ready;
 ctx=document.getElementById('c').getContext('2d');init();return true;}
let up=false;const ensure=()=>{if(!up){init();up=true}};
return{ensure,births,crowdScene,robot,line,rise,fit,wide,ink,fill,text,font,person,dot,shape,CROWD,out,io,back,P,credit,STEPS,stepOne,upperSteps,breaking,student,headline3,stairs,open,gap,scene2,bangladesh,work,field,FIELDS,change,stretchWord,TEAL,WHITE,GOLD,MID,DIM};
})();
