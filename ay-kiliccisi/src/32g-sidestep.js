// ===================== slow lock-on side-step: step-close footwork (run 37) =====================
// Before: every lock-on strafe was the forward walk/jog with the lower body yawed towards the direction of travel. At
// full strafe speed (2.2 m/s) that reads as a guarded side-run, but at a slow, partly pushed stick (0.5-1.3 m/s) Kael
// walked sideways like a crab: thighs and knees turned 90° out from a chest that faces the foe, hips twisted ~37°.
// Now, when the stick moves Kael mostly sideways (SST.aLo..aHi from the facing) below SST.vIn m/s, the legs switch to a
// swordsman's step-close shuffle (feet never cross, knees stay forward, hips square, guard up):
//  - the clip layer plays the combat stance's legs (Sword_Idle) instead of the walk, and the lower-body yaw goes to 0;
//  - each foot has a home spot under the body (the guard stance's own foot spots, learned by the step dodge, else
//    ±SST.lat to the side) and stays pinned in the world while it is within SST.R of that home;
//  - the foot that has fallen furthest behind steps (only one foot in the air at a time, the lead foot first at the
//    start); it lands SST.over·R past its home in the direction of travel, on a moving target that follows the body,
//    so steps adapt to speed changes; the trailing foot never lands closer than SST.gap to the lead foot;
//  - the swing lifts SST.swH and is eased at both ends; soles stay level on the slope and face the body's heading;
//  - the pelvis drops just enough for the legs to reach (as in the step dodge), and rises smoothly;
//  - stopping: the feet take closing steps until both are on their homes, then the shuffle hands back to the guard;
//  - leaving (faster, forward/back, lock lost, attack, dodge…): the IK fades out over ~4/SST.blendOut s.
// SST.on=0 restores the yawed-walk side-strafe at every speed.
// Run 38: hip weight shift. While one foot swings, the pelvis moves sideways over the planted foot (SST.shift of the
// hip-to-support distance, at most SST.shMax, rising and falling with the swing), so the weight visibly passes from
// foot to foot instead of the body gliding at a constant height and side offset; the chest leans a little the other
// way (SST.lean) so the head travels less than the hips. SST.shift=0 turns it off.
// Run 39: cross-over step. Between the shuffle and the full-speed side-run (stick asking SSTX.vIn..SSTX.vOut m/s) a
// step-close shuffle would have to take 4+ steps a second, and the yawed jog turned the legs 90° out from a chest facing
// the foe. Now the hips open SSTX.open towards the travel direction and the feet alternate: the trailing foot crosses in
// front of the lead foot, then the lead foot steps out from behind (a defender's cross-over step). Each foot lands
// SSTX.ahead of the step's travel past the body centre, so the planted foot sweeps symmetrically under the hip; the
// crossing foot lands SSTX.fwd in front and the uncrossing foot SSTX.back behind, and the two swings bulge forward /
// back (SSTX.bul) so the legs pass each other instead of through each other. Step time shortens with speed (SSTX.T0,
// SSTX.Tk, floor SSTX.Tmin); there is a short double-support (SSTX.ds) between steps, never a flight phase.
// SSTX.on=0 restores the yawed jog above SST.vIn.
const SSTX={on:1,stop:1,hand:1,holdT:.32,yawPin:1,vIn:1.3,vOut:2.02,xIn:1.25,xOut:1.1,open:.38,fwd:.14,back:-.06,bul:.08,base:.03,ahead:.5,swH:.09,T0:.36,Tk:.07,Tmin:.22,ds:.035,xk:6,vrel:2.6,Tmax:.4,ksp:.15,aLo:1.05,aHi:2.1,aHy:.1};
// (SSTX.aLo..aHi: the cross-over is for mostly sideways travel, 60°-120° from the facing, checked on the actual and on the
// stick-requested direction; a back-diagonal, slowed into this speed band by strafeSpd, stays the yawed jog)
const SST={on:1,clr:.13,vIn:1.3,vOut:1.55,aLo:.75,aHi:2.4,R:.16,over:.55,swH:.075,lat:.15,gap:.17,blend:9,blendOut:14,splay:.3,reach:.985,shift:.3,shMax:.05,shk:18,lean:.6,dk:10,settle:.05,hold:.18,s:null,out:null};
// is the slow side-step wanted this frame? (hysteresis on the speed; keeps going through a stop until the feet settle)
function sstWant(){if(!SST.on||!strafing())return 0;const v=Math.hypot(P.vx,P.vz),S=SST.s,on=S&&S.on;
 if(v<.1)return on?1:0;// standing still: only finishes what it started
 // (speed: what the stick asks for, P.sfv from moveLock, not the current one: a full-speed strafe passes through the slow
 // range while it accelerates and must not start a shuffle on the way)
 const a=Math.abs(angd(Math.atan2(P.vx,P.vz),P.yaw)),vt=P.sfv===undefined?v:P.sfv;if(!on&&vt<.1)return 0;// (slowing down from a side-run with the stick released: no new shuffle)
 if(a<SST.aLo||a>SST.aHi)return 0;
 if(vt<(on?SST.vOut:SST.vIn))return 1;// shuffle band
 return SSTX.on&&vt<SSTX.vOut&&sstxDir(a,S&&S.xm)?1:0}// cross-over band (shuffle and cross-over share one IK pass)
