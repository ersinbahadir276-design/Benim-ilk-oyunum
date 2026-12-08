// ===================== red deer (feature 4): the second non-hostile wild species =====================
// Model: tools/sculpt/models/deer.mjs (stag, antlers + throat mane) and doe.mjs (hind), one skinned mesh each on 12 bones:
// body, neck, head, tail, 4 upper + 4 lower legs. DEER.NK/HD/TL/HIP/UP/LO must match DEER_RIG in deer.mjs.
// Herds of 3-5 (one stag) graze in the open forest. Behaviour per deer:
//   GRAZE (neck down, muzzle on the ground) <-> LOOK (head up, scans, ears) -> WALK to a new spot near the herd centre;
//   ALERT when Kael comes within the alert radius (crouched 9 m, walking 24 m, attacking 30 m, sprinting 34 m): head up,
//   faces him, tail raised (white rump), stamps a fore hoof; if he keeps coming (inside 60 % of the radius, or 2.5 s of
//   approach) it barks and FLEES; if he stays back the herd calms down after 4 s.
//   FLEE: the bark spreads to the herd (each mate reacts after 0.1-0.45 s), they gallop away from Kael together
//   (cohesion toward the herd's mean heading), swerve round water and the map edge, and settle 70 m away; the herd's home
//   moves to where it stopped.
// A sword swing near a deer scares it (deerSwing, no damage). Wolves hunt deer (49d-hunt.js): each deer flees from whichever
// threat is nearest relative to its alert radius (Kael or a wolf, deerThreat), and a killed deer lies as a carcass
// (deerDeadPose) until it respawns at its herd's home 5 minutes later, out of Kael's sight.
// Legs: distance-matched gait (phase advances with distance; each hoof is planted for a duty fraction and sweeps back by
// exactly the distance travelled), three gaits by speed: walk (lateral sequence), trot (diagonal pairs), gallop (rotary,
// with a flight phase, body rock and bob); gait changes cross-fade. Each hoof is placed on the ground under itself with an
// analytic two-bone solve (like the wolves); the body pitches with the slope and sinks where a leg would over-stretch.
const DEER={on:1,herds:5,dist:110,slots:12,H:.86,NK:[0,.1,.45],HD:[0,.72,.86],TL:[0,.13,-.53],
 HIP:[[.11,-.06,.36,-1],[-.11,-.06,.36,-1],[.11,-.03,-.4,1],[-.11,-.03,-.4,1]],UP:.41,LO:.43,
 walkV:1.15,respawn:300,startle:.6,wolfT:1.5,trotV:2.8,runV:8.5,acc:5,R:{crouch:9,walk:24,atk:30,sprint:34},flee:.6,approachT:2.5,calmT:4,safe:70,
 gaits:{walk:{S:1,d:.62,lift:.07,off:[.25,.75,0,.5]},trot:{S:1.5,d:.42,lift:.1,off:[0,.5,.5,0]},gallop:{S:2.4,d:.25,lift:.16,off:[.42,.52,0,.1]}},
 graze:null,gDip:.14,gHead:-.2,reach:.995,maxP:.45,maxD:.2};
const DEERS=[],DHERDS=[],dslots=[];
function deerSpot(R){for(let t=0;t<600;t++){const a=R()*6.283,d=180+R()*560,x=Math.cos(a)*d,z=Math.sin(a)*d;if(zoneAt(x,z)!=='forest'||depthAt(x,z)>.01)continue;
  if(Math.abs(hAt(x+3,z)-hAt(x-3,z))>1.4||Math.abs(hAt(x,z+3)-hAt(x,z-3))>1.4)continue;
  // an open glade: few trunks nearby
  let n=0;for(const tr of TREES){if(Math.abs(tr.x-x)<9&&Math.abs(tr.z-z)<9)n++;if(n>2)break}if(n<=2)return[x,z]}return[260,-260]}
