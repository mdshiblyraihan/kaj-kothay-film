'use strict';
// Shared constants, maths and canvas helpers. Everything is a pure function of its inputs.
const W=1920,H=1080,FPS=30,TAU=Math.PI*2;
const GROUND='#06363b',INK='#f3f7f6',CORAL='#ffb71b',SUB='#a9c6c5',PAPER='#f3f7f6',DARK='#06363b',MID='#0f8a86';
const F="'Anek Bangla'";
const q_=new URLSearchParams(location.search);
const SCALE=+q_.get('scale')||1;           // 0.5 = 960x540 draft. All layout stays in 1920x1080 units.

const clamp=(t,a=0,b=1)=>t<a?a:t>b?b:t;
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const inout=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const out=t=>1-Math.pow(1-clamp(t),3);
const inQ=t=>{t=clamp(t);return t*t};
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const span=(t,a,b)=>ease(prog(t,a,b));
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* seeded random: const r=rng(7); r() 0..1; r.range(a,b); r.int(n); r.pick(list) */
function rng(seed){
 let s=seed|0;
 const r=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 r.range=(a,b)=>a+r()*(b-a);r.int=n=>(r()*n)|0;r.pick=a=>a[(r()*a.length)|0];return r;
}
/* exact counts: assertCount(people.length, 42+78, '3b') */
function assertCount(got,want,label){if(got!==want)throw new Error(`count ${label}: drew ${got}, data says ${want}`)}
function assert(ok,msg){if(!ok)throw new Error(msg)}
const BN=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

/* plain canvas at device pixels */
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);
 c.addEventListener('contextlost',()=>{throw new Error('canvas memory lost: render this piece with SOFTWARE=1')});return c};
/* full-frame scratch layer that accepts 1920x1080 coordinates */
const LAYERS=new Map();
function layer(name,res=1){
 let c=LAYERS.get(name);
 if(!c){c=mk(W*SCALE*res,H*SCALE*res);LAYERS.set(name,c)}
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,c.width,c.height);
 g.setTransform(SCALE*res,0,0,SCALE*res,0,0);return g;
}
function mix(a,b,t){
 const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);
 return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],t)).toString(16).padStart(2,'0')).join('');
}
function polyPath(g,pts,close=true){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath()}
function hull(pts){
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const half=arr=>{const h=[];for(const p of arr){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h};
 return half(pts).concat(half(pts.slice().reverse()));
}
function inPoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