// is the travel (actual angle a, and the stick's requested P.sfa) sideways enough for a cross-over?
function sstxDir(a,on){const h=on?SSTX.aHy:0,ok=x=>x>=SSTX.aLo-h&&x<=SSTX.aHi+h;return ok(a)&&(P.sfa===undefined||ok(Math.abs(P.sfa)))}
// cross-over wanted? (speed the stick asks for, with hysteresis; only inside an active side-step)
function sstxWant(S){if(!SSTX.on)return 0;const vt=P.sfv===undefined?Math.hypot(P.vx,P.vz):P.sfv,a=Math.abs(angd(Math.atan2(P.vx,P.vz),P.yaw));
 return vt>(S.xm?SSTX.xOut:SSTX.xIn)&&sstxDir(a,S.xm)?1:0}
// cross-over share (0..1) of the side-step: hip opening in strafeGait, knee pole and sole yaw here
const sstX=()=>SST.s?SST.s.w*(SST.s.x||0):0;
// share of the side-step (0..1), for the clip layer and the strafe twist
const sstW=()=>SST.s?SST.s.w:0;
// body frame: forward and left (model +z, +x) in world xz
const sstFrame=()=>{const fw=[Math.sin(P.yaw),Math.cos(P.yaw)];return[fw,[fw[1],-fw[0]]]};
function sstHome(i){const[fw,lf]=sstFrame(),st=SDG.learn&&SDG.stance;let l,f;
 if(st){l=st[i][0];f=st[i][1];if(Math.abs(l)<SST.gap/2)l=(i?-1:1)*SST.gap/2}else{l=(i?-1:1)*SST.lat;f=0}
 return[P.x+lf[0]*l+fw[0]*f,P.z+lf[1]*l+fw[1]*f]}
