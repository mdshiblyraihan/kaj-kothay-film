'use strict';
/* Film A cards for parts 7-8. */
(()=>{
const T=FA.TEAL,WH=FA.WHITE,GO=FA.GOLD,MD=FA.MID;
const slide=(t,d=.5)=>FA.out(clamp(t/d));
const CR='© মোঃ শিবলী রায়হান';

/* ---------- 7k: the deepest question ---------- */
shot({id:'7k',from:['p07s01'],to:['p07s01',1],draw(g,s){
 FA.fill(g,WH);
 FA.fill(g,GO,1190,0,730,1080*slide(s.t-.1,.5));       // one deep gold drop beside the words
 FA.line(g,s.t,-.3,'এখানেই সবচেয়ে',110,205,130,200,T);
 big(g,s.t,.05,'গভীর',110,665,860,600,T,87);
 FA.line(g,s.t,.25,'প্রশ্নটা',110,970,250,600,T,87);
 acredit(g,T);
}});

/* ---------- 7m: output three times, wages 2 crore -> 90 lakh ---------- */
const BASE=958,UNIT=200,PAY=600;
shot({id:'7m',from:['p07s06'],to:['p07s08',1],draw(g,s){
 FA.fill(g,T);
 const g3=FA.io(clamp((s.t-.3)/.6)),fall=FA.io(clamp(s.since('p07s07',.55)/.6)),end=s.since('p07s08');
 const oh=UNIT*(1+2*g3),ph=PAY*(1-fall*(1-90/200));
 assert(Math.abs(UNIT*3/UNIT-3)<1e-9&&Math.abs(PAY*90/200/PAY-.45)<1e-9,'7m proportions');
 // output, white
 FA.fill(g,WH,96,BASE-oh,720,oh+2);
 for(let i=1;i<3;i++)if(oh>i*UNIT+4)FA.fill(g,T,96,BASE-i*UNIT-4,720,8);
 // wage bill, gold; what is gone stays outlined
 FA.fill(g,GO,1104,BASE-ph,720,ph+2);
 if(fall>0){g.save();g.strokeStyle=GO;g.lineWidth=6;g.setLineDash([26,18]);g.strokeRect(1107,BASE-PAY+3,714,PAY-ph-3);g.restore()}
 const k=s.since('p07s06',.15);
 if(k>0)big(g,k,0,'৩ গুণ',150,BASE-42,380,600,T,87);
 const before=s.since('p07s07',.55)<.3;
 g.save();g.beginPath();g.rect(1104,BASE-ph,720,ph);g.clip();
 const w=FA.wide(g,before?'২ কোটি':'৯০ লাখ',600,600,87);
 FA.text(g,before?'২ কোটি':'৯০ লাখ',1164+w.off,BASE-44,w.size,600,T,87);
 g.restore();
 if(end<0){
  FA.line(g,s.t,.05,'উৎপাদন',96,238,140,200,WH);
  FA.line(g,s.t,.2,'মোট বেতন',1104,238,140,200,WH);
 }else{
  FA.line(g,end,0,'পণ্য বাড়ল',96,238,140,600,WH,87);
  FA.line(g,s.since('p07s08',.45),0,'টাকা কমল',1104,238,140,600,GO,87);
 }
 FA.text(g,'কাল্পনিক উদাহরণ',96,1038,28,500,FA.DIM);
 acredit(g,FA.DIM);
}});

/* ---------- 7n: people decide ---------- */
shot({id:'7n',from:['p07s16'],to:['p07s16',1],draw(g,s){
 FA.fill(g,GO);
 FA.line(g,s.t,-.15,'ঠিক করে',110,230,170,200,T);
 big(g,s.t,s.cue('p07s16',.45)-.15,'মানুষ',110,725,1700,600,T,125);
 acredit(g,T);
}});

/* ---------- 7p: four levers ---------- */
function icon(g,k,x,y,col,bg){
 g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineCap='butt';g.lineJoin='miter';
 if(k===0){                                      // wages: stacks of coins
  [[-140,3],[-20,5],[100,7]].forEach(([cx,n])=>{for(let i=0;i<n;i++){const cy=130-i*40;g.fillRect(cx-50,cy-30,100,30)}});
 }
 if(k===1){                                      // tax: per cent
  g.lineWidth=46;g.beginPath();g.moveTo(-105,150);g.lineTo(105,-150);g.stroke();
  g.lineWidth=40;for(const[a,b]of[[-85,-90],[85,90]]){g.beginPath();g.arc(a,b,52,0,TAU);g.stroke()}
 }
 if(k===2){                                      // training: mortarboard
  g.beginPath();g.moveTo(0,-140);g.lineTo(175,-60);g.lineTo(0,20);g.lineTo(-175,-60);g.closePath();g.fill();
  g.beginPath();g.moveTo(-100,4);g.lineTo(0,50);g.lineTo(100,4);g.lineTo(100,100);g.quadraticCurveTo(0,170,-100,100);g.closePath();g.fill();
  g.fillRect(147,-60,16,150);g.fillRect(135,88,40,62);
 }
 if(k===3){                                      // policy: the government house
  g.beginPath();g.moveTo(0,-155);g.lineTo(175,-60);g.lineTo(-175,-60);g.closePath();g.fill();
  for(const cx of[-125,-42,42,125])g.fillRect(cx-22,-36,44,138);
  g.fillRect(-165,116,330,24);g.fillRect(-180,150,360,26);
 }
 g.restore();
}
const LEVERS=[['মজুরি',0,MD,WH],['কর',.18,WH,T],['প্রশিক্ষণ',.33,GO,T],['নীতি',.72,'#0c5a5f',WH]];
shot({id:'7p',from:['p07s17'],to:['p07s17',1],draw(g,s){
 const part=LEVERS.map(([,f],k)=>k?FA.io(clamp((s.since('p07s17',f)+.1)/.45)):1),sum=part.reduce((a,b)=>a+b,0);
 let x=0;
 LEVERS.forEach(([word,f,bg,fg],k)=>{
  const w=1920*part[k]/sum;if(w<=0)return;
  const cx=x+Math.max(w,480)/2;
  g.save();g.beginPath();g.rect(x,0,w+1,1080);g.clip();
  FA.fill(g,bg,x,0,w+1,1080);
  icon(g,k,cx,420,fg,bg);
  const q=FA.wide(g,word,100,600,87),size=Math.min(150,q.size*3.5);
  FA.text(g,word,cx,890,size,600,fg,87,'center');
  if(k===3){FA.text(g,'সরকারের',cx,710,64,200,fg,100,'center');acredit(g,WH)}
  g.restore();x+=w;
 });
}});

/* ---------- 8k: 140 tiles, one tile = one lakh ---------- */
const GX=746,GY=165,TS=66,TP=76;
shot({id:'8k',from:['p08s02'],to:['p08s04',1],draw(g,s){
 FA.fill(g,T);
 const gap=s.since('p08s04'),jobs=s.since('p08s03',.4),turn=FA.io(clamp(gap/.35));
 let gold=0,n=0;
 for(let i=0;i<140;i++){
  const col=i%14,row=i/14|0;n++;
  const u=slide(s.t-.05-(col*.07+row*.03),.4);if(u<=0)continue;
  const job=i<87,fl=job?slide(jobs-(col*.03+row*.09),.3):0;
  if(job)gold++;
  const late=job?0:slide(gap-(col*.02+(row-6)*.06),.4),pop=(fl>0&&fl<1?Math.sin(fl*Math.PI)*8:0)+Math.sin(late*Math.PI)*9,z=TS*u+pop;
  const c=job?mix(mix(WH,GO,fl>.4?1:0),MD,turn):mix(WH,GO,turn);      // on the gap the missing 53 light up
  FA.fill(g,c,GX+col*TP+(TS-z)/2,GY+row*TP+(TS-z)/2,z,z);
 }
 assertCount(n,140,'8k tiles');
 const line=(t,str,y,w,wt,col,st=87)=>{const q=FA.wide(g,str,w,wt,st);FA.line(g,t,0,str,96+q.off,y,q.size,wt,col,st)};
 if(gap<0){
  FA.line(g,s.t,.1,'১০ বছরে',96,182,100,200,WH);
  const t=s.since('p08s02',.45);
  FA.line(g,t,0,'১ কোটি',96,398,190,600,WH,75);
  FA.line(g,t,.15,'৪০ লাখ',96,572,190,600,WH,75);
  FA.line(g,s.since('p08s02',.8),0,'তরুণ কাজের বাজারে',96,660,60,300,WH,87);
  if(s.since('p08s03')>0){
   FA.line(g,s.since('p08s03'),.05,'নতুন কাজ',96,766,84,200,WH);
   line(s.since('p08s03',.4),'৮৭ লাখ',966,520,600,GO,75);
  }
 }else{
  FA.line(g,gap,0,'ফারাক',96,420,210,200,WH);
  line(s.since('p08s04',.2),'৫৩ লাখ',690,590,600,GO,75);
 }
 FA.text(g,'১ টাইল = ১ লাখ',1800,100,28,500,FA.DIM,100,'right');
 if(jobs<0||jobs>.6)FA.text(g,'সূত্র: বিশ্বব্যাংক, মার্চ ২০২৬',96,1038,28,400,FA.DIM);   // not under the rising number
 acredit(g,FA.DIM);
}});

/* ---------- 8c: one more number ---------- */
shot({id:'8c',from:['p08s05'],to:['p08s05',1],draw(g,s){
 FA.fill(g,GO);
 FA.line(g,s.t,-.2,'আরও কষ্টের',110,310,180,200,T);
 big(g,s.t,s.cue('p08s05',.3)-.2,'একটা সংখ্যা',110,805,1700,600,T,75);
 acredit(g,T);
}});

/* ---------- 8m: under 4% of all, 13.5% of graduates ---------- */
const PCT=52,FLOOR=962;
shot({id:'8m',from:['p08s06'],to:['p08s07',1],draw(g,s){
 FA.fill(g,WH);
 const a=slide(s.t-.05,.5),b=slide(s.since('p08s07',.1),.6),h4=4*PCT,h13=13.5*PCT,t7=s.since('p08s07');
 FA.fill(g,T,96,FLOOR-h4*a,768,h4*a);
 FA.fill(g,GO,1056,FLOOR-h13*b,768,h13*b);
 FA.fill(g,T,96,FLOOR,1728,6);
 FA.line(g,s.t,.05,'দেশে মোট বেকারত্ব',96,510,104,200,T);
 const k=s.since('p08s06',.68);if(k>0){const q=FA.wide(g,'৪%-এর নিচে',768,600,87);FA.line(g,k,0,'৪%-এর নিচে',96+q.off,706,q.size,600,T,87)}
 if(t7<0){                                        // the survey, while the first figure is spoken
  FA.line(g,s.t,.2,'পরিসংখ্যান ব্যুরোর',1056,510,104,200,T);
  const q=FA.wide(g,'২০২৪',430,600,87);FA.line(g,s.t,.35,'২০২৪',1056+q.off,706,q.size,600,T,87);
  FA.line(g,s.t,.5,'সালের জরিপ',1056,870,104,200,T);
 }else FA.line(g,t7,0,'স্নাতকদের মধ্যে',1056,200,104,200,T);
 if(b>0){g.save();g.beginPath();g.rect(1056,FLOOR-h13*b,768,h13*b);g.clip();const q=FA.wide(g,'১৩.৫%',660,600,75);FA.text(g,'১৩.৫%',1110+q.off,FLOOR-h13*b+330,q.size,600,T,75);g.restore()}
 FA.text(g,'সূত্র: বাংলাদেশ পরিসংখ্যান ব্যুরো, ২০২৪',96,1038,28,400,T);
 acredit(g,T);
}});
})();