function deerInit(){if(!DEER.on||!MODEL.deer||!MODEL.doe)return;const R=mkRng(4242);
 DEER.geoS=sculptGeo('deer');DEER.geoD=sculptGeo('doe');
 const{NK,HD,TL,HIP,UP}=DEER;DEER.bind=[[0,0,0],NK,HD,TL,...HIP.map(h=>[h[0],h[1],h[2]]),...HIP.map(h=>[h[0],h[1]-UP,h[2]])];
 DEER.graze=deerGrazeAng();
 for(let h=0;h<DEER.herds;h++){const[hx,hz]=deerSpot(R),herd={hx,hz,id:h,alarm:0,m:[]},n=3+Math.floor(R()*3);DHERDS.push(herd);
  for(let i=0;i<n;i++){const a=R()*6.283,r=2+R()*7,x=hx+Math.cos(a)*r,z=hz+Math.sin(a)*r,stag=i===0;
   const d={x,z,y:hAt(x,z),yaw:R()*6.283,tyaw:0,v:0,st:R()<.6?'graze':'look',t:R()*4,dur:3+R()*6,stag,sc:stag?rr(1,1.08):rr(.88,.96),herd,id:DEERS.length,
    ph:R()*6.28,gait:'walk',gPrev:null,gBlend:1,pitch:0,sink:0,nk:0,np:0,hy:0,hp:0,tail:0,stamp:0,react:0,appT:0,calmT:0,lastD:1e9,fleeT:0,ax:0,az:0,legs:[{},{},{},{}]};
   d.nk=d.st==='graze'?DEER.graze:0;herd.m.push(d);DEERS.push(d)}}
 const mk=(g)=>obj(g,{bones:new Float32Array(MAXB*12),out:.006,outCol:[.1,.07,.05],shade:.9,pbr:1,pos:[0,0,0],cull:DEER.dist+10});
 for(let i=0;i<DEER.slots;i++){const s={stag:mk(DEER.geoS),doe:mk(DEER.geoD),sh:obj(WG.shadow,{unlit:1,blend:1,col:[0,0,.03],noOff:0,shade:0}),d:null};s.sh.alpha=.3;s.stag.vis=s.doe.vis=s.sh.vis=false;dslots.push(s)}}
// neck pitch that puts the muzzle on the ground (head pitched .55 on top), found once by bisection on the rest skeleton
function deerGrazeAng(){const{H,NK,HD}=DEER,tip=[0,-.05,.3];let lo=0,hi=2.2;
 for(let k=0;k<30;k++){const a=(lo+hi)/2,N=mmul(mtrs([0,0,0],[DEER.gDip,0,0]),mtrs(NK,[a,0,0])),Hm=mmul(N,mtrs([HD[0]-NK[0],HD[1]-NK[1],HD[2]-NK[2]],[DEER.gHead,0,0])),p=mpt(Hm,tip);if(p[1]>-H+.06)lo=a;else hi=a}return(lo+hi)/2}
// alert radius for Kael's current state
function deerAlertR(){if(!P.alive)return 0;const R=DEER.R,m=typeof hcWildMul!=='undefined'?hcWildMul():1;if(P.crouch||(P.st==='use'&&P.useK==='kneel'))return R.crouch*m;if((P.spd||0)>4.2)return R.sprint*m;if(P.atk||P.heavy||P.rage>0)return R.atk*m;return R.walk*m}
function deerBark(d){if(typeof sfx==='undefined')return;const k=Math.hypot(d.x-P.x,d.z-P.z);if(k>60)return;sfx.tone(.16,d.stag?330:470,d.stag?210:300,.18*(1-k/66),'sawtooth')}
function deerFlee(d,delay=0){if(d.st==='flee'||d.dead)return;d.st='flee';d.t=-delay;d.fleeT=0;d.barked=delay>0;if(!delay)deerBark(d)}
function deerAlarm(herd,src){herd.alarm=1;for(const m of herd.m)if(m!==src&&!m.dead){if(src&&src.thr&&m.st!=='flee')m.thr=src.thr;deerFlee(m,.1+Math.random()*.35)}}
// sword swing: scares every deer in reach (no damage)
function deerSwing(r,arc){let n=0;for(const d of DEERS){if(d.dead||d.tame)continue;const dx=d.x-P.x,dz=d.z-P.z,k=Math.hypot(dx,dz);if(k>r+1.2)continue;
  if(k>1&&Math.abs(angd(Math.atan2(dx,dz),P.yaw))>arc)continue;d.trust=0;deerFlee(d);deerAlarm(d.herd,d);floatText(d.x,d.y+1.6,d.z,'!','red');n++}return n}
