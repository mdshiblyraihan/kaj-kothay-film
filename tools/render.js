// Runs on GitHub Actions only (never on the owner's laptop).
//   node tools/render.js stills <outDir> "<spec,spec,...>"     spec: 12.5 | p04s13@0.6 | 4d | 4d@0.6 | figures
//   node tools/render.js film <out.mp4> <fromFrame> <toFrame>  (end exclusive)
// env: SCALE=0.5 draft, ALLOW_MISSING=1 lets frames without a shot through, LENIENT=1 only logs text-area overlaps, CHROME=path,
//      SOFTWARE=1 draws without the graphics card (slower, but its memory cannot be lost; the wheel 7d needs it)
const puppeteer=require('puppeteer-core'),fs=require('fs'),path=require('path'),url=require('url'),cp=require('child_process');
const ROOT=path.join(__dirname,'..'),FPS=30,SCALE=+(process.env.SCALE||1);
const timing=JSON.parse(fs.readFileSync(path.join(ROOT,'timing.json'),'utf8'));
const save=(file,dataUrl)=>fs.writeFileSync(file,Buffer.from(dataUrl.slice(dataUrl.indexOf(',')+1),'base64'));
async function open(br,file,query=''){
 const g=await br.newPage();await g.setViewport({width:1920,height:1080});
 g.on('pageerror',e=>{console.error('PAGE ERROR:',e.stack||e.message);process.exit(1)});
 g.on('console',m=>{if(!/ERR_FILE_NOT_FOUND/.test(m.text()))console.log('page:',m.text())});
 await g.evaluateOnNewDocument((t,l)=>{window.TIMING_DATA=t;window.LENIENT=l},timing,!!process.env.LENIENT);
 await g.goto(url.pathToFileURL(path.join(ROOT,file)).href+query);
 await g.waitForFunction('window.__done',{timeout:120000});
 return g;
}
// draws one frame; returns the image and how much contrast it has (blank check)
const grab=(g,t,type,q)=>g.evaluate((t,type,q)=>{
 window.seek(t);
 const c=document.getElementById('c'),s=window.__probe||(window.__probe=document.createElement('canvas'));s.width=96;s.height=54;
 const x=s.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,96,54);const d=x.getImageData(0,0,96,54).data;
 let lo=255,hi=0;for(let i=0;i<d.length;i+=4){const v=(d[i]*2+d[i+1]*5+d[i+2])/8;if(v<lo)lo=v;if(v>hi)hi=v}
 return{img:c.toDataURL(type,q),range:hi-lo,missing:window.__missing,shot:window.__shot};
},t,type,q);
function times(spec,shots){
 const T=timing.sentences;
 let m=spec.match(/^(p\d\ds\d\d)(?:@([\d.]+))?$/);
 if(m){const s=T.find(x=>x.id===m[1]);return[[s.start+(s.end-s.start)*+(m[2]||0),spec]]}
 if(/^[\d.]+$/.test(spec)&&!shots.some(s=>s.id===spec))return[[+spec,spec]];
 const[id,u]=spec.split('@');const i=shots.findIndex(s=>s.id===id);
 if(i<0)throw new Error('unknown shot or time: '+spec);
 const s=shots[i],n=shots[i+1],end=n&&n.start-s.end<=1.6?n.start:s.end;
 return(u!=null?[+u]:[0,.5,.97]).map(k=>[s.start+(end-s.start)*k,`${id}_${Math.round(k*100)}`]);
}
(async()=>{
 const[mode,out,a,b]=process.argv.slice(2);
 const br=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,
  args:['--allow-file-access-from-files','--font-render-hinting=none','--force-color-profile=srgb','--no-sandbox',...(process.env.SOFTWARE?['--disable-gpu','--disable-accelerated-2d-canvas']:[])],protocolTimeout:600000});
 const t0=Date.now();let n=0,problems=[];
 if(mode==='stills'){
  fs.mkdirSync(out,{recursive:true});
  const specs=a.split(',').map(s=>s.trim()).filter(Boolean);
  if(specs.includes('figures')){
   const g=await open(br,'figures.html');const pages=await g.evaluate(()=>window.__pages);
   for(let i=0;i<pages;i++){const t=Date.now();save(path.join(out,`figures_${i+1}.png`),await g.evaluate(i=>window.page(i),i));console.log('figures page',i+1,Date.now()-t,'ms')}
  }
  const rest=specs.filter(s=>s!=='figures');
  if(rest.length){
   const g=await open(br,'film.html',`?scale=${SCALE}`);const shots=await g.evaluate(()=>window.__shots);
   for(const spec of rest)for(const[t,name]of times(spec,shots)){
    const s=Date.now(),f=Math.ceil(t*FPS-1e-6)/FPS,r=await grab(g,f,'image/png');
    save(path.join(out,`${String(Math.round(f*FPS)).padStart(5,'0')}_${name.replace(/[^\w.@-]/g,'_')}.png`),r.img);n++;
    console.log(name,'t='+f.toFixed(2),'shot',r.shot,Date.now()-s,'ms');
   }
  }
 }else if(mode==='film'){
  const from=+a,to=+b,g=await open(br,'film.html',`?scale=${SCALE}`);
  const ff=cp.spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r',String(FPS),'-i','-',
   '-vf','scale=in_range=full:in_color_matrix=bt601:out_range=limited:out_color_matrix=bt709,format=yuv420p',
   '-c:v','libx264','-preset',SCALE<1?'veryfast':'slow','-crf',SCALE<1?'23':'16','-g','60','-bf','2',
   '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-video_track_timescale','30000','-r',String(FPS),out],
   {stdio:['pipe','inherit','inherit']});
  const done=new Promise((ok,no)=>ff.on('close',c=>c?no(new Error('ffmpeg '+c)):ok()));
  for(let i=from;i<to;i++){
   const r=await grab(g,i/FPS,'image/jpeg',.97);
   if(r.range<40)problems.push(`frame ${i}: blank (contrast ${r.range|0})`);
   if(r.missing&&!process.env.ALLOW_MISSING)problems.push(`frame ${i}: no shot at ${(i/FPS).toFixed(2)}s`);
   if(!ff.stdin.write(Buffer.from(r.img.slice(r.img.indexOf(',')+1),'base64')))await new Promise(k=>ff.stdin.once('drain',k));
   n++;if(n%150===0)console.log(n,'/',to-from,((Date.now()-t0)/n|0),'ms per frame');
  }
  ff.stdin.end();await done;
 }else throw new Error('mode must be stills or film');
 await br.close();
 console.log(`SECONDS PER FRAME ${((Date.now()-t0)/1000/Math.max(1,n)).toFixed(3)} (${n} frames)`);
 if(problems.length){console.error(problems.slice(0,30).join('\n'),`\n${problems.length} bad frames`);process.exit(1)}
})().catch(e=>{console.error(e);process.exit(1)});
