'use strict';
/* People. A small 3D skeleton in metres, posed, then painted as smooth rounded shapes.
   Local axes: x to the side, y forward, z up. dir 0 = facing the viewer; face(from,to) gives a walking dir.
   person = {x,y,z, dir, v (variant), col (0..4 ink shade), red, pose, s (metres walked: legs walk),
             ph (0..1 cycle for climb/bench), var (pose variation), size (1 adult, .68 child), wear, hair, bag} */
const face=(dx,dy)=>Math.atan2(dy,dx)-Math.PI/2;
const VARIANTS=[
 // h, build, wear, hair, bag, arm
 [1.00,1.00,'shirt','short','none','down'],
 [1.03,0.97,'shirt','crop','pack','down'],
 [0.95,0.96,'salwar','long','none','down'],
 [1.04,1.06,'panjabi','cap','none','behind'],
 [0.94,0.98,'saree','bun','shoulder','down'],
 [1.01,1.02,'tee','short','case','down'],
 [0.96,1.00,'salwar','hijab','pack','strap'],
 [0.99,1.08,'lungi','crop','none','down'],
 [1.02,0.95,'shirt','side','shoulder','phone'],
 [0.93,0.95,'salwar','bun','pack','down'],
 [0.97,1.00,'saree','hijab','none','clasp'],
 [0.98,1.10,'shirt','bald','case','down'],
 [1.00,0.98,'tee','crop','pack','phone'],
 [0.94,0.96,'salwar','orna','shoulder','down'],
 [1.05,0.96,'shirt','short','pack','strap'],
 [0.98,1.04,'lungi','cap','none','behind'],
];
const INKSET=[
 {top:'#10222b',skin:'#6d818a'},
 {top:'#223a45',skin:'#7b8e96'},
 {top:'#3f5864',skin:'#899ca3'},
 {top:'#637983',skin:'#97a8ae'},
 {top:'#8a9da5',skin:'#6f838c'},
];
const COLS=INKSET.map(({top,skin},i)=>({
 top,skin,hair:['#0b161c','#122129','#1a2c35','#223640','#1f323b'][i],lap:mix(top,'#ffffff',.17),
 bot:mix(top,'#06121a',.34),acc:mix(top,i<3?'#8fa6af':'#10222b',.28),bag:['#465c66','#0f2029','#1c313b','#2b424d','#394f59'][i],shoe:'#08131a'}));
const RED={lap:'#ff8a7d',top:CORAL,skin:'#e8655a',hair:'#8f241d',bot:'#c9382c',acc:'#ff8076',bag:'#a92b21',shoe:'#7d1f18'};

const V3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 mix:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
/* two-bone joint: returns [middle joint, end] bending toward pole */
function ik(R,T,l1,l2,pole){
 let D=V3.sub(T,R),d=V3.len(D);const u=V3.norm(D);d=clamp(d,Math.abs(l1-l2)+1e-3,l1+l2-1e-6);
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 const P=V3.norm(V3.sub(pole,V3.mul(u,V3.dot(pole,u))));
 return[V3.add(R,V3.add(V3.mul(u,a),V3.mul(P,h))),V3.add(R,V3.mul(u,d))];
}
/* planted walking from a footstep plan. Body distance s of a walk of length L: both feet start together,
   feet take turns, each lands on a fixed spot and stays there, and a last half step closes them. */
const STEP_LEN=.56,STRIDE=STEP_LEN*2;
function stepLength(L){return L===Infinity?STEP_LEN:L/Math.max(1,Math.round(L/STEP_LEN))}
function gait(s,i,L=Infinity){
 const h=stepLength(L),spot=j=>clamp(j*h,0,L);
 // step j (1,2,..) is swung by foot (j+1)%2 from spot(j-2) to spot(j); closing step j=N+1
 const win=j=>j==1?[0,.55*h]:[(j-1.5)*h+.05*h,Math.min((j-.5)*h-.05*h,L)];
 let pos=0,lift=0,down=true;
 const first=i==0?1:2,near=Math.max(first,first+2*Math.floor((s/h+1.5-first)/2)-2);
 for(let j=near;j<=near+4;j+=2){
  if(L!==Infinity&&spot(j)-spot(j-2)<1e-4)break;
  const[a,b]=win(j);
  if(s>=b){pos=spot(j);continue}
  if(s>a){const u=(s-a)/(b-a);pos=lerp(spot(j-2),spot(j),ease(u));lift=Math.sin(u*Math.PI)*.10*clamp((spot(j)-spot(j-2))/h);down=false}
  else pos=spot(j-2);
  break;
 }
 return{y:pos-s,lift,down};
}
const POSES=['stand','walk','wait','sitground','sitchair','carry','push','bench','climb','point','raise','phone','hips'];

