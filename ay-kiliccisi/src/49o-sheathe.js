// ===================== sheathing and drawing the greatsword: the arm puts it on the back and takes it back (run 67; feature 2) =====================
// Run 66 gave the greatsword a back scabbard, but the swap was instant: on the first frame of a shot the sword jumped from the
// hand into the scabbard, and on the last frame back into the hand. Now Kael's right arm does it:
//   sheathe (first shot with the sword in the hand; the shot waits SHEA.tSh for it, P.shOff):
//     lift  0 → sLift : the hand carries the sword up over his head, blade turned up behind the back (R_up)
//     turn    → sTurn : the blade swings down behind the back (through his left side, outside the body) onto the
//                       scabbard's line, its lower part already in the scabbard (the grip SHEA.d above the throat)
//     push    → sPush : the hand pushes it home along the scabbard; from here the sword sits in the scabbard (scabStow)
//     let go  → tSh   : the arm returns to the shot's pose; the bow draw starts
//   draw (after the last shot: SHEA.linger s of no shooting, at once when the combat stance wants the guard or a foe is
//   locked on; the sword stays on the back between quick shots):
//     reach 0 → dReach: the hand goes over his head to the hilt behind the left shoulder, hold → dGrab
//     pull    → dPull : the sword slides SHEA.d out along the scabbard
//     rise    → dRise : the blade swings up behind the back (the reverse of 'turn')
//     swing   → tDr   : the arm brings it forward into the hand's pose, the IK fades out
// The hand is placed by IK so that the sword - still skinned to the hand - lands exactly where it would be in the scabbard
// (wrist target = grip − R·(grip − wrist) in rest space, hand bone rotation = R), so the hand-off to/from the scabbard is
// seamless. The blade is turned 180° about its own axis in the scabbard (SCAB.roll): with that the hilt can be reached over
// the head (wrist .51 m from the right shoulder; without it .66 m, beyond the .54 m arm). The head ducks forward-right
// while the arm is over it. An attack, guard, parry, skill, execution or assassination with the sword on the back brings it to the
// hand at once (snap; the motion needs ~.5 s). SHEA.on=0 = run 66 (instant swap at the start and end of every shot).
// Model space of the hero: +x = his left, +y up, +z forward.
const SHEA={on:1,mode:'hand',ph:null,t:0,idle:0,linger:1.4,d:.14,near:6,shrug:.09,shrugK:1.7,shrugMax:.5,
 tSh:.63,sLift:.12,sTurn:.37,sPush:.44,
 tDr:.64,dGrab:.2,dRise:.51,
 // keyframes [time, grip point, sword rotation, arm weight]: M0 = out beside the right shoulder, M = above/behind it (the
 // way round the head), G0 = in the scabbard's throat, G1 = SHEA.d out of it; Rv = blade upright (raised beside the body,
 // so it never sweeps across the neck), Ru = blade up behind the back, Rs = as in the scabbard
 keysS:[[0,'M0','Rv',0],[.12,'M0','Rv',1],[.2,'M','Ru',1],[.28,'G1','Ru',1],[.37,'G1','Rs',1],[.44,'G0','Rs',1],[.46,'G0','Rs',1],[.52,'M','Ru',1],[.63,'M','Ru',0]],
 keysD:[[0,'M','Ru',0],[.09,'M','Ru',1],[.17,'G0','Rs',1],[.2,'G0','Rs',1],[.27,'G1','Rs',1],[.36,'G1','Ru',1],[.44,'M','Ru',1],[.51,'M0','Rv',1],[.64,'M0','Rv',0]],
 mOff:[-.16,.3,-.12],m0Off:[-.28,.1,.04],vUp:[-.35,1,-.12],
 up:.8,           // R_up = the scabbard orientation turned this many half-turns about the back normal (blade up behind)
 pole:[-.55,.45,-.7],duck:[.58,-.16],last:null,arm:null,snaps:0};
