'use strict';
/* Crowd layouts (in any 2D units: screen pixels then cam.toWorld, or metres) and walking. */
/* neat rows: returns n points filling cols */
function grid(n,cols,x0,y0,dx,dy,{jitter=0,seed=1}={}){const r=rng(seed);return[...Array(n)].map((_,i)=>[x0+(i%cols)*dx+r.range(-jitter,jitter),y0+Math.floor(i/cols)*dy+r.range(-jitter,jitter)])}
/* dense packed field over a box, staggered rows; keep(x,y) false = clearing */
function fillCrowd([x0,y0,x1,y1],dx,dy,{seed=1,jitter=.22,keep=null}={}){
 const r=rng(seed),o=[];let row=0;
 for(let y=y0;y<y1;y+=dy,row++)for(let x=x0+(row%2)*dx/2;x<x1;x+=dx){const p=[x+r.range(-dx,dx)*jitter,y+r.range(-dy,dy)*jitter];if(!keep||keep(...p))o.push(p)}
 return o;
}
/* loose crowd: exactly n points with minimum spacing. region = box [x0,y0,x1,y1] or polygon outline.
   squash: how much closer rows may be than neighbours in a row */
function loose(n,region,minDist,{seed=1,keep=null,squash=1}={}){
 const r=rng(seed),poly=Array.isArray(region[0])?region:null;
 const b=poly?[Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1]))]:region;
 const o=[];
 for(let tries=0;o.length<n&&tries<n*4000;tries++){
  const x=r.range(b[0],b[2]),y=r.range(b[1],b[3]);
  if(poly&&!inPoly(x,y,poly))continue;if(keep&&!keep(x,y))continue;
  if(o.some(q=>Math.hypot(x-q[0],(y-q[1])*squash)<minDist))continue;
  o.push([x,y]);
 }
 assertCount(o.length,n,'loose crowd (make the region bigger or minDist smaller)');
 return o;
}
function ring(n,cx,cy,rx,ry=rx,a0=0,a1=TAU){const full=Math.abs(a1-a0-TAU)<1e-6;return[...Array(n)].map((_,i)=>{const a=lerp(a0,a1,full?i/n:(i+.5)/n);return[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]})}
function pathLength(p){let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l}
function pathAt(p,d){
 for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  if(d<=l||i==p.length-1){const u=l?clamp(d/l):0;return[lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u),face(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])]}d-=l}
}
/* n points evenly along one path or several */
function alongPaths(paths,n){const L=paths.map(pathLength),T=L.reduce((a,b)=>a+b,0);return[...Array(n)].map((_,i)=>{let d=(i+.5)/n*T,j=0;while(d>L[j]&&j<paths.length-1)d-=L[j++];const q=pathAt(paths[j],d);return[q[0],q[1]]})}
/* test functions for clearings: inside = blocked */
const inBox=(x0,y0,x1,y1)=>(x,y)=>x>x0&&x<x1&&y>y0&&y<y1;
const inEllipse=(cx,cy,rx,ry,pow=2)=>(x,y)=>Math.pow(Math.abs(x-cx)/rx,pow)+Math.pow(Math.abs(y-cy)/ry,pow)<1;
/* a mask from anything drawn in 1920x1080 (text, shapes): returns at(x,y) 0..255 */
function mask(draw){
 const c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=g.strokeStyle='#000';draw(g);
 const d=g.getImageData(0,0,W,H).data;
 return(x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<W&&y<H?d[(y*W+x)*4+3]:0};
}
/* would a person standing at screen (x,y), h pixels tall, cover the mask? */
function covers(at,x,y,h){const w=h*.22;for(const[a,b]of[[0,.02],[0,-.35],[0,-.7],[0,-1.05],[-1,-.45],[1,-.45],[-.8,-.8],[.8,-.8]])if(at(x+a*w,y+b*h)>60)return true;return false}
/* pair two point sets so paths do not cross much */
function assign(from,to){
 assertCount(from.length,to.length,'assign');
 const n=from.length,fi=[...Array(n).keys()].sort((a,b)=>from[a][0]-from[b][0]),ti=[...Array(n).keys()].sort((a,b)=>to[a][0]-to[b][0]);
 const res=new Array(n),G=Math.max(4,Math.round(Math.sqrt(n)));
 for(let s=0;s<n;s+=G){const f=fi.slice(s,s+G).sort((a,b)=>from[a][1]-from[b][1]),t=ti.slice(s,s+G).sort((a,b)=>to[a][1]-to[b][1]);f.forEach((v,j)=>res[v]=to[t[j]])}
 return res;
}
/* walk a path (world metres) between local times t0 and t1: eased start and stop, feet planted, standing before
   and after. face: heading once arrived; startFace: heading before leaving. Returns {x,y,dir,s,L} for a person. */
function walk(path,t,t0,t1,{face:fd=null,size=1,startFace=null}={}){
 const len=pathLength(path);
 const u=prog(t,t0,t1),T=Math.max(.1,t1-t0);
 const a=Math.min(.3,.6/T),v=1/(1-a);                       // ease in and out, steady pace between
 const e=u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)*(1-u)/(2*a):v*(u-a/2);
 const d=clamp(e)*len,q=pathAt(path,d);
 const start=startFace??pathAt(path,0)[2],end=fd??pathAt(path,len)[2];
 const turn=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*ease(k);
 let dir=q[2];
 if(len>.05){dir=turn(start,dir,d/Math.min(.5,len/2));dir=turn(dir,end,1-(len-d)/Math.min(.5,len/2))}else dir=end;
 const moving=u>0&&u<1&&len>.05;
 return{x:q[0],y:q[1],dir:moving?dir:u<=0?start:end,s:moving?d/size:null,L:len/size};
}
/* keep walking forever along a path at speed m/s, starting at distance d0 */
function stroll(path,t,speed,d0=0,size=1){const L=pathLength(path),d=((d0+speed*t)%L+L)%L,q=pathAt(path,d);return{x:q[0],y:q[1],dir:q[2],s:(d0+speed*t)/size,L:Infinity}}
/* tiny life for standing people: turns the body a little, feet stay put at this size */
const sway=(t,i,amp=.1)=>Math.sin(t*.9+i*2.4)*amp;
/* mix of ink shades and variants for person i */
function look(i,seed=3){const h=hash(i*7.13+seed),h2=hash(i*3.77+seed*5);return{v:(h*16)|0,col:[0,0,1,1,2,3,4][(h2*7)|0],var:(hash(i+seed*11)*12)|0}}
