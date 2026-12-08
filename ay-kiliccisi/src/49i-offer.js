// ===================== offering arm: Kael holds a berry out to a deer (features 2 + 5) =====================
// While a deer taming offer runs (DTAME.offer: the deer hesitates, steps in, eats), crouched Kael holds his free left hand
// out towards it: two-bone arm IK (limbIK) to a point in front of the shoulder, palm turned up, fingers opened into a cup,
// and a berry drawn in the palm. While the deer eats from the hand ('eatH') the hand goes to the deer's muzzle (from its
// last drawn head matrix), within arm's reach, and he leans in from the waist when the muzzle is further than that. The pose fades in/out (OFFER.tIn / tOut s) and only runs on the
// crouched, living hero, so standing up / moving (which spooks the deer anyway) drops the arm smoothly.
// Model space of the hero: +x = his left, +y up, +z forward. Rest (T-pose) left hand: fingers along +x, palm facing -y,
// index side +z. With the arm on, the deer stops OFFER.armIn m closer (deerStopD) so its muzzle is within the reach of a
// leaning, crouched arm. OFFER.on=0 turns it off (the deer stops at DTAME.stopD as before).
const OFFER={on:1,w:0,tIn:.35,tOut:.14,tT:.1,armIn:.18,out:.36,drop:.27,side:.11,leanMax:.34,lean:0,T:null,reach:.53,cup:.22,pole:[.75,-.55,-.25],berry:null,hand:null,gap:null,muz:null};
// berries in the hand: the current offer's deer while it is still coming / eating (the berry is used up when it has eaten)
function offerDeer(){if(!OFFER.on||typeof DTAME==='undefined')return null;const o=DTAME.offer;if(!o||!o.d||o.d.dead)return null;
 return o.d.st==='offer'||o.d.st==='eatH'?o.d:null}
