// ===================== Kael: terrain foot IK + body lean (procedural animation layer) =====================
// Runs after applyPose()/playerMatrix() every frame. The pose system animates on flat ground; this layer
// plants each foot on the real terrain under it:
//  1) samples the height under each foot (world space, through the player matrix),
//  2) drops the pelvis so the lower foot can reach downhill ground,
//  3) two-bone leg IK lifts the uphill foot (knee bends in its current plane, so walk cycles keep their shape),
//  4) tilts each foot to the slope (pitch + roll) on top of the pose's own foot angle.
// Everything is smoothed and weighted by state, so jumps, rolls, ragdoll and takedowns are untouched.
const FIK={w:0,drop:0,off:[0,0],pitch:[0,0],roll:[0,0],on:true,last:null};
const FIK_STATES={move:1,land:1,attack:1,charge:1,heavy:1,runatk:1,block:1,parry:1,gbreak:1,exec:1,assn:1,shoot:1,drink:1,skill:1,hurt:1};
// two-bone leg IK in model space: hip->knee->foot reaches `T`; knee stays in the plane it is already bent in
function legIK(side,T){const H=HB,U=H[side+'UpperLeg'],Lo=H[side+'LowerLeg'],Ft=H[side+'Foot'],B=PLD.bones;
 const S=SK.GP[U],K=SK.GP[Lo],L1=Math.hypot(...vsub(B[Lo].r,B[U].r)),L2=Math.hypot(...vsub(B[Ft].r,B[Lo].r));
 const st=vsub(T,S),d=cl(Math.hypot(...st),.08,L1+L2-.002),u=vnorm(st);
 // pole: where the knee points now (forward if the leg is nearly straight)
 let pole=vsub(K,S);pole=vsub(pole,vmul(u,vdot(pole,u)));if(Math.hypot(...pole)<.02)pole=[0,0,1];const v=vnorm(vsub(pole,vmul(u,vdot(pole,u))));
 const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),E=vadd(S,vadd(vmul(u,L1*ca),vmul(v,L1*sa)));
 // current global directions of thigh and shin -> rotate them onto the solved ones
 const Gu0=SK.GR[U],Gl0=SK.GR[Lo],thigh0=vnorm(vsub(K,S)),Gu=r3m(fromTo(thigh0,vnorm(vsub(E,S))),Gu0);
 const shin1=r3v(r3m(Gu,r3t(Gu0)),vnorm(vsub(SK.GP[Ft],K))),Gl=r3m(fromTo(vnorm(shin1),vnorm(vsub(vadd(S,vmul(u,d)),E))),r3m3(Gu,r3t(Gu0),Gl0));
 SK.R[U]=r3m(r3t(SK.GR[SK.par[U]]),Gu);SK.R[Lo]=r3m(r3t(Gu),Gl)}
const r3m3=(a,b,c)=>r3m(r3m(a,b),c);
function footIK(M,dt){if(!PLD||!SK.GP)return;const H=HB,sd=['left','right'];
 const want=FIK.on&&FIK_STATES[P.st]&&!P.air&&P.rag.ang<.05&&!(P.st==='skill'&&P.air)&&depthAt(P.x,P.z)<.35?1:0;
 const k=Math.min(1,(dt||0)*10);FIK.w+=(want-FIK.w)*(dt?Math.min(1,dt*(want?6:14)):1);if(FIK.w<.01){FIK.w=0;FIK.drop=0;FIK.off=[0,0];FIK.pitch=[0,0];FIK.roll=[0,0];return}
 const w=FIK.w,base=M[13]-P.lift;// model origin height in the world (the ground under the body centre)
 // world directions of the model's forward (+z) and side (+x) axes
 const fw=vnorm([M[8],0,M[10]]),rt=vnorm([M[0],0,M[2]]),tgt=[],gl=[];
 for(let i=0;i<2;i++){const F=H[sd[i]+'Foot'],fp=SK.GP[F],wp=mpt(M,fp),h=hAt(wp[0],wp[2]);
  // foot height above the flat-ground plane in the pose (swing lift) is preserved
  tgt.push(cl(h-base,-.45,.45));
  const e=.16,dp=hAt(wp[0]+fw[0]*e,wp[2]+fw[2]*e)-hAt(wp[0]-fw[0]*e,wp[2]-fw[2]*e),dr=hAt(wp[0]+rt[0]*e,wp[2]+rt[2]*e)-hAt(wp[0]-rt[0]*e,wp[2]-rt[2]*e);
  gl.push([cl(Math.atan2(dp,2*e),-.5,.5),cl(Math.atan2(dr,2*e),-.4,.4)])}
 const drop=Math.min(0,tgt[0],tgt[1]);FIK.drop+=(drop-FIK.drop)*k;
 for(let i=0;i<2;i++){FIK.off[i]+=(tgt[i]-FIK.off[i])*k;FIK.pitch[i]+=(gl[i][0]-FIK.pitch[i])*k;FIK.roll[i]+=(gl[i][1]-FIK.roll[i])*k}
 // keep the feet's pose orientation (global) before the legs move
 const fr=sd.map(s=>SK.GR[H[s+'Foot']].slice());
 SK.root[1]+=FIK.drop*w;skUpdate();
 for(let i=0;i<2;i++){const F=H[sd[i]+'Foot'],up=(FIK.off[i]-FIK.drop)*w;if(up>.002){const fp=SK.GP[F];legIK(sd[i],[fp[0],fp[1]+up,fp[2]]);skUpdate()}}
 // feet follow the slope: raise the toe (rX(-a)) uphill, roll about the forward axis
 for(let i=0;i<2;i++){const F=H[sd[i]+'Foot'],Lo=H[sd[i]+'LowerLeg'],G=r3m3(rZ(FIK.roll[i]*w),rX(-FIK.pitch[i]*w),fr[i]);SK.R[F]=r3m(r3t(SK.GR[Lo]),G)}
 skUpdate();FIK.last={drop:FIK.drop*w,off:FIK.off.map(o=>o*w),w}}
// body lean while running: into turns (roll) and with acceleration (pitch); added to the pose targets
const LEAN={yaw:null,spd:0,turn:0,acc:0};
function leanPose(q,dt){if(!dt)return;if(LEAN.yaw===null)LEAN.yaw=P.yaw;const yr=angd(P.yaw,LEAN.yaw)/dt;LEAN.yaw=P.yaw;const ac=(P.spd-LEAN.spd)/dt;LEAN.spd=P.spd;
 const mv=P.st==='move'&&!P.crouch?cl(P.spd/3.4,0,1.6):0,k=Math.min(1,dt*6);
 LEAN.turn+=(cl(-yr*.06*mv,-.22,.22)-LEAN.turn)*k;LEAN.acc+=(cl(ac*.025,-.12,.12)*(mv>.05?1:0)-LEAN.acc)*k;
 q.spZ+=LEAN.turn;q.pel+=LEAN.acc*.5;q.spX+=LEAN.acc;q.hdY-=LEAN.turn*.8}
