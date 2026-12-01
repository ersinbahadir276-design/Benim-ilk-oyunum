// ===================== Veyra: hair, skirt flaps and tail as damped pendulums =====================
// Bones 15–19 of Veyra's rig (hair, skirtF, skirtB, tail, hair2) used to follow fixed sine waves plus a speed term:
// the hair never reacted to stopping, turning or the wind, and the front skirt flap was pushed BACK into the thigh when
// a knee came up (old r[16] = -(LhX+RhX)·.4). Each bone is now a damped pendulum in two axes (pitch = back/forward,
// roll = sideways) driven by what the body really does, measured from her position:
//  - inertia: forward/sideways acceleration of the body (incl. the centripetal part when she turns while moving)
//    swings the tip the other way (θ'' += a/L), with ω² = s·g/L (s = stiffness over a free pendulum);
//  - air: the world wind (windAt, the same wind the grass and Kael's cape use) minus her own velocity pushes the
//    tip downstream (∝ cd·u·|u|), so hair streams back when she runs and blows sideways in a cross wind;
//  - gravity: the target is set in WORLD pitch/roll, so the hair keeps hanging when she bows or leans (comp = how much
//    of the parent's pitch is undone; the stiffer tail mostly follows the hips);
//  - hair2 hangs from the hair bone: its spring pulls toward the hair's current angle, so the tip lags = a whip;
//  - collision: in the hips frame the front flap's tip stays ≥ VCLOTH.thR in front of both thighs (flapLim), the back
//    flap's tip as far behind them; the long hair may not swing into the back of the neck (lim[0]). Contacts are inelastic.
// Runs in drawVeyra after the foot IK (thigh angles are final). The step is SIMULATION time, summed in VCLOTH.acc by
// updateVeyra(dt): GT.time keeps running in real time through pause, hit-stop and slow motion, and a body that is
// frozen in sim time must not look like a sudden stop to the cloth. No sim time since the last draw (pause, story
// frames, menus) re-applies the last state; more than 0.5 s (she was off screen) restarts from her current motion. VCLOTH.on=0 restores the old sine motion.
const VCLOTH={on:1,acc:0,g:9.8,flapL:.22,thR:.065,t:0,init:false,px:0,pz:0,pyaw:0,vf:0,vl:0,af:0,al:0,yr:0,last:null,
 B:[{n:'hair',i:15,L:.32,s:1.6,z:.5,cd:.016,th0:.12,lim:[-.08,1.25],rl:.55,comp:1,par:2},
    {n:'hair2',i:19,L:.3,s:1.9,z:.42,cd:.012,th0:.06,lim:[-.35,.9],rl:.45,comp:0,chain:0},
    {n:'skirtF',i:16,L:.24,s:3.2,z:.7,cd:.006,th0:0,lim:[-1.9,.45],rl:.22,comp:.6,par:0},
    {n:'skirtB',i:17,L:.26,s:3.2,z:.7,cd:.006,th0:.08,lim:[-.45,1.9],rl:.22,comp:.6,par:0},
    {n:'tail',i:18,L:.5,s:2.4,z:.35,cd:.004,th0:.3,lim:[-.45,1.2],rl:.8,comp:.3,par:0}]};
function vClothReset(){VCLOTH.init=false}
// thigh pitch in the hips frame from its final local rotation (θ of the thigh's hanging axis; + = leg behind)
const thighPitch=m=>Math.atan2(m[7],m[4]);
// skirt flap limit against one thigh (hips frame, y/z plane). Flap pivot p (rel. to the hip joint), length l, tip at
// angle θ: tip = p + l(-cosθ, -sinθ). Its distance in front of the thigh axis (pitch T, front normal (-sinT, cosT)) is
// d(θ) = -py·sinT + pz·cosT + l·sin(T-θ); the front flap needs d ≥ r → θ ≤ T - asin((r + py·sinT - pz·cosT)/l).
// The back flap mirrors it (needs -d ≥ r → θ ≥ T + asin((r - py·sinT + pz·cosT)/l)). Offsets come from the rig.
function flapLim(V,side,T){const d=V.R.def,f=d[side>0?16:17].o,hp=d[9].o,py=f[1]-hp[1],pz=f[2]-hp[2],l=VCLOTH.flapL,r=VCLOTH.thR,sT=Math.sin(T),cT=Math.cos(T);
 return side>0?T-Math.asin(cl((r+py*sT-pz*cT)/l,-1,1)):T+Math.asin(cl((r-py*sT+pz*cT)/l,-1,1))}
