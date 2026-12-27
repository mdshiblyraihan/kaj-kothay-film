// recolour the grey/coral film into film A's palette
const fs=require('fs'),path=require('path'),R=process.argv[2];
const h2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hx=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const ramp=(S,l)=>{for(let i=1;i<S.length;i++)if(l<=S[i][0]){const u=(l-S[i-1][0])/(S[i][0]-S[i-1][0]),a=h2(S[i-1][1]),b=h2(S[i][1]);return hx(a.map((v,k)=>v+(b[k]-v)*u))}return S[S.length-1][1]};
const T=[[0,'#021a1d'],[.14,'#02262a'],[.22,'#0a5257'],[.34,'#0c6f6e'],[.5,'#0f8a86'],[.62,'#4aa9a4'],[.76,'#a5cdca'],[.88,'#dcebe9'],[1,'#f3f7f6']];
const G=[[0,'#4a2f00'],[.3,'#8a5a00'],[.42,'#c98900'],[.52,'#ffb71b'],[.66,'#ffcb57'],[1,'#fff3d6']];
const map=h=>{const[r,g,b]=h2(h),l=(.3*r+.59*g+.11*b)/255;return r>b+25&&r>g+25?ramp(G,l):ramp(T,l)};
for(const d of['lib','shots'])for(const f of fs.readdirSync(path.join(R,d)).filter(f=>f.endsWith('.js'))){
 const p=path.join(R,d,f);let s=fs.readFileSync(p,'utf8');s=s.replace(/#[0-9a-f]{6}\b/gi,m=>map(m));
 if(f=='base.js')s=s.replace(/const GROUND=.*?;/,"const GROUND='#06363b',INK='#f3f7f6',CORAL='#ffb71b',SUB='#a9c6c5',PAPER='#f3f7f6',DARK='#06363b',MID='#0f8a86';");
 if(f=='engine.js')s=s.replace("rgba(255,255,255,.55)","rgba(255,255,255,.035)").replace("rgba(110,140,158,.14)","rgba(0,0,0,.14)");
 if(f=='world.js')s=s.replace(/const SHADOW=.*?;/,"const SHADOW='#011316';").replace('shadow=.19','shadow=.42');
 if(f=='objects.js')s=s.replace("dashed=false,color=INK","dashed=false,color=DARK").replace("color==INK?","color==DARK?");
 if(f=='figures.js')s=s.replace(/const INKSET=\[[\s\S]*?\];/,`const INKSET=[
 {top:'#f3f7f6',skin:'#c9dedb'},{top:'#0f8a86',skin:'#8cc6c2'},{top:'#5fb0ac',skin:'#cfe5e2'},{top:'#b9d8d5',skin:'#e6f1ef'},{top:'#0c716f',skin:'#79bab6'}];`)
  .replace(/hair:\[.*?\]\[i\]/,"hair:['#0a4a4f','#021f22','#083f43','#0a4a4f','#021f22'][i]").replace(/bag:\[.*?\]\[i\]/,"bag:['#0f8a86','#d5e7e5','#f3f7f6','#0c716f','#a5cdca'][i]").replace(/shoe:'#\w+'\}\)\)/,"shoe:'#021a1d'}))")
  .replace(/const RED=\{.*?\};/,"const RED={lap:'#ffd069',top:CORAL,skin:'#ffd98a',hair:'#8a5a00',bot:'#d99200',acc:'#ffd680',bag:'#a86f00',shoe:'#5a3a00'};");
 fs.writeFileSync(p,s)}