function skeleton(P){
 const pose=P.pose||'stand',v=P.var|0,walking=P.s!=null,ph=P.ph||0;
 const J={lean:0,legPole:[[0,1,0],[0,1,0]],armPole:[[-.5,-1,-.25],[.5,-1,-.25]]};
 // legs nearly straight when standing: hips sit one leg length above the ankles
 let hip=.928,feet=[[-.10,0,.08],[.10,.012,.08]],hands=[[-.25,.015,.89],[.25,.015,.89]],toe=[-.14,.14];
 const A=P.arm||'down';
 if(pose=='stand'){
  // weight on one leg: the other foot a little wider or a touch forward
  if(v%4==1)feet=[[-.095,0,.08],[.125,.07,.08]];
  if(v%4==2)feet=[[-.13,.04,.08],[.095,0,.08]];
  if(A=='phone'){hands[1]=[.09,.25,1.22]}
  if(A=='strap'){hands[1]=[.14,.14,1.27]}
  if(A=='behind'){hands=[[-.05,-.17,.95],[.05,-.17,.95]];J.armPole=[[-1,-.4,0],[1,-.4,0]]}
  if(A=='clasp'){hands=[[-.03,.17,1.0],[.03,.17,1.0]];J.armPole=[[-1,-.2,0],[1,-.2,0]]}
 }
 if(pose=='wait'){
  feet=v%2?[[-.13,.03,.08],[.095,0,.08]]:[[-.095,0,.08],[.125,.08,.08]];
  if(v%3==0){hands=[[.09,.17,1.17],[-.09,.19,1.13]];J.armPole=[[-1,.2,-.6],[1,.2,-.6]]}
  else if(v%3==1){hands=[[-.03,.17,.97],[.03,.17,.97]];J.armPole=[[-1,-.2,0],[1,-.2,0]]}
  else{hands[1]=[.04,.18,1.50];J.armPole[1]=[.6,.4,-1]}
 }
 if(pose=='point')hands[1]=[.30,.52,1.36];
 if(pose=='raise'){hands[1]=[.33,.08,1.93];J.armPole[1]=[1,-.2,0]}
 if(pose=='phone'){hands=[[-.07,.26,1.20],[.07,.26,1.20]];J.lean=.03}
 if(pose=='hips'){hands=[[-.17,0,1.02],[.17,0,1.02]];J.armPole=[[-1,-.2,0],[1,-.2,0]]}
 if(pose=='carry'){hands=[[-.20,.30,1.08],[.20,.30,1.08]]}
 if(pose=='push'){J.lean=.16;hands=[[-.2,.50,1.00],[.2,.50,1.00]]}
 if(pose=='bench'){J.lean=.11;const w=Math.sin(ph*TAU)*.05;hands=[[-.15,.40+w,.97],[.15,.40-w,.97]]}
 if(pose=='sitchair'){hip=.52;feet=[[-.16,.40,.08],[.16,.43,.08]];J.legPole=[[-.12,1,.3],[.12,1,.3]];
  hands=v%2?[[-.14,.34,.66],[.14,.34,.66]]:[[-.05,.27,.72],[.05,.27,.72]];J.lean=v%3==2?.14:.02}
 if(pose=='sitground'){hip=.15;
  if(v%3==0){J.lean=.06;feet=[[.12,.24,.06],[-.12,.30,.07]];J.legPole=[[-1,.5,.1],[1,.5,.1]];hands=[[-.24,.24,.30],[.24,.24,.30]]}
  else{J.lean=.10;feet=[[-.17,.52,.07],[.19,.58,.07]];J.legPole=[[-.35,.2,1],[.35,.2,1]];
   if(v%3==1)hands=[[-.07,.42,.40],[.07,.42,.40]];else{hands=[[-.30,-.22,.05],[.30,-.22,.05]];J.lean=-.10}}}
 if(pose=='climb'){
  const a=Math.sin(ph*TAU)*.14;J.lean=.05;
  feet=[[-.11,.16,.30+a],[.11,.16,.30-a]];hip=1.02;hands=[[-.17,.34,1.62-a],[.17,.34,1.62+a]];J.legPole=[[0,1,.2],[0,1,.2]];
 }

 if(walking){
  const L=P.L!=null?P.L:Infinity,g=[gait(P.s,0,L),gait(P.s,1,L)];
  const w=clamp(Math.min(P.s/.45,L===Infinity?1:(L-P.s)/.45));
  feet=g.map((q,i)=>[lerp(feet[i][0],i?.095:-.095,w),q.y,.08+q.lift]);
  hip=Math.min(.928,...g.map(q=>q.down?.08+Math.sqrt(Math.max(.1,.7208-q.y*q.y)):.928));
  if(pose!='carry'&&pose!='push')hands=g.map((q,i)=>{const sw=[i?.25:-.25,-q.y*.75+.015,.89+Math.abs(q.y)*.14];return V3.mix(hands[i],sw,w)});
  toe=toe.map((t,i)=>lerp(t,i?.05:-.05,w));
 }
 const pel=[0,0,hip],lean=z=>J.lean*(z-hip)/.55;
 const up=dz=>hip+dz;
 J.pelvis=pel;J.waist=[0,lean(up(.15)),up(.15)];J.chest=[0,lean(up(.36)),up(.37)];J.neck=[0,lean(up(.55)),up(.56)];
 J.head=[0,lean(up(.74))+.012,up(.755)];
 J.sh=[-1,1].map(s=>[s*.185,lean(up(.50)),up(.50)]);
 J.hip=[-1,1].map(s=>[s*.085,0,hip]);
 J.knee=[];J.ankle=[];J.elbow=[];J.hand=[];J.toe=[];
 for(let i=0;i<2;i++){
  const[k,a]=ik(J.hip[i],feet[i],.43,.42,J.legPole[i]);J.knee[i]=k;J.ankle[i]=a;
  // hands keep their place relative to the shoulders when the hips drop
  const drop=hip-.928;
  const H=hands[i],T=[H[0],H[1]+J.lean*.4,pose=='sitground'||pose=='sitchair'||pose=='climb'?H[2]:H[2]+drop];
  const[e,h]=ik(J.sh[i],T,.29,.27,J.armPole[i]);J.elbow[i]=e;J.hand[i]=h;
  J.toe[i]=toe[i];
 }
 return J;
}

