'use strict';
/* Shared objects and set pieces. All add themselves to a scene. */
/* wooden chair. scale .66 fits a person sitting at the same x,y (pass sitter:true, turn = their dir). The giant chair of 1g is 3.07 */
function chair(S,{x,y,scale=1,turn=-.55,z=0,on=null,mat=null,lift=0,sitter=false}={}){
 mat=mat||(sitter?'mid':'ink');
 const t=.075,w=.34,c=Math.cos(turn),s=Math.sin(turn);
 const P=(a,b)=>[x+(a*c-b*s)*scale,y+(a*s+b*c)*scale];
 const B=(x0,x1,y0,y1,z0,z1)=>({pts:[P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],z0:z+lift+z0*scale,z1:z+lift+z1*scale,cx:(x0+x1)/2,cy:(y0+y1)/2});
 const legs=[B(-w,-w+t,-w,-w+t,0,.62),B(w-t,w,-w,-w+t,0,.62),B(-w,-w+t,w-t,w,0,.62),B(w-t,w,w-t,w,0,.62)];
 const seat=B(-w,w,-w,w,.62,.72);
 const back=[B(-w,-w+t,-w,-w+t,.72,1.5),B(w-t,w,-w,-w+t,.72,1.5),B(-w,w,-w,-w+t,1.0,1.10),B(-w,w,-w,-w+t,1.30,1.54)];
 const d=b=>{const q=P(b.cx,b.cy);return S.cam.depth(q[0],q[1])};
 const paint=(g,cam,list)=>{for(const b of list)drawPrism(g,cam,b.pts,b.z0,b.z1,mat,{edge:false})};
 const lows=()=>[...legs.slice().sort((a,b)=>d(a)-d(b)),seat],highs=()=>back.slice().sort((a,b)=>d(a)-d(b)||a.z0-b.z0);
 const shadow=(g,cam)=>{for(const b of [...legs,seat,...back])shadowPrism(g,cam,b.pts,b.z0,b.z1,z)};
 if(!sitter){S.item({x,y,z,on,shadow,draw:(g,cam)=>{paint(g,cam,lows());paint(g,cam,highs())}});return}
 // someone sits here (same x,y): the back goes behind or in front of the person as the chair turns
 const key=S.cam.depth(x,y),backNear=d(back[2])>key;
 S.item({x,y,z,on,shadow,key:key-.02,draw:(g,cam)=>{paint(g,cam,lows());if(!backNear)paint(g,cam,highs())}});
 if(backNear)S.item({x,y,z,on,key:key+.02,draw:(g,cam)=>paint(g,cam,highs())});
}
/* the owner's staircase (shots 4d and 11d). Six strips, strip 0 is the front "first step" */
const STAIR={COLS:7,ROWS:6,DX:1.22,DY:1.42,STEP:.70};
STAIR.W=STAIR.COLS*STAIR.DX+.5;STAIR.D=STAIR.ROWS*STAIR.DY;
STAIR.strip=i=>[STAIR.D/2-(i+1)*STAIR.DY,STAIR.D/2-i*STAIR.DY];
STAIR.cam=()=>camera({x:0,y:0,sx:1370,sy:646,k:74,yaw:30*DEG});
/* returns box handles [step0..step5]; first = height of the first step (0 = gone, outline = dashed coral) */
function stairs(S,{first=STAIR.STEP,outline=0}={}){
 const{W:w,D:d,ROWS,STEP}=STAIR,steps=[];
 S.decal((g,cam)=>{
  groundPoly(g,cam,rect(0,0,w,d),{fill:PAPER});
  if(outline>0){const[y0,y1]=STAIR.strip(0),q=[[-w/2,y0+.06],[w/2,y0+.06],[w/2,y1],[-w/2,y1]];
   groundPoly(g,cam,q,{fill:GROUND,alpha:outline});groundPoly(g,cam,q,{stroke:CORAL,width:7,dash:[22,13],alpha:outline})}
 });
 for(let i=ROWS-1;i>=0;i--){const h=i?(i+1)*STEP:first;if(h<=.02)continue;const[y0,y1]=STAIR.strip(i);
  steps[i]=S.box({pts:[[-w/2,y0],[w/2,y0],[w/2,y1],[-w/2,y1]],h,mat:'white'})}
 return steps;
}
/* a ladder from floor point (x,y) up to height h, its top `run` metres further in, resting on an object.
   turn = the way the ladder's front faces (out from the object). Returns at(z) -> where a climber stands:
   spread it into a person: S.person({...rung.at(.6),pose:'climb',ph}) */