function vCloth(V,r,q,time){const C=VCLOTH,B=C.B;
 if(!C.init||!C.st){C.st=B.map(b=>({th:b.th0,w:0,ph:0,pw:0,lt:b.th0,lp:0}));C.init=true;C.acc=0;C.px=V.x;C.pz=V.z;C.pyaw=V.yaw;C.vf=C.vl=C.af=C.al=C.yr=0}
 let h=C.acc;C.acc=0;if(h<0||h>.5){h=0;C.px=V.x;C.pz=V.z;C.pyaw=V.yaw}
 // parent pitch / roll in the world (hips → chest → head), used to keep the targets in world space
 const hipP=q.hipP||0,hipR=q.roll||0,headP=hipP+(q.spP||0)+(q.hdP||0),headR=hipR+(q.spR||0)+(q.hdR||0);
 const pP=[hipP,0,headP],pR=[hipR,0,headR];
 // thigh pitches after the foot IK (hips frame)
 const tL=thighPitch(r[9]||R3I),tR=thighPitch(r[12]||R3I);
 if(h>0){const hh=Math.min(h,1/15);
  // body velocity in her own frame (+f forward, +l to her left = +x of the rig)
  let vx=(V.x-C.px)/hh,vz=(V.z-C.pz)/hh;if(Math.hypot(vx,vz)>14){vx=0;vz=0;for(const s of C.st){s.w=0;s.pw=0}}
  const sy=Math.sin(V.yaw),cy=Math.cos(V.yaw),vf=vx*sy+vz*cy,vl=vx*cy-vz*sy,kk=Math.min(1,hh*12);
  const yr=cl(angd(V.yaw,C.pyaw)/hh,-12,12);
  C.af=lp(C.af,cl((vf-C.vf)/hh,-40,40),kk);C.al=lp(C.al,cl((vl-C.vl)/hh+vf*yr,-40,40),kk);
  C.vf=lp(C.vf,vf,kk);C.vl=lp(C.vl,vl,kk);C.yr=lp(C.yr,yr,kk);C.px=V.x;C.pz=V.z;C.pyaw=V.yaw;
  const w=windAt(V.x,V.z,GT.time),wf=w[0]*sy+w[1]*cy,wl=w[0]*cy-w[1]*sy,aF=wf-C.vf,aL=wl-C.vl,u=Math.hypot(aF,aL);
  const sw=Math.sin(time*2.2+(V.ph||0))*.08;
  const n=Math.max(1,Math.ceil(hh*120)),dt=hh/n;
  for(let k=0;k<n;k++)B.forEach((b,i)=>{const s=C.st[i],om=Math.sqrt(b.s*C.g/b.L);
   // world-space targets: rest angle + drag (+idle sway); the chained hair2 follows the hair's current angle
   let tt=b.th0+cl(b.cd*(-aF)*u,-1.1,1.1),pt=cl(b.cd*aL*u,-b.rl,b.rl);
   if(b.n==='hair'){tt+=sw*.3;pt+=sw*.3}
   if(b.n==='tail'){tt+=Math.sin(time*3)*.12}
   if(b.chain!==undefined){const c=C.st[b.chain];tt+=c.th;pt+=c.ph}
   const fl=b.n==='hair2'?Math.sin(time*11+i)*.004*u*u:0;   // tip flutter grows with the air speed
   s.w+=dt*(-om*om*(s.th-tt)-2*b.z*om*s.w+C.af/b.L+fl*om*om);s.th+=s.w*dt;
   s.pw+=dt*(-om*om*(s.ph-pt)-2*b.z*om*s.pw-C.al/b.L);s.ph+=s.pw*dt;
   // limits and collisions on the LOCAL angle (relative to the parent bone), inelastic
   const par=b.chain!==undefined?C.st[b.chain]:null,baseP=par?par.th:b.comp*pP[b.par],baseR=par?par.ph:b.comp*pR[b.par];
   let lo=b.lim[0],hi=b.lim[1];
   if(b.n==='skirtF')hi=Math.min(hi,flapLim(V,1,tL),flapLim(V,1,tR));
   if(b.n==='skirtB')lo=Math.max(lo,flapLim(V,-1,tL),flapLim(V,-1,tR));
   if(lo>hi)lo=hi;
   const loc=s.th-baseP;if(loc<lo){s.th=baseP+lo;if(s.w<0)s.w=0}else if(loc>hi){s.th=baseP+hi;if(s.w>0)s.w=0}
   const lr=s.ph-baseR;if(Math.abs(lr)>b.rl){s.ph=baseR+Math.sign(lr)*b.rl;if(s.pw*lr>0)s.pw=0}})}
 else B.forEach((b,i)=>{   // dt = 0: keep the last local angles but still respect the current thighs
  const s=C.st[i];if(b.n==='skirtF')s.lt=Math.min(s.lt,flapLim(V,1,tL),flapLim(V,1,tR));if(b.n==='skirtB')s.lt=Math.max(s.lt,flapLim(V,-1,tL),flapLim(V,-1,tR))});
 const out={};
 B.forEach((b,i)=>{const s=C.st[i];let lt,lpv;
  if(h>0){const par=b.chain!==undefined?C.st[b.chain]:null;lt=s.th-(par?par.th:b.comp*pP[b.par]);lpv=s.ph-(par?par.ph:b.comp*pR[b.par]);s.lt=lt;s.lp=lpv}else{lt=s.lt;lpv=s.lp}
  const yaw=b.n==='tail'?Math.sin(time*2.4)*.5:0;r[b.i]=eul(lt,yaw,lpv);out[b.n]={th:+lt.toFixed(3),ph:+lpv.toFixed(3)}});
 out.thighs=[+tL.toFixed(3),+tR.toFixed(3)];out.v=[+C.vf.toFixed(2),+C.vl.toFixed(2)];C.last=out}