// Wolves are never a 'calm' threat: a deer that keeps one in view for 1.5 s moves off (DEER.wolfT).
// Kael (alert radius aR) or the wolf with the smallest distance/radius ratio. A deer keeps fleeing from the threat that
// started its flight (d.thr) until it is safe; mates alarmed by the herd take the alarm-giver's threat.
function deerThreat(d,aR){const R0=DEER.R.walk,wR=w=>typeof wolfDeerR!=='undefined'?wolfDeerR(w):0;
 let best=P,bq=aR>0?Math.hypot(d.x-P.x,d.z-P.z)/aR:1e9,bR=aR||R0;
 if(typeof wolves!=='undefined')for(const w of wolves){if(w.dead||w.tame)continue;const R=wR(w);if(!R)continue;
  const q=Math.hypot(d.x-w.x,d.z-w.z)/R;if(q<bq){bq=q;best=w;bR=R}}
 const t=d.thr;if(d.st==='flee'&&t&&!t.dead&&(bq>=1||best===t)){const R=t===P?aR||R0:wR(t)||R0;return{x:t.x,z:t.z,R}}
 d.thr=best;return{x:best.x,z:best.z,R:bR}}
function deerRevive(d){const h=d.herd,a=Math.random()*6.283,r=2+Math.random()*6;d.x=h.hx+Math.cos(a)*r;d.z=h.hz+Math.sin(a)*r;d.y=hAt(d.x,d.z);
 Object.assign(d,{dead:0,st:'graze',t:0,dur:4+Math.random()*6,v:0,pitch:0,sink:0,nk:DEER.graze,hp:DEER.gHead,hy:0,tail:0,meat:0,hide:0,life:undefined,wound:0,thr:null,legs:[{},{},{},{}],hr:null,lame:null})}
