// ===================== manual bow aim (run 77, feature 7: touch controls) =====================
// TAP  YAY (or B): unchanged — Kael draws and looses at the locked target / the nearest foe in front.
// HOLD YAY past the full draw: Kael HOLDS the drawn arrow instead of loosing it. The camera moves in over his shoulder,
//   a dotted arc shows where the arrow will fly and a marker shows where it lands (red ring = it hits a foe).
//   Drag the thumb that holds YAY (or the camera finger / the mouse) to aim: left-right turns, up-down raises the bow.
//   RELEASE to loose. KAÇIN cancels the shot (arrow put back, he dodges). Holding the draw costs stamina; at 0 he looses.
// Aim assist: when the aim ray passes within ~3.2° of a foe's body, the arrow is aimed at that foe (with lead), the way the
//   tapped shot does. Without one it flies straight down the aimed line (gravity compensated at 30 m), so it can hit deer,
//   foes the assist missed, or nothing.
const BAIM={held:false,on:false,yaw:0,pit:0,lx:0,ly:0,moved:0,
 hold:.405,holdOld:.3,      // the shot is frozen here (BOWD: full draw at .39, release at .42)
 sensX:.0052,sensY:.0042,pitMin:-.42,pitMax:.5,assist:.056,range:46,
 camDist:3.1,camD0:null,camSide:.75,drain:4,
 sim:null,foe:null,hint:0,cv:null,ctx:null,shots:0,cancels:0};
function bowAimDown(){BAIM.held=true;BAIM.moved=0;useBow()}
function bowAimUp(){BAIM.held=false}
// drag in screen pixels; returns true when the drag was used for aiming (so the camera handler skips it)
function bowAimDrag(dx,dy){if(!BAIM.on)return false;BAIM.yaw-=dx*BAIM.sensX;BAIM.pit=cl(BAIM.pit-dy*BAIM.sensY,BAIM.pitMin,BAIM.pitMax);
 BAIM.moved+=Math.abs(dx)+Math.abs(dy);if(BAIM.moved>8)P.bowT=null;return true}
const bowAimDir=()=>{const c=Math.cos(BAIM.pit);return[Math.sin(BAIM.yaw)*c,Math.sin(BAIM.pit),Math.cos(BAIM.yaw)*c]};
// the point the arrow is loosed at when no foe is picked: 30 m down the aimed line from the bow
function bowAimPoint(){const d=bowAimDir();return[P.x+d[0]*30,P.y+1.45+d[1]*30,P.z+d[2]*30]}
// called from updateShoot with the shot time; returns the (possibly frozen) shot time
function bowAimHold(st){const h=BOWD.on?BAIM.hold:BAIM.holdOld;
 if(!BAIM.held||P.shot||st<=h){return st}
 if(!BAIM.on)bowAimBegin();
 P.t=(P.shOff||0)+h;return h}
function bowAimBegin(){BAIM.on=true;BAIM.yaw=P.yaw;BAIM.moved=0;const t=P.bowT&&!P.bowT.dead?P.bowT:null;
 if(t){const to=heroBowTo(t),dh=Math.hypot(to[0]-P.x,to[2]-P.z)||1;BAIM.pit=cl(Math.atan2(to[1]-(P.y+1.45),dh),BAIM.pitMin,BAIM.pitMax)}else BAIM.pit=.03;
 if(BAIM.camD0===null)BAIM.camD0=CAM.dist;
 if(BAIM.hint<3){BAIM.hint++;note('Nişan: sürükle · bırak: at · KAÇIN: vazgeç')}}
function bowAimEnd(){BAIM.on=false;BAIM.sim=null;BAIM.foe=null}
// the foe the aim ray passes closest to (angle), within BAIM.assist
function bowAimAssist(){const d=bowAimDir(),O=[P.x,P.y+1.45,P.z];let best=null,be=BAIM.assist;
 for(const f of foes()){const fy=f===DRAGON?f.y+2:(f.y||hAt(f.x,f.z))+(f.big?1.4:isWolf(f)?.6:.8),v=[f.x-O[0],fy-O[1],f.z-O[2]],L=Math.hypot(v[0],v[1],v[2]);
  if(L<1.5||L>BAIM.range)continue;const c=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/L;if(c<.9)continue;
  // angular error, loosened for big bodies (the dragon, giants) by their radius
  const rad=f===DRAGON?3:f.big||f.boss?1:isWolf(f)?.65:.5,e=Math.acos(Math.min(1,c))-Math.atan(rad*.5/L);if(e<be){be=e;best=f}}
 return best}