// leg pass, after footIK and stepDodge (step() in 60-game.js)
function sideStep(M,dt){const H=HB,B=PLD.bones,want=sstWant();let S=SST.s;dt=dt||0;
 if(!S){if(!want||!PM||!SK.GP){SST.out=null;return}
  // start: each foot pinned where it is drawn now (its height above the ground eases down to the rest height: the
  // walk's foot may be a few cm up; position is taken over at once, only the sole and knee blend in, so nothing slides)
  S=SST.s={w:0,on:1,still:0,drop:0,last:-1,lastT:0,feet:['left','right'].map(n=>{const f=H[n+'Foot'],w=mpt(M,SK.GP[f]);return{p:[w[0],w[2]],sw:null,h:cl(w[1]-hAt(w[0],w[2])-B[f].r[1],0,.12)}})}}
 S.on=!!want;S.w+=((want?1:0)-S.w)*Math.min(1,dt*(want?SST.blend:SST.blendOut));
 S.xm=S.on?sstxWant(S):0;S.x=(S.x||0)+(S.xm-(S.x||0))*Math.min(1,dt*SSTX.xk);
 // sole yaw of the cross-over (the hips' opening); run 40: a planted foot keeps its world yaw (F.wy) instead of turning
 // about its ankle while S.x or the body yaw changes (stopping out of a cross-over swept the toe 3-6 mm per frame)
 const lyB=(P.sf?P.sf.ly:0)*(S.x||0);
 if(!want&&S.w<.02){SST.s=null;SST.out=null;return}
 const v=[P.vx,P.vz],sp=Math.hypot(v[0],v[1]),[fw,lf]=sstFrame(),Tsw=cl(.36-.07*sp,.26,.36),hm=[sstHome(0),sstHome(1)];
 S.lastT+=dt;
 // (cadence from the speed the stick asks for, so the first steps while accelerating already have the final rhythm)
 const lead=(v[0]*lf[0]+v[1]*lf[1])>=0?0:1,vt=Math.max(sp,P.sfv||0),stopping=SSTX.stop&&P.sfv!==undefined&&P.sfv<.1,Tx=cl(SSTX.T0-SSTX.Tk*vt,SSTX.Tmin,SSTX.T0);
 // swings in progress: advance, land on the moving target
 // 'forward' across the travel direction: the facing with its component along the travel removed
 const nf=(()=>{if(sp<.1)return fw;const u=[v[0]/sp,v[1]/sp],d=fw[0]*u[0]+fw[1]*u[1],n=[fw[0]-d*u[0],fw[1]-d*u[1]],l=Math.hypot(n[0],n[1]);return l>.3?[n[0]/l,n[1]/l]:fw})();
 const target=(i,rem,cx)=>{
   // cross-over: land past the body centre by half the planted foot's sweep; crossing foot in front, the other behind
   // (each swing keeps the mode it started in, cx, so a speed change mid-swing never moves its landing spot sideways)
   // (fore-aft: relative to the other, planted foot as well, so the legs pass with SSTX.fwd-SSTX.back between them even
   // when the guard stance left one foot forward)
   // Measured across the travel direction (nf), not along the facing: on a diagonal the planted feet drift along the
   // travel, which must not eat into the separation.
   if(cx){const a=(Tx+2*SSTX.ds)*SSTX.ahead,o=S.feet[1-i].p,of=(o[0]-P.x)*nf[0]+(o[1]-P.z)*nf[1],gap=SSTX.fwd-SSTX.back,
     f=i===lead?Math.min(SSTX.back,of-gap):Math.max(SSTX.fwd,of+gap),l=(i?-1:1)*SSTX.base;
    return[P.x+v[0]*(rem+a)+nf[0]*f+lf[0]*l,P.z+v[1]*(rem+a)+nf[1]*f+lf[1]*l]}
   let b=[hm[i][0]+v[0]*rem,hm[i][1]+v[1]*rem];
   // (no overshoot once the stick is released: the body is braking, the foot should land on its home, not past it)
   if(sp>.1&&!stopping){const k=SST.over*SST.R/sp;b=[b[0]+v[0]*k,b[1]+v[1]*k]}
   // the trailing foot closes no nearer than SST.gap to the other (planted) foot, measured across the body
   const o=S.feet[1-i].p,sg=i?-1:1,dl=((b[0]-o[0])*lf[0]+(b[1]-o[1])*lf[1])*sg;
   // (stopping, run 40: a closing step out of a cross-over may land beside the other foot as long as the two are SST.gap
   // apart over the ground: the feet are staggered fore-aft there, and pushing it sideways off its home cost a third step)
   if(dl<SST.gap&&!(stopping&&Math.hypot(b[0]-o[0],b[1]-o[1])>=SST.gap)){const c=(SST.gap-dl)*sg;b=[b[0]+lf[0]*c,b[1]+lf[1]*c]}return b};
 for(let i=0;i<2;i++){const F=S.feet[i],w=F.sw;if(!w)continue;w.t+=dt;const u=Math.min(1,w.t/w.T),b=target(i,Math.max(0,w.T-w.t),w.cx);
  w.b=b;if(u>=1){F.p=b;F.wy=P.yaw+lyB;F.sw=null;S.last=i;S.lastX=!!w.cx;S.lastT=0}}
 // swing time: at least T, longer if the foot would have to travel more than SSTX.vrel·T relative to the body (first
 // steps out of a stance, mode changes, a speed jump): a long step takes longer instead of whipping the leg across
 const swT=(i,cx,T)=>{const a=S.feet[i].p;let t=T;for(let k=0;k<2;k++){const b=target(i,t,cx),dg=Math.hypot(b[0]-a[0],b[1]-a[1]);t=cl(Math.max(0,dg-sp*t)/SSTX.vrel,T,Math.max(T,SSTX.Tmax))}return t};
 // the foot further behind the body along the travel direction (whose planted sweep is used up most)
 const behind=()=>{const d=[0,1].map(i=>(S.feet[i].p[0]-P.x)*v[0]+(S.feet[i].p[1]-P.z)*v[1]);return d[0]<=d[1]?0:1};
 // pick the next step: only one foot in the air, the one furthest behind its home (lead foot on a tie, not the same
 // foot twice in a row unless it is clearly further out)
 // cross-over: strictly alternating steps after a short double-support (lead foot first)
 const xgo=S.on&&S.xm&&sp>.1;
 if(xgo){if(!S.feet[0].sw&&!S.feet[1].sw&&S.lastT>=SSTX.ds){
  // strictly alternating once crossing; the first cross-over step (from a standstill or the shuffle) is the foot furthest
  // behind, i.e. from the stance the trailing foot crosses over first while the body pivots on the lead foot
  const i=S.lastX?1-S.last:behind(),cx=i===lead?-1:1;S.feet[i].sw={a:S.feet[i].p.slice(),b:null,t:0,T:swT(i,cx,Tx),cx,wy0:S.feet[i].wy};S.still=0}}
 else if(S.on&&!S.feet[0].sw&&!S.feet[1].sw&&S.lastT>=.03){const err=[0,1].map(i=>Math.hypot(S.feet[i].p[0]-hm[i][0],S.feet[i].p[1]-hm[i][1]));
  const moving=sp>.1,lim=moving?SST.R:SST.settle,lead=moving?((v[0]*lf[0]+v[1]*lf[1])>=0?0:1):-1;
  const sc=err.map((e,i)=>e*(i===lead?1.15:1)*(i===S.last?.8:1));let i=sc[0]>=sc[1]?0:1;
  // stopping (run 40): if both feet are off their homes, step first the one that can land on its home now; the other
  // one's landing would be pushed out by the SST.gap rule (it is still crossed / close to the first foot) and need a
  // second step (stop after a cross-over: 3 closing steps -> 2)
  if(stopping&&err[0]>lim&&err[1]>lim){const bl=[0,1].map(k=>{const b=target(k,0,0);return Math.hypot(b[0]-hm[k][0],b[1]-hm[k][1])>SST.settle});if(bl[i]&&!bl[1-i])i=1-i}
  if(err[i]>lim){const T=moving?Tsw:.24,T2=SSTX.on?swT(i,0,T):T;S.feet[i].sw={a:S.feet[i].p.slice(),b:null,t:0,T:T2,sm:T2>T+.01||(S.x||0)>.05,wy0:S.feet[i].wy}}
  else if(!moving){S.still+=dt;if(S.still>SST.hold){S.on=false;
   S.hand=1}}}
 if(sp>.1)S.still=0;
 // ankle targets (world): planted = pinned spot, swing = eased path with a lift arc
 const O=[0,1].map(i=>{const F=S.feet[i],f=H[(i?'right':'left')+'Foot'],ah=B[f].r[1];let x=F.p[0],z=F.p[1],lift=0,v01=0;
  // (the foot rises before it travels and is set down before it stops, so it never skims the ground)
  if(F.sw){const w=F.sw,u=Math.min(1,w.t/w.T),s=w.cx||w.sm?sst(0,1,u):sst(.15,.87,u),b=w.b||target(i,w.T,w.cx);x=lp(w.a[0],b[0],s);z=lp(w.a[1],b[1],s);lift=(w.cx?SSTX.swH:SST.swH)*Math.pow(Math.sin(PI*u),.55);v01=u;
   // cross-over swing: the crossing foot bulges forward, the uncrossing one back, so the legs pass each other
   if(w.cx){const k=w.cx*SSTX.bul*Math.sin(PI*u);x+=nf[0]*k;z+=nf[1]*k}
   // run 49: a shuffle / closing step whose straight path passes the other, planted ankle closer than SST.clr bows
   // around it (a closing step out of a cross-over brushed the planted ankle at 8 cm)
   else if(SST.clr){const o=S.feet[1-i];if(!o.sw){const k=sstClear(w.a,b,o.p,SST.clr),e=Math.sin(PI*u);x+=k[0]*e;z+=k[1]*e}}}
  F.h*=Math.exp(-dt*12);if(F.sw)lift=Math.max(lift,F.h);
  return{p:[x,hAt(x,z)+ah+Math.max(lift,F.h),z],pl:!F.sw,v:v01}});
 // hand-back (run 40): the plant lock underneath (footIK) kept its own anchors while the side-step owned the feet; they are
 // stale (the guard FK's feet are up to 17 cm from where the closing steps put them), so fading out towards them slid
 // the feet 2-14 cm per frame. On the hand-back frame (after this frame's leg IK, below) each anchor is put on the contact
 // point (heel or toe, the one the plant lock pins) where the side-step has drawn it, so the fade-out moves nothing.
 const toM=p=>fikToModel(M,[p[0]-M[12],p[1]-M[13],p[2]-M[14]]),T=O.map(o=>toM(o.p)),wb=S.w,wp=S.on?1:S.w;// (position: at once on the way in)
 // hip weight shift over the support foot (model +x = Kael's left); applied before the drop, so the reach check sees it
 let tx=0;const swi=S.feet[0].sw?0:S.feet[1].sw?1:-1;
 if(SST.shift&&swi>=0){const w=S.feet[swi].sw,u=Math.min(1,w.t/w.T),hm=(SK.GP[H.leftUpperLeg][0]+SK.GP[H.rightUpperLeg][0])/2;
  tx=cl((T[1-swi][0]-hm)*SST.shift,-SST.shMax,SST.shMax)*Math.pow(Math.sin(PI*u),.7)}
 S.sx=(S.sx||0)+(tx*wp-(S.sx||0))*Math.min(1,dt*SST.shk);
 if(Math.abs(S.sx)>1e-5){SK.root=vadd(SK.root,[S.sx,0,0]);
  // chest counter-lean: the upper body tilts back over the midline a little (about the body's forward axis)
  const sp2=H.spine;if(sp2!==undefined&&SST.lean){const len=Math.max(.3,SK.GP[H.head][1]-SK.GP[sp2][1]);SK.R[sp2]=r3m(r3m(r3t(SK.GR[H.hips]),r3m(rZ(Math.atan(S.sx*SST.lean/len)),SK.GR[H.hips])),SK.R[sp2])}
  skUpdate()}
 // pelvis drop so the planted legs reach (drops at once, rises smoothly)
 let need=0;for(let i=0;i<2;i++){const n=i?'right':'left',U=H[n+'UpperLeg'],Lo=H[n+'LowerLeg'],hp=SK.GP[U],len=vlen(vsub(SK.GP[Lo],hp))+vlen(vsub(SK.GP[H[n+'Foot']],SK.GP[Lo]));
  const r=len*SST.reach,hx=Math.hypot(T[i][0]-hp[0],T[i][2]-hp[2]),dy=hp[1]-T[i][1];need=Math.max(need,(hx<r?dy-Math.sqrt(r*r-hx*hx):dy)*wp)}
 S.drop=need>S.drop?need:S.drop+(need-S.drop)*Math.min(1,dt*SST.dk);
 if(S.drop>0){SK.root=vadd(SK.root,[0,-S.drop,0]);skUpdate()}
 for(let i=0;i<2;i++){const n=i?'right':'left',U=H[n+'UpperLeg'],Lo=H[n+'LowerLeg'],f=H[n+'Foot'],hip=SK.GP[U],kn=SK.GP[Lo],Gf0=SK.GR[f].slice();
  const Fi=S.feet[i],ly=sstFootYaw(Fi,lyB),nrm=fikToModel(M,fikNormal(O[i].p[0],O[i].p[2])),G=r3m(fromTo([0,1,0],nrm),r3m(rY(ly),rX(O[i].pl?0:-.08*Math.sin(PI*O[i].v)))),Gb=wb<1?slerp3(Gf0,G,wb):G;
  const t=wp<1?vadd(SK.GP[f],vmul(vsub(T[i],SK.GP[f]),wp)):T[i];
  // knee pole: ahead of the body, splayed outwards a little (a guard stance's knees), eased in from the pose's knee
  const c=Math.cos(ly),sn=Math.sin(ly),xk=S.x||0,s0=lp(i?-SST.splay:SST.splay,(lead?-1:1)*SSTX.ksp,xk),pf=[s0*c+sn,0,c-s0*sn],pk=vnorm(vadd([0,0,.3],vmul(vsub(kn,vmul(vadd(hip,t),.5)),4))),pole=wb<1?vadd(vmul(pk,1-wb),vmul(pf,wb)):pf;
  limbIK(U,Lo,t,pole,1);skUpdate();SK.R[f]=r3m(r3t(SK.GR[Lo]),Gb);skUpdate()}
 if(S.hand){S.hand=0;if(SSTX.hand)sstHandBack(M)}
 SST.out=O}

