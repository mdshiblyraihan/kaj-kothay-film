'use strict';
/* Film A cards for parts 3-4. */
const P4_SRC='Stanford, আগস্ট ২০২৬ (যুক্তরাষ্ট্রের তথ্য)';
const A2_WB='সূত্র: বিশ্বব্যাংক';
const a2in=(t,d=.5)=>FA.out(clamp(t/d));

/* 3a: the real pressure - a teal slab comes down and squashes the words */
shot({id:'3a',from:['p03s01'],to:['p03s01',1],draw(g,s){FA.ensure();
 const m=FA.ink(g,'আসল চাপ',400,600,87),w=1640,h=w*(m.a+m.d)/(m.r-m.l);
 const fall=inQ(clamp((s.t-.08)/.34)),press=out(clamp((s.t-.42)/.28));
 const hh=h*(1.12-.24*press),top=975-hh,slab=Math.min(lerp(150,975-h*1.12-40,fall),top-40);
 const bottom=press>0?top-40:slab;
 FA.fill(g,FA.GOLD);
 FA.fit(g,'আসল চাপ',140,top,w,hh,600,FA.TEAL,87);
 FA.fill(g,FA.TEAL,0,0,1920,bottom);
 FA.line(g,s.t,.4,'এবার',140,bottom-70,150,200,FA.WHITE);
 acredit(g,FA.TEAL);
}});

/* 3b: film A's two blocks. 120 crore at full height, 42 crore at 42/120 of it, the rest marked empty */
shot({id:'3b',from:['p03s02'],to:['p03s04',1],draw(g,s){FA.ensure();
 const tb=s.cue('p03s02',.56),tg=s.cue('p03s03',.3),tm=s.cue('p03s04',.12);
 const H42=1080*P3_JOBS/P3_TOTAL,l=a2in(s.t-tb),r=a2in(s.since('p03s03',.3)),gone=FA.io(clamp((s.t-tm+.15)/.4));
 FA.fill(g,FA.TEAL);
 if(s.t<tb+.12){g.save();g.translate(-1700*inQ(clamp((s.t-tb+.24)/.34)),0);
 FA.line(g,s.t,-.2,'বিশ্বব্যাংক বলছে',110,290,150,200,FA.WHITE,87);
 FA.line(g,s.t,s.cue('p03s02',.12),'আগামী ১০-১৫ বছরে',110,530,168,600,FA.WHITE,87);
 FA.line(g,s.t,s.cue('p03s02',.4),'উন্নয়নশীল দেশে',110,750,150,200,FA.WHITE,87);g.restore()}
 if(s.t<tb)FA.text(g,A2_WB,96,1038,28,400,FA.DIM);
 if(s.t>=tb){
  // the white block: 120
  const up=(1-l)*1080;
  g.save();g.beginPath();g.rect(0,up,960,1080-up);g.clip();FA.fill(g,FA.WHITE,0,0,960,1080);
  const n=FA.wide(g,'১২০',770,600,75);FA.text(g,'১২০',96+n.off,700+up*.5,n.size,600,FA.TEAL,75);
  const k=FA.wide(g,'কোটি তরুণ',760,500,87);FA.text(g,'কোটি তরুণ',96+k.off,920+up*.5,k.size,500,FA.TEAL,87);
  if(l>.98)FA.text(g,A2_WB,96,1038,28,400,FA.TEAL);
  g.restore();
  // caption moves to the open side; it leaves when the space above gets its question
  g.save();g.translate(0,330*(1-FA.io(clamp((s.t-tg+.25)/.4)))-gone*420);
  FA.line(g,s.t,tb+.12,'আগামী ১০-১৫ বছরে',1060,160,78,200,FA.WHITE);
  FA.line(g,s.t,tb+.22,'উন্নয়নশীল দেশে',1060,262,92,500,FA.WHITE);
  g.restore();
 }
 if(r>0){
  const top=1080-H42*r;
  FA.fill(g,FA.GOLD,960,top,960,1080-top);
  g.save();g.beginPath();g.rect(960,top,960,1080-top);g.clip();
  const d=top-(1080-H42),n=FA.wide(g,'৪২',330,600,75),m=FA.ink(g,'৪২',n.size,600,75);
  FA.text(g,'৪২',1030+n.off,1080-H42+40+m.a+d,n.size,600,FA.TEAL,75);
  FA.text(g,'কোটি',1500,844+d,128,300,FA.TEAL,87);FA.text(g,'নতুন কাজ',1500,946+d,82,600,FA.TEAL,75);
  g.restore();
  FA.CROWD.forEach(([x,h,who,q],i)=>{const u=FA.back(clamp((s.t-tg-.18-i*.05)/.45));if(u<=0)return;
   g.save();g.beginPath();g.rect(960,0,960,top+4);g.clip();
   FA.person(g,x+40+Math.sin(s.t*1.7+i)*1.1,top+2-(q.back?8:0)+(1-u)*(h+40),h,who,q.back?FA.DIM:FA.WHITE,q);g.restore()});
 }
 if(s.t>=tm){
  // the missing 78: the whole space above the gold block
  const e=a2in(s.t-tm,.45),x0=984,x1=1896,y0=24,y1=1080-H42-12;
  g.save();g.beginPath();g.rect(960,y1-(y1-y0+8)*e,960,1080);g.clip();
  g.strokeStyle=FA.GOLD;g.lineWidth=8;g.setLineDash([34,22]);polyPath(g,[[x0,y1+12],[x0,y0],[x1,y0],[x1,y1+12]],false);g.stroke();g.restore();
  FA.line(g,s.t,tm+.1,'বাকি',1070,190,128,200,FA.WHITE);
  FA.line(g,s.t,s.cue('p03s04',.3),'৭৮ কোটি?',1070,400,196,600,FA.GOLD,87);
 }
 if(r<=0||r>.98)acredit(g,r>0?FA.TEAL:FA.DIM);
}});

