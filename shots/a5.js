'use strict';
/* Film A cards for parts 9-11. */
(()=>{
const corner=(g,col,y=1038)=>acredit2(g,col,y);
const acredit2=(g,col,y)=>FA.text(g,'© মোঃ শিবলী রায়হান',1824,y,26,400,col,100,'right');
const src=(g,str,col)=>FA.text(g,'সূত্র: '+str,96,1038,28,400,col);
// one line that rises on its cue, sized so that its ink is at most w wide
const fitLine=(g,t,str,x,base,size,wt,col,w,al='left')=>{const m=FA.ink(g,str,size,wt,100),k=Math.min(1,w/(m.r-m.l));FA.line(g,t,0,str,x,base,size*k,wt,col,100,al)};

/* ---------- 9: 44 countries, then gold fills exactly 55% of the width ---------- */
shot({id:'9g',from:['p09s02'],to:['p09s03',1],draw(g,s){FA.ensure();
 const k=s.since('p09s03');
 FA.fill(g,FA.TEAL);
 if(k<0){
  FA.line(g,s.t,-.1,'ডেলয়েটের জরিপ',110,240,120,200,FA.WHITE);
  big(g,s.t,.05,'৪৪',110,760,660,600,FA.WHITE,100);
  FA.line(g,s.t,.2,'টা দেশের তরুণ',110,940,130,500,FA.GOLD);
  let n=0;for(let i=0;i<44;i++){const c=i%4,r=i/4|0,e=FA.out(clamp((s.t-.1-i*.022)/.3));n++;if(e>0)FA.fill(g,FA.MID,1470+c*88+38*(1-e),96+r*80+33*(1-e),76*e,66*e)}
  assertCount(n,44,'9g countries');
  corner(g,FA.DIM);return;
 }
 const W55=1920*55/100;                                   // exactly 55% of the frame
 const e=FA.out(clamp((k+.08)/.5));
 g.save();g.beginPath();g.rect(0,0,W55*e,1080);g.clip();
 FA.fill(g,FA.GOLD,0,0,W55,1080);
 FA.line(g,k,0,'জেন জি-র',110,230,130,200,FA.TEAL);
 big(g,k,.05,'৫৫%',110,640,830,600,FA.TEAL,87);
 fitLine(g,s.since('p09s03',.62),'বড় সিদ্ধান্ত',110,800,124,500,FA.TEAL,840);
 fitLine(g,s.since('p09s03',.74),'পিছিয়ে দিয়েছেন',110,945,124,500,FA.TEAL,840);
 src(g,'Deloitte ২০২৬, ৪৪ দেশ',FA.TEAL);
 g.restore();
 FA.line(g,s.since('p09s03',.12),0,'টাকার',1150,520,200,200,FA.WHITE);
 FA.line(g,s.since('p09s03',.2),0,'চিন্তায়',1150,760,200,600,FA.WHITE);
 corner(g,FA.DIM);
}});

/* ---------- 9: fear | hope ---------- */
shot({id:'9h',from:['p09s12'],to:['p09s13',1],draw(g,s){FA.ensure();
 const k=s.since('p09s13'),u=FA.io(clamp((k+.05)/.45)),lx=960-480*u,rx=1920-960*u;
 FA.fill(g,FA.TEAL);
 const M=FA.ink(g,'আশাও',330,600,87),size=330*Math.min(1,760/(M.r-M.l));   // both words: the same letter height
 FA.line(g,s.t,-.12,'ভয়',lx,620,size,600,FA.WHITE,87,'center');
 FA.line(g,s.t,.05,'আছে',lx,860,190,200,FA.WHITE,100,'center');
 src(g,'Deloitte ২০২৬, ৪৪ দেশ',FA.DIM);corner(g,FA.DIM);
 if(u>0){g.save();g.beginPath();g.rect(rx,0,960,1080);g.clip();FA.fill(g,FA.GOLD,rx,0,960,1080);
  FA.line(g,k,0,'আশাও',rx+480,620,size,600,FA.TEAL,87,'center');
  FA.line(g,k,.12,'আছে',rx+480,860,190,200,FA.TEAL,100,'center');corner(g,FA.TEAL);g.restore()}
}});

/* ---------- 10: three things ---------- */
shot({id:'10g',from:['p10s02'],to:['p10s02',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.WHITE);
 big(g,s.t,-.15,'৩টা',110,640,780,600,FA.TEAL,87);
 FA.line(g,s.t,.02,'কথা',110,920,280,200,FA.TEAL);
 [FA.GOLD,FA.MID,FA.TEAL].forEach((c,i)=>{const e=FA.out(clamp((s.t-.02-i*.16)/.4));if(e<=0)return;const y=130+i*290+(1-e)*120,n='১২৩'[i];
  g.save();g.beginPath();g.rect(1420,y,300*e,240);g.clip();FA.fill(g,c,1420,y,300,240);
  const M=FA.ink(g,n,190,600,100);FA.text(g,n,1570-(M.l+M.r)/2,y+120+(M.a-M.d)/2,190,600,i?FA.WHITE:FA.TEAL);g.restore()});
 corner(g,FA.TEAL);
}});

/* one full-bleed numeral */
function numeral(g,s,n,word,bg,fg,cx,wx,al){
 FA.ensure();FA.fill(g,bg);
 const m=FA.ink(g,n,400,600,100),size=400*780/(m.a+m.d),M=FA.ink(g,n,size,600,100),e=FA.out(clamp((s.t+.1)/.4));
 g.save();g.translate(cx,540+(1-e)*260);const z=1+.025*out(s.t/1.3);g.scale(z,z);
 FA.text(g,n,-(M.l+M.r)/2,(M.a-M.d)/2,size,600,fg);g.restore();
 FA.line(g,s.t,.02,word,wx,250,170,200,fg,100,al);
 corner(g,fg);
}
shot({id:'10h',from:['p10s03'],to:['p10s03',1],draw(g,s){numeral(g,s,'১','এক',FA.GOLD,FA.TEAL,1150,110,'left')}});
shot({id:'10i',from:['p10s07'],to:['p10s07',1],draw(g,s){numeral(g,s,'২','দুই',FA.WHITE,FA.TEAL,760,1810,'right')}});
shot({id:'10j',from:['p10s11'],to:['p10s11',1],draw(g,s){numeral(g,s,'৩','তিন',FA.TEAL,FA.GOLD,1130,110,'left')}});

/* ---------- 10: five needs, each on its word ---------- */
shot({id:'10k',from:['p10s05'],to:['p10s05',1],draw(g,s){FA.ensure();
 const BG=[FA.GOLD,FA.MID,FA.WHITE,'#0c5a5f',FA.GOLD],FG=[FA.TEAL,FA.WHITE,FA.TEAL,FA.GOLD,FA.TEAL];
 // the first fills the frame; each new word pushes a panel in from the right and the others narrow
 const W_=ICONS10.map(([,f],i)=>i?FA.io(clamp((s.since('p10s05',f)+.04)/.4)):1),sum=W_.reduce((a,b)=>a+b,0);
 let x=0,last=0;
 ICONS10.forEach(([word,,,draw],i)=>{
  const w=1920*W_[i]/sum;if(w<=0)return;last=i;
  const t=i?s.since('p10s05',ICONS10[i][1]):s.t+.3,e=FA.out(clamp(t/.42)),cx=x+w/2;
  g.save();g.beginPath();g.rect(x,0,w+1,1080);g.clip();FA.fill(g,BG[i],x,0,w+1,1080);
  g.save();g.translate(cx,450+(1-e)*240);g.scale(.74,.74);g.fillStyle=g.strokeStyle=FG[i];draw(g);g.restore();
  fitLine(g,t-.02,word,cx,830,96,600,FG[i],310,'center');
  corner(g,FG[i]===FA.GOLD?FA.WHITE:FG[i]);   // each panel carries the credit in its own colour
  g.restore();x+=w;
 });
}});

/* ---------- 10: 13 lakh new jobs, 13 blocks ---------- */
shot({id:'10n',from:['p10s06'],to:['p10s06',.6],draw(g,s){FA.ensure();
 FA.fill(g,FA.TEAL);
 FA.line(g,s.t,0,'আন্তর্জাতিক শক্তি সংস্থার হিসাবে',110,170,84,200,FA.WHITE);
 FA.line(g,s.since('p10s06',.17),0,'শুধু ২০২৫ সালে, জ্বালানি খাতে',110,300,100,500,FA.WHITE);
 big(g,s.since('p10s06',.36),0,'+১৩ লাখ',110,665,1180,600,FA.GOLD,87);
 FA.line(g,s.since('p10s06',.5),0,'নতুন কাজ',110,828,130,200,FA.WHITE);
 // the empty boxes arrive one after another until the number is said, then fill
 const gap=(s.cue('p10s06',.36)-.55)/13;
 let n=0;for(let i=0;i<13;i++){const x=110+i*131,a=FA.out(clamp((s.t-.15-i*gap)/.35)),b=FA.out(clamp((s.since('p10s06',.38)-i*.13)/.3));n++;
  if(a<=0)continue;g.strokeStyle=FA.MID;g.lineWidth=5;g.strokeRect(x+2.5,892.5+(1-a)*40,103,75);
  if(b>0)FA.fill(g,FA.GOLD,x,890+80*(1-b),108,80*b)}
 assertCount(n,13,'10n lakh blocks');
 FA.text(g,'১ ঘর = ১ লাখ',1824,96,28,500,FA.DIM,100,'right');
 src(g,'IEA ২০২৬',FA.DIM);corner(g,FA.DIM);
}});

/* ---------- 11: the word that changes its shape (film A) ---------- */
shot({id:'11g',from:['p11s08'],to:['p11s08',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.GOLD);
 FA.line(g,s.t,-.1,'বদলে যাচ্ছে',110,360,140,200,FA.TEAL);
 const u=FA.io(clamp((s.t-.05)/.24)),v=FA.io(clamp((s.t-.29)/.23));
 const pct=lerp(lerp(75,125,u),100,v),wt=Math.round(lerp(lerp(600,200,u),600,v)),w=lerp(1150,1700,u),m=FA.ink(g,'কাজের ধরন',400,600,100),size=400*1700/(m.r-m.l);
 FA.rise(g,clamp((s.t+.06)/.28),735,size,()=>FA.stretchWord(g,'কাজের ধরন',110,735,w,pct,wt,FA.TEAL));
 corner(g,FA.TEAL);
}});

/* ---------- 11: film A's staircase, the first step comes back ---------- */
shot({id:'11h',from:['p11s10'],to:['p11s10',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.TEAL);FA.upperSteps(g);
 const a=FA.STEPS[0],e=FA.out(clamp((s.t+.04)/.45));
 if(e<1)FA.fill(g,FA.GOLD,a.x,1080-(1080-a.y)*e,a.w,(1080-a.y)*e);else FA.stepOne(g);
 const u=FA.io(clamp((s.t-.5)/.65));
 FA.student(g,lerp(190,480,u),lerp(1052,a.y+1,u)-Math.sin(u*Math.PI)*110,330,FA.WHITE);
 FA.line(g,s.t,-.05,'আজ শুধু',110,196,128,200,FA.WHITE);
 big(g,s.since('p11s10',.2),0,'পরের ধাপটা',110,440,900,600,FA.GOLD,87);
 corner(g,FA.WHITE,96);
}});
})();
