// ===================== the bow on the hip: Kael's left hand takes it and puts it back (run 68; feature 2) =====================
// Runs 65-67 gave the shot a real draw cycle, a back scabbard and an arm that sheathes and draws the greatsword, but the bow
// itself still appeared in the left hand from nowhere at the start of the shot and vanished after it. Now it is carried:
//   on the hip  — while the greatsword is in the hand the bow hangs on his LEFT hip, behind the belt pouch, flat against the
//                 side of the hip (limbs forward-up / back-down, like a sword on a belt, so the thigh swings in front of the
//                 lower limb), rigid on the hips bone (ragdoll tilt, dodges and the foot-IK pelvis drop carry it)
//   take        — the first shot (the one whose lead-in sheathes the sword over the right shoulder, 49o-sheathe.js): at the same
//                 time the left hand - once it is off the hilt - comes down outside the hip, closes on the riser and brings
//                 the bow up and forward into a low-ready in front of the left hip
//   in the hand — while the sword is on the back (quick follow-up shots, the SHEA.linger wait) the bow stays in the left
//                 fist at the low-ready, and the shot's aim frame blends in from there and back (about the riser, so it never
//                 leaves the fist)
//   stow        — when the sword is drawn again (SHEA 'draw') the left hand lowers the bow back onto the hip and lets go
//   snap        — an attack/guard with the sword on the back (sheaSnap) puts the bow back on the hip at once
// When the riser is beyond the arm's reach (the combat crouch lowers the hips) the left collarbone drops a little and the chest
// leans towards the hip. The cape is not changed: its hem side can graze the lower limb tip by up to ~2 cm in the walk/run
// (a cape obstacle there pitched the whole cape back 13 cm even standing - the cape only pitches as a whole).
// The left hand is placed by IK so that the riser sits in the fist exactly where the hanging bow's riser is (wrist target =
// grip − R·(grip − wrist); the hand gets rotation R = the bow's frame in the hand convention of the bow draw: hand x = the
// bow's aim axis, hand y = back of the hand, hand z = index side = limb axis), so the hand-offs are seamless.
// Model space of the hero: +x = his left, +y up, +z forward. BOWH.on=0 = run 67 (the bow only exists during the shot).
const BOWH={on:1,mode:'hip',ph:null,t:0,
 grip:[.3,1.04,-.07],         // rest model-space riser grip point on the hips bone (just behind the pouch at z +.05; in reach of the hanging arm)
 u:[.13,.79,.6],              // the limb axis on the hip (lower → upper tip): forward-up ~53°, the lower tip in towards the leg so it
                              // stays under the cape (at x ≈ .38 it met the cape's side hem; s-bowhip)
 outX:.3,waitMax:.3,          // the take starts once the left wrist is this far out to his left (or after waitMax s)
 ready:[.34,1.1,.18],         // low-ready grip point (hips frame) while the bow is carried in the fist between shots: in front of the
 readyU:[0,.8,.6],            // left hip, limbs forward-up (⊥ the forearm, which points down-forward) - the lower limb stays clear of
                              // the thigh and the cape (held hanging at the side, the back limb reached into the cape or the forearm)
 tTk:.3,tGrab:.13,            // take: reach 0 → tGrab (weight up), closed on the riser to .17, up and forward into the low-ready to tTk
 tSt:.36,tSeat:.17,           // stow: from the low-ready down onto the hip by .14, let go at tSeat, fade to the clip's arm by tSt
 keysT:[[0,'A','Rb',0],[.08,'A','Rb',1],[.13,'B','Rb',1],[.17,'B','Rb',1],[.3,'R','Rr',1]],
 appr:[.075,.03,.02],         // the take's approach point (hips frame, from the riser): the hand comes down outside the hip, then in onto the riser
 keysS:[[0,'R','Rr',1],[.14,'B','Rb',1],[.2,'B','Rb',1],[.36,'B','Rb',0]],
 pole:[.8,.2,-.55],drop:.1,dropMax:.4,leanMax:.3,lean:0,snaps:0,arm:null,last:null};
