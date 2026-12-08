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
const BIMP={on:1,thr:.03,lead:.04,u0:.36,u1:.9,kick:.22,kT:.24,prev:null,keys:['RaZ','RaX','RaY','Rel','RwX','chX','spX','pel','hipY','LthX','Lkn'],dbg:null};
// called after the foot IK (on a hill it lowers the pelvis a lot) and before the clearance pass: it measures the blade as drawn.
// The impact frame itself is drawn as swung (the clearance pass lifts it out of the ground); the hold starts next frame.
function bladeImpact(M){
 if(!BIMP.on||P.st!=='heavy'){if(P.st!=='heavy'){P.hvImp=null;BIMP.prev=null}return}
 if(P.hvImp||mspinOn())return;
 const u=P.t/(P.hvT||.7),gap=bladeGap(M),ps=P.ps,pv=BIMP.prev;
 if(u<BIMP.u0||u>BIMP.u1||gap>BIMP.thr){BIMP.prev={gap,p:Object.fromEntries(BIMP.keys.map(k=>[k,ps[k]]))};return}
 // the blade crossed the ground between the last frame and this one: hold the pose at the crossing (linear in the pose
 // parameters), so the swing stops where the blade met the ground instead of one frame's swing (up to 0.5 m) inside it
 // (run 70: the crossing is aimed BIMP.lead above the floor: the arc is curved, so the pose interpolated linearly to the floor
 // itself held the blade up to 1.7 cm under the ground on the first hold frame)
 const tg=BIMP.thr+BIMP.lead,f=pv&&pv.gap>tg?cl((pv.gap-tg)/(pv.gap-gap),0,1):1,imp={t:P.t,u,gap,f,p:{}};
 for(const k of BIMP.keys)imp.p[k]=pv&&pv.p[k]!==undefined&&ps[k]!==undefined?pv.p[k]+(ps[k]-pv.p[k])*f:ps[k];P.hvImp=imp;BIMP.prev=null;
 Object.assign(ps,imp.p);// the pose filter starts next frame from the held pose, so the blade doesn't drift on past it
 // contact point: the lower of the two blade samples
 const w=bladeSeg(M).w,c=w.reduce((a,b)=>b[1]-hAt(b[0],b[2])<a[1]-hAt(a[0],a[2])?b:a),y=hAt(c[0],c[2]);
 spawnSparks(c[0],y+.05,c[2],8,[.85,.78,.6],3.5);spawnSparks(c[0],y+.05,c[2],10,[.45,.38,.3],2.2);
 CAM.shake=Math.max(CAM.shake||0,.3);if(sfx.thud)sfx.thud();BIMP.dbg={u,gap,at:c}}
// overrides the heavy pose target once the blade has met the ground
function heavyImpactPose(q){const I=P.hvImp;if(!BIMP.on||!I)return;
 const tau=P.t-I.t,kick=BIMP.kick*Math.sin(Math.PI*Math.min(1,tau/BIMP.kT))*(tau<BIMP.kT?1:0);
 for(const k of BIMP.keys)if(I.p[k]!==undefined)q[k]=I.p[k];
 q.RaX-=kick;q.chX-=kick*.35;q.RwX=(q.RwX||0)-kick*.4}
