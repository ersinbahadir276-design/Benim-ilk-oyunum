// ===================== keyframe clip layer: real motion clips on Kael's skeleton =====================
// data/anims.js holds Quaternius "Universal Animation Library" loops (CC0) retargeted offline by tools/anim/import_clips.mjs:
// per bone local quaternions (int16) + hip height. Locomotion (idle / walk / jog / sprint / crouch) plays these clips;
// the sword arm stays procedural (applyPose + IK) so the greatsword grip is untouched. Moving clips share one normalised
// gait phase (every loop starts with the left foot forward), so blends between them never cross the legs.
const CLIP={ready:false,match:1},CGAIT={ph:0,it:0,w:{idle:1},u:{}};
// game speed each moving clip is played at its natural cadence (m/s); measured clip speeds are in ANIMS.clips[k].speed
const GAIT_REF={walk:1.4,jog:3.7,sprint:6.6,cwalk:1.3};
// bones the clips drive: hips, spine, head and both legs, plus the free (left) arm. Right arm = sword arm: procedural,
// except in the sword-combo clips (ARM_CLIPS), which also drive it so the cut comes from the hips through the arm.
const CLIP_ARM={rightShoulder:1,rightUpperArm:1,rightLowerArm:1,rightHand:1},ARM_CLIPS={swA:1,swB:1,swC:1,swR:1,death:1,kneel:1};
// lower-body-only clips: their spine, head and free arm are sampled from another loop instead (CLIP_UP[k] = that loop).
// Sword_Idle is a one-handed, side-on stance whose upper torso twists the sword shoulder back; for the two-handed
// greatsword guard only its legs and hip height are used; pelvis, torso and free arm keep Idle_Loop's square, breathing pose.
const CLIP_UP={sidle:'idle'},CLIP_UPB={hips:1,spine:1,chest:1,upperChest:1,neck:1,head:1,leftShoulder:1,leftUpperArm:1,leftLowerArm:1,leftHand:1};
function animInit(){CLIP.init=true;if(typeof ANIMS==='undefined'||!HB)return;
 const b64=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer};
 const hum=n=>n[0].toLowerCase()+n.slice(1);CLIP.idx=[];CLIP.slot=[];
 CLIP.arm=[];CLIP.up=[];ANIMS.bones.forEach((n,k)=>{const h=hum(n);if(HB[h]===undefined)return;CLIP.idx.push(HB[h]);CLIP.slot.push(k);CLIP.arm.push(CLIP_ARM[h]?1:0);CLIP.up.push(CLIP_UPB[h]?1:0)});
 CLIP.nb=ANIMS.bones.length;CLIP.clips={};
 for(const k in ANIMS.clips){const c=ANIMS.clips[k],q16=new Int16Array(b64(c.q)),hy=new Int16Array(b64(c.hy)),q=new Float32Array(q16.length);
  for(let i=0;i<q.length;i++)q[i]=q16[i]/32767;CLIP.clips[k]={n:c.n,dur:c.dur,q,hy}}
 CLIP.acc=new Float32Array(CLIP.idx.length*4);CLIP.ready=true}
const clipHas=k=>{if(!CLIP.init)animInit();return!!(CLIP.ready&&CLIP.clips[k])};
// gait weights + phase from the hero's real ground speed (called once per frame from poseTarget)
// Starting / stopping (SSTART): the hero's velocity reaches ~0.7 m/s in the first frame, so blend weights read straight off
// the speed put half the walk clip over the idle / guard stance in one frame (feet and hips jumped 25-35 cm), and the gait
// phase was wherever the last walk left it. The clip blend now follows a smoothed speed CGAIT.vs (time constant SSTART.tau,
// first-order, both ways), and a walk that starts from rest begins at the walk loop's passing pose nearest the old phase
// (CLIP.pass: feet closest together front-to-back, one foot on the ground): the pose a step out of a standstill starts from.
// The phase rate still uses the true speed, so planted feet keep matching the ground. SSTART.on=0 = the old instant blend.
// WNORM (run 55): cadence of the unplanted gait phases normalised by the moving clip share (see gaitUpdate). on=0 = old.
const WNORM={on:1,d0:.04,d1:.15};
// WSTR (run 56): walk share of the idle/walk blend. The stride a blended walk takes is about the walk share x the walk
// clip's stride, and the planted-phase cadence is speed / stride. With the old smoothstep share (0.36 m/s: 9 % walk) a slow
// walk took 0.28 m cycles at 1.3 cycles/s: a quick shuffle. People walking slowly take fewer, still fairly long steps
// (cycle length ~ speed^0.6: 0.5 m/s ~0.6 cycles/s, 1.1 m/s ~0.9). The share now rises as t^WSTR.e (t = position between
// idle speed and GAIT_REF.walk), faded in from the old curve over the first WSTR.t0 of t so the blend just above idle speed
// stays gentle. Above ~1 m/s both curves meet. on=0 = the old smoothstep.
const WSTR={on:1,e:.5,t0:.06,tau:.4,tauC:.12,ww:1};
// Only in a settled walk: while the smoothed blend speed is still catching up with the real speed (a start or a stop
// ramp) or the real speed is at idle (the tail of a stop), the old curve is kept, so the step out of a standstill and
// the stop are unchanged (same gate as WNORM).
// The gate opens smoothly (CGAIT.wg, time constant WSTR.tau): switched on in one frame it moved up to a third of the
// pose between the two curves at once (a 27 cm joint jump at the end of a side dodge). It closes at once: it closes when
// the real speed leaves the blend speed (a stop or a start), and a lingering gate changed the stop ramp.
// (run 57) WSTR.tauC: closing at once dropped up to a third of the pose in one frame when a creep (0.2-0.3 m/s, walk share
// raised 9 -> 43 %) stopped: a 6 cm joint pop with both feet pinned, 18 cm on a foot mid-swing. On a stop (stick
// released) it now closes over tauC s (0 = at once, run 56); elsewhere it still closes at once (a smooth close everywhere
// made the lock-on side -> back transition jump 12 cm/frame, s-strafe). The stop ramp tests (s-stopstep, s-slowcad stop) are run against it.
function wstrGate(dt,s0,s){CGAIT.wsd=0;const g=WSTR.on?sst(WNORM.d1,WNORM.d0,Math.abs(s0-s))*sst(.12,.2,s0):0;
 const sc=WSTR.tauC>0&&Math.hypot(IN.mx,IN.mz)<=.02;// smooth close only on a stop (stick released)
 CGAIT.wg=CGAIT.wg===undefined||dt<=0||g<CGAIT.wg&&!sc?g:CGAIT.wg+(g-CGAIT.wg)*Math.min(1,dt/(g<CGAIT.wg?WSTR.tauC:WSTR.tau))}
