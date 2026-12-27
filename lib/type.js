'use strict';
/* Type. runs = [[text,size,weight,colour?,stretch?], ...] on one baseline.
   opt: {align:'left'|'center'|'right', gap, in: seconds since its cue (hidden before 0), rise, alpha} */
function setFont(g,size,wt,stretch){g.font=`${wt} ${size}px ${F}`;g.fontStretch=stretch||'normal'}
const MEASURE=mk(8,8).getContext('2d');
function textWidth(runs,gap=0){let w=0;for(const r of runs){setFont(MEASURE,r[1],r[2],r[4]);w+=MEASURE.measureText(r[0]).width}return w+gap*(runs.length-1)}
const TEXTS=new Map();
function textImage(runs,gap){
 const key=JSON.stringify([runs,gap]);let t=TEXTS.get(key);if(t)return t;
 let asc=0,desc=0,x=0;const xs=[];let left=0,right=0;
 runs.forEach((r,i)=>{assert(r[1]>=26,'text under 26px: '+r[0]);assert(r[2]<=600,'weight over 600: '+r[0]);setFont(MEASURE,r[1],r[2],r[4]);
  const m=MEASURE.measureText(r[0]);xs.push(x);asc=Math.max(asc,m.actualBoundingBoxAscent);desc=Math.max(desc,m.actualBoundingBoxDescent);
  left=Math.max(left,m.actualBoundingBoxLeft-x);right=Math.max(right,x+m.actualBoundingBoxRight,x+m.width);x+=m.width+gap});
 const pad=8,w=Math.ceil(left+right+pad*2),h=Math.ceil(asc+desc+pad*2);
 const c=mk(w*SCALE,h*SCALE),g=c.getContext('2d');g.scale(SCALE,SCALE);g.textBaseline='alphabetic';
 runs.forEach((r,i)=>{setFont(g,r[1],r[2],r[4]);g.fillStyle=r[3]||INK;g.fillText(r[0],pad+left+xs[i],pad+asc)});
 t={c,w,h,ox:pad+left,oy:pad+asc,adv:x-gap,asc,desc};TEXTS.set(key,t);return t;
}
/* one whole line, entering as a whole: opacity and a small rise over 9 frames */
function text(g,runs,x,y,opt={}){
 const{align='left',gap=0,rise=18,alpha=1}=opt;
 let a=alpha,dy=0;
 if(opt.in!=null){if(opt.in<=0)return textWidth(runs,gap);const u=out(opt.in/.3);a*=u;dy=(1-u)*rise}
 const t=textImage(runs,gap);
 if(align=='right')x-=t.adv;if(align=='center')x-=t.adv/2;
 g.save();g.globalAlpha*=a;g.drawImage(t.c,x-t.ox,y-t.oy+dy,t.w,t.h);g.restore();
 return t.adv;
}
function pill(g,x,y,w,a=1){g.save();g.globalAlpha*=.94*a;g.fillStyle=GROUND;g.beginPath();g.roundRect(x-18,y-34,w+36,48,24);g.fill();g.restore()}
/* source bottom left, credit bottom right; {pill:true} when a crowd is behind */
function source(g,str,opt={}){const runs=[['সূত্র: '+str,28,400,SUB]];if(opt.pill)pill(g,96,1038,textWidth(runs),opt.alpha);text(g,runs,96,1038,{alpha:opt.alpha??1})}
function credit(g,opt={}){const runs=[['© মোঃ শিবলী রায়হান',26,400,SUB]];if(opt.pill)pill(g,1824-textWidth(runs),1038,textWidth(runs),opt.alpha);text(g,runs,1824,1038,{align:'right',alpha:opt.alpha??1})}
/* "১ জন = ১ কোটি" top right */
function legend(g,str,opt={}){const runs=[[str,28,500,SUB]];if(opt.pill)pill(g,1824-textWidth(runs),96,textWidth(runs));text(g,runs,1824,96,{align:'right',...opt})}
/* type lying on the floor: anchored at world X,Y, its baseline running along the ground at `angle`
   (0 = world +X). Inside draw() use text(g,runs,0,0,...) - units are screen pixels. */
function flat(g,cam,X,Y,angle,draw,z=0){
 const[ax,ay]=cam.p(X,Y,z),a=cam.yaw+angle,c=Math.cos(a),s=Math.sin(a);
 g.save();g.transform(c,s*cam.SE,-s,c,ax,ay);draw(g);g.restore();
}