function updateDeer(dt){if(!DEERS.length)return;if(typeof deerTameTick!=='undefined')deerTameTick(dt);const aR=deerAlertR(),RN=Math.random;
 for(const herd of DHERDS){let cx=0,cz=0,hx=0,hz=0,n=0;for(const m of herd.m){if(m.dead)continue;n++;cx+=m.x;cz+=m.z;if(m.st==='flee'){hx+=Math.sin(m.yaw);hz+=Math.cos(m.yaw)}}herd.cx=n?cx/n:herd.hx;herd.cz=n?cz/n:herd.hz;herd.fh=Math.atan2(hx,hz);herd.fl=Math.hypot(hx,hz)>.01}
 for(const d of DEERS){const kd=Math.hypot(d.x-P.x,d.z-P.z),herd=d.herd;d.t+=dt;
  if(d.dead){d.dead+=dt;d.v=0;if(d.dead>DEER.respawn&&kd>120)deerRevive(d);continue}
  if(d.wound>0&&typeof deerBleed!=='undefined'){deerBleed(d,dt);if(d.dead)continue}
  if(typeof deerReactTick!=='undefined')deerReactTick(d,dt);
  if(kd>260&&d.st!=='flee'&&!d.tame){d.v=0;continue}
  // the threat this deer watches: Kael or a wolf, whichever is nearest relative to its alert radius
  const was=d.st,T=deerThreat(d,aR),dx=d.x-T.x,dz=d.z-T.z,dp=Math.hypot(dx,dz),tR=T.R;
  let want=0,face=null;d.stamp=Math.max(0,d.stamp-dt*3);
  // taming / companion states (49h-deertame.js) replace the wild-deer state machine below
  const TS=typeof deerTameStep!=='undefined'?deerTameStep(d,dt,kd):null;
  if(TS){want=TS.w;face=TS.f}else{
  const calmSt=d.st==='graze'||d.st==='look'||d.st==='walk';
  if(calmSt&&dp<tR){d.st='alert';d.t=0;d.appT=0;d.calmT=0;d.lastD=dp}
  if(d.st==='alert'){face=Math.atan2(-dx,-dz);
   if(dp<d.lastD-.05)d.appT+=dt;d.lastD=Math.min(d.lastD,dp);if(dp>tR*1.15)d.calmT+=dt;else d.calmT=0;
   if(d.t>.6&&d.stamp<=0&&Math.sin(d.t*5.5)>.97)d.stamp=1;
   if(dp<tR*DEER.flee||d.appT>DEER.approachT||(d.thr&&d.thr!==P&&d.t>DEER.wolfT)){
    // a charging wolf caught a grazing deer head-down: it startles for a moment before it bolts
    const st=d.thr&&d.thr!==P&&d.t<.05?(was==='graze'?DEER.startle:was==='look'||was==='walk'?DEER.startle*.4:0):0;deerFlee(d,st);d.barked=0;deerAlarm(herd,d)}
   else if(d.calmT>DEER.calmT){d.st='look';d.t=0;d.dur=2+RN()*3}}
  if(d.st==='flee'){if(d.t<0){face=Math.atan2(-dx,-dz)}else{if(!d.barked){d.barked=1;deerBark(d)}d.fleeT+=dt;
    let ay=Math.atan2(dx,dz);if(herd.fl)ay+=angd(herd.fh,ay)*.35;ay+=Math.sin(d.fleeT*1.3+d.id)*.25;
    // stay with the herd: steer toward the herd centre when straggling
    const kx=herd.cx-d.x,kz=herd.cz-d.z,kd=Math.hypot(kx,kz);if(kd>8)ay+=angd(Math.atan2(kx,kz),ay)*.3;
    face=ay;want=DEER.runV*(d.stag?1.05:1)*cl(.55+d.fleeT*.8,0,1)*(d.wound>0?DHUNT.slow:1);
    if(dp>DEER.safe&&d.fleeT>4){d.st='look';d.t=0;d.dur=3+RN()*3;herd.alarm=0;herd.hx=herd.cx;herd.hz=herd.cz}}}
  else if(d.st==='graze'){if(d.t>d.dur){d.st='look';d.t=0;d.dur=1.5+RN()*3}}
  else if(d.st==='look'){if(d.t>d.dur){if(RN()<.45){d.st='walk';d.t=0;const a=RN()*6.283,r=RN()*9;d.tx=herd.hx+Math.cos(a)*r;d.tz=herd.hz+Math.sin(a)*r}else{d.st='graze';d.t=0;d.dur=4+RN()*8}}}
  else if(d.st==='walk'){const kx=d.tx-d.x,kz=d.tz-d.z,k=Math.hypot(kx,kz);face=Math.atan2(kx,kz);want=DEER.walkV*cl(k/1.5,.3,1)*(k>14?DEER.trotV/DEER.walkV:1);if(k<.5||d.t>20){d.st='graze';d.t=0;d.dur=4+RN()*8}}}
  if(d.lame&&typeof deerLameWant!=='undefined')want=deerLameWant(d,want);
  if(face!==null){const da=angd(face,d.yaw),tr=(d.st==='flee'||d.st==='phide'?3.2:d.st==='alert'||d.tame?2.5:1.6)*dt;d.yaw+=cl(da,-tr,tr);if(Math.abs(da)>1.2&&want>DEER.trotV)want*=.6}
  d.v+=(want-d.v)*Math.min(1,dt*(want>d.v?DEER.acc*.5:DEER.acc));if(d.v<.02&&!want)d.v=0;
  const fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),step=d.v*dt,nx=d.x+fx*step,nz=d.z+fz*step;
  if(depthAt(nx+fx*1.4,nz+fz*1.4)>.05||Math.abs(nx)>WS-40||Math.abs(nz)>WS-40){d.yaw+=(d.id%2?1:-1)*PI*.5*Math.min(1,dt*4+.1);d.v*=.9;if(d.st==='walk'){d.st='look';d.t=0;d.dur=1}}
  else{d.x=nx;d.z=nz}
  d.y=hAt(d.x,d.z);
  // gait phase advances with distance (rate 2*pi / stride length)
  const g=d.v>DEER.trotV*1.35?'gallop':d.v>DEER.walkV*1.45?'trot':'walk';if(g!==d.gait){d.gPrev=d.gait;d.gait=g;d.gBlend=0}d.gBlend=Math.min(1,d.gBlend+dt*4);
  d.ph+=step*2*PI/(DEER.gaits[d.gait].S*d.sc);
  // neck/head targets
  let nkT=d.st==='graze'?DEER.graze:d.st==='flee'&&d.t>=0?.42:d.st==='walk'?.3:d.st==='alert'?-.12:0,hpT=d.st==='graze'?DEER.gHead:d.st==='alert'?.1:.05,hyT=0,tlT=0;
  if(d.st==='look'){hyT=Math.sin(d.t*1.3+d.id)*.6;nkT=-.05}
  if(d.st==='alert'||(d.st==='flee'&&d.t<0)){hyT=cl(angd(Math.atan2(-dx,-dz),d.yaw),-.9,.9);tlT=-.9;nkT=-.15}
  if(d.st==='flee'&&d.t>=0)tlT=-1.1;
  if(d.st==='graze')hyT=Math.sin(d.t*.7+d.id)*.12;
  if(TS){if(TS.nk!==undefined)nkT=TS.nk;if(TS.hp!==undefined)hpT=TS.hp;hyT=TS.hy||0;tlT=TS.tail||0}
  const k=Math.min(1,dt*(d.st==='alert'||d.st==='psense'||d.st==='flee'||d.st==='eatH'?7:d.st==='offer'?4.5:2.5));d.nk+=(nkT-d.nk)*k;d.hp+=(hpT-d.hp)*k;d.hy+=(hyT-d.hy)*k;d.tail+=(tlT-d.tail)*Math.min(1,dt*6);d.gd=(d.gd||0)+((d.st==='graze'||(d.st==='pgraze'&&TS&&TS.nk===DEER.graze)?DEER.gDip:0)-(d.gd||0))*Math.min(1,dt*2.5)}}