// CGAIT.wsd = the walk share WSTR added this frame: the walk clip's own pelvis sway now does that part of the weight
// transfer, so walkWeight's added shift is scaled down by it (else the slow walk's pelvis peaked 4.8 cm over the foot).
const idleWalkW=t=>{const o=sst(0,1,t),g=WSTR.on?CGAIT.wg||0:0;CGAIT.wsd=0;if(g<1e-4)return o;const n=Math.pow(cl(t,0,1),WSTR.e),
 u=Math.max(o,o+(n-o)*sst(0,WSTR.t0,t)*g);CGAIT.wsd=u-o;return u};
const SSTART={on:1,tau:.13,rest:.03,drift:1.8,vStop:.5,unwind:.08};
// during the start / stop ramp (walk share between 2 and 98 %) foot i is a swing foot if the walk loop has it off the
// ground at the current phase; the stride lock (32-footik.js) then lets it go instead of pinning it while the body moves
// away (with little walk weight the clip lifts it only a few cm, so it stayed pinned until it tore loose at 34 cm).
const startRamp=()=>!!(SSTART.on&&CLIP.wsw&&!P.crouch&&CGAIT.started&&(CGAIT.mv||0)<=.98);
function startSwing(i){if(!startRamp())return false;
 const f=CLIP.wsw[Math.floor(CGAIT.ph*CLIP.wsw.length)%CLIP.wsw.length];return!!f[i]}
function gaitUpdate(dt,moving){if(!CLIP.init)animInit();if(!CLIP.ready)return;const s0=moving?P.spd:0,W={};
 if(CGAIT.vs===undefined)CGAIT.vs=s0;CGAIT.vs=SSTART.on&&dt>0?CGAIT.vs+(s0-CGAIT.vs)*Math.min(1,dt/SSTART.tau):s0;
 const s=CGAIT.vs;wstrGate(dt,s0,s);
 // one-shot action clips, played by normalised time (u 0..1) so they always fit the game state's own duration
 if(ACTION_CLIP(W)){CGAIT.it+=dt;gaitBlend(W,dt);return}
 if(P.crouch){const k=sst(.08,.7,s);W.cidle=1-k;W.cwalk=k}
 else{const K=[['idle',0],['walk',GAIT_REF.walk],['jog',GAIT_REF.jog],['sprint',GAIT_REF.sprint]];
  if(s<=.12)W.idle=1;else if(s>=K[3][1])W.sprint=1;
  else for(let i=0;i<3;i++)if(s<K[i+1][1]){const t=(s-K[i][1])/(K[i+1][1]-K[i][1]),u=i===0?idleWalkW(t):t;W[K[i][0]]=1-u;W[K[i+1][0]]=u;break}}
 // combat-ready: the idle share of the blend becomes Sword_Idle (guard stance) by P.cbt (cbtUpdate, below)
 if(W.idle&&P.cbt>.005&&CLIP.clips.sidle){W.sidle=W.idle*P.cbt;W.idle*=1-P.cbt}
 // slow lock-on side-step (32g-sidestep.js): its share of the blend plays the guard stance's legs instead of the walk
 { const k=typeof sstW==='function'?sstW():0;if(k>0&&CLIP.clips.sidle&&!P.crouch){for(const j in W)W[j]*=1-k;W.sidle=(W.sidle||0)+k}}
 // moving clips: while a foot is on the ground the phase advances so that foot sweeps back exactly as fast as the body
 // moves (CLIP.sweep = metres the planted foot travels per unit phase, measured once on Kael's legs by clipStrides);
 // in the flight / swing parts the clip keeps its old cadence (natural cadence scaled by speed/reference, .45-1.6x).
 // The result is a speed-dependent duty factor: at a slow jog the feet stay down longer, as in a real run.
 // CLIP.match=0 restores the old cadence everywhere.
 if(!CLIP.sweep&&SK&&SK.GP)clipStrides();
 const mv0=CGAIT.mv||0,mv=1-(W.idle||0)-(W.sidle||0)-(W.cidle||0);CGAIT.mv=mv;
 if(SSTART.on&&mv0<SSTART.rest&&(mv>=SSTART.rest||s0>.3)&&!CGAIT.started&&CLIP.pass&&CLIP.pass.length&&!P.crouch){let b=CLIP.pass[0],bd=9;
  for(const q of CLIP.pass){const d=((q-CGAIT.ph)%1+1)%1;if(d<bd){bd=d;b=q}}CGAIT.ph=b;CGAIT.started=1}
 if(mv<SSTART.rest&&s0<.3)CGAIT.started=0;
 let rate=0,wm=0,gb=0,lo=0,hi=0;for(const k in W){const c=CLIP.clips[k];if(!c||!GAIT_REF[k])continue;rate+=W[k]*cl(s0/GAIT_REF[k],.45,1.6)/c.dur;
  wm+=W[k];lo+=W[k]*.3/c.dur;hi+=W[k]*1.8/c.dur;const g=CLIP.sweep&&CLIP.sweep[k];if(g)gb+=W[k]*g[Math.floor(CGAIT.ph*g.length)%g.length]}
 CLIP.planted=0;if(CLIP.match&&wm>.05&&gb>.3*wm){rate=cl(s0/gb,lo/wm,hi/wm);CLIP.planted=1}
 // Run 55: the unplanted part of the cycle (double support, flight) used to run at rate x the moving share: a 0.55 m/s
 // walk is 35 % walk clip + 65 % idle, so double support crawled at 0.35x cadence while the body kept moving. The pinned
 // foot's drift grew until the stride lock tore it loose on the ground (2-4 cm pop per step, 0.10 m slide per metre).
 // Now it runs at the moving clips' own cadence (rate / moving share), faded in once the start ramp's speed has caught up.
 else if(CLIP.match&&WNORM.on&&wm>.05&&wm<1){const k=sst(WNORM.d1,WNORM.d0,Math.abs(s0-s));rate*=1+(1/wm-1)*k}
 // stopping: the cadence clamp (lo) kept the loop cycling at 0.3x while the body had already stopped, so the feet
 // walked on the spot under the plant lock; slowing down below SSTART.vStop, the phase now winds down with the speed
 if(SSTART.on&&s0<s)rate*=sst(SSTART.vStop*.25,SSTART.vStop,s0);
 const sd=strafeGait(dt,s0);CGAIT.ph=((CGAIT.ph+rate*dt*sd)%1+1)%1;CGAIT.it+=dt;gaitBlend(W,dt)}