// the motions need the scabbard and the bow draw's sword stowing (SCAB.on=0 / BOWD.on=0 / SHEA.on=0 = the older swaps)
const sheaOn=()=>!!(SHEA.on&&SCAB.on&&BOWD.on&&BOWD.hideSword);
// states in which the sword may stay on the back; any other state (attack, guard, skill...) brings it to the hand at once
const SHEA_KEEP={move:1,shoot:1,dodge:1,jump:1,land:1,hurt:1,down:1,getup:1,dead:1,drink:1,use:1};
// is the sword in the scabbard this frame (not in the hand)?
function sheaInSheath(){const S=SHEA;if(!sheaOn())return false;if(S.ph==='draw')return S.t<S.dGrab;if(S.ph==='sheathe')return S.t>=S.sPush;return S.mode==='back'}
// the shot waits for the sheathe: called from useBow, returns the delay before the bow draw starts
function sheaShot(){const S=SHEA;if(!sheaOn()||typeof swordSkin==='undefined'||!swordSkin)return 0;S.idle=0;
 if(S.ph==='draw'){// drawing it back while a new shot comes: put it straight back (the hand is near the hilt already)
  if(S.t<S.dGrab){S.ph=null;S.mode='back';return 0}S.ph='sheathe';S.t=S.sTurn;return S.tSh-S.sTurn}
 if(S.ph==='sheathe')return Math.max(0,S.tSh-S.t);
 if(S.mode==='back')return 0;S.ph='sheathe';S.t=0;return S.tSh}
// bring the sword to the hand at once (an attack/guard while it is on the back)
function sheaSnap(){const S=SHEA;if(S.mode==='hand'&&!S.ph)return;S.mode='hand';S.ph=null;S.t=0;S.idle=0;S.snaps++}
// orientations (model space) of the sword's skin rotation: in the scabbard, and turned up behind the back
function sheaFrames(){const n=scNow(),F=n.F,Rs=r3m(r3m(n.now.R,rZ(SCAB.roll)),r3t(F.bind.R)),nb=[n.now.R[0],n.now.R[3],n.now.R[6]];
 // turn about the back normal so the tip sweeps out through his LEFT side (+x), away from the drawing arm
 const tryR=s=>r3v(axisAng(nb,s*PI*.5),n.a)[0],sg=tryR(1)>tryR(-1)?1:-1,Ru=r3m(axisAng(nb,sg*PI*S_UP()),Rs);
 return{n,Rs,Ru,G0:n.gw,G1:vsub(n.gw,vmul(n.a,SHEA.d))}}
