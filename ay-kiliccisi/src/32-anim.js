// ===================== hero locomotion animation: keyframed gait clips, speed blending, idle, turn lean, foot IK =====================
// The old gait was a single sine wave. Here each locomotion style is a keyframed clip whose curves follow measured
// human gait (contact → loading → mid-stance → toe-off → swing). Curves are sampled with cyclic Catmull-Rom splines,
// clips are blended by speed on a shared phase (u = 0: left heel strike), and the legs are re-solved with two-bone IK
// so the feet sit on sloped ground. Angles are radians in applyPose's convention: thigh X < 0 = forward, knee > 0 = bent,
// arm X > 0 = back, foot offset > 0 = toes down, pel/sp > 0 = lean forward.
const ANIM={};
// ---- clip channels. Leg channels are written for the LEFT leg; the right leg reads them half a cycle later.
// Arm channels are for the LEFT arm (swings opposite the left leg); body channels cover the whole cycle.
ANIM.clips={
 walk:{// 1.6 m stride, about 1.8 steps per second
  th:[[0,-.4],[.12,-.33],[.3,-.05],[.5,.24],[.6,.16],[.72,-.2],[.86,-.45]],
  kn:[[0,.06],[.12,.28],[.3,.1],[.48,.12],[.6,.62],[.72,1.02],[.84,.62],[.95,.08]],
  ft:[[0,-.26],[.08,0],[.3,-.05],[.48,.06],[.6,.34],[.7,.14],[.85,-.12]],
  aX:[[0,-.3],[.5,.24]],el:[[0,.55],[.5,.3]],
  hipY:[[0,0],[.3,.006],[.5,0],[.8,.006]],
  pelY:[[0,.1],[.5,-.1]],pelZ:[[0,0],[.25,.05],[.5,0],[.75,-.05]],spZ:[[0,0],[.25,-.035],[.5,0],[.75,.035]],
  chY:[[0,-.12],[.5,.12]],pel:[[0,.03]],spX:[[0,.03]],hdX:[[0,-.02],[.25,.02],[.5,-.02],[.75,.02]]},
 jog:{// 2.6 m stride with a short flight phase (stance 0–.36)
  th:[[0,-.55],[.14,-.18],[.34,.34],[.46,.38],[.62,-.25],[.8,-.78],[.92,-.7]],
  kn:[[0,.3],[.1,.62],[.3,.32],[.44,.95],[.58,1.75],[.72,1.85],[.86,.95],[.96,.38]],
  ft:[[0,-.14],[.1,.04],[.3,.22],[.38,.48],[.55,.15],[.8,-.1]],
  aX:[[0,-.55],[.5,.42]],el:[[0,1.3],[.5,1.05]],
  hipY:[[0,0],[.3,0],[.43,.035],[.5,0],[.8,0],[.93,.035]],// stance height comes from the leg geometry; only the flight phase lifts
  pelY:[[0,.13],[.5,-.13]],pelZ:[[0,0],[.18,.04],[.5,0],[.68,-.04]],spZ:[[0,0],[.18,-.03],[.5,0],[.68,.03]],
  chY:[[0,-.2],[.5,.2]],pel:[[0,.11]],spX:[[0,.1]],hdX:[[0,-.06],[.14,.02],[.5,-.06],[.64,.02]]},
 sprint:{// 4 m stride, long flight, high knee drive, strong forward lean
  th:[[0,-.62],[.12,-.15],[.3,.5],[.42,.55],[.56,-.2],[.74,-1.05],[.88,-.95]],
  kn:[[0,.35],[.1,.6],[.28,.4],[.42,1.35],[.56,2.15],[.7,2.05],[.84,1.1],[.95,.45]],
  ft:[[0,-.05],[.1,.12],[.28,.32],[.36,.62],[.5,.25],[.8,-.05]],
  aX:[[0,-.95],[.5,.7]],el:[[0,1.5],[.5,1.0]],
  hipY:[[0,0],[.26,0],[.4,.05],[.5,0],[.76,0],[.9,.05]],
  pelY:[[0,.16],[.5,-.16]],pelZ:[[0,0],[.15,.035],[.5,0],[.65,-.035]],spZ:[[0,0],[.15,-.025],[.5,0],[.65,.025]],
  chY:[[0,-.26],[.5,.26]],pel:[[0,.2]],spX:[[0,.2]],hdX:[[0,-.14]]},
 sneak:{// crouched heel-to-toe creep
  th:[[0,-1.3],[.3,-.95],[.5,-.72],[.62,-.8],[.8,-1.2]],
  kn:[[0,1.6],[.3,1.7],[.5,1.85],[.68,2.1],[.85,1.75]],
  ft:[[0,-.15],[.4,0],[.55,.3],[.75,0]],
  aX:[[0,-.15],[.5,.1]],el:[[0,.95],[.5,.85]],
  hipY:[[0,0]],
  pelY:[[0,.08],[.5,-.08]],pelZ:[[0,0],[.25,.04],[.5,0],[.75,-.04]],spZ:[[0,0],[.25,-.03],[.5,0],[.75,.03]],
  chY:[[0,-.08],[.5,.08]],pel:[[0,.36]],spX:[[0,.32]],hdX:[[0,-.5]]}};