// Foot sweep of each locomotion loop on Kael's skeleton: pose every half frame (clip only, flat ground), take the lower
// foot's contact point (ankle or toe, whichever is nearer its rest height) and, while it is on the ground and moving back,
// store how many metres it travels per unit of gait phase (CLIP.sweep[k], lightly smoothed; 0 = no planted foot here).
// Measured once; the live pose is rebuilt by the next applyPose of the same frame. On Kael the planted foot of the
// Quaternius loops sweeps at about walk 1.1-1.5, jog ~7, sprint ~10 m/s at their natural cadence, while the game moves at
// 1.4 / 3.7 / 6.6 m/s: played at natural cadence the feet skated backwards.
function clipStrides(){if(!CLIP.ready||!PLD)return;const H=HB,sv={w:CGAIT.w,u:CGAIT.u,ph:CGAIT.ph},R0=SK.R.map(m=>m.slice()),root=SK.root.slice();CLIP.sweep={};CLIP.stride={};
 for(const k in GAIT_REF){const c=CLIP.clips[k];if(!c)continue;const N=c.n*2,fr=[];CGAIT.w={[k]:1};CGAIT.u={};
  for(let i=0;i<=N;i++){CGAIT.ph=(i/N)%1;applyPose(Object.assign({},POSE0,{clipW:1}));
   fr.push(['left','right'].map(S=>{const a=SK.GP[H[S+'Foot']],t=SK.GP[H[S+'Toes']],ca=a[1]-SK.rest[H[S+'Foot']][1],ct=t[1]-SK.rest[H[S+'Toes']][1];return{c:Math.min(ca,ct),ti:ct<ca,z:ca<ct?a[2]:t[2],az:a[2]}}))}
  // walk: passing poses (ankles closest front-to-back while one foot is down) = where a step out of a standstill starts
  if(k==='walk'){const sep=fr.slice(0,N).map(f=>Math.abs(f[0].az-f[1].az)+(Math.min(f[0].c,f[1].c)>.02?1:0));CLIP.pass=[];
   for(let i=0;i<N;i++){const p=sep[(i+N-1)%N],q=sep[(i+1)%N];if(sep[i]<=p&&sep[i]<q&&sep[i]<.12)CLIP.pass.push(i/N)}
   CLIP.wsw=fr.slice(0,N).map(f=>[f[0].c>.02?1:0,f[1].c>.02?1:0])}
  const g=new Float32Array(N);let back=0,fwd=0;
  for(let i=0;i<N;i++){const p=fr[i][0].c<fr[i][1].c?0:1,a=fr[i][p],b=fr[i+1][p];if(a.c<.02&&b.c<.02&&a.ti===b.ti){const dz=a.z-b.z;if(dz>0){back+=dz;g[i]=dz*N}else fwd-=dz}}
  // a loop whose ground contact is mostly forward slip (double support, e.g. the crouch walk) is not trustworthy
  if(back<.3||fwd>back*.35)continue;
  const sm=new Float32Array(N);for(let i=0;i<N;i++){const p=g[(i+N-1)%N],q=g[(i+1)%N];sm[i]=g[i]>0?(g[i]*2+(p||g[i])+(q||g[i]))/4:0}
  CLIP.sweep[k]=sm;CLIP.stride[k]=back}
 CGAIT.w=sv.w;CGAIT.u=sv.u;CGAIT.ph=sv.ph;R0.forEach((m,i)=>SK.R[i]=m);SK.root=root;skUpdate()}
// locomotion weights are already continuous in speed; a switch into or out of an action clip cross-fades (~0.1 s)
// instead of popping. A fading one-shot keeps the last normalised time it was given (holds its final pose).
const ONE_SHOT={jstart:1,jloop:1,jland:1,hit:1,roll:1,swA:1,swB:1,swC:1,swR:1,death:1,kneel:1,inter:1};
function gaitBlend(W,dt){const O=CGAIT.w;let act=false;for(const k in W)if(ONE_SHOT[k])act=true;for(const k in O)if(ONE_SHOT[k])act=true;
 if(!act){CGAIT.w=W;return}const a=Math.min(1,dt*12),N={};let tot=0;
 for(const k in O)N[k]=(O[k]||0)*(1-a);for(const k in W)N[k]=(N[k]||0)+W[k]*a;
 for(const k in N){if(N[k]<.01)delete N[k];else tot+=N[k]}for(const k in N)N[k]/=tot;CGAIT.w=N}