/* 3n: no */
shot({id:'3n',from:['p03s05'],to:['p03s05',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.GOLD);
 const e=a2in(s.t,.28),z=1+.14*(1-e)+.012*s.t,n=FA.wide(g,'না।',1040,600,100),m=FA.ink(g,'না।',n.size,600,100);
 g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 FA.text(g,'না।',440+n.off,540+(m.a-m.d)/2,n.size,600,FA.TEAL);g.restore();
 acredit(g,FA.TEAL);
}});

/* 4n: and then AI - film A's wipe */
shot({id:'4n',from:['p04s01'],to:['p04s01',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.GOLD);
 const u=a2in(s.since('p04s01',.42),.5),x=lerp(60,1990,u),n=FA.wide(g,'এআই',1440,600,100),m=FA.ink(g,'এআই',n.size,600,100);
 FA.line(g,s.t,.02,'এর মধ্যে এসেছে',150,230,140,200,FA.TEAL);
 if(u>0){g.save();g.beginPath();g.rect(0,0,x,1080);g.clip();FA.text(g,'এআই',240+n.off,940-m.d,n.size,600,FA.TEAL);g.restore();
  FA.fill(g,FA.WHITE,x,290,190,700)}
 acredit(g,FA.TEAL);
}});

/* 4e: 22-25 year olds, 100 against 81; then the experienced, 100 and 100 */
shot({id:'4e',from:['p04s05'],to:['p04s08',0,-.3],draw(g,s){FA.ensure();
 const FULL=760,tb=s.cue('p04s05',.56),ta=s.cue('p04s06',0,-.1),tn=s.cue('p04s06',.66),tx=s.cue('p04s07',0);
 const b=a2in(s.t-tb),a=a2in(s.t-ta),even=FA.io(clamp((s.since('p04s07',.34))/.55));
 const hb=FULL*lerp(.81,1,even);
 FA.fill(g,FA.TEAL);
 // the giant age range stays beside the first block until the second one arrives
 const slide=FA.io(clamp((s.t-ta+.05)/.45)),bx=lerp(1280,660,slide);
 if(s.t<ta+.45){g.save();g.translate(-slide*1400,0);
  FA.line(g,s.t,-.15,'২২-২৫',110,560,420,600,FA.GOLD,87);
  FA.line(g,s.t,s.cue('p04s05',.16),'বছরের তরুণ',116,800,170,200,FA.WHITE,87);
  g.restore()}
 if(s.t<tb)FA.text(g,'সূত্র: '+P4_SRC,96,1038,28,400,FA.DIM);
 const word=(x,t,y,str)=>{ // the label standing in its block, read top down
  FA.line(g,t,.08,'এআইয়ের প্রভাব',x+90,y,88,200,FA.TEAL,87);FA.line(g,t,.18,str,x+90,y+250,250,600,FA.TEAL,87)};
 if(b>0){
  const top=1080-hb*b;
  FA.fill(g,FA.GOLD,bx,top,640,1080-top);
  g.save();g.beginPath();g.rect(bx,top,640,1080-top);g.clip();word(bx,s.t-tb,620,'বেশি');g.restore();
  if(a<=0)FA.text(g,'সূত্র: '+P4_SRC,96,1038,28,400,FA.DIM);
 }
 if(a>0){
  const top=1080-FULL*a;
  FA.fill(g,FA.WHITE,0,top,640,1080-top);
  g.save();g.beginPath();g.rect(0,top,640,1080-top);g.clip();word(0,s.t-ta,620,'কম');FA.text(g,'সূত্র: '+P4_SRC,90,1038,26,400,FA.TEAL);g.restore();
 }
 if(b>0){
  // header over the blocks
  if(s.t<ta+.25){}else if(s.t<tx){FA.line(g,s.t,ta+.25,'২২-২৫ বছরের তরুণ',110,210,120,200,FA.WHITE,87)}
  else FA.line(g,s.t,tx+.05,'অভিজ্ঞদের বেলায়',110,210,120,200,FA.WHITE,87);
 }
 if(s.t>=tn&&even<1){
  g.save();g.beginPath();g.rect(660,1080-FULL-2,640*a2in(s.t-tn,.4),FULL*.19+2);g.clip();
  g.strokeStyle=FA.GOLD;g.lineWidth=8;g.setLineDash([30,20]);g.strokeRect(664,1080-FULL+4,632,FULL*.19-16);g.restore();
  if(s.t<tx){FA.line(g,s.t,tn+.05,'১৯%',1380,480,250,600,FA.GOLD,87);FA.line(g,s.t,tn+.18,'পিছিয়ে',1388,660,150,200,FA.WHITE,87)}
 }
 if(s.t>=tx){const t=s.cue('p04s07',.55);FA.line(g,s.t,t,'ফাঁক',1380,560,250,600,FA.GOLD,87);FA.line(g,s.t,t+.15,'নেই',1388,760,170,200,FA.WHITE,87)}
 if((b<=0||b>.98)&&(slide<=0||bx<900))acredit(g,b>0&&slide<=0?FA.TEAL:FA.DIM);
}});

