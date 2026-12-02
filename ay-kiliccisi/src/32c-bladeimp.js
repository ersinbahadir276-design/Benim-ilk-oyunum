// ===================== heavy slam: the blade stops where it meets the ground =====================
// The heavy attack is a procedural overhead slam that swings the arm from behind the head down to the front of the feet.
// Before, it always swung its full arc: on flat ground the raw blade went 8 cm into the ground, and facing up a hill it went
// 55 cm in. The clearance pass (32b-bladeclr.js) lifted it back out with the wrist and chest, but on a steep hill that left one
// impact frame where the tip jumped ~2 m (the raw blade was half a metre inside the hill).
// Now the slam *bites*: the first frame of the downswing on which the raw blade reaches the ground (BIMP.thr) is the impact.
//  - The arm, wrist, chest, spine, pelvis and the lunging front leg are held at the pose where the blade crossed the ground
//    (interpolated between the last two frames), so the swing stops there; the forward lunge stops too,
//  - with a short rebound (BIMP.kick rad up, over BIMP.kT s) and a slight settle back onto the ground.
//  - Dust + sparks at the contact point, a small camera shake and a thud.
// The hit itself (doHit at u = .5) is unchanged; on a hill the blade simply meets the ground earlier in the arc.
// BIMP.on=0 restores the full swing.
// Run 32: the same bite for the two other ground strikes (BIMP.kinds):
//  - 'ja'   the jump attack's landing (state 'land' with landT .38). Before, the land pose dropped the swung arm back to the
//           move pose: the crouch pushed the blade 7.5 cm (flat) / 28 cm (uphill) into the ground and the tip jumped 1.2-1.6 m
//           in one frame, then the sword swung back up to 1 m while the hit landed. Now the landing keeps the jump attack's
//           arm and the impact hold stops the blade on the ground.
//  - 'slam' the Yer Yaran skill. Before, the arm stayed overhead for the whole jump and snapped to the ground pose on the
//           touchdown frame (2.1-2.6 m tip step, blade 35 cm into the ground). Now the downswing is timed to the landing
//           (slamSwing: it starts BIMP.slamT s before touchdown, from the fall's time to the ground) and stops on impact.
//           The skill now ends BIMP.slamHold s after touchdown (was 0.12 s), so the strike reads.
const BIMP={on:1,thr:.03,u0:.36,u1:.9,kick:.22,kT:.24,prev:null,kind:null,slamT:.22,slamAir:.55,slamNear:.7,airBack:.12,slamGap:9,slamGT:.08,restG:.5,slamHold:.36,jaWin:.3,jaFT:.12,jaRec:[.24,.38],kickS:{heavy:1,ja:1,slam:1},jaAir:.6,
 keys:['RaZ','RaX','RaY','Rel','RwX','chX','spX','pel','hipY','LthX','Lkn','RthX','Rkn'],dbg:null};
// which ground strike is running: 'heavy', 'ja' (jump attack, its swing in the air and its landing), 'slam' or null
function strikeKind(){const s=P.st;if(s==='heavy')return'heavy';if(s==='jumpatk'||s==='land'&&(P.landT||0)>.3)return'ja';
 if(s==='skill'&&P.skill==='slam')return'slam';return null}
// may the blade bite now? heavy: on the downswing; jump attack: after touching down; slam: late in the timed downswing or
// just after touchdown
function strikeWin(k){if(k==='heavy'){const u=P.t/(P.hvT||.7);return u>=BIMP.u0&&u<=BIMP.u1}
 if(k==='ja')return P.st==='land'&&P.t<=BIMP.jaWin;
 if(k==='slam')return!P.air&&P.t-(P.slamLand??P.t)<=BIMP.jaWin;return false}
