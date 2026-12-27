'use strict';
/* Part 1. Built: 1a births, 1e question, 1g title. To add: 1b, 1c, 1d, 1f. */

/* ---------- 1a: the crowd and the number ---------- */
// each glyph placed by hand so commas are big and digits keep a lane of crowd between them
function births_digits(g,col,stroke){
 const SY=1.2,BASE=700;setFont(g,400,600,'semi-expanded');
 const chars=[...'৩,৬০,০০০'];
 const ws=chars.map(c=>{setFont(g,c==','?600:400,600,'semi-expanded');return g.measureText(c).width});
 const gap=30,total=ws.reduce((a,b)=>a+b,0)+gap*(chars.length-1),k=1780/total;
 g.save();g.translate(70,BASE);g.scale(k,k*SY);g.textBaseline='alphabetic';g.lineJoin='round';g.fillStyle=g.strokeStyle=col;
 let x=0;chars.forEach((c,i)=>{const cm=c==',';setFont(g,cm?600:400,600,'semi-expanded');const y=cm?-12:0,w=stroke+(cm?10:0);
  if(w>0){g.lineWidth=w;g.strokeText(c,x,y)}g.fillText(c,x,y);x+=ws[i]+gap});
 g.restore();
}
/* the layout in screen pixels; 1b can reuse it as "one square of three" */
function births_layout(){
 const R=rng(11),lead=[['আজ পৃথিবীতে জন্ম নেবে প্রায়',80,300]],kid=[['শিশু',210,600,INK,'expanded']];
 const LX=104,LY=176,KX=1816,KY=972;
 const D=mask(x=>births_digits(x,'#000',9)),RIM=mask(x=>births_digits(x,'#000',62));
 const KD=mask(x=>{x.filter='blur(12px)';x.lineWidth=64;x.lineJoin='round';
  setFont(x,210,600,'expanded');x.textAlign='right';x.strokeText('শিশু',KX,KY);x.fillText('শিশু',KX,KY);
  x.lineWidth=46;setFont(x,28,400);x.strokeText('সূত্র: জাতিসংঘ, World Population Prospects 2024',KX,1038);x.strokeText('© মোঃ শিবলী রায়হান',1824,1038);
  x.textAlign='left';x.strokeText('সূত্র: জাতিসংঘ, World Population Prospects 2024',96,1038)});
 const lw=textWidth(lead);
 const noise=(x,k)=>Math.sin(x*.021+k)*.5+Math.sin(x*.0093+k*2.7)*.35+Math.sin(x*.057+k*5.1)*.15;
 // the lead line sits in an irregular lane that runs out of the left edge
 const inGap=(x,y)=>{const end=LX+lw+70+noise(y*3,4)*90;if(x>end+60)return false;
  const tail=x>LX+lw?(x-LX-lw)/130:0,mid=150+noise(x*.6,1)*12;
  const top=mid-78-noise(x,2)*34+tail*tail*50,bot=mid+78+noise(x,3)*34-tail*tail*50;
  return y>top+R.range(-9,9)&&y<bot+R.range(-9,9)&&x<end+R.range(-30,30)};
 const people=[];
 const add=(x,y,dark,child)=>{const toC=face(960-x,540-y);
  people.push({sx:x,sy:y,dir:toC+R.range(-.55,.55),v:R.int(16),col:dark?[0,0,1,1,2][R.int(5)]:[0,1,2,2,3,3,4][R.int(7)],size:child?.68:1,var:R.int(12)})};
 const blocked=(x,y,child)=>{for(const[ax,ay]of[[0,2],[0,-10],[0,-20],[-6,-12],[6,-12],[0,-29]]){const px=x+ax,py=y+ay*(child?.68:1);
   if(D(px,py)>60||KD(px,py)>R.range(30,120)||inGap(px,py))return true}return false};
 const field=(dx,dy,fn)=>{let row=0;for(let sy=-30;sy<H+60;sy+=dy,row++)for(let sx=-30+(row%2)*dx/2;sx<W+40;sx+=dx)fn(sx+R.range(-dx*.22,dx*.22),sy+R.range(-dy*.22,dy*.22))};
 field(20,18,(x,y)=>{const child=R()<.09,rim=RIM(x,y)>0,edge=Math.max(Math.abs(x-960)/960,Math.abs(y-540)/540);
  const lane=rim?0:Math.max(0,edge-.7)/.3*(Math.sin(Math.atan2(y-540,(x-960)*.6)*31)>.15?.75:.1);
  if(blocked(x,y,child)||(!rim&&R()<lane+.04))return;add(x,y,rim,child)});
 field(13,12,(x,y)=>{if(RIM(x,y)>0&&!blocked(x,y,false))add(x,y,true,false)});
 return{people,lead,kid,LX,LY,KX,KY};
}
shot({id:'1a',from:['p01s01'],to:['p01s01',1],draw(g,s){
 const L=s.once('layout',births_layout),cam=camera({k:22,sun:[1.15,.6]});
 const people=s.once('people',()=>L.people.map(p=>{const[x,y]=cam.toWorld(p.sx,p.sy);return{...p,x,y}}));
 const z=1.05-.05*inout(s.u);
 g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 const S=scene(cam);
 people.forEach((p,i)=>S.person({...p,dir:p.dir+sway(s.t,i,.22)}));
 // white figures laid over the shadows so the strokes stay solid
 const white=1;                                        // the number is readable from the first frame
 const glyphs=s.once('white',()=>{const c=mk(W,H);births_digits(c.getContext('2d'),'#ffffff',9);return c});
 S.render(g,{shadow:.17,under:g=>{if(white>0){g.globalAlpha=white;g.drawImage(glyphs,0,0,W,H);g.globalAlpha=1}}});
 text(g,L.lead,L.LX,L.LY,{in:s.since('p01s01')+.3});
 text(g,L.kid,L.KX,L.KY,{align:'right',in:s.since('p01s01',.74)});
 g.restore();
 source(g,'জাতিসংঘ, World Population Prospects 2024',{pill:true});credit(g,{pill:true});
}});