// hoof offset along the body (local units) and lift for gait g at cycle fraction u
function deerHoof(g,u,sc){const G=DEER.gaits[g],A=G.d*G.S/2;u=(u%1+1)%1;if(u<G.d)return{sw:A*(1-2*u/G.d),lift:0,st:1};const v=(u-G.d)/(1-G.d);return{sw:-A+2*A*sst(0,1,v),lift:Math.sqrt(Math.sin(PI*v))*G.lift,st:0}}
function deerPose(d,time,dt=1/60){if(d.dead){d.lk=null;return deerDeadPose(d,time)}const{H,HIP,UP,LO,NK,HD,TL}=DEER,sc=d.sc,L=UP+LO,moving=d.v>.05,G=DEER.gaits[d.gait],u0=d.ph/(2*PI);
 // gallop: body rocks (nose up at push-off, down at landing) and bobs with the flight phase; trot/walk: small bob
 const gw=d.gait==='gallop'?d.gBlend:d.gPrev==='gallop'?1-d.gBlend:0,cyc=u0%1;
 const bob=moving?(gw*.07*Math.sin(2*PI*cyc)+(1-gw)*(d.gait==='trot'?.018:.01)*Math.abs(Math.sin(2*PI*cyc*2))):Math.sin(time*1.5+d.id)*.004,rock=gw*.1*Math.cos(2*PI*cyc);
 // terrain: pitch from the ground under the front and back hips; sink where a leg would over-stretch
 const fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),e=.38*sc,hf=hAt(d.x+fx*e,d.z+fz*e),hb=hAt(d.x-fx*e,d.z-fz*e),tp=-cl(Math.atan2(hf-hb,2*e),-DEER.maxP,DEER.maxP);
 const RX=typeof deerReactPose!=='undefined'?deerReactPose(d,u0,moving):null,rp=RX?RX.pitch:0;d.rx=RX;
 if(d.sjolt>0)d.sjolt=Math.max(0,d.sjolt-dt*9);const crouch=gw*.06+(moving?.03*(1-gw):0)*Math.min(1,d.v/.4)+(RX?RX.dy:0)+(d.sjolt>0&&typeof DSENSE!=='undefined'?DSENSE.jolt*Math.sin(d.sjolt*PI):0);let M=mmul(mtrs([d.x+(RX?RX.ox:0),d.y+(H-crouch+bob)*sc,d.z+(RX?RX.oz:0)],[0,d.yaw,0]),mtrs([0,0,0],[d.pitch+rock+(d.gd||0)+rp,0,RX?RX.roll:0]));for(let k=0;k<12;k++)M[k]*=sc;
 let need=0;for(const hp of HIP){const hw=mpt(M,hp),q=(hw[1]-hAt(hw[0],hw[2]))/sc-L*.97;if(q>need)need=q}
 d.pitch+=(tp-d.pitch)*.2;d.sink+=(Math.min(need,DEER.maxD)-d.sink)*.25;M[13]-=d.sink*sc;
 const B=[M];const neck=mmul(M,mtrs(NK,[(RX?RX.nk:0)+d.nk+(moving&&d.st!=='graze'?Math.sin(2*PI*cyc*2)*.04*(1-gw):0)+gw*.08*Math.sin(2*PI*cyc+1),d.hy*.45+(RX?RX.ny:0),0]));
 const head=mmul(neck,mtrs([HD[0]-NK[0],HD[1]-NK[1],HD[2]-NK[2]],[d.hp,d.hy*.55,0]));
 const tail=mmul(M,mtrs(TL,[d.tail+Math.sin(time*(d.st==='alert'?9:2.4)+d.id)*.08,Math.sin(time*1.7+d.id)*.1,0]));B.push(neck,head,tail);
 const ups=[],lows=[],LG=[];let drop=0;const rollT=(M[4]*fz-M[6]*fx)/M[5],Lr=L*DEER.reach,lock=typeof deerLockBegin!=='undefined'&&DRLOCK.on;if(typeof deerLockBegin!=='undefined')deerLockBegin(d,dt);
 for(let l=0;l<4;l++){const hp=HIP[l],hw=mpt(M,hp),lg=d.legs[l];let sw=0,lift=0;
  if(moving){const a=deerHoof(d.gait,u0+G.off[l],sc);sw=a.sw;lift=a.lift;if(d.gBlend<1&&d.gPrev){const b=deerHoof(d.gPrev,u0+DEER.gaits[d.gPrev].off[l],sc),w=sst(0,1,d.gBlend);sw=lp(b.sw,sw,w);lift=lp(b.lift,lift,w)}}
  // fore-hoof stamp (49j-deersense.js deerStamp): folds up, holds, strikes down; not smoothed, so the strike stays sharp
  let stp=0;if(!moving&&d.stamp>0&&l===0){const a=typeof deerStamp!=='undefined'?deerStamp(d.stamp):{lift:Math.sin(d.stamp*PI)*.1,sw:0};lift=a.lift;sw=a.sw;stp=1;
   if(a.lift===0&&lg.lift>.02&&typeof deerStampHit!=='undefined')deerStampHit(d)}
  lg.sw=lp(lg.sw||0,sw,moving||stp?1:.15);lg.lift=lp(lg.lift||0,lift,moving||stp?1:.2);sw=lg.sw;lift=lg.lift;
  if(RX){sw+=RX.fsw;if(l>=2&&RX.kick){sw-=RX.kick*DERX.kickSw;lift+=RX.kick*DERX.kickLift}if(l===RX.lameLeg&&lift>0)lift+=RX.lameLift*Math.min(1,lift/.03)}
  let px=hw[0]+fx*sw*sc,pz=hw[2]+fz*sw*sc,dx=0,latN=0;
  // world-space hoof lock (49g-deerlock.js): the hoof's spot may differ from the gait's; sw/dx = its offset from the hip.
  // A body roll (hit flinch, limp hip hike) already leans the legs sideways by latN: the gait's hoof is there, and the
  // abduction below only adds what the pin needs beyond it
  if(lock){latN=-rollT*((hw[1]-hAt(hw[0],hw[2]))/sc-lift);px+=fz*latN*sc;pz-=fx*latN*sc;
   const r=deerLock(d,l,px,pz,lift,hw,moving);if(r[0]!==px||r[1]!==pz){px=r[0];pz=r[1];const ox=(px-hw[0])/sc,oz=(pz-hw[2])/sc;sw=ox*fx+oz*fz;dx=ox*fz-oz*fx}else{px-=fz*latN*sc;pz+=fx*latN*sc}lift=r[2]}
  const gy=hAt(px,pz),hh=(hw[1]-gy)/sc-lift;LG.push([hw,sw,hh,dx,latN]);
  // the body dips where a leg would have to over-stretch (stride extremes, steps down): inverted-pendulum bob
  const s2=sw*sw+(dx?dx-latN:0)**2;if(s2<Lr*Lr){const q=hh-Math.sqrt(Lr*Lr-s2);if(q>drop)drop=q}}
 drop=Math.min(drop,.14);for(const m of B)m[13]-=drop*sc;
 for(let l=0;l<4;l++){const hp=HIP[l],[hw,sw,,dx,latN]=LG[l],lg=d.legs[l],hv=Math.max(.15,LG[l][2]-drop),ab=dx?Math.atan2(dx,hv)-Math.atan2(latN,hv):0,hh=dx?hv*Math.hypot(hv,dx)/Math.hypot(hv,latN):hv;
  const dd=Math.min(Math.hypot(hh,sw),Lr),ga=Math.atan2(sw,hh),A=Math.acos(cl((UP*UP+dd*dd-LO*LO)/(2*UP*dd),-1,1)),K=Math.acos(cl((UP*UP+LO*LO-dd*dd)/(2*UP*LO),-1,1));
  const au=-(ga+hp[3]*A)-d.pitch-rock-(d.gd||0)-rp,al=hp[3]*(PI-K),U=mmul(M,mtrs([hp[0],hp[1],hp[2]],[au,0,ab]));ups.push(U);lows.push(mmul(U,mtrs([0,-UP,0],[al,0,0])));lg.reach=Math.hypot(hh,sw)/L}
 d.drop=drop;
 return B.concat(ups,lows)}
