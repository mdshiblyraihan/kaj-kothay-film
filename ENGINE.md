# Engine guide (read this, not the engine)

Film = pure function of time. `film.html` loads `lib/` then `shots/p01.js`..`p11.js`. Each part is ONE file; edit only yours. 1920x1080 units everywhere, `window.seek(t)` draws any moment.

## Never render on the laptop
```
git add shots/p07.js && git commit && git pull --rebase && git push      (others push to this repo too)
gh workflow run stills.yml -f at="7a,7b@0.9,p07s03@0.5,212.5"            shot id (= 3 stills) | shot@u | sentence@fraction | seconds | figures
gh run list --workflow stills --limit 3 ; gh run watch <id> ; gh run download <id> -n stills -D <new folder in your scratchpad>
gh workflow run render.yml -f from=200 -f to=240 -f draft=true            a range; -f allow_missing=true if shots are missing
gh workflow run render.yml -f sound=true                                  full film with effects + music built from sfx/ (no voice; voice: node sfx/final.js, see sfx/README.md)
gh workflow run render.yml -f draft=true -f lenient=true                   test only: text-area overlaps print LAYOUT lines instead of stopping
```
`node --check shots/p07.js` locally is fine. A JS error or a failed assert stops the run and prints it (`gh run view <id> --log-failed`).

## Shots and cues
```js
shot({id:'7c', from:['p07s05'], to:['p07s06',1], draw(g,s){...}});
```
Cue = `[sentenceId, fraction=0, offsetSeconds=0]` (ids in timing.json). Hard cut at `from`; the shot holds until the next one starts. NEVER write an absolute second.
`s.t` local seconds, `s.dur`, `s.u` 0..1, `s.cue(id,f,off)` local time of a cue, `s.since(id,f,off)` seconds after a cue (negative before), `s.once(key,fn)` cache for layouts.
The ground is already painted when draw() starts. Draw must depend only on `s` (no Math.random, no state): use `rng(seed)` / `hash(i)`.

## One complete shot
```js
shot({id:'8b',from:['p08s03'],to:['p08s04',1],draw(g,s){
 const cam=camera({k:64,yaw:-18*DEG,sx:760,sy:620}).zoom(1+.03*inout(s.u),960,540);
 const data=s.once('p',()=>{                                   // layouts once, in screen px -> world metres
  const base=camera({k:64,yaw:-18*DEG,sx:760,sy:620});
  const on=grid(87,10,-6,-4,1.3,1.1,{jitter:.12}).map((q,i)=>({x:q[0],y:q[1],...look(i,2)}));
  const out=loose(53,[1350,300,1840,950],60,{seed:8}).map((q,i)=>{const[x,y]=base.toWorld(...q);return{x,y,...look(i,4),red:true}});
  return{on,out};
 });
 assertCount(data.on.length+data.out.length,140,'8b');        // caption numbers are data
 const S=scene(cam);
 const plat=S.box({x:0,y:0,w:13.4,d:10.2,h:.8*inout(s.since('p08s03',.2)/1.1)+.02,mat:'white'});
 data.on.forEach((p,i)=>S.person({...p,on:plat,dir:sway(s.t,i)}));
 data.out.forEach((p,i)=>S.person({...p,pose:i%4?'stand':'wait'}));
 S.render(g); S.checkHeights();                                // nobody over 216 px
 flat(g,cam,-6.7,5.1,0,g=>{                                     // words lying along the platform edge
  text(g,[['৮৭ লাখ কাজ',150,600]],0,180,{in:s.since('p08s03',.4)});
 });
 text(g,[['ফারাক ',90,200],['৫৩ লাখ',150,600,CORAL]],1824,230,{align:'right',in:s.since('p08s04')});
 legend(g,'১ জন = ১ লাখ'); source(g,'World Bank, মার্চ ২০২৬'); credit(g);
}});
```

## Camera (`lib/camera.js`)
`camera({x,y,k,yaw,el,sx,sy,sun})`: world point (x,y) sits at screen (sx,sy); `k` px per metre; `yaw`, `el` (tilt, default 50°) in radians (`*DEG`). Sun is fixed `[1.25,.62]` unless the story needs otherwise.
`cam.p(X,Y,Z)`, `cam.toWorld(px,py)`, `cam.zoom(f,px,py)`, `cam.pan(dx,dy)`, `cam.with({...})`, `camMix(a,b,inout(u))`. World: X right, Y toward viewer, Z up.

## People
`S.person({x,y, dir, v, col, red, pose, var, s, ph, size, on, wear, hair, bag})`
- `dir` 0 faces the viewer; `face(dx,dy)` turns toward a world direction.
- `look(i,seed)` gives a mix of `v` (0..15 clothes/hair), `col` (0..4 ink), `var`. `red:true` = coral (left out / at risk only). `size:.68` child.
- `pose`: stand, wait, sitground, sitchair, carry (holds a sheet), push, bench, climb, point, raise, phone, hips.
- `s` = metres walked: legs walk, feet planted. `ph` 0..1 cycles bench/climb. `wear` shirt tee salwar saree lungi panjabi; `hair` short crop side bald long bun hijab orna cap helmet; `bag` none pack shoulder case.
- Walking: `walk(worldPath, s.t, t0, t1, {face, size})` -> `{x,y,dir,s}`; `S.person({...p,...walk(...)})`. About 1.2 m/s looks right. `stroll(path, s.t, speed, startDistance)` loops.
- Paths must not cross bodies or objects. Move a whole group by the same vector, front walkers first.