/* parts: {o:order, p:[[x,y,z,r]...], c:colour key, t:'c' capsule | 'h' hull | 'q' flat polygon, sh:shade, hi, line} */
function buildParts(P,H){ // H = screen heading
 const vr=VARIANTS[(P.v|0)%VARIANTS.length];
 const wear=P.wear||vr[2],hair=P.hair||vr[3],bag=P.bag||vr[4],bw=vr[1];
 const child=(P.size||1)<.8;
 const J=skeleton({...P,arm:P.arm||vr[5]});
 const c=Math.cos(H),s=Math.sin(H),ry=p=>p[0]*s+p[1]*c; // >0 = toward the viewer
 const out=[];
 const add=(o,col,t,p,extra)=>out.push({o,c:col,t,p,...extra});
 const at=(p,r)=>[p[0],p[1],p[2],r*bw];
 const off=(p,dx,dy,dz,r)=>[p[0]+dx,p[1]+dy,p[2]+dz,r*bw];
 const long=wear=='saree'||wear=='lungi';
 const front=ry([0,1,0]);
 const sit=P.pose=='sitchair'||P.pose=='sitground';
 /* legs and feet */
 for(let i=0;i<2;i++){
  const h=J.hip[i],k=J.knee[i],a=J.ankle[i];
  const lift=sit&&front>.2?2.3:0;
  const d=ry([(k[0]+a[0])/2,(k[1]+a[1])/2,0])*.1;
  const legc=wear=='saree'?'top':'bot';
  if(!long||sit){
   add((sit&&front>.2?.02:0)+.3+d+lift,sit&&Math.abs(k[2]-h[2])<.2?'lap':legc,'c',[at(h,.082),at(k,.066)],{sh:1});
   add(.31+d+lift,legc,'c',[at(k,.062),at(a,wear=='salwar'?.042:.047)],{sh:1});
  }else add(.25+d,'skin','c',[at(k,.05),at(a,.038)]);
  const t=J.toe[i];
  add(.2+d+lift,wear=='lungi'?'skin':'shoe','c',[[a[0]-t*.02,a[1]-.035,a[2]-.022,.050],[a[0]+t*.075,a[1]+.125,a[2]-.038,.043]],{sh:1});
 }
 /* lower garments */
 const P0=J.pelvis,legF=(i,u)=>V3.mix(J.hip[i],V3.mix(J.knee[i],J.ankle[i],u>.5?(u-.5)*2:0),u>.5?1:u*2);
 const skirt=(u,rad,o,col)=>{
  const pts=[off(J.waist,-.07,0,0,.082),off(J.waist,.07,0,0,.082),off(P0,-.085,0,.02,.09),off(P0,.085,0,.02,.09)];
  for(let i=0;i<2;i++){const e=sit?J.knee[i]:V3.mix([i?.085:-.085,0,legF(i,u)[2]],legF(i,u),.55);pts.push([e[0]+(i?.028:-.028),e[1]+.01,e[2],rad*bw]);if(sit)pts.push(at(J.ankle[i],.05))}
  add(o,col,'h',pts,{sh:1,hi:1});
 };
 if(wear=='saree')skirt(.93,.078,1,'top');
 if(wear=='lungi')skirt(.86,.066,1,'acc');
 if(wear=='salwar'&&!sit)skirt(.50,.072,1,'top');
 if(wear=='panjabi'&&!sit)skirt(.44,.064,1,'top');
 /* pelvis and torso */
 if(sit||!(long||wear=='salwar'||wear=='panjabi'))add(1.6,long||wear=='salwar'||wear=='panjabi'?(wear=='lungi'?'acc':'top'):'bot','h',
   [off(P0,-.075,0,.0,.088),off(P0,.075,0,.0,.088),off(J.waist,-.05,0,-.02,.078),off(J.waist,.05,0,-.02,.078)]);
 const C=J.chest,N=J.neck;
 add(2,'top','h',[off(J.sh[0],.035,0,-.015,.075),off(J.sh[1],-.035,0,-.015,.075),off(C,-.085,.012,0,.092),off(C,.085,.012,0,.092),
   off(J.waist,-.062,0,.02,.080),off(J.waist,.062,0,.02,.080),off(N,0,-.008,-.045,.082)],{sh:1,hi:1});
 if(wear=='saree'){const a=J.sh[0],b=[P0[0]+.1,P0[1]+.1,P0[2]+.06];
  add(2.4,'acc','c',[[a[0]+.04,a[1]+.04,a[2]+.04,.052],[b[0],b[1],b[2],.07]],{sh:1,hide:front<-.35});
  add(front<0?2.5:.05,'acc','c',[[a[0]+.03,a[1]-.06,a[2]+.02,.055],[a[0]+.02,a[1]-.13,a[2]-.52,.07]],{sh:1})}
 if(hair=='orna'){
  add(2.45,'acc','c',[off(J.sh[0],.03,.07,.02,.04),[0,C[1]+.12,C[2]+.01,.035]],{hide:front<-.3});
  add(2.45,'acc','c',[off(J.sh[1],-.03,.07,.02,.04),[0,C[1]+.12,C[2]+.01,.035]],{hide:front<-.3});
  for(const i of [0,1])add(front<0?2.55:.06,'acc','c',[off(J.sh[i],i?-.05:.05,-.07,.02,.042),[J.sh[i][0]*.6,C[1]-.14,C[2]-.34,.05]],{sh:1})}
 /* arms */
 const short=wear=='shirt'&&(P.v%3==0)||wear=='tee'||wear=='saree';
 for(let i=0;i<2;i++){
  const a=J.sh[i],e=J.elbow[i],h=J.hand[i];
  const d=ry([(e[0]+h[0])/2,(e[1]+h[1])/2-C[1],0])+ry([a[0]*.4,0,0]);
  const up=h[2]>N[2]+.08&&ry([h[0],h[1],0])>.12;
  const o=up?5:d>-.035?3+d*.1:1.3+d*.1;
  add(o,'top','c',[[a[0]+(i?.004:-.004),a[1],a[2]-.014,.052*bw],at(e,.043)],{sh:1,line:1});
  const w=V3.mix(e,h,.86);
  add(o+.001,short?'skin':'top','c',[at(e,short?.036:.043),at(w,short?.027:.031)],{sh:1,line:1});
  const dir=V3.norm(V3.sub(h,e)),tip=V3.add(h,V3.mul(dir,.055));
  add(o+.002,'skin','c',[[w[0],w[1],w[2],.031],[tip[0],tip[1],tip[2],.030]],{sh:1});
  const th=V3.add(h,[i?-.026:.026,.022,.004]);
  add(o+.003,'skin','c',[[h[0],h[1],h[2],.017],[th[0],th[1],th[2],.012]]);
 }
 /* neck and head */
 const Hd=J.head,hr=(child?1.24:1);
 const hc=(dx,dy,dz,r)=>[Hd[0]+dx*hr,Hd[1]+dy*hr,Hd[2]+dz*hr,r*hr];
 add(3.6,'skin','c',[[N[0],N[1],N[2]+.035,.044],[Hd[0],Hd[1]-.008,Hd[2]-.055,.046]],{sh:1});
 add(4,'skin','h',[hc(0,.004,.005,.106),hc(0,.022,-.034,.078)],{sh:1});
 if(front>-.3){for(const i of [-1,1])add(3.95,'skin','h',[hc(i*.103,0,-.012,.024)])}
 const cap=[hc(0,-.04,.042,.102),hc(0,-.002,.070,.082),hc(0,-.052,.004,.092)];
 if(hair=='short')add(4.2,'hair','h',cap,{sh:1,hi:1});
 if(hair=='side')add(4.2,'hair','h',[...cap,hc(.05,.03,.062,.07)],{sh:1,hi:1});
 if(hair=='crop')add(4.2,'hair','h',[hc(0,-.034,.042,.098),hc(0,-.004,.066,.078)],{sh:1,hi:1});
 if(hair=='bald')add(4.2,'hair','h',[hc(0,-.052,-.012,.084),hc(-.04,-.045,-.01,.07),hc(.04,-.045,-.01,.07)]);
 if(hair=='long'||hair=='orna'){
  add(4.2,'hair','h',[hc(0,-.042,.040,.112),hc(0,-.004,.072,.088),hc(-.045,-.045,-.04,.08),hc(.045,-.045,-.04,.08)],{sh:1,hi:1});
  add(front<-.15?4.1:.08,'hair','h',[hc(-.04,-.075,-.05,.075),hc(.04,-.075,-.05,.075),hc(-.035,-.09,-.24,.05),hc(.035,-.09,-.24,.05)],{sh:1});
 }
 if(hair=='bun'){add(4.2,'hair','h',[hc(0,-.040,.040,.108),hc(0,-.004,.070,.086),hc(0,-.055,-.015,.094)],{sh:1,hi:1});
  add(front<-.1?4.3:3.9,'hair','h',[hc(0,-.128,-.012,.064)],{sh:1})}
 if(hair=='hijab'){
  add(front<0?4.3:3.8,'acc','h',[hc(0,-.02,.03,.126),hc(0,-.03,-.04,.122),[N[0]-.13,N[1]-.02,N[2]-.07,.07],[N[0]+.13,N[1]-.02,N[2]-.07,.07],[N[0],N[1]-.09,N[2]-.2,.06]],{sh:1,hi:1});
  if(front>=0){add(4.25,'acc','h',[hc(0,-.03,.034,.122),hc(0,-.004,.064,.100)],{sh:1,hi:1});
   add(4.4,'skin','h',[hc(0,.070,-.008,.076),hc(0,.066,-.048,.062)])}
 }
 if(hair=='cap'){add(4.2,'hair','h',[hc(0,-.045,0,.098)]);add(4.3,'acc','h',[hc(0,-.012,.06,.104),hc(0,-.01,.092,.075)],{sh:1,hi:1})}
 if(hair=='helmet'){add(4.3,'acc','h',[hc(0,-.008,.052,.124),hc(0,-.008,.1,.088)],{sh:1,hi:1});
  add(front<0?4.25:4.35,'acc','c',[hc(-.085,.075,.03,.02),hc(.085,.075,.03,.02)])}
 /* bags and things */
 const behind=front<0?3.4:.04;
 if(bag=='pack'&&!sit){add(behind,'bag','h',[[-.085,C[1]-.15,C[2]+.07,.072],[.085,C[1]-.15,C[2]+.07,.072],[-.08,C[1]-.165,C[2]-.17,.07],[.08,C[1]-.165,C[2]-.17,.07]],{sh:1,hi:1});
  for(const i of [0,1])add(2.6,'bag','c',[off(J.sh[i],i?-.045:.045,.07,.01,.017),[J.sh[i][0]*.72,C[1]+.1,C[2]-.1,.016]],{hide:front<0})}
 if(bag=='shoulder'){const q=[.29,-.02,P0[2]+.08];
  add(ry([1,0,0])>-.2?3.3:.06,'bag','h',[[q[0],q[1]-.07,q[2]+.05,.062],[q[0],q[1]+.09,q[2]+.05,.062],[q[0]+.01,q[1]+.01,q[2]-.09,.068]],{sh:1,hi:1});
  add(ry([1,0,0])>-.2?2.7:.07,'bag','c',[off(J.sh[1],-.02,0,.05,.014),[q[0],q[1],q[2]+.08,.014]])}
 if(bag=='case'){const h=J.hand[1];add(ry([1,0,0])>-.2?3.25:.06,'bag','h',[[h[0]+.02,h[1]-.13,h[2]-.08,.045],[h[0]+.02,h[1]+.13,h[2]-.08,.045],[h[0]+.02,h[1]-.13,h[2]-.25,.045],[h[0]+.02,h[1]+.13,h[2]-.25,.045]],{sh:1})}
 if(P.pose=='phone'){const m=V3.mix(J.hand[0],J.hand[1],.5);add(3.5,'shoe','q',[[-.055,m[1]+.02,m[2]-.02],[.055,m[1]+.02,m[2]-.02],[.055,m[1]+.11,m[2]+.08],[-.055,m[1]+.11,m[2]+.08]],{r:.004})}
 if(P.pose=='carry'){const z=(J.hand[0][2]+J.hand[1][2])/2+.025,y=J.hand[0][1]-.07;
  add(front>-.2?3.5:1.2,'sheet','q',[[-.29,y,z],[.29,y,z],[.29,y+.42,z+.02],[-.29,y+.42,z+.02]],{r:.004})}
 return out;
}