// Yer Yaran downswing progress 0..1: 0 while rising / high in the air, 1 on the ground; in between from the time left
// until touchdown (h + vy t - g/2 t^2 = 0, g = 19 as in the jump physics)
// The 1.8 m blade reaches below the feet in mid-swing, so a swing that finishes in the air would strike the ground while
// Kael is still falling. The swing therefore only gets to BIMP.slamAir in the air and finishes on the ground over BIMP.slamGT s.
// On the ground the swing goes on from wherever it was at touchdown (P.slamK0).
function slamSwing(){if(!P.air){const k0=P.slamK0??BIMP.slamAir;return k0+(1-k0)*cl((P.t-(P.slamLand??P.t))/BIMP.slamGT,0,1)}if(P.vy>0)return 0;
 const h=Math.max(0,P.y-Math.max(hAt(P.x,P.z),waterAt(P.x,P.z)-1.25)),v=-P.vy,tg=(-v+Math.sqrt(v*v+38*h))/19;
 return BIMP.slamAir*(1-cl(tg/BIMP.slamT,0,1))}
// called after the foot IK (on a hill it lowers the pelvis a lot) and before the clearance pass: it measures the blade as drawn.
// The impact frame itself is drawn as swung (the clearance pass lifts it out of the ground); the hold starts next frame.
function bladeImpact(M){
 const kind=BIMP.on?strikeKind():null;
 if(kind!==BIMP.kind){BIMP.kind=kind;P.hvImp=null;BIMP.prev=null;BIMP.slamGap=9}
 if(!kind)return;
 if(P.hvImp){bladeRest(M);return}
 const gap=bladeGap(M),ps=P.ps,pv=BIMP.prev;if(P.air)BIMP.slamGap=gap;
 if(!strikeWin(kind)||gap>BIMP.thr){BIMP.prev={gap,p:Object.fromEntries(BIMP.keys.map(k=>[k,ps[k]]))};return}
 const u=kind==='heavy'?P.t/(P.hvT||.7):P.t;
 // the blade crossed the ground between the last frame and this one: hold the pose at the crossing (linear in the pose
 // parameters), so the swing stops where the blade met the ground instead of one frame's swing (up to 0.5 m) inside it
 const f=pv&&pv.gap>BIMP.thr?cl((pv.gap-BIMP.thr)/(pv.gap-gap),0,1):1,imp={t:P.t,u,gap,f,kind,p:{}};
 for(const k of BIMP.keys)imp.p[k]=pv&&pv.p[k]!==undefined&&ps[k]!==undefined?pv.p[k]+(ps[k]-pv.p[k])*f:ps[k];P.hvImp=imp;BIMP.prev=null;
 Object.assign(ps,imp.p);// the pose filter starts next frame from the held pose, so the blade doesn't drift on past it
 // contact point: the lower of the two blade samples
 const w=bladeSeg(M).w,c=w.reduce((a,b)=>b[1]-hAt(b[0],b[2])<a[1]-hAt(a[0],a[2])?b:a),y=hAt(c[0],c[2]);
 spawnSparks(c[0],y+.05,c[2],8,[.85,.78,.6],3.5);spawnSparks(c[0],y+.05,c[2],10,[.45,.38,.3],2.2);
 CAM.shake=Math.max(CAM.shake||0,.3);if(sfx.thud&&kind!=='slam')sfx.thud();BIMP.dbg={u,gap,at:c,kind}}
// After the rebound the held pose can still sink: on a hill the foot IK keeps settling the pelvis after a landing. While
// the blade is under the ground (raw), the held arm is turned back up a little each frame (signed like the rebound), so
// the blade stays resting on the ground instead of drifting into it. It never pushes the blade down.
function bladeRest(M){const I=P.hvImp,gap=bladeGap(M);if(gap>=BIMP.thr-.01||I.p.RaX===undefined)return;
 I.p.RaX-=(BIMP.kickS[I.kind]||1)*Math.min(.08,(BIMP.thr-gap)*BIMP.restG);BIMP.rest=(BIMP.rest||0)+1}
// overrides the strike's pose target once the blade has met the ground (P.t keeps running in the same state)
function heavyImpactPose(q){const I=P.hvImp;if(!BIMP.on||!I||I.kind!==strikeKind())return;
 // which way is 'up' depends on where in the arc the arm is held: lowering RaX lifts the blade in the heavy's arc, but
 // drives it further down in the jump attack's (arm pointing down, blade forward), so the rebound is signed per strike
 const tau=P.t-I.t,kick=(BIMP.kickS[I.kind]||1)*BIMP.kick*Math.sin(Math.PI*Math.min(1,tau/BIMP.kT))*(tau<BIMP.kT?1:0);
 for(const k of BIMP.keys)if(I.p[k]!==undefined)q[k]=I.p[k];
 q.RaX-=kick;q.chX-=kick*.35;q.RwX=(q.RwX||0)-kick*.4}
