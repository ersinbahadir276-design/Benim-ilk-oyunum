// ===================== hero: terrain-aware leg IK (feet plant on slopes and steps) =====================
// Runs after applyPose + playerMatrix. Each ankle is projected onto the terrain under it; the pelvis drops so the
// lower foot can reach, a two-bone IK bends each knee to its target and the foot tilts to the ground normal.
// Offsets are smoothed over time so the body never pops; IK fades out in the air, while lying, rolling or in ragdoll.
const LEGIK={w:0,off:{left:0,right:0},drop:0,tilt:{left:R3I,right:R3I},on:true};
function legIKActive(){return LEGIK.on&&!P.air&&!P.pinBy&&P.rag.ang<.02&&!['down','dead','getup','dodge','td','ragdoll'].includes(P.st)}
// two-bone leg IK in model space: hip->knee->ankle reaches `target`, knee bends towards `pole`
function legIK(side,target,pole){const H=HB,U=H[side+'UpperLeg'],Lo=H[side+'LowerLeg'],Ft=H[side+'Foot'],B=PLD.bones;
 const S=SK.GP[U],L1=Math.hypot(...vsub(B[Lo].r,B[U].r)),L2=Math.hypot(...vsub(B[Ft].r,B[Lo].r));
 const st=vsub(target,S),d=cl(Math.hypot(...st),.05,L1+L2-.002),u=vnorm(st),pv=vsub(pole,vmul(u,vdot(pole,u))),v=vnorm(Math.hypot(...pv)>1e-4?pv:[0,0,1]);
 const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),E=vadd(S,vadd(vmul(u,L1*ca),vmul(v,L1*sa)));
 const PG=SK.GR[SK.par[U]],footG=SK.GR[Ft];
 const Gu=r3m(fromTo(vnorm(vsub(SK.GP[Lo],S)),vnorm(vsub(E,S))),SK.GR[U]);
 const Gl=r3m(fromTo(r3v(Gu,vnorm(vsub(B[Ft].r,B[Lo].r))),vnorm(vsub(vadd(S,vmul(u,d)),E))),Gu);
 SK.R[U]=r3m(r3t(PG),Gu);SK.R[Lo]=r3m(r3t(Gu),Gl);return footG}
// terrain normal at a world point (central differences on the height field)
function groundN(x,z){const e=.25,dx=hAt(x+e,z)-hAt(x-e,z),dz=hAt(x,z+e)-hAt(x,z-e);return vnorm([-dx/(2*e),1,-dz/(2*e)])}
function footIK(dt){const H=HB,k=1-Math.exp(-(dt||1/60)*14),on=legIKActive()&&typeof hAt==='function';
 LEGIK.w=lp(LEGIK.w,on?1:0,1-Math.exp(-(dt||1/60)*(on?8:20)));if(LEGIK.w<.01){LEGIK.off.left=LEGIK.off.right=LEGIK.drop=0;return}
 const M=PM,w2m=(v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[4]*v[0]+M[5]*v[1]+M[6]*v[2],M[8]*v[0]+M[9]*v[1]+M[10]*v[2]];
 const want={},nrm={};for(const s of['left','right']){const a=mpt(M,SK.GP[H[s+'Foot']]),g=hAt(a[0],a[2]);
  // the pose already lifts the swing foot; only correct the difference between the ground under the foot and the root plane
  want[s]=cl(g-P.y,-.4,.4);nrm[s]=w2m(groundN(a[0],a[2]))}
 for(const s of['left','right'])LEGIK.off[s]=lp(LEGIK.off[s],want[s],k);
 const drop=Math.min(0,LEGIK.off.left,LEGIK.off.right);LEGIK.drop=lp(LEGIK.drop,drop,k);
 const W=LEGIK.w;if(Math.abs(LEGIK.drop)<1e-4&&Math.abs(LEGIK.off.left)<1e-4&&Math.abs(LEGIK.off.right)<1e-4)return;
 const tgt={};for(const s of['left','right'])tgt[s]=vadd(SK.GP[H[s+'Foot']],[0,LEGIK.off[s]*W,0]);
 SK.root=[SK.root[0],SK.root[1]+LEGIK.drop*W,SK.root[2]];skUpdate();
 for(const s of['left','right']){const Ft=H[s+'Foot'],footG=legIK(s,tgt[s],[0,0,1]);skUpdate();
  // keep the animated foot pitch, then tilt it onto the slope
  const tilt=fromTo([0,1,0],vnorm(vadd([0,1-W,0],vmul(nrm[s],W)))),G=r3m(tilt,footG);SK.R[Ft]=r3m(r3t(SK.GR[H[s+'LowerLeg']]),G)}
 skUpdate()}