// the arrow's flight, exactly as shootArrow + updateArrows would fly it (same speed, gravity and hit tests)
function bowAimSim(){const from=BOWD.on&&BOWD.tip&&BOWD.tip.every(isFinite)&&Math.hypot(BOWD.tip[0]-P.x,BOWD.tip[2]-P.z)<1.6?BOWD.tip.slice():[P.x+Math.sin(P.yaw)*.5,P.y+1.45,P.z+Math.cos(P.yaw)*.5];
 const foe=bowAimAssist(),to=foe?heroBowTo(foe):bowAimPoint(),sp=40,dx=to[0]-from[0],dz=to[2]-from[2],dh=Math.hypot(dx,dz)||1,t=dh/sp,vy=(to[1]-from[1])/t+4.9*t;
 let x=from[0],y=from[1],z=from[2],vx=dx/dh*sp,vz=dz/dh*sp,v=vy;const pts=[],dt=1/60;let hit=null,end=null;
 // only foes near the flight line (horizontal distance < 4 m, ahead) can be hit: keeps the 240-step flight cheap
 const ux=dx/dh,uz=dz/dh,near=foes().filter(f=>{const rx=f.x-from[0],rz=f.z-from[2],al=rx*ux+rz*uz;return al>-2&&Math.abs(rx*uz-rz*ux)<4});
 for(let i=0;i<240&&!end;i++){v-=9.8*dt;x+=vx*dt;y+=v*dt;z+=vz*dt;if(i%3===0)pts.push([x,y,z]);
  if(y<hAt(x,z)+.05){end=[x,hAt(x,z)+.05,z];break}
  for(const f of near){const big=f===DRAGON?3:f.big||f.boss?1.0:isWolf(f)?.65:.5,fy=f===DRAGON?f.y+2:(f.y||0)+(f.big?1.4:.8);if(Math.hypot(f.x-x,f.z-z)<big&&Math.abs(y-fy)<(f===DRAGON?3:1)){hit=f;end=[x,y,z];break}}}
 return{pts,end:end||[x,y,z],hit,foe,from}}
function bowAimTick(dt){const shooting=P.st==='shoot'&&P.alive;
 if(BAIM.on&&(!shooting||P.shot))bowAimEnd();
 if(BAIM.on){// holding the draw: stamina, cancel by dodge, the picked foe on release
  P.sta-=BAIM.drain*dt;P.staT=.6;if(P.sta<=0){P.sta=0;BAIM.held=false}
  if(take('dodge')){BAIM.cancels++;bowAimEnd();BAIM.held=false;P.st='move';P.t=0;P.shOff=0;P.bowT=null;startDodge()}
  else{BAIM.sim=bowAimSim();BAIM.foe=BAIM.sim.foe;if(!BAIM.held){P.bowT=BAIM.foe;BAIM.shots++}}}
 // camera: over the shoulder along the aim while holding, back out afterwards
 CAM.side=lp(CAM.side||0,BAIM.on?BAIM.camSide:0,Math.min(1,dt*(BAIM.on?8:6)));if(Math.abs(CAM.side)<.002)CAM.side=0;
 if(BAIM.on){const k=Math.min(1,dt*14);CAM.yaw+=angd(BAIM.yaw,CAM.yaw)*k;CAM.pitch=lp(CAM.pitch,cl(.1-BAIM.pit*.75,-.12,1.1),k);CAM.dist=lp(CAM.dist,BAIM.camDist,Math.min(1,dt*8))}
 else if(BAIM.camD0!==null){CAM.dist=lp(CAM.dist,BAIM.camD0,Math.min(1,dt*6));if(Math.abs(CAM.dist-BAIM.camD0)<.01){CAM.dist=BAIM.camD0;BAIM.camD0=null}}}
// the face of the held aim in updateShoot (instead of turning to the auto target)
const bowAimFacing=()=>BAIM.on?BAIM.yaw:null;
// ---------- overlay: dotted arc + landing marker (2D canvas over the 3D view, under the buttons)
function bowAimDraw(){if(!BAIM.on||!BAIM.sim){if(BAIM.cv&&BAIM.cv.style.display!=='none'){BAIM.cv.style.display='none'}return}
 if(!BAIM.cv){const c=document.createElement('canvas');c.id='aimcv';c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:4';document.body.appendChild(c);BAIM.cv=c;BAIM.ctx=c.getContext('2d')}
 const c=BAIM.cv,g=BAIM.ctx,W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
 c.style.display='block';g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const S=BAIM.sim,red=!!(S.hit||S.foe);
 const n=S.pts.length;for(let i=1;i<n;i++){const p=project(S.pts[i][0],S.pts[i][1],S.pts[i][2]);if(!p)continue;const a=.85*(1-i/(n+4));g.fillStyle=red?`rgba(255,110,90,${a})`:`rgba(255,245,220,${a})`;g.beginPath();g.arc(p[0],p[1],Math.max(1.5,3.2-i*.08),0,7);g.fill()}
 const e=project(S.end[0],S.end[1],S.end[2]);if(e){g.lineWidth=2;g.strokeStyle=red?'rgba(255,70,50,.95)':'rgba(255,255,255,.9)';g.beginPath();g.arc(e[0],e[1],red?13:9,0,7);g.stroke();
  g.beginPath();g.moveTo(e[0]-5,e[1]);g.lineTo(e[0]+5,e[1]);g.moveTo(e[0],e[1]-5);g.lineTo(e[0],e[1]+5);g.stroke()}}