// stride length (m per full cycle = two steps) at a given speed; the phase advances 2π per stride
// (walk ~1.6 m at 2.2 m/s, jog 2.7 m at 3.7 m/s ≈ 165 steps/min, sprint 3.6 m at 6.6 m/s ≈ 220 steps/min)
ANIM.stride=(spd,crouch)=>crouch?lp(.9,1.3,cl(spd/1.9,0,1)):spd<2.2?lp(1.0,1.6,cl(spd/2.2,0,1)):spd<3.7?lp(1.6,2.7,(spd-2.2)/1.5):lp(2.7,3.6,cl((spd-3.7)/2.9,0,1));
// clip weights at a given speed: walk below ~2.4 m/s, jog at the normal 3.7 m/s, sprint above ~5.5 m/s
ANIM.weights=(spd)=>{const j=sst(2.0,3.2,spd),s=sst(4.4,6.0,spd);return{walk:1-j,jog:j*(1-s),sprint:s}};
// cyclic Catmull-Rom sample of a key list [[u,v],...] (u in [0,1), sorted)
function animCurve(K,u){const n=K.length;if(n===1)return K[0][1];u-=Math.floor(u);let i=n-1;for(let k=0;k<n;k++)if(K[k][0]<=u)i=k;
 const k1=K[i],k2=K[(i+1)%n],k0=K[(i-1+n)%n],k3=K[(i+2)%n],u1=k1[0],u2=k2[0]+(i+1>=n?1:0),span=u2-u1||1,t=(u-u1)/span;
 // tangents scaled to the local span so uneven key spacing does not overshoot
 const p0=k0[1],p1=k1[1],p2=k2[1],p3=k3[1],u0=k0[0]-(i-1<0?1:0),u3=k3[0]+(i+2>=n?1:0),m1=(p2-p0)/((u2-u0)||1)*span,m2=(p3-p1)/((u3-u1)||1)*span;
 const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2+(t3-t2)*m2}
// sample one clip at phase u into pose q (weighted add)
function animAdd(q,clip,u,w){if(w<=0)return;const C=ANIM.clips[clip],add=(k,v)=>{q[k]=(q[k]||0)+v*w},v=(k,uu)=>animCurve(C[k],uu);
 add('LthX',v('th',u));add('RthX',v('th',u+.5));add('Lkn',v('kn',u));add('Rkn',v('kn',u+.5));add('Lft',v('ft',u));add('Rft',v('ft',u+.5));
 add('LaX',v('aX',u));add('RaX',v('aX',u+.5));add('Lel',v('el',u));add('Rel',v('el',u+.5));
 for(const k of['hipY','pelY','pelZ','spZ','chY','pel','spX','hdX'])add(k,v(k,u))}
// full locomotion pose: blend clips by speed on the shared phase, fade in from the idle stance at low speed.
// The right hand carries the greatsword, so its swing is damped and centred on the carry pose.
function animLocomotion(q,ph,spd,crouch,mv){const u=ph/(2*PI),L={};
 if(crouch)animAdd(L,'sneak',u,1);else{const w=ANIM.weights(spd);for(const k in w)animAdd(L,k,u,w[k])}
 const amp=crouch?Math.max(.35,mv):mv;// standing still keeps the clip's base posture (crouch) but no stepping
 for(const k in L){const base=k==='pel'||k==='spX'||k==='hdX'?L[k]:(q[k]||0)+(L[k]-(q[k]||0))*amp;q[k]=base}
 if(!crouch){q.pel*=mv;q.spX*=mv}
 q.RaX=-.3+(q.RaX+.3)*.45;q.Rel=lp(.55,q.Rel,.5);q.LaZ=1.22-.1*mv;q.RaZ=1.12;q.hdY=-(q.pelY||0)*.6-(q.chY||0)*.5}
