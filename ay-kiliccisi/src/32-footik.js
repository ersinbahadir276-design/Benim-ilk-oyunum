// ===================== Hero leg IK: feet plant on uneven ground =====================
// The pose system works in joint angles on flat ground. Here each leg is re-solved as a two-bone chain in its
// sagittal plane so the foot keeps its pose-relative height above the *terrain under that foot*; the pelvis sinks
// for the lower foot, and the foot pitches to the slope. Fades out in the air, rolls, ragdoll, cinematics.
const FIK={w:0,q:{},on:true,IKST:new Set(['move','land','attack','heavy','charge','block','parry','runatk','exec','assn','shoot','drink','skill','hurt','gbreak'])};
function footIK(src,dt){
 const wading=P.y>hAt(P.x,P.z)+.05,ok=FIK.on&&!P.air&&!wading&&FIK.IKST.has(P.st)&&P.rag.ang<.02&&!P.pinBy;
 FIK.w+=((ok?1:0)-FIK.w)*Math.min(1,(dt||0)*10);if(!ok&&FIK.w<.02){FIK.w=ok?FIK.w:0;FIK.dbg=null;return src}
 const q=Object.assign(FIK.q,src),L1=SK.L1,L2=SK.L2,pel=q.pel,w=FIK.w,B=PLD.bones;
 const fk=(th,kn)=>{const a1=pel+th,a2=a1+kn;return[-L1*Math.sin(a1)-L2*Math.sin(a2),L1*Math.cos(a1)+L2*Math.cos(a2)]};
 const M=mtrs([P.x,P.y,P.z],[0,P.yaw,0]),fw=[Math.sin(P.yaw),Math.cos(P.yaw)];
 const legs=[['L',B[HB.leftUpperLeg].r[0]],['R',B[HB.rightUpperLeg].r[0]]].map(([S,lx])=>{const[f,e]=fk(q[S+'thX'],q[S+'kn']),p=mpt(M,[lx+Math.sin(q[S+'thZ']||0)*e,0,f]),h=hAt(p[0],p[2]);
  const sl=(hAt(p[0]+fw[0]*.15,p[2]+fw[1]*.15)-hAt(p[0]-fw[0]*.15,p[2]-fw[1]*.15))/.3;return{S,f,e,g:cl(h-P.y,-.4,.4),sl}});
 const eMax=Math.max(legs[0].e,legs[1].e),drop=cl(Math.min(legs[0].g,legs[1].g),-.35,.12)*w;
 q.rootE=eMax;q.hipY=(src.hipY||0)+drop;
 for(const l of legs){const lift=l.g*w-drop,e2=l.e-lift,d=Math.min(Math.hypot(l.f,e2),(L1+L2)*.9995),
   ck=cl((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1),kn=PI-Math.acos(ck),phi=Math.atan2(-l.f,e2),beta=Math.atan2(L2*Math.sin(kn),L1+L2*Math.cos(kn));
  q[l.S+'thX']=phi-beta-pel;q[l.S+'kn']=kn;q[l.S+'fX']=(src[l.S+'fX']||0)-Math.atan(l.sl)*w}
 FIK.dbg={drop,gL:legs[0].g,gR:legs[1].g};return q}