const S_UP=()=>SHEA.up;
const S_REACH=()=>{const B=PLD.bones,H=HB;return Math.hypot(...vsub(B[H.rightLowerArm].r,B[H.rightUpperArm].r))+Math.hypot(...vsub(B[H.rightHand].r,B[H.rightLowerArm].r))-.004};
// the state machine (once per simulation step, from the pose pipeline) + the arm
function sheaArm(PM,dt){const S=SHEA;
 // undo last frame's collarbone shrug first: applyPose doesn't rewrite the collarbone (no clip drives it), so a shrug written
 // into SK.R stayed there for good — after the first sheathe the right shoulder sat raised 27° for the rest of the game
 // (run 69). Kept as a delta (as BOWH's drop), since other passes nudge the collarbone too.
 if(S.cb){const C=S.cb.c;if(!skbOwns(C)){SK.R[C]=r3m(r3t(S.cb.D),SK.R[C]);skUpdate()}S.cb=null}
 if(!sheaOn()){if(S.mode!=='hand'||S.ph){S.mode='hand';S.ph=null}S.arm=null;return}
 if(typeof swordSkin==='undefined'||!swordSkin){S.mode='hand';S.ph=null;S.arm=null;return}
 if(!P.alive){S.arm=null;return}
 if(!SHEA_KEEP[P.st])sheaSnap();
 // sheathe runs only inside the shot's lead-in; if the shot was cut (hit, dodge) the sword ends where it is closest to
 if(S.ph==='sheathe'){if(P.st!=='shoot'){S.mode=S.t>=S.sPush?'back':'hand';S.ph=null}else{S.t+=dt;if(S.t>=S.tSh){S.ph=null;S.mode='back'}}}
 else if(S.ph==='draw'){S.t+=dt;if(S.t>=S.tDr){S.ph=null;S.mode='hand'}else if(P.st!=='move'&&S.t<S.dGrab){S.ph=null}}
 else if(S.mode==='back'){if(P.st==='move'){S.idle+=dt;// an awake foe close by: draw at once (a locked target alone doesn't: the bow shoots at it)
   const f=typeof cbtFoe==='function'&&cbtFoe(),near=!!(f&&foeDist(f)<S.near);
   if(S.idle>=S.linger||near){S.ph='draw';S.t=0}}else if(P.st==='shoot')S.idle=0}
 if(!S.ph){S.arm=null;return}
 const H=HB,t=S.t,f=sheaFrames(),B=PLD.bones,off=vsub(SK.gripRest,B[H.rightHand].r);let G,R,w;
 {const K=S.ph==='sheathe'?S.keysS:S.keysD,sh=SK.GP[H.rightUpperArm],Gp={M:vadd(sh,S.mOff),M0:vadd(sh,S.m0Off),G0:f.G0,G1:f.G1},
  // Rv: the hand's own pose (the clip's, before this IK) with the blade swung up: from/to the clip's sword the blade turns
  // in the plane of its forward/up, beside the body, with no roll (a roll there swung the blade across the shoulder)
  Rc=SK.GR[H.rightHand],Rv=r3m(fromTo(vnorm(r3v(Rc,SK.gripAx)),vnorm(S.vUp)),Rc),Rp={Rs:f.Rs,Ru:f.Ru,Rv};let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;
  const a=K[i],b=K[i+1],k=sst(a[0],b[0],t);w=lp(a[3],b[3],k);
  // a segment from/to an arm weight of 0 keeps the other end's target (only the weight ramps)
  const ga=a[3]?Gp[a[1]]:Gp[b[1]],gb=b[3]?Gp[b[1]]:Gp[a[1]],ra=a[3]?Rp[a[2]]:Rp[b[2]],rb=b[3]?Rp[b[2]]:Rp[a[2]];
  G=vadd(ga,vmul(vsub(gb,ga),k));R=slerp3(ra,rb,k)}
 // the head ducks forward and away from the arm that goes over it
 if(w>.001){const hk=H.neck!==undefined?H.neck:H.head;SK.R[hk]=r3m(SK.R[hk],r3m(rX(S.duck[0]*w),rZ(S.duck[1]*w)));skUpdate()}
 const T=vsub(G,r3v(R,off));
 // shrug: the right collarbone lifts the shoulder joint towards the target when it is beyond the arm's reach
 {const C=H.rightShoulder!==undefined?H.rightShoulder:SK.par[H.rightUpperArm],Sh=SK.GP[H.rightUpperArm],v=vsub(Sh,SK.GP[C]),reach=S_REACH(),ex=Math.hypot(...vsub(T,Sh))-reach;
  if(ex>0&&w>.001){const v2=vadd(v,vmul(vnorm(vsub(T,Sh)),Math.min(ex*S.shrugK,S.shrug)*w)),Rq=fromTo(vnorm(v),vnorm(v2)),ang=Math.acos(cl(vdot(vnorm(v),vnorm(v2)),-1,1)),
   Rl=ang>S.shrugMax?slerp3(R3I,Rq,S.shrugMax/ang):Rq,pc=SK.GR[SK.par[C]],D=r3m(r3t(pc),r3m(Rl,pc));SK.R[C]=r3m(D,SK.R[C]);S.cb={c:C,D};skUpdate()}}
 limbIK(H.rightUpperArm,H.rightLowerArm,T,S.pole,w);skUpdate();
 const pg=SK.GR[SK.par[H.rightHand]];SK.R[H.rightHand]=r3m(r3t(pg),slerp3(SK.GR[H.rightHand],R,w));skUpdate();
 S.arm={ph:S.ph,t:+t.toFixed(3),w,G,R,T,dS:Math.hypot(...vsub(T,SK.GP[H.rightUpperArm]))}}
// share of the combat stance's guard arm pose allowed (none while the sword is on the back; it comes up as the sword comes forward)
function sheaGuardK(){const S=SHEA;if(!sheaOn())return 1;if(S.ph==='draw')return sst(S.dRise,S.tDr,S.t);if(S.ph==='sheathe')return 1-sst(0,S.sLift,S.t);return S.mode==='back'?0:1}
// sword placement (after drawBowDraw, before drawScabbard): in the scabbard whenever it is not in the hand
function drawSheath(){const S=SHEA;if(!sheaOn()||typeof swordSkin==='undefined'||!swordSkin)return;
 const heroVis=!HERO.armor||HERO.armor.vis||!!(HERO.lod&&HERO.lod.vis);if(!heroVis)return;
 if(sheaInSheath())scabStow();else if(S.ph)SCAB.stowed=true}// mid-motion: the sword is in the hand, the scabbard stays shown