const bowhOn=()=>!!(BOWH.on&&typeof sheaOn==='function'&&sheaOn()&&typeof swordSkin!=='undefined'&&swordSkin);
// is the bow attached to the left hand this frame (else it hangs on the hip)?
function bowhInHand(){const B=BOWH;if(!bowhOn())return false;if(B.ph==='take')return B.t>=B.tGrab;if(B.ph==='stow')return B.t<B.tSeat;return B.mode==='hand'}
// the bow frame in the hand convention: columns of a hand rotation (x = aim axis 'dir', y = 'bx', z = limb axis 'by')
const bhCols=R=>({dir:[R[0],R[3],R[6]],bx:[R[1],R[4],R[7]],by:[R[2],R[5],R[8]]});
const bhRot=(dir,bx,by)=>[dir[0],bx[0],by[0],dir[1],bx[1],by[1],dir[2],bx[2],by[2]];
// on the hip (current pose): the riser grip point and the hand rotation that holds it
function bhHip(){const h=HB.hips,R=SK.GR[h],by=vnorm(BOWH.u),bx=vnorm(vsub([1,0,0],vmul(by,by[0]))),dir=vcross(bx,by);// dir = down-forward (⊥ limbs), flat against the hip
 return{G:gearBoneW(h,BOWH.grip),R:r3m(R,bhRot(dir,bx,by))}}
// the low-ready carry between shots (and the end of the take / start of the stow): grip point + hand rotation, hips frame
function bhReady(){const h=HB.hips,R=SK.GR[h],by=vnorm(BOWH.readyU),bx=vnorm(vsub([1,0,0],vmul(by,by[0]))),dir=vcross(bx,by);
 return{G:gearBoneW(h,BOWH.ready),R:r3m(R,bhRot(dir,bx,by))}}
// the bow's frame {bx,by,dir,O} from a grip point + hand-convention rotation (O = the string's rest middle, .09 behind the riser)
function bhFrameOf(G,R){const c=bhCols(R);return{bx:c.bx,by:c.by,dir:c.dir,O:vsub(G,vmul(c.dir,.09))}}
// the bow's frame now (hand or hip)
function bhFrame(){if(bowhInHand())return bhFrameOf(bdGripPt('left'),SK.GR[HB.leftHand]);const H=bhHip();return bhFrameOf(H.G,H.R)}
// blend two bow frames about their riser grips (O + .09·dir), so the riser stays in the fist while the bow turns
function bhMix(a,b,k){const R=slerp3(bhRot(a.dir,a.bx,a.by),bhRot(b.dir,b.bx,b.by),k),c=bhCols(R),ga=vadd(a.O,vmul(a.dir,.09)),gb=vadd(b.O,vmul(b.dir,.09)),
 G=vadd(ga,vmul(vsub(gb,ga),k));return{bx:c.bx,by:c.by,dir:c.dir,O:vsub(G,vmul(c.dir,.09))}}