/* ---------- painting ---------- */
function capInto(p,x1,y1,r1,x2,y2,r2){
 const d=Math.hypot(x2-x1,y2-y1);
 if(d<=Math.abs(r1-r2)+.01){const b=r1>r2;p.moveTo((b?x1:x2)+(b?r1:r2),b?y1:y2);p.arc(b?x1:x2,b?y1:y2,b?r1:r2,0,TAU);p.closePath();return}
 const a=Math.atan2(y2-y1,x2-x1),o=Math.acos((r1-r2)/d);
 p.moveTo(x1+Math.cos(a+o)*r1,y1+Math.sin(a+o)*r1);p.arc(x1,y1,r1,a+o,a-o+TAU);p.arc(x2,y2,r2,a-o,a+o);p.closePath();
}
function shapeOf(t,c){ // c = [[x,y,r]...] in pixels
 const p=new Path2D();
 if(t=='c'){capInto(p,...c[0],...c[1])}
 else if(t=='h'&&c.length==1){p.arc(c[0][0],c[0][1],c[0][2],0,TAU)}
 else if(t=='h'&&c.length==2){capInto(p,...c[0],...c[1])}
 else{const pts=[];for(const[x,y,r]of c){const n=clamp(Math.ceil(r*2.2),10,44);for(let i=0;i<n;i++){const a=i/n*TAU;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}}
  const h=hull(pts);h.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath()}
 return p;
}
/* projected figure at the origin: {list:[{path,c,sh..}], box, shadow:[paths]} */
function projectFigure(P,H,k,el,sun){
 const SE=Math.sin(el),CE=Math.cos(el),c=Math.cos(H),s=Math.sin(H),fat=clamp(1.38-(k-12)*.006,1.08,1.33);
 const parts=buildParts(P,H).filter(q=>!q.hide).sort((a,b)=>a.o-b.o);
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;
 const list=[],shadow=[];
 for(const q of parts){
  const flat=q.t=='q';
  const pts=q.p.map(v=>{const[x,y,z]=v,r=(flat?0:v[3])*fat,rx=x*c-y*s,ry=x*s+y*c;
   const X=k*rx,Y=k*(ry*SE-z*CE),R=Math.max(.35,r*k),SX=k*(rx+z*sun[0]),SY=k*(ry+z*sun[1])*SE;
   x0=Math.min(x0,X-R);x1=Math.max(x1,X+R);y0=Math.min(y0,Y-R);y1=Math.max(y1,Y+R);
   a0=Math.min(a0,SX-R);a1=Math.max(a1,SX+R);b0=Math.min(b0,SY-R);b1=Math.max(b1,SY+R);
   return{d:[X,Y,R],s:[SX,SY,R*.96]}});
  let path,sp;
  if(flat){path=new Path2D();pts.forEach((p,i)=>i?path.lineTo(p.d[0],p.d[1]):path.moveTo(p.d[0],p.d[1]));path.closePath();
   sp=new Path2D();pts.forEach((p,i)=>i?sp.lineTo(p.s[0],p.s[1]):sp.moveTo(p.s[0],p.s[1]));sp.closePath()}
  else{path=shapeOf(q.t,pts.map(p=>p.d));sp=shapeOf(q.t,pts.map(p=>p.s))}
  list.push({path,c:q.c,sh:q.sh,hi:q.hi,line:q.line,flat});shadow.push(sp);
 }
 return{list,shadow,box:[x0,y0,x1,y1],sbox:[a0,b0,a1,b1]};
}
function paintFigure(g,G,col,k){
 // soft contact
 g.fillStyle='rgba(20,45,58,.17)';g.beginPath();g.ellipse(0,0,k*.20,k*.11,0,0,TAU);g.fill();
 const d=k*.022,big=k>=20;
 for(const q of G.list){
  const base=q.c=='sheet'?PAPER:col[q.c];
  if(q.line&&k>=44){g.strokeStyle='rgba(4,14,20,.30)';g.lineWidth=Math.max(.8,k*.009);g.stroke(q.path)}
  g.fillStyle=base;g.fill(q.path);
  if(q.flat){g.strokeStyle=INK;g.lineWidth=Math.max(.7,k*.012);g.lineJoin='round';g.stroke(q.path);
   if(q.c=='sheet'&&k>30){const b=new Path2D(q.path);void b}continue}
  if(big&&q.sh){
   g.save();g.clip(q.path);
   const cres=(dx,dy,style)=>{const p=new Path2D();p.rect(-k*3,-k*3.4,k*6,k*5);p.addPath(q.path,new DOMMatrix([1,0,0,1,dx,dy]));g.fillStyle=style;g.fill(p,'evenodd')};
   cres(-d*1.25,-d*.8,'rgba(3,12,18,.24)');
   if(q.hi&&k>=30)cres(d*1.05,d*.95,'rgba(255,255,255,.13)');
   g.restore();
  }
 }
}