/* ---------- 1e: the question inside a ring of people ---------- */
function ring_layout(){
 const R=rng(5),rings=[];
 // superellipse bands around the clearing, outer ones walk
 for(let j=0;j<16;j++){
  const a=790+j*44,b=322+j*37,pow=2.6,path=[];
  for(let i=0;i<=240;i++){const t=i/240*TAU,c=Math.cos(t),s=Math.sin(t);path.push([960+a*Math.sign(c)*Math.pow(Math.abs(c),2/pow),545+b*Math.sign(s)*Math.pow(Math.abs(s),2/pow)])}
  if(b<330||a<0)continue;
  const n=Math.floor(pathLength(path)/(j<3?35:40));
  rings.push({j,path,n,walk:j>=3&&j%3!=2,sense:j%2?1:-1,people:[...Array(n)].map((_,i)=>({d:(i+R.range(.3,.7))/n,v:R.int(16),col:[0,0,1,1,2,3,4][R.int(7)],var:R.int(12),size:R()<.06?.7:1,off:R.range(-4,4),turn:R.range(-.25,.25)}))});
 }
 return rings;
}
shot({id:'1e',from:['p01s06'],to:['p01s06',1],draw(g,s){
 const cam=camera({k:34,sun:[1.25,.62]}),rings=s.once('rings',ring_layout);
 const z=1+.07*inout(s.u);
 g.save();g.translate(960,545);g.scale(z,z);g.translate(-960,-545);
 const S=scene(cam);
 const paths=s.once('paths',()=>rings.map(r=>r.path.map(p=>cam.toWorld(p[0],p[1]))));
 rings.forEach((r,j)=>{const path=paths[j],len=pathLength(path);
  r.people.forEach((p,i)=>{
   if(r.walk){const q=stroll(r.sense>0?path:path.slice().reverse(),s.t,.75,p.d*len,p.size);S.person({...p,x:q.x,y:q.y,dir:q.dir,s:q.s})}
   else{const q=pathAt(path,p.d*len),[sx,sy]=cam.p(q[0],q[1]),[x,y]=cam.toWorld(sx,sy+p.off);
    const[cx,cy]=cam.toWorld(960,545);S.person({...p,x,y,dir:face(cx-x,cy-y)+p.turn+sway(s.t,i,.12)})}
  })});
 S.render(g);g.restore();
 const lead=[['এত মানুষ',128,200]],a=[['কাজ করবে ',184,600]],b=[['কোথায়?',184,600,CORAL]];
 const wa=textWidth(a),x=960-(wa+textWidth(b))/2;
 text(g,lead,x+4,478,{in:s.since('p01s06',0)+.3});
 text(g,a,x,690,{in:s.since('p01s06',.36)});
 text(g,b,x+wa,690,{in:s.since('p01s06',.68)});
 credit(g,{pill:true});
}});