// a killed deer falls onto its side over 0.6 s and lies there: legs out, neck limp along the ground; the body is opened
// a little more (sinks) while wolves feed on it
function deerDeadPose(d){const{HIP,UP,NK,HD,TL}=DEER,sc=d.sc,u=sst(0,1,Math.min(1,d.dead/.6)),side=d.id%2?1:-1,roll=side*1.42*u,eat=Math.min(1,(d.eaten||0)/40);
 let M=mmul(mtrs([d.x,d.y+lp(DEER.H,.27-eat*.05,u)*sc,d.z],[0,d.yaw,0]),mtrs([0,0,0],[lp(d.pitch||0,0,u),0,roll]));for(let k=0;k<12;k++)M[k]*=sc;
 const neck=mmul(M,mtrs(NK,[lp(d.nk||0,.75,u),side*-.35*u,0])),head=mmul(neck,mtrs([HD[0]-NK[0],HD[1]-NK[1],HD[2]-NK[2]],[lp(d.hp||0,-.25,u),side*-.2*u,0])),tail=mmul(M,mtrs(TL,[-.2*u,0,0]));
 const B=[M,neck,head,tail],ups=[],lows=[];
 for(let l=0;l<4;l++){const hp=HIP[l],fr=l<2,U=mmul(M,mtrs([hp[0],hp[1],hp[2]],[lp(0,fr?-.55:.5,u)+(l%2?.12:-.12)*u,0,0]));ups.push(U);lows.push(mmul(U,mtrs([0,-UP,0],[hp[3]*.35*u,0,0])))}
 return B.concat(ups,lows)}