// idle: slow breathing, weight carried on one leg, a relaxed knee, occasional look around
function animIdle(q,t){const br=Math.sin(t*1.7),sw=Math.sin(t*.37),look=Math.sin(t*.23)+.5*Math.sin(t*.61);
 q.chX=br*.025;q.hdX=-br*.012;q.spX=.02;q.hipY=-.012+br*.003;q.pelZ=.035*sw;q.spZ=-.03*sw;
 q.LthZ=.04+.02*Math.max(0,sw);q.RthZ=-.04-.02*Math.max(0,-sw);q.Lkn=.06+.1*Math.max(0,-sw);q.Rkn=.06+.1*Math.max(0,sw);q.LthX=-.04*Math.max(0,-sw);q.RthX=-.04*Math.max(0,sw);
 q.LaX=.05+br*.02;q.Lel=.25+br*.03;q.RaX=-.3+br*.015;q.hdY=look*.22;q.chY=look*.05}
// lean into turns while moving (body roll about the feet) and a short settle when the hero stops
function animLean(q,dt,spd){const A=ANIM;const y=P.yaw;if(A.ly===undefined)A.ly=y;const rate=dt>0?angd(y,A.ly)/dt:0;A.ly=y;
 A.turn=lp(A.turn||0,cl(rate,-6,6),Math.min(1,dt*8));const k=cl(spd/6,0,1);q.spZ=(q.spZ||0)-A.turn*.05*k;q.pelZ=(q.pelZ||0)-A.turn*.035*k;q.hdY=(q.hdY||0)+A.turn*.06;
 const acc=dt>0?(spd-(A.ls??spd))/dt:0;A.ls=spd;A.acc=lp(A.acc||0,cl(acc,-20,20),Math.min(1,dt*6));q.spX=(q.spX||0)+cl(A.acc*.012,-.12,.12)}
// ---- foot IK: ground height under each foot, relative to the ground under the hero, smoothed. Used by applyPose.
function animGround(dt){const A=ANIM,st=P.st,on=!P.air&&(st==='move'||st==='land'||st==='block'||st==='parry'||st==='charge'||st==='drink'||st==='shoot'||st==='attack'||st==='heavy');
 const c=Math.cos(P.yaw),s=Math.sin(P.yaw),g0=P.y,k=Math.min(1,dt*14);
 for(const[side,key]of[['leftFoot','gL'],['rightFoot','gR']]){let g=0;if(on&&SK.GP){const f=SK.GP[HB[side]],x=P.x+(c*f[0]+s*f[2])*PSC,z=P.z+(-s*f[0]+c*f[2])*PSC;g=cl(hAt(x,z)-g0,-.4,.4)}
  A[key]=lp(A[key]||0,g,k);P.ps[key]=A[key]}
 // slope under the hero along the facing direction: feet pitch to match it
 const fw=on?cl(Math.atan2(hAt(P.x+s*.3,P.z+c*.3)-hAt(P.x-s*.3,P.z-c*.3),.6),-.5,.5):0;A.slope=lp(A.slope||0,fw,k);P.ps.slope=A.slope}
// two-bone sagittal leg IK used by applyPose: returns adjusted [thX, kn] so the ankle drops by `drop` (model units) at the same reach
function legIK(pel,th,kn,drop){const L1=SK.L1,L2=SK.L2,a1=pel+th,a2=a1+kn,e=L1*Math.cos(a1)+L2*Math.cos(a2),h=L1*Math.sin(a1)+L2*Math.sin(a2);
 const e2=Math.max(.35*(L1+L2),e-drop),d=Math.min(Math.hypot(h,e2),L1+L2-.001),k2=Math.acos(cl((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1)),phi=Math.atan2(h,e2);
 return[phi-Math.atan2(L2*Math.sin(k2),L1+L2*Math.cos(k2))-pel,k2]}
