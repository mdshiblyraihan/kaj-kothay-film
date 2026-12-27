'use strict';
/* Shot registry, cues and the frame clock. window.seek(seconds) draws any moment. */
const SHOTS=[];
let TIMING=null,SENT=null,GAPS=null;
/* register: shot({id:'4d', from:['p04s12'], to:['p04s13',1], draw(g,s){...}}) ; cue = [sentenceId, fraction=0, offsetSeconds=0] */
function shot(def){assert(!SHOTS.some(s=>s.id==def.id),'duplicate shot '+def.id);
 // full-screen cards live in shots/a*.js; they get a very slow push so a held card never looks frozen
 def.card=/shots\/a\d+\.js/.test((document.currentScript||{}).src||'');SHOTS.push(def)}
function cue(id,frac=0,off=0){const s=SENT.get(id);assert(s,'no sentence '+id);return s.start+(s.end-s.start)*frac+off}
const asCue=c=>typeof c=='string'?cue(c):cue(...c);
function loadTiming(t){TIMING=t;SENT=new Map(t.sentences.map(s=>[s.id,s]));
 for(const s of SHOTS){s.start=asCue(s.from);s.end=s.to?asCue(typeof s.to=='string'?[s.to,1]:s.to):s.start+1}
 SHOTS.sort((a,b)=>a.start-b.start);}
const CANVAS=document.getElementById('c');
CANVAS.width=W*SCALE;CANVAS.height=H*SCALE;
const CTX=CANVAS.getContext('2d');
const GND=mk(W*SCALE,H*SCALE),GRN=mk(W*SCALE,H*SCALE);
function prepare(){
 let g=GND.getContext('2d');g.scale(SCALE,SCALE);g.fillStyle=GROUND;g.fillRect(0,0,W,H);
 const lg=g.createLinearGradient(0,0,W,H);lg.addColorStop(0,'rgba(255,255,255,.035)');lg.addColorStop(.5,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(0,0,0,.14)');
 g.fillStyle=lg;g.fillRect(0,0,W,H);
 // fixed paper grain
 g=GRN.getContext('2d');const r=rng(99),n=mk(480,480),x=n.getContext('2d'),d=x.createImageData(480,480);
 for(let i=0;i<d.data.length;i+=4){const v=r()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=r()*9}
 x.putImageData(d,0,0);g.fillStyle=g.createPattern(n,'repeat');g.fillRect(0,0,GRN.width,GRN.height);
}
function bg(g){g.drawImage(GND,0,0,W,H)}
function activeShot(t){
 let a=null,i=-1;for(let j=0;j<SHOTS.length;j++)if(SHOTS[j].start<=t+1e-6){a=SHOTS[j];i=j}
 if(!a){const f=SHOTS[0];return f&&f.start-t<1?{shot:f,local:0}:null}
 const next=SHOTS[i+1];
 // a shot holds through the pause after its last sentence; a longer hole means a shot is missing
 if(t>a.end+1.6&&(!next||next.start-a.end>1.6)&&t<TIMING.length-.001&&!a.tail)return null;
 return{shot:a,local:t-a.start};
}
const PUSH=mk(W*SCALE,H*SCALE);
function push(g,k){const p=PUSH.getContext('2d');p.globalCompositeOperation='copy';p.drawImage(CANVAS,0,0);
 g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const w=W*SCALE,h=H*SCALE;g.drawImage(PUSH,w*(1-k)/2,h*(1-k)/2,w*k,h*k);g.restore()}
const STORE=new Map();
function seek(T){
 flushSprites();const g=CTX;g.setTransform(SCALE,0,0,SCALE,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';
 bg(g);
 const a=activeShot(T);window.__missing=!a;window.__shot=a?a.shot.id:null;
 if(a){
  const sh=a.shot,dur=(()=>{const i=SHOTS.indexOf(sh),n=SHOTS[i+1];return n&&n.start-sh.end<=1.6?n.start-sh.start:sh.end-sh.start})();
  const s={t:a.local,T,dur,u:clamp(a.local/dur),id:sh.id,
   cue:(id,f=0,o=0)=>cue(id,f,o)-sh.start,          // local time of a cue
   since:(id,f=0,o=0)=>T-cue(id,f,o),               // seconds since a cue (negative before it)
   once:(key,fn)=>{const k=sh.id+'/'+key;if(!STORE.has(k))STORE.set(k,fn());return STORE.get(k)}};
  g.save();sh.draw(g,s);g.restore();
  if(sh.card)push(g,1+Math.min(.014,dur*.004)*s.u);
 }else{text(g,[['দৃশ্য নেই '+T.toFixed(2),60,200,CORAL]],960,540,{align:'center'})}
 g.drawImage(GRN,0,0,W,H);
}
async function boot(){
 const s='আজ৩,৬০০শিশুকোটি©ঃ';
 await Promise.all([100,200,300,400,500,600].map(w=>document.fonts.load(`${w} 100px ${F}`,s)));
 await document.fonts.load(`600 100px ${F}`,'A2024');await document.fonts.ready;
 prepare();
 loadTiming(window.TIMING_DATA||await(await fetch('timing.json')).json());
 window.seek=seek;
 window.__shots=SHOTS.map(s=>({id:s.id,start:s.start,end:s.end}));window.__length=TIMING.length;window.__done=true;
 const q=new URLSearchParams(location.search);
 if(q.has('t'))seek(+q.get('t'));
 if(q.has('play')){const from=+q.get('play')||0,t0=performance.now();const f=n=>{seek((from+(n-t0)/1000)%TIMING.length);requestAnimationFrame(f)};requestAnimationFrame(f)}
}
