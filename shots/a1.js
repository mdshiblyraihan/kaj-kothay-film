'use strict';
/* Film A cards for the opening: flat blocks and giant type. */
const A_SRC='সূত্র: আন্তর্জাতিক শ্রম সংস্থা (ILO), জানুয়ারি ২০২৬';
const pw=(x,...p)=>{for(let i=1;i<p.length;i++)if(x<=p[i][0]){const[a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*(x-a)/(c-a)}return p[p.length-1][1]};
const acredit=(g,col)=>FA.text(g,'© মোঃ শিবলী রায়হান',1824,1038,26,400,col,100,'right');
// a word whose ink is exactly w wide
const big=(g,t,at,str,x,base,w,wt,col,st)=>{const q=FA.wide(g,str,w,wt,st);FA.line(g,t,at,str,x+q.off,base,q.size,wt,col,st)};

shot({id:'1a',from:['p01s01'],to:['p01s01',1],draw(g,s){FA.ensure();
 g.save();const z=1+.02*inout(s.u);g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 FA.births(g,pw(s.t,[0,2.4],[.9,2.85],[2.7,3.15],[3.3,3.6],[4.3,4.9],[9,4.99]));g.restore();
}});

shot({id:'1b',from:['p01s02'],to:['p01s03',1],draw(g,s){FA.ensure();
 const at=[-9,-.05,s.since('p01s03',0)-0],C=[[FA.TEAL,FA.WHITE,'আজ',FA.WHITE],[FA.GOLD,FA.TEAL,'কাল',FA.TEAL],[FA.WHITE,FA.TEAL,'পরশু',FA.TEAL]];
 FA.fill(g,FA.TEAL);
 C.forEach(([bg,fg,w],k)=>{const t=k==2?at[2]:k?s.t:9,u=FA.out(clamp(t/.42));if(t<=0)return;
  const x=k*640,h=1080*u;g.save();g.beginPath();g.rect(x,1080-h,640,h);g.clip();FA.fill(g,bg,x,0,640,1080);
  let n=0;for(let i=0;i<360;i++){const c=i%20,r=i/20|0,a=clamp((t-.1-(c*.012+(17-r)*.02))/.28),e=FA.out(a);n++;if(e<=0)continue;
   FA.dot(g,x+76+c*25.6,130+r*29.5+(1-e)*60+Math.sin(s.t*2+i)*1.2,25*e,fg,(hash(i+k*400)-.5)*.5)}
  assertCount(n,360,'1b');
  FA.line(g,t,.1,w,x+64,880,230,k==2?600:k?500:300,fg,100);
  FA.line(g,t,.2,'৩,৬০,০০০ শিশু',x+68,972,62,400,fg,100);g.restore()});
 FA.text(g,'১ জন = ১,০০০ শিশু',68,1038,28,400,FA.DIM);
 acredit(g,at[2]>.3?FA.TEAL:FA.DIM);
}});

shot({id:'1c',from:['p01s04'],to:['p01s04',1],draw(g,s){FA.ensure();
 const u=pw(s.t,[0,.12],[.62,.5],[1.3,.85],[2.2,1],[9,1]),z=1.01+.03*s.u;
 FA.fill(g,FA.WHITE);g.save();g.translate(960,1010);g.scale(z,z);g.translate(-960,-1010);FA.robot(g,u);g.restore();
 FA.line(g,s.t,.02,'কারখানায়',96,210,118,300,FA.TEAL,87);
 FA.text(g,'© মোঃ শিবলী রায়হান',1824,1056,26,400,FA.DIM,100,'right');
}});

shot({id:'1e',from:['p01s06'],to:['p01s06',1],draw(g,s){FA.ensure();
 FA.crowdScene(g,5.62+s.t*.56);
 FA.text(g,'© মোঃ শিবলী রায়হান',1824,96,26,400,FA.DIM,100,'right');
}});

shot({id:'1h',from:['p01s10'],to:['p01s10',1],draw(g,s){FA.ensure();
 const t2=s.since('p01s10',.48),u=FA.out(clamp(t2/.4));
 FA.fill(g,FA.WHITE);
 const half=(x,a,b,fg,t,cut)=>{const k=FA.io(clamp((t-cut)/.32));big(g,t,.05,a,x+100,560,740,600,mix(fg,x?FA.TEAL:FA.WHITE,.5*k),87);FA.line(g,t,.35,b,x+100,880,170,300,fg,100);
  if(k>0)FA.fill(g,FA.GOLD,x+64,462,812*k,22)};
 half(0,'সান্ত্বনা','দেব না',FA.TEAL,s.t+.05,.6);
 if(t2>0){g.save();g.beginPath();g.rect(960,1080*(1-u),960,1080);g.clip();FA.fill(g,FA.TEAL,960,0,960,1080);half(960,'আতঙ্ক','ছড়াব না',FA.WHITE,t2,.6);g.restore()}
 acredit(g,t2>.35?FA.DIM:FA.TEAL);
}});

shot({id:'1i',from:['p01s11'],to:['p01s11',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.GOLD);
 const H_=[.34,.52,.41,.66,.48,.78,.6,.9,.7,1,.82,.62];
 H_.forEach((h,i)=>{const e=FA.out(clamp((s.t-.05-i*.045)/.6)),y=330*h*e;FA.fill(g,i==9?FA.WHITE:FA.TEAL,i*160+(i?8:0),1080-y,160-(i?8:0),y+2)});
 FA.line(g,s.t,.08,'শুধু দেখব',110,226,150,200,FA.TEAL);
 big(g,s.t,s.cue('p01s11',.36),'তথ্য কী বলছে',110,560,1600,600,FA.TEAL,87);
 FA.text(g,'© মোঃ শিবলী রায়হান',1824,96,26,400,FA.TEAL,100,'right');
}});