function drawDeer(time){if(!dslots.length)return;DEER.dtD=DEER.tD===undefined?1/60:cl(time-DEER.tD,0,.1);DEER.tD=time;const dmax=DEER.dist*([1,1,.8,.6][QUAL.QL]||1);
 const near=DEERS.map(d=>[Math.hypot(d.x-CAM.tx,d.z-CAM.tz),d]).filter(a=>a[0]<dmax).sort((a,b)=>a[0]-b[0]).slice(0,DEER.slots);
 for(let i=0;i<dslots.length;i++){const s=dslots[i],e=near[i];s.d=e?e[1]:null;s.stag.vis=s.doe.vis=s.sh.vis=false;if(!e)continue;const d=e[1],o=d.stag?s.stag:s.doe;
  const parts=deerPose(d,time,DEER.dtD),Bn=o.bones;parts.forEach((M,j)=>{const b=DEER.bind[j],q=j*12;for(let r=0;r<3;r++){Bn[q+r*4]=M[r];Bn[q+r*4+1]=M[4+r];Bn[q+r*4+2]=M[8+r];Bn[q+r*4+3]=M[12+r]-(M[r]*b[0]+M[4+r]*b[1]+M[8+r]*b[2])}});
  o.vis=true;o.pos=[d.x,d.y,d.z];d.parts=parts;
  const ss=.55*d.sc;s.sh.M=mtrs([d.x,d.y+.06,d.z],[0,d.yaw,0]);s.sh.M[0]*=ss;s.sh.M[2]*=ss;s.sh.M[8]*=ss*1.9;s.sh.M[10]*=ss*1.9;s.sh.vis=true}
 if(typeof drawBlood!=='undefined')drawBlood()}
