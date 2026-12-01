// ===================== greatsword ground clearance =====================
// The sword clips (combo swA/swB/swC, sprint attack swR) come from a one-handed sword, and the heavy attack is a
// procedural overhead slam. With Kael's 1.8 m greatsword their blade ends up near or inside the ground: on flat ground
// the sprint-attack tip grazes it (7 cm) and the heavy slam sinks 7 cm in; facing up a hill the combo cuts sink up to
// half a metre into the hillside.
// After the pose, the root and the foot IK are final, this pass measures the blade tip and a point 3/4 along it against
// the terrain under each. If either is closer than BCLR.clr it lifts the blade about the horizontal axis across it:
//  1) the wrist turns (≤ BCLR.max rad): the hand stays where the clip put it, so the cut's path and hit frame don't change;
//  2) only if that is not enough (steep hills), the chest leans back (≤ BCLR.cmax rad) for the rest.
// Heavy and jump attacks are meant to strike the ground: they keep a 3 cm floor instead (they may touch, not sink in).
// The lift is the exact solve of each frame, with no smoothing: the corrected tip is the clip's own tip path clamped to the
// clearance, which is continuous wherever the clip is. (A lag let fast cuts sink in; an ease-out held the blade up while
// the heavy slam rebounded.) Known limit: a heavy slam into a steep hill (0.4 gradient, uphill) still has one impact frame
// where the tip moves ~2 m instead of ~1 m, because the raw blade is half a metre inside the hill; stopping the swing on
// impact would fix that. BCLR.on=0 turns it off for comparison.
const BCLR={on:1,clr:.10,slam:.03,max:.75,cmax:.45,a:0,c:0,k:null,dbg:null};
function bladeSeg(M){const h=HB.rightHand,g=SK.GR[h],r=PLD.bones[h].r,hp=SK.GP[h],tp=vadd(hp,r3v(g,vsub(SK.tipRest,r)));
 const d=vnorm(vsub(tp,hp)),tip=vadd(tp,vmul(d,.05)),q=vadd(hp,vmul(vsub(tip,hp),.75));return{hp,tip,q,w:[mpt(M,tip),mpt(M,q)]}}
// clearance (m) of the lower of the two blade points above the terrain under it
const bladeGap=M=>Math.min(...bladeSeg(M).w.map(p=>p[1]-hAt(p[0],p[2])));
// turn bone i about the model-space axis k by angle a (its subtree follows)
function bladeRot(i,k,a){SK.R[i]=r3m(r3t(SK.GR[SK.par[i]]),r3m(axisAng(k,a),SK.GR[i]));skUpdate()}
// Newton solve: angle (0..max) of bone i about k that brings the blade clearance up to clr; leaves the pose as found
function bladeSolve(M,i,k,clr,max){const R0=SK.R[i];let a=0;
 for(let it=0;it<4;it++){SK.R[i]=R0;skUpdate();if(a)bladeRot(i,k,a);const d=clr-bladeGap(M);if(d<=.002)break;
  const p=SK.GP[i],b=bladeSeg(M),r=vsub(b.tip,p),gain=Math.max(.15,Math.hypot(...vcross(k,r)));a=Math.min(max,a+d/gain);if(a>=max&&it)break}
 SK.R[i]=R0;skUpdate();return a}
function bladeClear(M,dt){
 if(!BCLR.on||!SK.tipRest||P.st==='dead'||P.st==='down'||P.st==='td'||waterAt(P.x,P.z)-1.25>hAt(P.x,P.z)-.05){BCLR.a=BCLR.c=0;BCLR.dbg=null;return}
 const clr=(P.st==='heavy'||P.st==='jumpatk')?BCLR.slam:BCLR.clr,up=vnorm([M[1],M[5],M[9]]),h=HB.rightHand,ch=HB.chest,h0=SK.GP[h].slice();
 const pre=bladeGap(M),b=bladeSeg(M),c=vcross(vsub(b.tip,b.hp),up);if(Math.hypot(...c)>1e-4)BCLR.k=vnorm(c);const k=BCLR.k;
 let wa=0,wc=0;
 if(k&&pre<clr){wa=bladeSolve(M,h,k,clr,BCLR.max);
  if(wa>=BCLR.max-1e-3){const R0=SK.R[h];bladeRot(h,k,wa);wc=bladeSolve(M,ch,k,clr,BCLR.cmax);SK.R[h]=R0;skUpdate()}}
 BCLR.a=wa>1e-3?wa:0;BCLR.c=wc>1e-3?wc:0;
 if(!k||(!BCLR.a&&!BCLR.c)){BCLR.dbg={pre,post:pre,a:0,c:0,hd:0,hc:0,t0:b.w[0]};return}
 // same order as the solve: wrist first, then the chest carries the turned arm
 if(BCLR.a)bladeRot(h,k,BCLR.a);const hw=SK.GP[h].slice();if(BCLR.c)bladeRot(ch,k,BCLR.c);
 // two-handed grip: the left hand follows the turned grip (same rule as applyPose)
 const q=P.ps||{};if(q.two>.02||q.rev>.02){const g=SK.GR[h],gp=vadd(SK.GP[h],r3v(g,vsub(SK.gripRest,PLD.bones[h].r))),ax=r3v(g,SK.gripAx);
  armIK('left',vsub(gp,vmul(ax,.085)),[.6,.1,-.5],null,Math.max(q.two,q.rev))}
 // hd = how far the wrist stage moved the hand (should be 0), hc = how far the chest stage moved it
 BCLR.dbg={pre,post:bladeGap(M),t0:b.w[0],a:BCLR.a,c:BCLR.c,hd:Math.hypot(...vsub(hw,h0)),hc:Math.hypot(...vsub(SK.GP[h],hw))}}