// world point -> hero model space (inverse of playerMatrix without ragdoll tilt: T(P) * Ry(yaw) * PSC)
const deerStopD=()=>DTAME.stopD-(OFFER.on?OFFER.armIn:0);
function heroLocal(w){const dx=w[0]-P.x,dy=w[1]-P.y,dz=w[2]-P.z,c=Math.cos(P.yaw),s=Math.sin(P.yaw);return[(dx*c-dz*s)/PSC,dy/PSC,(dx*s+dz*c)/PSC]}
// the deer's muzzle (in front of the head bone; the same point s-deertame measures)
function deerMuzzle(d){return d.parts&&d.parts[2]?mpt(d.parts[2],[0,-.05,.3]):null}
function offerArm(PM,dt){if(!OFFER.on&&OFFER.w>0)OFFER.w=.001;const d=offerDeer(),act=!!(d&&P.alive&&P.crouch&&(P.st==='move'||P.st==='use')&&!P.air);
 const k=1-Math.exp(-dt/(act?OFFER.tIn:OFFER.tOut));OFFER.w+=((act?1:0)-OFFER.w)*k;if(OFFER.w<.003){OFFER.w=0;OFFER.hand=null;OFFER.gap=null;OFFER.T=null;OFFER.lean=0;if(OFFER.fing){OFFER.fing=0;offerFingers(.55);skUpdate()}return}
 const w=sst(0,1,OFFER.w),H=HB,S=SK.GP[H.leftUpperArm];
 // direction to the deer in model space (horizontal); without a deer (fading out) keep the last one
 let f=OFFER.dir||[0,0,1];if(d){const l=heroLocal([d.x,d.y,d.z]),n=Math.hypot(l[0],l[2]);if(n>.05)f=[l[0]/n,0,l[2]/n]}
 // keep the reach in front of him (the deer is in front after the kneel turn); a deer far to the side bends it forward
 if(f[2]<.35)f=[(f[0]<0?-1:1)*Math.sqrt(1-.35*.35),0,.35];
 OFFER.dir=f;
 // held-out point: forward + down + a little outward, with a slow coaxing bob
 const bob=Math.sin(GT.time*1.7)*.012;let T=vadd(S,[f[0]*OFFER.out+OFFER.side,-OFFER.drop+bob,f[2]*OFFER.out]);
 OFFER.muz=null;let leanW=0;if(d&&d.st==='eatH'){const m=deerMuzzle(d);if(m){const lm=heroLocal(m);OFFER.muz=lm;
  // the berry sits just under the lips: the palm comes up under the muzzle, a few cm towards Kael
  const tq=vadd(lm,[-f[0]*.035,-.04,-f[2]*.035]);T=tq;
  // the deer's muzzle is further than a crouched arm reaches: he leans in from the waist (forward pitch of the spine)
  leanW=cl((Math.hypot(...vsub(tq,S))-OFFER.reach*.9)/.42,0,OFFER.leanMax)}}
 // smoothed target (two chained low-passes: it starts and stops gently) and lean (state changes - coming -> eating -> eaten - glide instead of jumping)
 const kT=1-Math.exp(-dt/OFFER.tT);if(!OFFER.T||OFFER.w<.05){OFFER.T=T;OFFER.T1=T}else{OFFER.T1=vadd(OFFER.T1,vmul(vsub(T,OFFER.T1),kT));OFFER.T=vadd(OFFER.T,vmul(vsub(OFFER.T1,OFFER.T),kT))}T=OFFER.T;
 OFFER.lean+=(leanW-OFFER.lean)*(1-Math.exp(-dt/.3));
 if(OFFER.lean*w>.002){const a=OFFER.lean*w;SK.R[H.spine]=r3m(SK.R[H.spine],rX(a*.6));SK.R[H.chest]=r3m(SK.R[H.chest],rX(a*.4));SK.R[H.head]=r3m(SK.R[H.head],rX(-a*.55));skUpdate();
  // the shoulder moved with the lean: re-aim from its new place (the smoothed target is in model space, it stays put)
 }
 const S2=SK.GP[H.leftUpperArm];
 // within reach (arm length .543): the arm straightens towards it instead of overstretching
 const v=vsub(T,S2),L=Math.hypot(...v);if(L>OFFER.reach)T=vadd(S2,vmul(v,OFFER.reach/L));
 const Gl=limbIK(H.leftUpperArm,H.leftLowerArm,T,OFFER.pole,w);skUpdate();
 // palm up, fingers pointing along the forearm/forward blend (keeps the wrist bend natural)
 const fa=vnorm(vsub(SK.GP[H.leftHand],SK.GP[H.leftLowerArm])),fx=vnorm([fa[0]*.45+f[0]*.55,Math.max(-.25,Math.min(.15,fa[1]*.4)),fa[2]*.45+f[2]*.55]);
 const up0=[0,1,0],up=vnorm(vsub(up0,vmul(fx,vdot(up0,fx)))),dn=vmul(up,-1),zc=vcross(fx,dn);
 const Gdes=[fx[0],dn[0],zc[0],fx[1],dn[1],zc[1],fx[2],dn[2],zc[2]],Gcur=r3m(Gl,SK.R[H.leftHand]);
 SK.R[H.leftHand]=r3m(r3t(Gl),slerp3(Gcur,Gdes,w));
 // fingers open from the half-fist (rest .55 of the curl) into a shallow cup
 offerFingers(lp(.55,OFFER.cup,w));OFFER.fing=1;skUpdate();
 // berry in the palm: between the hand joint and the middle knuckle, a little above the palm surface
 const hp=SK.GP[H.leftHand],mp=SK.GP[H.leftMiddleProximal],G=SK.GR[H.leftHand],pn=r3v(G,[0,-1,0]);
 OFFER.hand=vadd(vadd(vmul(hp,.45),vmul(mp,.55)),vmul(pn,.03));
 if(OFFER.muz)OFFER.gap=Math.hypot(...vsub(OFFER.muz,OFFER.hand));}
// left finger curl: .55 of the full curl is the default half-fist (buildPlayer)
function offerFingers(k){for(const fn of['Index','Middle','Ring','Little'])for(const[seg,a]of[['Proximal',1.1],['Intermediate',1.2],['Distal',.7]])SK.R[HB['left'+fn+seg]]=rZ(-a*k)}
function drawOfferBerry(){if(!OFFER.berry){const g=sphere(8,6,p=>vmul(p,.021),{col:p=>[.62+.1*p[1],.05,.09]});OFFER.berry=obj(geo(g),{shade:.95,pos:[0,0,0],cull:40,out:.003,outCol:[.12,.02,.03]})}
 const b=OFFER.berry;b.vis=!!(OFFER.hand&&OFFER.w>.45&&offerDeer());if(!b.vis)return;
 const p=mpt(PM,OFFER.hand);b.M=mtrs([p[0],p[1]+.012,p[2]],[0,0,0]);b.pos=[p[0],p[1],p[2]]}