shot({id:'2n',from:['p02s01'],to:['p02s01',1],draw(g,s){FA.ensure();
 FA.fill(g,FA.WHITE);const e=FA.out(clamp((s.t+.1)/1.1));
 g.fillStyle=FA.GOLD;g.beginPath();g.arc(1440,1080-e*690,330+10*Math.sin(s.t*2),0,TAU);g.fill();
 FA.fill(g,FA.TEAL,0,900,1920,180);
 FA.line(g,s.t,.05,'প্রথমে একটা',110,300,150,200,FA.TEAL);
 big(g,s.t,s.cue('p02s01',.42)-.1,'ভালো খবর',110,680,1240,600,FA.TEAL,87);
 acredit(g,FA.DIM);
}});

/* 18.6 crore counted as jobless against 40.8 crore who want work: block heights are the data */
shot({id:'2c',from:['p02s06'],to:['p02s06',1],draw(g,s){FA.ensure();
 const h1=1080*186/408,t2=s.since('p02s06',.24),e1=FA.out(clamp((s.t+.12)/.5)),e2=FA.io(clamp(t2/.9));
 FA.fill(g,FA.TEAL);
 g.save();g.beginPath();g.rect(0,0,960,1080-h1*e1+3);g.clip();
 FA.CROWD.forEach(([x,h,who,q],i)=>{const u=FA.back(clamp((s.t-.1-i*.06)/.5));if(u>0)FA.person(g,x-890+Math.sin(s.t*1.7+i),1080-h1+2-(q.back?8:0)+(1-u)*(h+40),h*1.0,who,q.back?FA.DIM:FA.WHITE,q)});
 g.restore();
 FA.fill(g,FA.WHITE,0,1080-h1*e1,960,h1*e1);
 FA.line(g,s.t,.1,'শুধু বেকার ধরলে',96,190,104,200,FA.WHITE);
 big(g,s.t,.2,'১৮.৬ কোটি',96,880,768,600,FA.TEAL,75);
 FA.text(g,A_SRC,96,1038,28,400,FA.TEAL);
 if(e2>0){const y=1080*(1-e2);g.save();g.beginPath();g.rect(960,y,960,1080);g.clip();FA.fill(g,FA.GOLD,960,y,960,1080);
  FA.line(g,s.since('p02s06',.38),0,'কাজ চান, কাজ নেই',1050,190,104,200,FA.TEAL);
  const k=s.since('p02s06',.7);big(g,k,0,'৪০.৮',1050,690,774,600,FA.TEAL,87);FA.line(g,k,.15,'কোটি মানুষ',1050,890,160,500,FA.TEAL,87);
  acredit(g,FA.TEAL);g.restore()}
}});