/* ---------- sprite atlas (small and mid sizes); large figures are painted directly ---------- */
const PAGE=2048;let PAGES=[],AX=0,AY=0,AR=0,AP=0;const CACHE=new Map();
function cell(w,h){
 if(AX+w>PAGE){AX=0;AY+=AR;AR=0}
 if(AY+h>PAGE){AP++;AX=AY=AR=0}
 if(!PAGES[AP])PAGES[AP]=mk(PAGE,PAGE);
 const r={c:PAGES[AP],x:AX,y:AY,w,h};AX+=w+1;AR=Math.max(AR,h+1);return r;
}
function flushSprites(){if(AP<24)return;CACHE.clear();PAGES=[];AX=AY=AR=AP=0}
const DIRECT=72;
function colourOf(P){return P.red?RED:COLS[(P.col|0)%5]}
/* returns how to draw person P seen by cam: {k, figure drawer at origin} */
function figure(cam,P){
 const vr=VARIANTS[(P.v|0)%VARIANTS.length];
 const k=cam.k*(P.size||1)*vr[0];
 const H=(P.dir||0)+cam.yaw;
 const walking=P.s!=null;
 const direct=k*SCALE>=(walking?26:DIRECT);
 let kk=k,HH=H,Q=P;
 if(!direct){
  const lv=Math.ceil(Math.log(k)/Math.log(1.14)-1e-6);kk=Math.pow(1.14,lv);
  const nd=kk<30?48:96,np=24;
  const d=((Math.round(H/TAU*nd)%nd)+nd)%nd;HH=d/nd*TAU;
  const bin=x=>((Math.floor(x*np)%np)+np)%np;
  const sb=walking?bin(P.s/STRIDE):-1,pb=P.ph!=null?bin(P.ph):-1;
  Q={v:P.v,col:P.col,red:P.red,pose:P.pose,var:P.var,size:P.size,wear:P.wear,hair:P.hair,bag:P.bag,arm:P.arm,
     s:walking?(Math.max(2,Math.floor(P.s/STRIDE))+(sb+.5)/np)*STRIDE:null,L:Infinity,ph:P.ph!=null?(pb+.5)/np:null};
  const key=[P.v%16,P.red?'r':(P.col|0)%5,(P.size||1)<.8?1:0,P.pose||'',(P.var|0)%12,P.wear||'',P.hair||'',P.bag||'',P.arm||'',d,nd,sb,pb,lv,cam.el.toFixed(2),cam.sun[0].toFixed(1),cam.sun[1].toFixed(1)].join();
  let S=CACHE.get(key);
  if(!S){
   const G=projectFigure(Q,HH,kk,cam.el,cam.sun),col=colourOf(P);
   const make=(box,fn)=>{const m=2+kk*.22,ax=Math.ceil((-Math.min(box[0],-kk*.22)+m*.3)*SCALE),ay=Math.ceil((-Math.min(box[1],-kk*.14)+2)*SCALE),
     w=ax+Math.ceil((Math.max(box[2],kk*.22)+m*.3)*SCALE),h=ay+Math.ceil((Math.max(box[3],kk*.13)+2)*SCALE);
    const r=cell(w,h),g=r.c.getContext('2d');g.save();g.beginPath();g.rect(r.x,r.y,w,h);g.clip();g.setTransform(SCALE,0,0,SCALE,r.x+ax,r.y+ay);fn(g);g.restore();return{...r,ax,ay}};
   S={k:kk,body:make(G.box,g=>paintFigure(g,G,col,kk)),sh:make(G.sbox,g=>{g.fillStyle='#000';for(const p of G.shadow)g.fill(p)})};
   CACHE.set(key,S);
  }
  const f=k/S.k/SCALE;
  const blit=(g,r,x,y)=>g.drawImage(r.c,r.x,r.y,r.w,r.h,x-r.ax*f,y-r.ay*f,r.w*f,r.h*f);
  return{k,body:(g,x,y)=>blit(g,S.body,x,y),shadow:(g,x,y)=>blit(g,S.sh,x,y)};
 }
 const G=projectFigure(P,H,k,cam.el,cam.sun),col=colourOf(P);
 return{k,body:(g,x,y)=>{g.save();g.translate(x,y);paintFigure(g,G,col,k);g.restore()},
  shadow:(g,x,y)=>{g.save();g.translate(x,y);g.fillStyle='#000';for(const p of G.shadow)g.fill(p);g.restore()}};
}
