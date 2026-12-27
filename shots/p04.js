'use strict';
/* Part 4. Built: 4d (the owner's 14 s frame). To add: 4a (p04s01), 4b (p04s03), 4c (p04s09). */

/* positions of the approved frame: 42 on the five standing steps, 12 waiting in front of the missing one */
function stair_cast(){
 const R=rng(42),{COLS,ROWS,DX,DY,W:AW,D:AD}=STAIR,ink=[],red=[];
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){R();R();ink.push({row:r,c,v:(r*5+c*3+((R()*3)|0))%14,col:(R()*3)|0});R()}
 // the loose crowd of the approved layout (only its 12 nearest are in this shot)
 const taken=[],s2w=(sx,sy)=>[(sx-1526)/66,(sy-600)/(66*Math.sin(EL))];
 for(const[x0,x1,y0,y1,n]of[[70,920,455,990,72],[1000,1150,450,790,6]]){let got=0,tries=0;const md=n>20?60:46;
  while(got<n&&tries<60000){tries++;const x=R.range(x0,x1),y=R.range(y0,y1),need=tries>30000?52:md;
   if(taken.some(q=>Math.hypot(x-q[0],(y-q[1])*1.35)<need))continue;taken.push([x,y]);got++;
   const v=(R()*14)|0;if(R()<.6)R();else R();red.push({a:s2w(x,y),v,sx:x,sy:y})}}
 const per=[0,9,9,8,8,8],slots=[];
 for(let i=1;i<ROWS;i++)for(let j=0;j<per[i];j++){const u=(j+.5)/per[i];slots.push({i,x:-AW/2+.55+u*(AW-1.1)+R.range(-.14,.14),y:(STAIR.strip(i)[0]+STAIR.strip(i)[1])/2+R.range(-.34,.3)})}
 const on=ink.slice().sort((p,q)=>p.row-q.row||p.c-q.c).map((p,n)=>{const s=slots[n],h=Math.PI+((n*37)%11-5)*.11;
  return{x:s.x,y:s.y,strip:s.i,v:p.v,col:p.col,var:n,dir:(n%4==0?.5-(n%3)*.4:h)-30*DEG,
   pose:n%9==4?'raise':n%11==3?'phone':'stand',s:n%5==2?.12+(n%3)*.3:null}});
 const wait=[[-3.9,1.3],[-2.95,2.05],[-2.2,1.15],[-1.45,2.5],[-.75,1.2],[-3.4,3.0],[.15,2.0],[-1.95,3.7],[.95,1.15],[-.35,3.35],[1.5,2.7],[-4.6,2.5]];
 const near=red.filter(p=>p.sx<1200).sort((p,q)=>(q.sx+q.sy*.8)-(p.sx+p.sy*.8)).slice(0,12);
 const waiting=near.map((p,n)=>({x:wait[n][0]-.2,y:AD/2+wait[n][1]-.1,v:[0,9,3,11,6,13,4,8,5,2,10,1][n],col:0,red:true,var:n,dir:Math.PI+R.range(-.5,.5)-30*DEG}));
 assertCount(on.length,42,'4d stair');
 return{on,waiting};
}
shot({id:'4d',from:['p04s12'],to:['p04s13',1],draw(g,s){
 const{on,waiting}=s.once('cast',stair_cast);
 const drop=s.cue('p04s13',.56);                       // the word "প্রথম ধাপটা"
 const fall=inQ((s.t-drop)/.32),first=STAIR.STEP*(1-fall);
 const cam=STAIR.cam().zoom(.975+.025*out(s.t/(drop+.5)),1100,620);
 const S=scene(cam),steps=stairs(S,{first,outline:clamp((s.t-drop-.05)/.3)});
 on.forEach((p,i)=>S.person({...p,on:steps[p.strip],dir:p.dir+sway(s.t,i,.08)}));
 waiting.forEach((p,i)=>{
  // the three at the back are still arriving
  if(i==7||i==9||i==5){const w=walk([[p.x-.5,p.y+2],[p.x,p.y]],s.t,-.3+i*.05,1.9+i*.05,{face:p.dir});S.person({...p,...w})}
  else S.person({...p,dir:p.dir+sway(s.t,i+40,.09)})});
 S.render(g);
 // chips of the breaking step
 const f=prog(s.t,drop,drop+.65);
 if(f>0&&f<1){const[,y1]=STAIR.strip(0);for(let i=0;i<34;i++){const x=-STAIR.W/2+STAIR.W*hash(i),y=y1-hash(i+50)*.5,up=Math.max(0,STAIR.STEP*(1-f*2.2)+Math.sin(f*Math.PI)*hash(i+9)*.5);
   const[px,py]=cam.p(x,y+f*(hash(i+3)*1.6),up),r=(5+hash(i+7)*13)*(1-f);g.fillStyle=i%3?'#bccad0':PAPER;g.save();g.translate(px,py);g.rotate(f*6*(hash(i)-.5));g.fillRect(-r,-r*.6,r*2,r*1.2);g.restore()}}
 // the words lie along the edge of the steps
 flat(g,cam,-STAIR.W/2,STAIR.D/2,0,g=>{
  text(g,[['হারিয়ে যাচ্ছে',112,200]],-52,-170,{align:'right',in:s.since('p04s13',0)+.05});
  text(g,[['প্রথম ধাপটা',172,600,CORAL]],-48,-4,{align:'right',in:s.t-drop-.1});
 });
 source(g,'Stanford, আগস্ট ২০২৬ (যুক্তরাষ্ট্রের তথ্য)');credit(g);
}});