// the state machine (once per simulation step, after bowDraw and BEFORE sheaArm: its chest lean must come before the right arm's
// IK, or the sword hand misses its target) + the left arm
function bowhArm(PM,dt){const B=BOWH,S=SHEA;B.arm=null;
 // the pose pipeline does not rewrite the collarbone every frame (applyPose leaves it unless a clip drives it): undo last frame's
 // drop, or it compounds frame after frame (the hand swung 10 cm in towards the hip before it reached it)
 // (as a delta: other passes nudge the collarbone too, so the last frame's value is never found again exactly)
 if(B.cb){const C=B.cb.c;SK.R[C]=r3m(r3t(B.cb.D),SK.R[C]);skUpdate();B.cb=null}
 if(!bowhOn()){B.mode='hip';B.ph=null;return}
 // (this runs before sheaArm, so an attack state is also checked here directly: the snap lands on the same frame)
 if(S.snaps!==B.snaps||(typeof SHEA_KEEP!=='undefined'&&!SHEA_KEEP[P.st]&&(B.mode!=='hip'||B.ph))){B.snaps=S.snaps;B.mode='hip';B.ph=null}// the sword came to the hand at once: so does the bow to the hip
 if(!P.alive)return;
 // the shot's own bow arm has started: a take still running is finished at once (rare: a shot right after a cut-short draw)
 const shot=!!(BOWD.st&&BOWD.w>.02&&P.st==='shoot'&&P.t>=(P.shOff||0));
 if(shot&&B.ph){B.mode=B.ph==='take'?'hand':(B.t<B.tSeat?'hand':'hip');B.ph=null}
 const swordBack=(S.ph==='sheathe'||(S.mode==='back'&&S.ph!=='draw'))&&(typeof SHEA_KEEP==='undefined'||!!SHEA_KEEP[P.st]);// an attack state: the sword is about to snap to the hand
 // the take waits until the left hand has let go of the hilt and come out to his left side (the combat stance's two-handed
 // guard fades out over SHEA.sLift and the pose follows with its own lag): reaching from the hilt straight to the hip swept the
 // forearm through the belly and the hip. At most BOWH.waitMax after the shot began, so the take ends before the bow draw.
 if(swordBack&&B.mode==='hip'&&!B.ph)B.wait=(B.wait||0)+dt;else B.wait=0;
 const free=(typeof sheaGuardK!=='function'||sheaGuardK()<.02)&&(SK.GP[HB.leftHand][0]>B.outX||B.wait>=B.waitMax);
 if(!B.ph){if(B.mode==='hip'&&swordBack&&!shot&&free){B.ph='take';B.t=0}
  else if(B.mode==='hand'&&!swordBack&&!shot){B.ph='stow';B.t=0}}
 else if(B.ph==='take'){B.t+=dt;
  if(!swordBack||(P.st!=='shoot'&&P.st!=='move')){B.mode=B.t>=B.tGrab?'hand':'hip';B.ph=null}// the sheathe was cut short
  else if(B.t>=B.tTk){B.mode='hand';B.ph=null}}
 else if(B.ph==='stow'){B.t+=dt;
  if(swordBack){if(B.t<B.tSeat){B.mode='hand';B.ph=null}}// the draw was called off: keep the bow
  if(B.ph&&B.t>=B.tSt){B.mode='hip';B.ph=null}}
 const H=HB,rd=bhReady();let t=B.t,w,G,R;
 if(!B.ph){// carried in the fist: the arm holds the low-ready; the shot's own bow arm takes over as its weight comes in, and hands back as it fades
  if(B.mode!=='hand')return;w=1-bhShotK2();G=rd.G;R=rd.R;t=0}
 else{const K=B.ph==='take'?B.keysT:B.keysS,hip=bhHip(),Gp={B:hip.G,R:rd.G,A:vadd(hip.G,r3v(SK.GR[HB.hips],B.appr))},Rp={Rb:hip.R,Rr:rd.R};
  let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],k=sst(a[0],b[0],t);w=lp(a[3],b[3],k);
  // a segment from/to an arm weight of 0 keeps the other end's target (only the weight ramps)
  const ga=a[3]?Gp[a[1]]:Gp[b[1]],gb=b[3]?Gp[b[1]]:Gp[a[1]],ra=a[3]?Rp[a[2]]:Rp[b[2]],rb=b[3]?Rp[b[2]]:Rp[a[2]];
  G=vadd(ga,vmul(vsub(gb,ga),k));R=slerp3(ra,rb,k)}
 if(w<=.001){B.arm={ph:B.ph||'hold',t:+t.toFixed(3),w:0};return}
 // the grip point in the hand's frame (constant: wrist → palm between the wrist and the middle knuckle)
 const off=r3v(r3t(SK.GR[H.leftHand]),vsub(bdGripPt('left'),SK.GP[H.leftHand])),T=vsub(G,r3v(R,off));
 // the left collarbone drops/brings the shoulder towards the target when it is beyond the arm's reach (as SHEA's shrug; ×1.7:
 // turning the collarbone moves the joint on an arc, not straight at the target)
 {const C=H.leftShoulder!==undefined?H.leftShoulder:SK.par[H.leftUpperArm],Sh=SK.GP[H.leftUpperArm],v=vsub(Sh,SK.GP[C]),Bn=PLD.bones,
   reach=Math.hypot(...vsub(Bn[H.leftLowerArm].r,Bn[H.leftUpperArm].r))+Math.hypot(...vsub(Bn[H.leftHand].r,Bn[H.leftLowerArm].r))-.004,
   Tw=vadd(SK.GP[H.leftHand],vmul(vsub(T,SK.GP[H.leftHand]),w)),ex=Math.hypot(...vsub(Tw,Sh))-reach;// only as far as the blended target needs (a drop at part weight swung the arm in)
  if(ex>0){const v2=vadd(v,vmul(vnorm(vsub(Tw,Sh)),Math.min(ex*1.7,B.drop))),Rq=fromTo(vnorm(v),vnorm(v2)),ang=Math.acos(cl(vdot(vnorm(v),vnorm(v2)),-1,1)),
   Rl=ang>B.dropMax?slerp3(R3I,Rq,B.dropMax/ang):Rq,pc=SK.GR[SK.par[C]],D=r3m(r3t(pc),r3m(Rl,pc));SK.R[C]=r3m(D,SK.R[C]);B.cb={c:C,D};skUpdate()}}
 // still out of reach (the combat crouch lowers the hips ~13 cm): the chest leans towards the hip, as far as BOWH.leanMax
 // (applyPose rewrites the chest every frame, so this needs no undo)
 {const Sh=SK.GP[H.leftUpperArm],Bn=PLD.bones,X=SK.GP[H.chest],reach=Math.hypot(...vsub(Bn[H.leftLowerArm].r,Bn[H.leftUpperArm].r))+Math.hypot(...vsub(Bn[H.leftHand].r,Bn[H.leftLowerArm].r))-.004,
   Tw=vadd(SK.GP[H.leftHand],vmul(vsub(T,SK.GP[H.leftHand]),w)),ex=Math.hypot(...vsub(Tw,Sh))-reach;
  if(ex>0){const v=vsub(Sh,X),v2=vadd(v,vmul(vnorm(vsub(Tw,Sh)),ex*1.3)),Rq=fromTo(vnorm(v),vnorm(v2)),ang=Math.acos(cl(vdot(vnorm(v),vnorm(v2)),-1,1)),
   Rl=ang>B.leanMax?slerp3(R3I,Rq,B.leanMax/ang):Rq,pc=SK.GR[SK.par[H.chest]];SK.R[H.chest]=r3m(r3t(pc),r3m(Rl,SK.GR[H.chest]));skUpdate();B.lean=ang>B.leanMax?B.leanMax:ang}else B.lean=0}
 limbIK(H.leftUpperArm,H.leftLowerArm,T,B.pole,w);skUpdate();
 {const pg=SK.GR[SK.par[H.leftHand]];SK.R[H.leftHand]=r3m(r3t(pg),slerp3(SK.GR[H.leftHand],R,w));skUpdate()}
 B.arm={ph:B.ph||'hold',t:+t.toFixed(3),w,G,R,T}}
// the share of the shot's aim frame in the bow's frame (the rest is the bow as held in the fist): the bow draw's arm weight
function bhShotK(){const S=BOWD.st;return S&&S.wl!==undefined?S.wl:1}
// the same, 0 when the bow draw is idle (for the carried wrist)
function bhShotK2(){const S=BOWD.st;return S&&BOWD.w>0&&S.wl!==undefined?S.wl:0}