/* 4w: why? */
shot({id:'4w',from:['p04s08',0,-.3],to:['p04s08',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.WHITE);
 const e=a2in(s.t,.3),z=1+.1*(1-e)+.015*s.t,n=FA.wide(g,'কেন?',1500,600,87),m=FA.ink(g,'কেন?',n.size,600,87);
 g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 FA.text(g,'কেন?',210+n.off,540+(m.a-m.d)/2,n.size,600,FA.TEAL,87);g.restore();
 acredit(g,FA.TEAL);
}});

/* 4d: film A's staircase; the whole first step breaks away, leaving its outline and a few fragments */
function a2step(){const c=mk(1920,1080);FA.stepOne(c.getContext('2d'));return c}
function a2crumble(g,img,t){
 const S=FA.STEPS[0],N=13,M=8,w=S.w/N,h=(1080-S.y)/M;
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const n=j*N+i,x=S.x+i*w,y=S.y+j*h,at=i/N*.6+j/M*.15+hash(n)*.25,u=t-at;
  if(u<=0){g.drawImage(img,x,y,w+1,h+1,x,y,w+1,h+1);continue}
  const k=clamp(u/.6),stay=hash(n+.4)<.07;
  if(k>=1&&!stay)continue;
  const size=stay?1-.3*k:1-k,X=x+w/2-(stay?(hash(n+.1)-.5)*50:60+hash(n+.1)*230)*k;
  const Y=stay?lerp(y+h/2,1080-h*1.1,k*k):y+h/2-120*hash(n+.2)*k+420*k*k;
  g.save();g.translate(X,Y);g.rotate(k*(hash(n+.3)-.5)*5);g.fillStyle=FA.GOLD;g.fillRect(-w*size/2,-h*size/2,w*size,h*size);g.restore();
 }
}
shot({id:'4d',from:['p04s12'],to:['p04s13',1],draw(g,s){FA.ensure();
 const img=s.once('step',a2step),t13=s.cue('p04s13',0,-.1),drop=s.cue('p04s13',.45),S=FA.STEPS[0];
 const shake=s.t>drop&&s.t<drop+.3?Math.sin(s.t*90)*7*(1-(s.t-drop)/.3):0;
 FA.fill(g,FA.TEAL);FA.upperSteps(g);
 const o=clamp((s.t-drop-.5)/.6);
 if(o>0){g.save();g.beginPath();g.rect(S.x-8,S.y-8,(S.w+16)*o,1100);g.clip();g.strokeStyle=FA.GOLD;g.lineWidth=6;g.setLineDash([26,18]);g.strokeRect(S.x+4,S.y+3,S.w-8,1080-S.y+20);g.restore()}
 g.save();g.translate(shake,0);a2crumble(g,img,s.t-drop);g.restore();
 if(s.t<t13){FA.line(g,s.t,.02,'সিঁড়ি',110,230,150,200,FA.WHITE);FA.line(g,s.t,s.cue('p04s12',.4),'এখনো আছে',110,450,200,600,FA.WHITE,87)}
 else{
  FA.line(g,s.t,t13,'হারিয়ে যাচ্ছে',110,206,112,200,FA.WHITE);
  const q=FA.wide(g,'প্রথম ধাপটা',1000,600,87);
  FA.line(g,s.t,t13+.15,'প্রথম ধাপটা',110+q.off,206+q.size*.93,q.size,600,FA.GOLD,87);
 }
 FA.student(g,168+Math.sin(s.t*1.4)*1.5,1082,352+Math.sin(s.t*2.2)*1.5,FA.WHITE);
 FA.text(g,'সূত্র: Stanford, আগস্ট ২০২৬',1810,922,26,500,FA.WHITE,100,'right');FA.text(g,'(যুক্তরাষ্ট্রের তথ্য)',1810,958,26,500,FA.WHITE,100,'right');
 acredit(g,FA.WHITE);
}});