// Jump attack. The old procedural swing (RaX -1.1 -> 1.5 with the arm held across, RaZ -1.4) overshot: the blade passed
// under Kael and ended 1 m *behind* him (tip -1.0 m, hand +0.4 m along his facing) before the landing. It now follows the
// heavy slam's arm path (jaPose, s = 0..1 like the heavy's sl), which ends with the tip in front of the feet:
//  - in the air the swing goes to BIMP.jaAir over 0.25 s, but (like Yer Yaran) it stops advancing while the blade is
//    within BIMP.slamNear of the ground, so it doesn't strike while Kael is still falling,
//  - on landing it finishes (BIMP.jaFT s) while the legs absorb the fall, so the blade comes down into the ground in front,
//    where the impact hold stops it,
//  - late in the landing (BIMP.jaRec) it comes back up towards the air pose, so the hand-off to the move pose isn't a 1 m pop.
function jaPose(q,s){q.two=1;q.RaZ=lp(-1.6,-.7,s);q.RaY=.25;q.RaX=lp(-1.1,1.7,s);q.Rel=lp(.75,.05,s);q.RwX=lp(-.6,.4,s);
 q.chX=lp(-.3,.55,s);q.spX=lp(-.15,.35,s);q.pel=lp(.1,.25,s)}
function jaAirPose(q){const s=BIMP.jaAir*sst(0,.25,P.t);P.jaS=airHold(s,P.jaS||0);jaPose(q,P.jaS);q.LthX=-1.2;q.Lkn=1.6;q.RthX=-.6;q.Rkn=1.4}
function jaLandPose(q){const s0=P.jaS??BIMP.jaAir;jaPose(q,lp(s0,1,sst(0,BIMP.jaFT,P.t)));q.LthX=-1.05;q.Lkn=1.35;q.RthX=-.45;q.Rkn=1.05;q.hipY=-.1}
function jaRecover(q){const k=sst(BIMP.jaRec[0],BIMP.jaRec[1],P.t);if(k<=0)return;const r={};jaPose(r,P.jaS??BIMP.jaAir);for(const n in r)if(n!=='two')q[n]=lp(q[n],r[n],k)}
// in the air: the swing (s, wanted next) doesn't advance past the last frame's (s0) while the blade is within BIMP.slamNear of
// the ground, and backs off a little while it is closer than BIMP.airBack (the body is still falling onto it)
function airHold(s,s0){const g=BIMP.slamGap;if(g>=BIMP.slamNear)return s;return g<BIMP.airBack?Math.max(0,Math.min(s,s0)-.04):Math.min(s,s0)}
// Yer Yaran: air pose (blade cocked overhead) -> ground pose, by the timed downswing
// In the air the swing doesn't advance while the blade is within BIMP.slamNear of the ground (facing up a hill the ground
// ahead is higher): it waits for the touchdown instead of striking the hill while Kael is still falling.
function slamPose(q){let k=slamSwing();if(P.air)k=airHold(k,P.slamK||0);
 if(!P.air&&P.slamK0==null){P.slamK0=P.slamK||0;k=slamSwing()}P.slamK=k;const a=sst(0,1,k),A={RaX:-1.0,Rel:.7,chX:-.3,spX:-.1,pel:.1,LthX:-1,Lkn:1.3,RthX:-.6,Rkn:1.2,hipY:0},
 B={RaX:1.6,Rel:.05,chX:.6,spX:.4,pel:.4,LthX:-1.2,Lkn:1.5,RthX:.4,Rkn:.6,hipY:-.15};
 q.two=1;q.RaZ=-1.4;q.RaY=.2;for(const k in A)q[k]=lp(A[k],B[k],a)}