/* ---------- 1g: the empty chair (the owner's 29 s frame) ---------- */
const CHAIR_AT=[482,386];
function chairRing_layout(){
 const R=rng(7),inside=(x,y)=>Math.pow(Math.abs(x-995)/925,3.2)+Math.pow(Math.abs(y-572)/428,3.2),people=[];
 let row=0;
 for(let sy=-20;sy<H+90;sy+=36,row++)for(let sx=-40+(row%2)*22;sx<W+60;sx+=44){
  const x=sx+R.range(-10,10),y=sy+R.range(-8,8),q=inside(x,y);
  if(q<1+R.range(0,.14)&&!(q>.8&&R()<.03))continue;
  if(y>985&&y<1070&&x<560)continue;
  people.push({sx:x,sy:y,q,turn:R.range(-.22,.22),v:R.int(16),col:[0,0,1,1,2,3,4][R.int(7)],var:R.int(12),size:R()<.05?.7:1,late:R()});
 }
 return people;
}
shot({id:'1g',from:['p01s08'],to:['p01s11',1],tail:false,draw(g,s){
 const cam=camera({k:54,sun:[2.15,.92]}),[cx,cy]=cam.toWorld(...CHAIR_AT);
 const people=s.once('people',()=>chairRing_layout().map(p=>{const[x,y]=cam.toWorld(p.sx,p.sy);return{...p,x,y}}));
 const z=1+.03*inout(s.u);
 g.save();g.translate(...CHAIR_AT);g.scale(z,z);g.translate(-CHAIR_AT[0],-CHAIR_AT[1]);
 const S=scene(cam);
 chair(S,{x:cx,y:cy,scale:166/54});
 const step=s.cue('p01s10');
 people.forEach((p,i)=>{
  const dir=face(cx-p.x,cy-p.y)+p.turn+sway(s.t,i,.07);
  // the near edge on the chair's side steps closer
  if(p.q<1.35&&(p.sx<560||p.sy<200)&&p.late<.55){
   const d=Math.hypot(cx-p.x,cy-p.y),to=[p.x+(cx-p.x)/d*.85,p.y+(cy-p.y)/d*.85];
   const w=walk([[p.x,p.y],to],s.t,step+p.late*1.6,step+p.late*1.6+1.4,{startFace:dir,face:dir,size:p.size});
   S.person({...p,...w})}
  else S.person({...p,dir});
 });
 S.render(g,{shadow:.2});
 g.restore();
 const key=[['এত কাজ ',156,600],['কোথায়?',156,600,CORAL]],L=Math.round(1800-textWidth(key));
 text(g,[['এত মানুষ,',116,200]],L+4,620,{in:s.since('p01s08',0)});
 text(g,key,L,782,{in:s.since('p01s08',.6)});
 const cx2=L+414,c=s.since('p01s09',.2);
 if(c>0){g.globalAlpha=ease(c/.3);g.fillStyle=INK;g.fillRect(cx2,834,2,76);g.globalAlpha=1}
 text(g,[['© মোঃ শিবলী রায়হান',30,500]],cx2+36,864,{in:c});
 text(g,[['সহকারী প্রশিক্ষক, ইন্ডাস্ট্রিয়াল অটোমেশন',27,400,SUB]],cx2+36,904,{in:c});
 text(g,[['তথ্য কী বলছে',44,500]],L+4,880,{in:s.since('p01s11',.3)});
}});
