'use strict';
/* Film A cards for parts 5-6. */
(()=>{
const rise=(t,d=.5)=>FA.out(clamp(t/d));
/* a word centred on cx whose ink is exactly w wide, entering like every film A line */
const centred=(g,t,at,str,cx,base,w,wt,col,st=100)=>{const q=FA.wide(g,str,w,wt,st);FA.line(g,t,at,str,cx-w/2+q.off,base,q.size,wt,col,st)};

/* ---- the year 2000: a full skyline of factories, flat ---- */
/* one saw-tooth shed standing on y=base: x, width, wall height, teeth, chimney height (0 = none) */
function shed(g,[x,w,h,n,ch],base,e){
 if(e<=0)return;
 const y=base-h*e,tw=w/n,rh=70*e;
 g.fillStyle=FA.TEAL;
 if(ch){const cx=x+w-tw*.62;g.fillRect(cx,y-ch*e,46,ch*e+2);g.fillRect(cx-7,y-ch*e,60,18)}
 g.beginPath();g.moveTo(x,base+2);g.lineTo(x,y-rh);for(let i=0;i<n;i++){g.lineTo(x+(i+1)*tw,y);if(i<n-1)g.lineTo(x+(i+1)*tw,y-rh)}
 g.lineTo(x+w,base+2);g.closePath();g.fill();
 g.fillStyle=FA.GOLD;const m=Math.floor((w-24)/58),gap=(w-24)/m;
 for(let i=0;i<m;i++)if(y+68<base)g.fillRect(x+12+i*gap+(gap-30)/2,y+30,30,38);
}
shot({id:'5b',from:['p05s03'],to:['p05s04',1],draw(g,s){FA.ensure();
 const full=s.since('p05s04',0),BASE=986;
 FA.fill(g,FA.GOLD);
 /* a few stand at first; on "the world was full of factories" every gap fills */
 const first=[[0,330,150,3,84],[700,390,120,4,0],[1560,360,160,3,90]];
 const more=[[336,358,112,3,0],[1096,458,146,4,96],[1560-0,0,0,1,0]].slice(0,2);
 first.forEach((f,i)=>shed(g,f,BASE,rise(s.t-i*.06+.1)));
 more.forEach((f,i)=>shed(g,f,BASE,rise(full-i*.1)));
 FA.fill(g,FA.TEAL,0,BASE,1920,1080-BASE);
 if(full<0)centred(g,s.t+.1,0,'ভাবুন সেই সাল',960,196,760,200,FA.TEAL);
 else centred(g,full+.05,0,'তখনও পৃথিবী ভর্তি কারখানা',960,196,1420,300,FA.TEAL);
 centred(g,s.t+.06,0,'২০০০',960,672,1240,600,FA.TEAL);
 acredit(g,FA.DIM);
}});

/* ---- four new industries ---- */
const rr=(g,x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const disc=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const poly=(g,p,col)=>{g.fillStyle=col;polyPath(g,p);g.fill()};
/* icons, centred on 0,0, about 340 x 440 */
const ICON={
 phone(g,c,bg){rr(g,-118,-220,236,440,42,c);rr(g,-98,-178,196,356,8,bg);rr(g,-42,-205,84,14,7,bg);rr(g,-48,194,96,12,6,bg);
  for(let r=0;r<4;r++)for(let k=0;k<3;k++)rr(g,-74+k*56,-150+r*62,36,36,9,c);rr(g,-74,108,148,44,14,c)},
 solar(g,c,bg){poly(g,[[-130,-150],[170,-150],[130,100],[-170,100]],c);g.strokeStyle=bg;g.lineWidth=10;
  for(let i=1;i<4;i++){g.beginPath();g.moveTo(-130+i*75,-150);g.lineTo(-170+i*75,100);g.stroke()}
  for(let i=1;i<3;i++){g.beginPath();g.moveTo(-130-i*13.3,-150+i*83.3);g.lineTo(170-i*13.3,-150+i*83.3);g.stroke()}
  poly(g,[[-14,100],[14,100],[14,200],[-14,200]],c);rr(g,-90,196,180,22,4,c)},
 car(g,c,bg){poly(g,[[-108,-18],[-66,-112],[66,-112],[122,-18]],c);poly(g,[[-78,-22],[-50,-86],[-8,-86],[-8,-22]],bg);poly(g,[[12,-86],[52,-86],[88,-22],[12,-22]],bg);
  rr(g,-182,-24,364,108,34,c);for(const x of[-104,104]){disc(g,x,84,56,bg);disc(g,x,84,44,c);disc(g,x,84,16,bg)}
  poly(g,[[4,4],[-32,44],[-8,44],[-20,74],[26,30],[2,30],[18,4]],bg)},
 server(g,c,bg){for(let i=0;i<4;i++){const y=-210+i*108;rr(g,-140,y,280,94,14,c);disc(g,-102,y+47,13,bg);disc(g,-66,y+47,13,bg);for(let k=0;k<5;k++)rr(g,4+k*23,y+25,10,44,5,bg)}},
};
shot({id:'5b6',from:['p05s08'],to:['p05s08',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.TEAL);
 [['phone',FA.WHITE,FA.TEAL],['solar',FA.GOLD,FA.TEAL],['car',FA.MID,FA.WHITE],['server',FA.WHITE,FA.TEAL]].forEach(([k,bg,fg],i)=>{
  const e=rise(s.t-i*.11+.04,.45);if(e<=0)return;
  const x=i*480,y=1080-520*e;
  FA.fill(g,bg,x+(i?4:0),y,480-(i?4:0)-(i<3?4:0),520);
  g.save();g.translate(x+240,y+220);g.scale(.92,.92);ICON[k](g,fg,bg);g.restore();
 });
 FA.line(g,s.t,.02,'প্রয়োজন বদলেছে, তাই',110,176,88,200,FA.WHITE);
 big(g,s.t,s.cue('p05s08',.45),'নতুন শিল্প',110,440,880,600,FA.GOLD,87);
 acredit(g,FA.TEAL);
}});

/* ---- 17 crore new, 9.2 crore may go: two blocks, heights exactly 170 : 92 ---- */
/* a word set left, its ink starting at x, exactly w wide, its ink top at `top` */
const under=(g,str,x,top,w,wt,col,st=100)=>{const q=FA.wide(g,str,w,wt,st),m=FA.ink(g,str,q.size,wt,st);FA.text(g,str,x+q.off,top+m.a,q.size,wt,col,st)};
shot({id:'5c',from:['p05s09'],to:['p05s10',1],draw(g,s){FA.ensure();
 const H1=760,H2=H1*92/170;assert(Math.abs(H2/H1-9.2/17)<1e-9,'5c heights');
 const t1=s.since('p05s09',.56),t2=s.since('p05s10',.02),e1=rise(t1,.55),k=FA.io(clamp(t2/.3));
 const WEF='সূত্র: World Economic Forum, ২০২৫';
 FA.fill(g,FA.TEAL);
 if(t1<.55){g.save();g.translate(0,-1080*FA.io(clamp(t1/.45)));
  FA.line(g,s.t+.2,0,'ওয়ার্ল্ড ইকোনমিক ফোরামের হিসাব',110,196,88,200,FA.WHITE);
  centred(g,s.t+.2,0,'২০৩০',960,720,1500,600,FA.WHITE);
  FA.line(g,s.t,s.cue('p05s09',.3),'সালের মধ্যে',110,930,120,300,FA.GOLD);
  g.restore()}
 if(t1>0){
  const w=lerp(1920,956,k),top=1080-H1*e1;
  FA.fill(g,FA.GOLD,0,top,w,H1+2);
  under(g,'১৭ কোটি',110,top+120,730,600,FA.TEAL,87);
  under(g,'নতুন কাজ',110,top+420,540,300,FA.TEAL);
  FA.line(g,t1,.42,'২০৩০-এর মধ্যে',110,200,120,200,FA.WHITE);
 }
 if(t2>.1){
  const top=1080-H2*rise(t2-.1,.45);
  g.save();g.beginPath();g.rect(964,top,956,H2+2);g.clip();
  FA.fill(g,FA.WHITE,964,top,956,H2+2);
  under(g,'৯.২ কোটি',1056,top+52,620,600,FA.TEAL,87);
  under(g,'হারাতে পারে',1056,top+272,420,300,FA.TEAL);
  g.restore();
 }
 if(e1>0&&e1<.98){}else if(e1>0){FA.text(g,WEF,96,1040,28,500,FA.TEAL);acredit(g,FA.TEAL)}
 else{FA.text(g,WEF,96,1040,28,400,FA.DIM);acredit(g,FA.DIM)}
}});

/* ---- ten thousand factories: one tile each, in 100 blocks of 10 x 10; five whole blocks turn gold ---- */
shot({id:'5e',from:['p05s17'],to:['p05s19',1],draw(g,s){FA.ensure();
 const P=8.2,T=6.6,B=9*P+T,G=10,X=924,Y=72,OFF=mix(FA.MID,FA.WHITE,.38);
 const sweep=s.since('p05s19',.5);
 FA.fill(g,FA.TEAL);
 let n=0,lit=0;
 for(let br=0;br<10;br++)for(let bc=0;bc<10;bc++){
  const gold=br==9&&bc<5,on=gold&&sweep>bc*.11;
  const e=rise(s.t+.2-(br+bc)*.018,.25),x=X+bc*(B+G),y=Y+br*(B+G);
  for(let r=0;r<10;r++)for(let c=0;c<10;c++){
   n++;if(gold)lit++;
   if(e<=0)continue;
   g.fillStyle=on?FA.GOLD:OFF;g.fillRect(x+c*P+T*(1-e)/2,y+r*P+T*(1-e)/2,T*e,T*e);
  }
 }
 assertCount(n,10000,'5e factories');assertCount(lit,500,'5e five per cent');
 big(g,s.t,s.cue('p05s17',.1),'১০,০০০',110,250,640,600,FA.WHITE,87);
 FA.line(g,s.t,s.cue('p05s17',.55),'কারখানা',110,378,112,300,FA.WHITE);
 FA.line(g,s.t,s.cue('p05s18',.1),'নতুন একটাও হলো না',110,474,70,200,FA.WHITE);
 FA.line(g,s.t,s.cue('p05s19',.02),'বছরে মাত্র ৫% আধুনিক',110,608,70,300,FA.WHITE);
 big(g,s.t,s.cue('p05s19',.5),'৫০০',110,866,420,600,FA.GOLD,87);
 FA.line(g,s.t,s.cue('p05s19',.7),'কারখানায় কাজ, প্রতি বছর',110,966,62,300,FA.WHITE);
 FA.text(g,'কাল্পনিক উদাহরণ',110,1040,28,500,FA.DIM);
 acredit(g,FA.DIM);
}});

/* ---- Greater Dhaka: 1.74, 3.66, 5 crore. column heights are the data ---- */
shot({id:'6b',from:['p06s03'],to:['p06s05',1],draw(g,s){FA.ensure();
 const U=720/5;
 /* value, block, type, year, number, year cue, number cue */
 const COL=[[1.74,FA.WHITE,FA.WHITE,'২০০০','১.৭৪ কোটি',s.since('p06s03',.1),s.since('p06s03',.66)],
  [3.66,FA.MID,FA.WHITE,'এখন','৩.৬৬ কোটি',s.since('p06s04',0),s.since('p06s04',.2)],
  [5,FA.GOLD,FA.GOLD,'২০৫০-এ হতে পারে','৫ কোটি+',s.since('p06s05',0),s.since('p06s05',.62)]];
 FA.fill(g,FA.TEAL);
 /* the three places wait as dashed outlines, exact heights, one after another */
 g.save();g.lineWidth=3;g.setLineDash([16,12]);
 COL.forEach(([v],i)=>{const e=rise(s.t-.25-i*.3,.5);if(e<=0)return;g.strokeStyle=mix(FA.TEAL,FA.MID,e);g.strokeRect(i*640+14,1080-U*v,612,U*v+8)});
 g.restore();
 COL.forEach(([v,col,ink,year,num,ty,tn],i)=>{
  const h=U*v,x=i*640,top=1080-h,e=rise(tn,.5);
  if(e>0)FA.fill(g,col,x+(i?4:0),1080-h*e,640-(i?4:0)-(i<2?4:0),h*e+2);
  FA.line(g,ty,0,year,x+320,top-(i==2?224:230),i==2?70:104,i==2?300:200,ink,100,'center');
  centred(g,tn,0,num,x+320,top-48,i==2?500:550,600,ink,87);
 });
 FA.line(g,s.t+.2,0,'বৃহত্তর ঢাকার',96,200,94,200,FA.WHITE);
 FA.line(g,s.t+.1,0,'মানুষ',96,336,128,600,FA.WHITE);
 const on=(i)=>COL[i][6]>.04;
 FA.text(g,'সূত্র: জাতিসংঘ, UN DESA ২০২৫',96,1040,28,500,on(0)?FA.TEAL:FA.DIM);
 acredit(g,on(2)?FA.TEAL:FA.DIM);
}});

/* ---- but careful ---- */
shot({id:'6s',from:['p06s12'],to:['p06s12',1],draw(g,s){FA.ensure();
 const z=1+.025*s.u;
 FA.fill(g,FA.GOLD);
 g.save();g.translate(960,560);g.scale(z,z);g.translate(-960,-560);
 centred(g,s.t+.35,0,'তবে',960,330,520,200,FA.TEAL);
 centred(g,s.t+.25,0,'সাবধান',960,800,1500,600,FA.TEAL,87);
 g.restore();
 acredit(g,FA.TEAL);
}});
})();