// jump: take-off (from the frame the feet leave the ground) -> airborne tuck loop; land: first 0.45 s of Jump_Land (the
// knee-bend absorbing the fall) squeezed into the short land state; hurt: Hit_Chest over the 0.38 s flinch.
// Jump-attack landings (landT .38) keep their procedural slam pose. Returns true when an action clip owns the pose.
const JS_T0=.1,JS_RATE=1.5,JL_SPAN=.45;
function ACTION_CLIP(W){const C=CLIP.clips,st=P.st;
 if(st==='jump'&&C.jstart&&C.jloop){const k=sst(.38,.6,P.t);W.jstart=1-k;W.jloop=k;CGAIT.u.jstart=cl((JS_T0+P.t*JS_RATE)/C.jstart.dur,0,1);return true}
 if(st==='land'&&C.jland&&(P.landT||.15)<.3){W.jland=1;CGAIT.u.jland=cl(P.t/(P.landT||.15),0,1)*JL_SPAN/C.jland.dur;return true}
 // death: Death01 in real time (stagger, knees give, falls on the back by ~0.93 s, lies still); whole body incl. sword arm
 if(deathClip()){W.death=1;CGAIT.u.death=Math.min(P.t*DEATH_RATE,DEATH_T1)/C.death.dur;return true}
 if(st==='hurt'&&C.hit){W.hit=1;CGAIT.u.hit=cl(P.t/.38,0,1);return true}
 // forward dodge: Roll from the dive (crouched start skipped) to back on the feet, squeezed into the dodge's own duration
 if(rollClip()){W.roll=1;CGAIT.u.roll=(ROLL_T0+sst(0,1,P.t/P.dodgeT)*(ROLL_T1-ROLL_T0))/C.roll.dur;return true}
 // light combo: the combo pose picks the clip; its time is warped so the clip's blade-speed peak lands on the game's hit
 const k=swordClip();if(k){W[k]=1;CGAIT.u[k]=swordTime(k,P.t/(P.atkT||.46))/C[k].dur;return true}
 // sprint attack: Sword_Attack's lunge cut, blade peak warped onto the run attack's hit (u .38 of 0.6 s)
 if(runClip()){W.swR=1;CGAIT.u.swR=swordTime('swR',P.t/RUN_T,RUN_HIT)/C.swR.dur;return true}
 // interaction (chest, altar, wolf feeding, greeting): the clip by normalised time; its reach frame lands on the game's reach
 const uk=useClip();if(uk){W[uk]=1;CGAIT.u[uk]=useTime(uk,P.t/P.useT)/C[uk].dur;return true}
 return false}
// PickUp_Kneeling (1.93 s): steps in, drops to one knee (hip 1.06 -> 0.49 m by ~0.6 s), both hands down to ~0.35 m at
// 0.6-0.9 s, back up by ~1.75 s. Interact (2.0 s): left hand reaches forward and up (1.57 m, 0.73 m ahead) at 0.5-1.1 s,
// the right (sword) hand stays at the side. reach = clip time of the reach, u = the game time (0..1) it is shown at.
const USE={kneel:{t1:1.9,reach:.75,u:.42},inter:{t1:1.95,reach:.8,u:.4}};
const useClip=()=>P.st==='use'&&CLIP.ready&&P.useK&&CLIP.clips[P.useK]?P.useK:null;
function useTime(k,u){const S=USE[k];u=cl(u,0,1);return u<S.u?S.reach*sst(0,1,u/S.u)*.6+S.reach*(u/S.u)*.4:lp(S.reach,S.t1,(u-S.u)/(1-S.u))}
// Sword_Regular A/B/C (Universal Animation Library 2): A = forehand cut into a deep lunge (left foot back, hips side-on),
// B = backhand return from that lunge, C = spinning leap into an overhead finisher. Times (s) measured from the right
// hand's speed in tools/anim/import_clips.mjs: t0 = start, imp = fastest blade frame, t1 = recovered enough to hand back.
// swR = Sword_Attack (1.53 s, UAL 1): wind-up, right foot lunges forward (hip 1.06 -> 0.64 m), flat cut peaking at 0.40 s
// (37 m/s), small follow-through at ~0.85 s; t1 = hip back up, feet still in the lunge (the move state then blends out).
const SWORD={swA:{t0:0,imp:.25,t1:.43},swB:{t0:0,imp:.27,t1:.53},swC:{t0:.3,imp:.66,t1:1.05},swR:{t0:.08,imp:.4,t1:.9}},SW_HIT=.4,RUN_T=.6,RUN_HIT=.38,SW_POSE=['swA','swB','swC'];
const swordClip=()=>{if(P.st!=='attack'||!CLIP.ready)return null;const k=SW_POSE[curStance().pose[P.combo]||0];return CLIP.clips[k]?k:null};
// normalised attack time u (0..1) -> clip time: wind-up until SW_HIT (the game's hit is at u .36, its slash .3-.58), then follow-through
function swordTime(k,u,h=SW_HIT){const S=SWORD[k];u=cl(u,0,1);return u<h?lp(S.t0,S.imp,sst(0,1,u/h)*.5+u/h*.5):lp(S.imp,S.t1,(u-h)/(1-h))}
const runClip=()=>P.st==='runatk'&&!!(CLIP.ready&&CLIP.clips.swR);
// Roll (1.47 s): 0.04 s crouch -> dive (hip 1.37 m) -> on the back (hip 0.06 m) -> up by ~1.1 s. The dodge plays 0.04-1.1 s.
// Death01 (2.4 s): hip 1.06 m -> 0.59 m at 0.6 s -> on the back (0.06 m) at 0.93 s; legs settle by ~1.4 s. Played 1.1x, held from 2.2 s.
// P.deathClip is set by die() only when standing (a death while already knocked down keeps the procedural ragdoll).
const DEATH_RATE=1.1,DEATH_T1=2.2,DEATH_HIT=.93,deathClip=()=>P.st==='dead'&&!!P.deathClip&&!!(CLIP.ready&&CLIP.clips.death);
const ROLL_T0=.04,ROLL_T1=1.1,rollClip=()=>P.st==='dodge'&&P.dodgeKind==='fwd'&&!!(CLIP.ready&&CLIP.clips.roll);
// clip weight wanted by a pose state (1 = the clip layer drives legs/spine/left arm)
// crouch: the procedural stride-matched crouch gait (CRG, 55-player.js) only when CRG.on=1
const clipStateW=()=>(P.st==='move'&&!(P.crouch&&CRG.on))||rollClip()||runClip()||deathClip()||!!swordClip()||!!useClip()||P.st==='jump'||P.st==='hurt'||(P.st==='land'&&(P.landT||.15)<.3)?1:0;
// blended local rotation (quaternion) of every driven bone + hip height offset (m)
// right-arm bones accumulate only from ARM_CLIPS; CLIP.armW = their share of the blend (procedural arm keeps the rest)
function clipSample(){const acc=CLIP.acc,nb=CLIP.nb,idx=CLIP.idx,arm=CLIP.arm;acc.fill(0);let hy=0,tw=0,aw=0;
 for(const k in CGAIT.w){const w=CGAIT.w[k],c=CLIP.clips[k];if(!c||w<1e-3)continue;tw+=w;const ak=!!ARM_CLIPS[k];if(ak)aw+=w;
  const F=clipFrame(k,c),f0=F[0],f1=F[1],t=F[2],uk=CLIP_UP[k],uc=uk&&CLIP.clips[uk],G=uc?clipFrame(uk,uc):null;
  hy+=w*lp(c.hy[f0],c.hy[f1],t)/1000;
  for(let j=0;j<idx.length;j++){if(arm[j]&&!ak)continue;const up=G&&CLIP.up[j],s=CLIP.slot[j],a=((up?G[0]:f0)*nb+s)*4,b=((up?G[1]:f1)*nb+s)*4,o=j*4,Q=up?uc.q:c.q;
   const tt=up?G[2]:t;let x=lp(Q[a],Q[b],tt),y=lp(Q[a+1],Q[b+1],tt),z=lp(Q[a+2],Q[b+2],tt),ww=lp(Q[a+3],Q[b+3],tt);
   if(acc[o]*x+acc[o+1]*y+acc[o+2]*z+acc[o+3]*ww<0){x=-x;y=-y;z=-z;ww=-ww}
   acc[o]+=w*x;acc[o+1]+=w*y;acc[o+2]+=w*z;acc[o+3]+=w*ww}}
 CLIP.armW=tw>0?aw/tw:0;return tw>0?hy/tw:0}
