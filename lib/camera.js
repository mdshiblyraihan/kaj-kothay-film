'use strict';
/* One orthographic camera for every object.
   World: ground plane X right, Y toward the viewer, Z up, in metres.
   {x,y}: world point that sits at screen {sx,sy}. k: pixels per metre (zoom). yaw: turn about vertical.
   el: tilt (angle above the ground, 50deg default). sun: shadow offset in screen axes per metre of height. */
const EL=50*Math.PI/180,DEG=Math.PI/180,SUN=[1.25,.62];
class Cam{
 constructor(o={}){Object.assign(this,{x:0,y:0,k:54,yaw:0,el:EL,sx:960,sy:540,sun:SUN},o);
  this.c=Math.cos(this.yaw);this.s=Math.sin(this.yaw);this.SE=Math.sin(this.el);this.CE=Math.cos(this.el)}
 with(o){return new Cam({...this,...o})}
 rot(X,Y){const dx=X-this.x,dy=Y-this.y;return[this.c*dx-this.s*dy,this.s*dx+this.c*dy]}
 p(X,Y,Z=0){const[rx,ry]=this.rot(X,Y);return[this.sx+this.k*rx,this.sy+this.k*(ry*this.SE-Z*this.CE)]}
 depth(X,Y){return this.rot(X,Y)[1]}
 /* screen pixel -> ground (or height Z) point */
 toWorld(px,py,Z=0){const rx=(px-this.sx)/this.k,ry=((py-this.sy)/this.k+Z*this.CE)/this.SE;return[this.x+this.c*rx+this.s*ry,this.y-this.s*rx+this.c*ry]}
 /* where the sun throws the point (X,Y,Z) on the floor at height z0 */
 sh(X,Y,Z,z0=0){const[a,b]=this.p(X,Y,z0),h=Z-z0;return[a+this.k*h*this.sun[0],b+this.k*h*this.sun[1]*this.SE]}
 /* zoom by f keeping the screen point (px,py) still */
 zoom(f,px=960,py=540){return this.with({k:this.k*f,sx:px+(this.sx-px)*f,sy:py+(this.sy-py)*f})}
 pan(dx,dy){return this.with({sx:this.sx+dx,sy:this.sy+dy})}
}
const camera=o=>new Cam(o);
/* ease between two cameras: camMix(a,b,inout(prog(s.t,1,3))) */
function camMix(a,b,u){
 if(u<=0)return a;if(u>=1)return b;
 const o={};for(const k of ['x','y','yaw','el','sx','sy'])o[k]=lerp(a[k],b[k],u);
 o.k=a.k*Math.pow(b.k/a.k,u);o.sun=[lerp(a.sun[0],b.sun[0],u),lerp(a.sun[1],b.sun[1],u)];
 return new Cam(o);
}