## Crowd layouts (`lib/crowd.js`, return [x,y] in the units you give)
`grid(n,cols,x0,y0,dx,dy,{jitter})`, `fillCrowd(box,dx,dy,{keep})`, `loose(n, box|polygon, minDist, {keep,squash})` (exact n or throws), `ring(n,cx,cy,rx,ry)`, `alongPaths(paths,n)`, `assign(from,to)`, `inBox`, `inEllipse`.
Text-shaped clearing: `const m=mask(g=>{...draw any text/shape in 1920x1080...})`, then drop people where `covers(m,sx,sy,heightPx)`. Person height on screen ≈ `k*1.14` px.

## Objects (`lib/world.js`, `lib/sets.js`)
All cast the same sun shadow and sort correctly.
- `S.box({x,y,w,d,h,rot,z0,mat,top(g,cam,z),on})` or `{pts:[[x,y]...]}` any footprint; returns a handle for `on:`. mats: white, ink, mid, pale, coral. `S.cylinder({x,y,r,h})`.
- `S.rope([[x,y,z],...],{sag,width,color})`. `S.item({x,y,draw(g,cam),shadow(g,cam),key})` for anything else: use `drawPrism(g,cam,pts,z0,z1,mat)` and `shadowPrism(g,cam,pts,z0,z1)` inside.
- `S.decal((g,cam)=>groundPoly(g,cam,pts,{fill,stroke,width,dash}))` paint on the floor. `rect()`, `circlePts()`.
- `chair(S,{x,y,scale,turn,sitter})` (sitting person: `scale:.66,sitter:true`, same x,y, turn = dir). `stairs(S,{first,outline})` + `STAIR.cam()` for 11d (see shots/p04.js). `ladder` (below), `table(S,{x,y,w,d,h,rot})`, `cart(S,{x,y,dir,load})`. Cart is 1.08 m ahead of its pusher; bench .62 m.
- Flat scenery without people (roofs, phone, wheel): decals, boxes, custom items.

## Object kit (`lib/objects.js`) : use these before drawing your own
All take `{x,y,turn=0,scale=1,on}` (metres; `on` = box handle), share the sun and shading, sort against people.
```js
desk(S,{x,y,turn,w,d,h,screen:true})      // turn = heading of the user; returns .seat [x,y] for that person (+ chair(..,sitter:true))
robotArm(S,{x,y,turn,a1:.5,a2:1.9,grip,mat})   // animate a1/a2/grip from s.t ; returns .tip [x,y,z]
chip(S,{x,y,size,h,traces:[[[x,y],...]],signal:s.t})
factory(S,{x,y,w,d,h,teeth,rise,chimneys,turn})
apartment(S,{x,y,w,d,floors:6.5,floorH,bays,turn})   // floors may be fractional while rising
pallet(S,{x,y,count,cols,rows,box:[.46,.46,.34],base})   // exactly count cartons
sheet(S,{x,y,z,w,d,turn,title:'ছুটি',size:34,lines,dashed})
rickshaw(S,{x,y,turn:face(dx,dy),s:metres,driver:{v,col},passenger:{v,col}})
boat(S,{x,y,turn,shelter,oar})   tree(S,{x,y,scale,seed})
pylon(S,{x,y,h,turn})            // returns .wireAt (six [x,y,z]) for S.rope
door(S,{x,y,w,h,open,panel,turn})   barrier(S,{x,y,len,turn})
const L=ladder(S,{x,y,h,run,turn}); S.person({...L.at(.6),pose:'climb',ph})   // turn = faces out from the object
```
Own shapes: `const M=model(S,{x,y,turn}); M.box(x0,x1,y0,y1,z0,z1,'mid'); M.extrude(profile,'x',a,b,mat); M.cyl(x,y,r,z0,z1); M.bar(a,b,width); M.face(pts,fill,layer,{normal}); M.add();`
`figures.html` page 8 (`gh workflow run stills.yml -f at=figures`) shows the kit.

## Text areas
No pill behind source/credit. Call `S.clearText({source:'...',legend:'...'})` before adding filler people; `strict:true` for counted crowds (lay them out clear).
Needs from the engine: add a line in `docs/engine-requests.md`.

## Type (`lib/type.js`)
`text(g, [[str,size,weight,colour,stretch]...], x, baseline, {align,gap,in,alpha})`: `in` = `s.since(...)`, whole-line fade and rise. Lead 100-250 weight, key 500-600 and 1.5-2.5x bigger; size >= 26 (asserted). Bangla digits (`BN(360)`). One coral word at most.
`flat(g,cam,X,Y,angle,g=>text(...))` lays type on the floor (angle 0 along world X). Keep it off people: clear the crowd there.
`source(g,'...')` bottom left, `credit(g)` bottom right in every shot, `legend(g,'১ জন = ১ কোটি')` top right.

## Speed
Sprites are cached below 72 px-per-metre; up to ~4000 small people per frame is fine (about 1 s/frame). Keep `mask()` and layouts inside `s.once`.