// frame pair + blend of clip k now: one-shots by CGAIT.u, gait loops by the shared phase, other loops by the idle clock
function clipFrame(k,c){const one=CGAIT.u[k]!==undefined,u=one?CGAIT.u[k]*(c.n-1):(GAIT_REF[k]?CGAIT.ph:(CGAIT.it/c.dur)%1)*c.n,f0=Math.floor(u)%c.n;
 return[f0,one?Math.min(f0+1,c.n-1):(f0+1)%c.n,u-Math.floor(u)]}
// row-major 3x3 <-> quaternion [x,y,z,w]
function q2r3(x,y,z,w){const l=Math.hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;
 return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]}
function r32q(m){const tr=m[0]+m[4]+m[8];let q;
 if(tr>0){const s=.5/Math.sqrt(tr+1);q=[(m[7]-m[5])*s,(m[2]-m[6])*s,(m[3]-m[1])*s,.25/s]}
 else if(m[0]>m[4]&&m[0]>m[8]){const s=2*Math.sqrt(1+m[0]-m[4]-m[8]);q=[.25*s,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}
 else if(m[4]>m[8]){const s=2*Math.sqrt(1+m[4]-m[0]-m[8]);q=[(m[1]+m[3])/s,.25*s,(m[5]+m[7])/s,(m[2]-m[6])/s]}
 else{const s=2*Math.sqrt(1+m[8]-m[0]-m[4]);q=[(m[2]+m[6])/s,(m[5]+m[7])/s,.25*s,(m[3]-m[1])/s]}return q}
// called by applyPose after the procedural joint angles: overrides the driven bones by weight cw, returns the clip hip offset
function applyClips(cw){if(!CLIP.init)animInit();if(!CLIP.ready||cw<.01)return null;const hy=clipSample(),acc=CLIP.acc,R=SK.R,aw=cw*CLIP.armW;
 for(let j=0;j<CLIP.idx.length;j++){const b=CLIP.idx[j],o=j*4,bw=CLIP.arm[j]?aw:cw;if(bw<.01)continue;let x=acc[o],y=acc[o+1],z=acc[o+2],w=acc[o+3];
  if(bw<.999){const p=r32q(R[b]);if(p[0]*x+p[1]*y+p[2]*z+p[3]*w<0){x=-x;y=-y;z=-z;w=-w}const l=Math.hypot(x,y,z,w)||1;
   x=lp(p[0],x/l,bw);y=lp(p[1],y/l,bw);z=lp(p[2],z/l,bw);w=lp(p[3],w/l,bw)}
  R[b]=q2r3(x,y,z,w)}
 return hy}
// after skUpdate: put the lowest foot back on the ground (the source rig's legs are not exactly Kael's)
// (not while rolling or dying: the feet are in the air, playerMatrix's lying clearance keeps the body above the ground instead)
// (nor during the airborne spin of Sword_Regular_C, whose own hip curve lifts the body)
function clipGround(cw){cw*=1-(CGAIT.w.roll||0)-(CGAIT.w.death||0)-(CGAIT.w.swC&&CGAIT.u.swC*CLIP.clips.swC.dur<.58?CGAIT.w.swC:0);if(cw<.01)return;const H=HB,rest=SK.rest,GP=SK.GP;let d=1e9;
 for(const b of[H.leftFoot,H.rightFoot,H.leftToes,H.rightToes])d=Math.min(d,GP[b][1]-rest[b][1]);
 if(Math.abs(d)>1e-4){SK.root[1]-=d*cw;skUpdate()}}
// ===================== combat-ready stance =====================
// P.cbt (0..1, smoothed) says how ready for a fight Kael is: 1 while an awake foe (not idle / wandering / patrolling /
// returning / asleep) is within CBT.r m, while a target is locked, and for CBT.hold s after any fight action (attack, guard,
// dodge, hurt...). At rest it turns the relaxed Idle_Loop into Sword_Idle (UAL 1, CC0: feet apart, knees bent, weight low,
// short breathing bob), and it raises the greatsword into a two-handed middle guard (CBT_GUARD, both hands on the hilt,
// point forward at chest height). Walking keeps the guard up; it fades out from a jog (CBT.v0..v1 m/s). It rises in ~0.4 s,
// sinks over ~2 s once calm, and drops quickly when crouching (sneaking keeps the relaxed, low crouch).
// CBT.on=0 restores the old relaxed idle everywhere.
const CBT={on:1,r:14,hold:4,up:5.5,dn:1.1,v0:1.6,v1:3.2},CBT_CALM={idle:1,wander:1,patrol:1,return:1,drift:1,dead:1,sleep:1},
 CBT_ACT={attack:1,heavy:1,charge:1,runatk:1,jumpatk:1,block:1,parry:1,hurt:1,dodge:1,exec:1,skill:1,gbreak:1,assn:1,shoot:1};
const CBT_GUARD={two:1,RaZ:1.28,RaX:-.66,RaY:.65,Rel:.48,RwX:-.45,RwY:-.4,RwZ:-.13,hdX:-.06};
function cbtFoe(){for(const f of foes())if(!CBT_CALM[f.st]&&foeDist(f)<CBT.r)return f;return null}
function cbtUpdate(dt){if(P.cbt===undefined)P.cbt=0;if(!CBT.on){P.cbt=0;return}if(CBT_ACT[P.st])P.cbtAt=GT.clock;
 const want=!P.crouch&&(P.lock||GT.clock-(P.cbtAt===undefined?-1e9:P.cbtAt)<CBT.hold||cbtFoe())?1:0;
 P.cbt+=(want-P.cbt)*Math.min(1,dt*(want||P.crouch?CBT.up:CBT.dn));if(P.cbt<1e-3&&!want)P.cbt=0}
// guard share of the arm pose in the move state (1 at rest, fading out with speed)
const cbtArmW=()=>P.st==='move'&&!P.crouch?P.cbt*(1-sst(CBT.v0,CBT.v1,(SSTART.on&&CGAIT.vs!==undefined?CGAIT.vs:P.spd)-(P.sf?P.sf.w:0)*1.2)):0;
function cbtArm(q){const g=cbtArmW()*(typeof sheaGuardK==='function'?sheaGuardK():1);if(g<.005)return;for(const k in CBT_GUARD)q[k]=lp(q[k]||0,CBT_GUARD[k],g)}
// ===================== lock-on strafe: guarded circling, side-steps and back-steps =====================
// With a target locked (and not sprinting / crouching), Kael keeps facing the target and moves in the stick's direction:
// circling, side-stepping and backing off with the guard up, as in a duel. The submitted clip packs have no strafe or
// walk-back loops, so the gait is built from the forward walk/jog: the lower body yaws towards the direction of travel
// (hips STRAFE.hip of it, the thighs turn the rest about the vertical through the hip joints) while the spine undoes the
// hip turn, so chest, head, arms and sword stay square to the target. Moving backwards (past 90° +/- STRAFE.flip) plays
// the same loop in reverse with the legs yawed towards the back direction: each planted foot then slides forward under
// the body, which is a backward step. The stride lock (32-footik.js) still pins planted feet in world space.
// The lower-body yaw eases towards its target at no more than STRAFE.vmax rad/s, so a side -> back switch has no pop.
// P.sf = {w: strafe weight, a: local travel angle, back: 0/1, ly: lower-body yaw (rad)}. STRAFE.on=0 = old free running.
const STRAFE={on:1,r:22,sp:2.2,back:1.5,turn:10,hip:.4,lim:1.65,flip:.22,rate:7,vmax:4.5,thMax:.7,spr:[.38,.4,.22]};
function strafing(){const f=P.lock;return!!(STRAFE.on&&P.st==='move'&&f&&!f.dead&&!P.crouch&&!P.sprinting&&!P.air&&foeDist(f)<STRAFE.r)}
// strafe ground speed for a stick angle a (rad from the facing): STRAFE.sp to the side/front, STRAFE.back straight back
const strafeSpd=a=>lp(STRAFE.sp,STRAFE.back,sst(PI/2,PI,Math.abs(a)));
// called from gaitUpdate: updates P.sf and returns the gait phase direction (+1 forward, -1 reversed for back-steps)
function strafeGait(dt,s){const S=P.sf||(P.sf={w:0,a:0,back:0,ly:0}),on=strafing()?1:0;S.w+=(on-S.w)*Math.min(1,dt*8);if(S.w<1e-3&&!on)S.w=0;
 let want=0;if(on&&s>.12){const a=angd(Math.atan2(P.vx,P.vz),P.yaw);S.a=a;const ab=Math.abs(a);
  if(!S.back&&ab>PI/2+STRAFE.flip)S.back=1;else if(S.back&&ab<PI/2-STRAFE.flip)S.back=0;
  want=cl(S.back?angd(a+PI,0):a,-STRAFE.lim,STRAFE.lim)}
 else if(!on||s<.05)S.back=0;
 // (cross-over: open towards the side actually travelled to, S.a, also on a back-diagonal where 'want' is flipped)
 {const k=sstW(),x=sstX();want=want*(1-k)+(on&&s>.12?x*Math.sign(S.a)*Math.min(Math.abs(Math.sin(S.a))*PI/2,SSTX.open):0)}// (the slow side-step keeps the hips and legs square; the cross-over opens them SSTX.open)
 S.ly+=cl((want*S.w-S.ly)*Math.min(1,dt*STRAFE.rate),-STRAFE.vmax*dt,STRAFE.vmax*dt);// eased, at most vmax rad/s
 if(Math.abs(S.ly)<1e-4&&!want)S.ly=0;
 strafeLeanUpd(S,dt,on);
 return S.back&&on?-1:1}
// applyPose hook (after the clip layer): lower-body yaw h (model space, about +Y) with the torso counter-turned.
// Run 48 (anatomical twist split): a hip joint turns the thigh only ~35-45° about its long axis (one leg rotates
// inwards, the other outwards), so the pelvis takes whatever the thighs can't: its share is STRAFE.hip of h, but at
// least |h| - STRAFE.thMax. Only the full-stick side-run (|h| > ~67°) is affected: hips 37° -> 53°, thigh twist
// 56° -> 40°. The counter-turn that keeps the chest square to the target is spread over the three spine joints
// (STRAFE.spr: lumbar 38 %, chest 40 %, upper chest 22 % -- the upper chest already carries the jog clip's own ±15° shoulder swing) instead of one 37-53° twist at the lumbar joint; the upper
// chest ends at the same world yaw as before, so arms, sword and head are unchanged.
// STRAFE.thMax=9 + STRAFE.spr=[1,0,0] restore the run-23 split.
// Run 49: lean into the side-run. The yawed jog kept the body upright over the feet in the travel direction, so a
// full-stick side-run (and its start and stop) looked like a guard sliding sideways on legs. Now, while the legs carry
// the yawed side-run (not the shuffle / cross-over, which have their own weight shift, and not the back-step), the body
// leans into the travel direction about the facing axis, the way a runner's centre of mass goes ahead of the feet:
//  - steady part: STRAFE.ln0 rad at STRAFE.sp sideways speed (scaled with the sideways speed);
//  - acceleration part: STRAFE.lnA rad per m/s² of sideways acceleration (filtered, STRAFE.lnAk), so the push-off of a
//    start leans in further and braking leans back against the travel, as a runner does;
//  - clamped to ±STRAFE.lnMax, eased at STRAFE.lnk, faded out with the strafe weight.
// The spine and chest tilt into the travel (STRAFE.lnSp share of the lean each) over a level pelvis, and the head rolls
// most of that back (STRAFE.lnHd), so the eyes stay level and the target stays framed. (A sideways pelvis shift was
// tried too: in the steady run the stride lock simply lands the feet under the shifted hips, so it changed nothing.)
// The side-run share falls at STRAFE.lnOut/s once the legs turn back, so the braking lean outlives the side-run legs.
// P.sf.lean (rad, + = towards Kael's left / model +x). STRAFE.ln=0 turns it off.
Object.assign(STRAFE,{ln:1,ln0:.09,lnA:.04,lnAk:10,lnMax:.22,lnk:12,lnOut:2.5,lnSp:[.5,.2],lnHd:.8});
function strafeLeanUpd(S,dt,on){if(!dt)return;const lf=[Math.cos(P.yaw),-Math.sin(P.yaw)],vl=P.vx*lf[0]+P.vz*lf[1];
 // (sideways acceleration from the change of the sideways speed, filtered so a single-frame velocity snap doesn't kick)
 const a0=S.pvl===undefined?0:(vl-S.pvl)/dt;S.pvl=vl;S.al=(S.al||0)+(cl(a0,-12,12)-(S.al||0))*Math.min(1,dt*STRAFE.lnAk);
 // (side-run share: rises with the legs' yaw, but falls slowly, so the braking lean outlives the legs turning back)
 const k0=STRAFE.ln&&on?S.w*(1-sstW())*(S.back?0:1)*sst(.5,1.1,Math.abs(S.ly)):0;
 S.lk=(S.lk||0)+(k0-(S.lk||0))*Math.min(1,dt*(k0>(S.lk||0)?8:STRAFE.lnOut));const k=on?S.lk:k0;
 const want=k*cl(STRAFE.ln0*vl/STRAFE.sp+STRAFE.lnA*S.al,-STRAFE.lnMax,STRAFE.lnMax);
 S.lean=(S.lean||0)+(want-(S.lean||0))*Math.min(1,dt*STRAFE.lnk);if(Math.abs(S.lean)<1e-5&&!want)S.lean=0}
// applyPose hook, after the root is placed: lean l (rad, + = model +x)
function strafeLean(l){const R=SK.R,H=HB,sp=STRAFE.lnSp;
 // (model +x lean: rZ(-l) about the model forward axis, applied in model space at each joint)
 const tilt=(j,a,Gp)=>{R[j]=r3m(r3m(r3t(Gp),r3m(rZ(-a),Gp)),R[j])};
 skUpdate();let Gp=SK.GR[H.hips],tot=0;
 for(const[j,f]of[[H.spine,sp[0]],[H.chest,sp[1]]]){tilt(j,l*f,Gp);tot+=l*f;skUpdate();Gp=SK.GR[j]}
 // (the head rolls most of the spine's tilt back)
 const hd=H.head;if(hd!==undefined&&STRAFE.lnHd)tilt(hd,-tot*STRAFE.lnHd,SK.GR[SK.par[hd]])
 skUpdate()}
// Run 53: per-step weight transfer in the lock-on strafe gait. Played at the strafe speed (2.2 m/s, a walk/jog blend)
// on yawed legs, the clips carried no weight transfer at all: the pelvis stayed on the midline between the feet (0.0 cm
// towards the stance foot) and level (0.0 cm hip drop), so a side-run read as a body carried on two pistons. A free
// forward jog shifts ~1.2 cm towards the stance foot and drops the swing-side hip ~1.6 cm. Now, for the yawed strafe gait
// (forward / diagonal / side / back strafing; not the shuffle or the cross-over, which own the feet and have their own
// shift, SST.shift):
//  - stance: each foot's contact height above its rest (lower of ankle / toe) gives its support share, 1 on the ground,
//    0 from STRAFE.wsH up; single support d = left share - right share (0 in double support and in flight);
//  - shift: the pelvis moves towards the stance foot, STRAFE.wsK of that foot's offset across the travel direction
//    (the lateral axis of the legs, whatever their yaw), at most STRAFE.wsMax;
//  - drop: the pelvis rolls about the travel axis so the swing-side hip drops (STRAFE.wsRoll rad at full single
//    support); the thighs keep their orientation (the hanging swing leg doesn't swing in), and the lumbar joint takes
//    STRAFE.wsSp of the roll back, so the chest, arms and sword hardly move;
// all scaled by the strafe gait's share and the moving-clip share (none while standing in the guard). The stride lock
// (32-footik.js) keeps the planted foot pinned, so the legs take the shift. STRAFE.ws=0 turns it off.
// Run 54: the free walk (no lock, walk-clip share of the blend, up to the walk/jog crossover) gets the same transfer
// along Kael's own forward axis (walkWeight): before, its pelvis stayed within ~0.2-0.6 cm of the midline and level.
// STRAFE.ww=0 turns that off; STRAFE.wwK/wwRoll are its own shift fraction and roll.
Object.assign(STRAFE,{ws:1,wsH:.07,wsK:.28,wsMax:.03,wsRoll:.085,wsSp:.8,ww:1,wwK:.22,wwRoll:.085});
function strafeWeight(k){if(STRAFE.ws)weightShift(k,P.sf?P.sf.a||0:0,STRAFE.wsK,STRAFE.wsRoll,STRAFE.wsH)}
// Support for the free walk: the stride lock's own hold weights (FIK.lockW, last frame) where the lock runs. Below ~1 m/s
// the walk clip is blended with the idle pose and the FK foot heights lag the drawn feet (the lock lifts the swing foot
// with its own clearance), so a height test shifted the pelvis towards a foot that was already in the air.
function walkWeight(k){if(!STRAFE.ww)return;const L=FIK.lockW;k*=1-(CGAIT.wsd||0)*WSTR.ww;
 weightShift(k,0,STRAFE.wwK,STRAFE.wwRoll,STRAFE.wsH,FIK.w>.5&&fikLockable()&&(L[0]>.01||L[1]>.01)?S=>L[S==='left'?0:1]:null)}
function weightShift(k,a,K,ROLL,HT,SUP){const H=HB,GP=SK.GP,rest=SK.rest;if(k<.01)return;
 const sup=SUP||(S=>{const f=H[S+'Foot'],t=H[S+'Toes'];return 1-sst(.008,HT,Math.min(GP[f][1]-rest[f][1],GP[t][1]-rest[t][1]))});
 const d=sup('left')-sup('right');if(Math.abs(d)<.01)return;
 // travel axis in model space (+z forward, +x Kael's left) from the local travel angle P.sf.a (unfiltered: it wraps at ±π)
 const tv=[Math.sin(a),0,Math.cos(a)],st=GP[H[d>0?'leftFoot':'rightFoot']],hm=vmul(vadd(GP[H.leftUpperLeg],GP[H.rightUpperLeg]),.5);
 let o=[st[0]-hm[0],0,st[2]-hm[2]];const ot=o[0]*tv[0]+o[2]*tv[2];o=[o[0]-tv[0]*ot,0,o[2]-tv[2]*ot];const ol=Math.hypot(o[0],o[2]);if(ol<.01)return;
 const e=[o[0]/ol,0,o[2]/ol],w=k*Math.abs(d),sh=Math.min(ol*K,STRAFE.wsMax)*w;
 SK.root=vadd(SK.root,vmul(e,sh));
 // pelvis roll about the travel axis lifting the stance side (axis e x up): the swing-side hip drops
 // (the thighs keep their model-space orientation, as hip ad-/abduction does: otherwise the hanging swing leg swings in
 // under the body with the roll; the hip joints themselves move up / down with the pelvis)
 const th=ROLL*w,ax=[-e[2],0,e[0]],Rr=axisAng(ax,th),R=SK.R,G0=SK.GR[H.hips].slice();R[H.hips]=r3m(Rr,R[H.hips]);
 const C=r3m(r3t(G0),r3m(r3t(Rr),G0));R[H.leftUpperLeg]=r3m(C,R[H.leftUpperLeg]);R[H.rightUpperLeg]=r3m(C,R[H.rightUpperLeg]);
 if(STRAFE.wsSp&&H.spine!==undefined){skUpdate();const G=SK.GR[H.hips];R[H.spine]=r3m(r3m(r3t(G),r3m(axisAng(ax,-th*STRAFE.wsSp),G)),R[H.spine])}
 skUpdate()}
function strafeHip(h){const a=Math.abs(h);return Math.sign(h)*Math.max(STRAFE.hip*a,a-STRAFE.thMax)}
function strafeTwist(h){const R=SK.R,H=HB,hp=strafeHip(h),Rh=R[H.hips];let G=R[H.hips]=r3m(rY(hp),Rh);
 const sp=STRAFE.spr,ch=[H.spine,H.chest,H.upperChest];
 for(let i=0;i<3;i++){const j=ch[i],a=-hp*sp[i];if(Math.abs(a)>1e-6)R[j]=r3m(r3m(r3t(G),r3m(rY(a),G)),R[j]);G=r3m(G,R[j])}
 G=R[H.hips];const C=r3m(r3t(G),r3m(rY(h-hp),G));R[H.leftUpperLeg]=r3m(C,R[H.leftUpperLeg]);R[H.rightUpperLeg]=r3m(C,R[H.rightUpperLeg])}