// sideways bow (world xz offset at full strength) for a swing a->b to keep c clear by r: zero when the straight path's
// closest approach to c is already r or more; otherwise perpendicular to the path, away from c, by the shortfall
function sstClear(a,b,c,r){const d=[b[0]-a[0],b[1]-a[1]],L2=d[0]*d[0]+d[1]*d[1];if(L2<1e-6)return[0,0];
 const t=cl(((c[0]-a[0])*d[0]+(c[1]-a[1])*d[1])/L2,0,1),q=[a[0]+d[0]*t-c[0],a[1]+d[1]*t-c[1]],m=Math.hypot(q[0],q[1]);if(m>=r)return[0,0];
 const L=Math.sqrt(L2);let n=[-d[1]/L,d[0]/L];if(n[0]*q[0]+n[1]*q[1]<0)n=[-n[0],-n[1]];
 // (the bow is a sine over the swing, so its peak must cover the shortfall at the closest-approach point)
 const k=(r-m)/Math.max(.35,Math.sin(PI*t));return[n[0]*k,n[1]*k]}
// re-anchor the plant lock (PLANT.e, rigLockOffsets) at the side-step's drawn feet (after its leg IK)
function sstHandBack(M){const H=HB,S=SST.s,e=PLANT.e||(PLANT.e={soft:1});let L=e._fl;
 if(!L)L=e._fl=[{on:0,p:[0,0],r:0,o:[0,0],y:P.yaw},{on:0,p:[0,0],r:0,o:[0,0],y:P.yaw}];
 e._flt=GT.time;e._flx=P.x;e._flz=P.z;
 // no drift re-step while the side-step fades out (its pose blend moves the plant lock's reference spots; a re-step that
 // started now was dragged along the ground); a foot left far from the guard's spot re-steps cleanly afterwards
 e.holdT=GT.time+SSTX.holdT;
 for(let i=0;i<2;i++){const n=i?'right':'left',c=mpt(M,SK.GP[H[n+(PLANT.cp&&PLANT.ti[i]===1?'Toes':'Foot')]]),l=L[i];
  l.p=[c[0],c[2]];if(!l.on){l.on=1;l.r=0;l.o=[0,0]}l.y=SSTX.yawPin&&S.feet[i].wy!==undefined?S.feet[i].wy:P.yaw;l.far=0}}
// sole yaw of a side-step foot relative to the body: planted = its world yaw at touchdown; swinging = eased from the
// lift-off yaw to the current cross-over yaw (SSTX.yawPin=0: the old body-relative yaw for both)
function sstFootYaw(F,lyB){if(!SSTX.yawPin)return lyB;if(F.wy===undefined)F.wy=P.yaw+lyB;const m=PLANT.maxYawFoot;
 if(!F.sw)return cl(angd(F.wy,P.yaw),-m,m);const w=F.sw,u=Math.min(1,w.t/w.T),a0=w.wy0===undefined?lyB:cl(angd(w.wy0,P.yaw),-m,m);return lp(a0,lyB,sst(0,1,u))}