function ladder(S,{x,y,h=2,run=.6,width=.45,turn=0}){
 const c=Math.cos(turn),s=Math.sin(turn),P=(a,b,z)=>[x+a*c-b*s,y+a*s+b*c,z];
 const segs=[];for(const a of[-width/2,width/2])segs.push([P(a,0,0),P(a,-run,h),.055]);
 for(let z=.28;z<h-.05;z+=.27)segs.push([P(-width/2,-run*z/h,z),P(width/2,-run*z/h,z),.04]);
 const mid=P(0,-run/2,0);
 const line=(g,cam,q,w)=>{g.lineCap='round';g.lineWidth=Math.max(1,w*cam.k);polyPath(g,q,false);g.stroke()};
 S.item({x:mid[0],y:mid[1],draw:(g,cam)=>{g.strokeStyle=INK;for(const[a,b,w]of segs)line(g,cam,[cam.p(...a),cam.p(...b)],w)},
  shadow:(g,cam)=>{g.strokeStyle='#000';for(const[a,b,w]of segs.slice(0,2))line(g,cam,[cam.sh(...a),cam.sh(...b)],w)}});
 return{at:z=>{const q=P(0,.2-run*clamp((z+.35)/h),z);return{x:q[0],y:q[1],z,dir:turn+Math.PI}}};
}
/* work table / desk */
function table(S,{x,y,w=1.4,d=.7,h=.88,rot=0,mat='white'}){
 const c=Math.cos(rot),s=Math.sin(rot),pts=[];
 S.item({x,y,draw:(g,cam)=>{const L=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>{const u=a*(w/2-.07),v=b*(d/2-.07);return[x+u*c-v*s,y+u*s+v*c]}).sort((p,q)=>cam.depth(...p)-cam.depth(...q));
   for(const p of L)drawPrism(g,cam,rect(p[0],p[1],.08,.08,rot),0,h-.06,'mid',{edge:false});drawPrism(g,cam,rect(x,y,w,d,rot),h-.06,h,mat)},
  shadow:(g,cam)=>{shadowPrism(g,cam,rect(x,y,w,d,rot),h-.06,h);for(const a of[-1,1])for(const b of[-1,1]){const u=a*(w/2-.07),v=b*(d/2-.07);shadowPrism(g,cam,rect(x+u*c-v*s,y+u*s+v*c,.08,.08,rot),0,h)}}});
}
/* push cart / trolley; dir as for people (the pusher stands .55 m behind) */
function cart(S,{x,y,dir=0,load=0,mat='mid'}){
 const c=Math.cos(dir),s=Math.sin(dir),P=(a,b)=>[x+a*c-b*s,y+a*s+b*c];
 const body=[P(-.36,-.45),P(.36,-.45),P(.36,.45),P(-.36,.45)];
 S.item({x,y,draw:(g,cam)=>{
   const wheels=[[-.36,-.32],[.36,-.32],[-.36,.32],[.36,.32]].map(q=>P(...q)).sort((a,b)=>cam.depth(...a)-cam.depth(...b));
   for(const q of wheels)drawPrism(g,cam,rect(q[0],q[1],.09,.24,dir),0,.26,'ink',{edge:false});
   drawPrism(g,cam,body,.26,.5,mat);
   const handle=()=>{g.strokeStyle=INK;g.lineWidth=Math.max(1,.045*cam.k);g.lineCap='round';g.lineJoin='round';polyPath(g,[cam.p(...P(-.3,-.45),.5),cam.p(...P(-.3,-.62),1.0),cam.p(...P(.3,-.62),1.0),cam.p(...P(.3,-.45),.5)],false);g.stroke()};
   const far=cam.depth(...P(0,-.6))<cam.depth(x,y);if(far)handle();
   for(let i=0;i<load;i++){const q=P((i%2-.5)*.3,(Math.floor(i/2)%2-.5)*.38);drawPrism(g,cam,rect(q[0],q[1],.28,.34,dir),.5+Math.floor(i/4)*.28,.78+Math.floor(i/4)*.28,'white',{edge:INK})}
   if(!far)handle()},
  shadow:(g,cam)=>shadowPrism(g,cam,body,.1,.5)});
}
