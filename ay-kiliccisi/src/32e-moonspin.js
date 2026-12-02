// ===================== Moon stance heavy: a real spinning slash (MSPIN) =====================
// The Ay (Moon) stance's heavy attack "cuts all around" (hvArc = PI). Before, it was the normal overhead slam with the whole
// body yawed through 360° on top (measured, flat ground): the blade tip stood 2.7 m up during the wind-up, then came down
// in front of the feet while the body turned (tip 0.02-1.8 m above the ground, 0.75 m from the root), the pivot foot slid
// 0.78 m and the outside foot 4.5 m over the ground during the turn, and all foes within 3.2 m were hit on the same frame
// (u = .5), even the ones behind Kael that a real blade would only reach later.
// Now:
//  - Wind-up (u < .3): Kael coils against the turn: chest and spine twisted back, the greatsword drawn back at hip
//    height on the trailing side with both hands (tip ~1.0 m up, behind), knees bent, weight on the pivot leg.
//  - Spin (u .3-.75, the same 2π yaw as before): the torso unwinds ahead of the hips, the arms extend and carry the
//    blade out to the side at waist height (tip 0.6-1.25 m up, >= 1.4 m from the root). Kael turns on the ball of the
//    pivot foot: the root is moved each frame so the pivot foot stays where it was planted (it only turns in place); the
//    other leg is lifted and swung round. The forward lunge of the slam is off.
//  - Follow-through (u > .75): the blade carries on across the front and settles into the guard.
//  - Hits follow the blade: each foe is hit on the frame the blade's azimuth sweeps past its bearing (once per spin),
//    not all at once. Foes still unswept when the blade stops (a hit-stop, a very short spin) are hit then.
// MSPIN.on=0 restores the old overhead-slam spin.
const MSPIN={on:1,piv:'left',u0:.3,u1:.75,uh:.88,
 A:{two:1,RaZ:0,RaX:.6,RaY:-1.05,Rel:.55,RwX:-.2,chY:-.75,spY:-.35,chX:.05,spX:.18,pel:.2,hipY:-.07,LthX:-.55,Lkn:.75,RthX:.3,Rkn:.5},
 B:{two:1,RaZ:-.05,RaX:-.12,RaY:.9,Rel:.08,RwX:.05,chY:.9,spY:.4,chX:.0,spX:.2,pel:.16,hipY:-.05,LthX:-.42,Lkn:.62,RthX:-.15,Rkn:.85},
 C:{two:1,RaZ:.1,RaX:-.05,RaY:2.0,Rel:.2,RwX:.1,chY:.6,spY:.25,chX:.05,spX:.15,pel:.12,hipY:-.03,LthX:-.4,Lkn:.55,RthX:.25,Rkn:.35},
 st:null,dbg:null};
const mspinOn=()=>MSPIN.on&&P.st==='heavy'&&!!curStance().hvArc;
// pose target for the current phase (q comes in with the default pose); returns true when it set the pose
function moonSpinPose(q,u){if(!mspinOn())return false;const S=MSPIN,a=sst(0,.24,u),b=sst(S.u0,S.u0+.12,u),c=sst(S.u1-.05,1,u);
 for(const k in S.A){const v0=q[k]||0,vA=lp(v0,S.A[k],a),vB=lp(vA,S.B[k],b);q[k]=lp(vB,S.C[k],c)}
 // the swinging leg lifts off the ground while it is carried round, and sets down again in the follow-through
 const sw=sst(S.u0,S.u0+.1,u)*(1-sst(S.u1-.08,S.u1+.06,u)),fr=S.piv==='left'?'R':'L';q[fr+'thX']=(q[fr+'thX']||0)-.25*sw;q[fr+'kn']=(q[fr+'kn']||0)+.35*sw;
 return true}
// world position of the pivot foot as last drawn
function mspinFoot(){const f=HB[MSPIN.piv+'Foot'];if(f===undefined||!SK.GP[f]||!PM)return null;return mpt(PM,SK.GP[f])}
// blade tip azimuth (world yaw from the root to the tip), or null when the tip is too close to the root to tell
function mspinAz(){if(!SK.tipRest||!PM)return null;const t=bladeSeg(PM).w[0],dx=t[0]-P.x,dz=t[2]-P.z;return Math.hypot(dx,dz)<.45?null:Math.atan2(dx,dz)}
function moonSpinStart(){MSPIN.st={piv:null,o:null,aw:null,raw:null,max:null,hit:new Set(),sweep:0,hits:[]};MSPIN.dbg=MSPIN.st}
// update step (called from the heavy state after P.yaw is set for this frame); returns true when it handled the hit
function moonSpinStep(u){const S=MSPIN.st;if(!S)moonSpinStart();const s=MSPIN.st;
 // pivot: keep the pivot foot on its spot while the body turns over it
 if(u>=MSPIN.u0&&u<=MSPIN.u1+.04){const f=mspinFoot();
  if(f){if(!s.piv){s.piv=[f[0],f[2]]}
   // body-frame offset of the foot from the root, from the last drawn frame (yaw it was drawn with = s.yd)
   const yd=s.yd===undefined?P.yaw:s.yd,dx=f[0]-P.x,dz=f[2]-P.z,cy=Math.cos(yd),sy=Math.sin(yd),ox=dx*cy-dz*sy,oz=dx*sy+dz*cy;
   const c=Math.cos(P.yaw),sn=Math.sin(P.yaw);P.x=s.piv[0]-(ox*c+oz*sn);P.z=s.piv[1]-(-ox*sn+oz*c);P.y=hAt(P.x,P.z)}}
 s.yd=P.yaw;P.vx=P.vz=0;
 // blade sweep hits
 if(u>=MSPIN.u0&&u<MSPIN.uh){const az=mspinAz();
  if(az!==null){if(s.raw===null){s.aw=s.max=az;s.raw=az}else{s.aw+=angd(az,s.raw);s.raw=az}
   if(s.aw>s.max){const lo=s.max,span=s.aw-lo;s.max=s.aw;s.sweep+=span;
    const pick=f=>{if(s.hit.has(f))return false;const r=((Math.atan2(f.x-P.x,f.z-P.z)-lo)%(2*PI)+2*PI)%(2*PI);return r<=span||s.sweep>=2*PI};
    const got=foes().filter(f=>!f.dead&&foeDist(f)<=ATK.heavy.r&&pick(f));
    if(got.length){for(const f of got)s.hit.add(f);s.hits.push({u:+u.toFixed(3),n:got.length,sw:+s.sweep.toFixed(2)});doHit('heavy',{only:f=>got.includes(f),spin:1})}}}}
 if(u>=MSPIN.uh&&!s.done){s.done=1;const got=foes().filter(f=>!f.dead&&!s.hit.has(f)&&foeDist(f)<=ATK.heavy.r);
  if(got.length&&s.sweep<2*PI-.01){for(const f of got)s.hit.add(f);s.hits.push({u:+u.toFixed(3),n:got.length,late:1});doHit('heavy',{only:f=>got.includes(f),spin:1})}}
 return true}
