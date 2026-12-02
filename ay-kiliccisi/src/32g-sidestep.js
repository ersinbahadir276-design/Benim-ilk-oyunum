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
const SST={on:1,vIn:1.3,vOut:1.55,aLo:.75,aHi:2.4,R:.16,over:.55,swH:.075,lat:.15,gap:.17,blend:9,blendOut:14,splay:.3,reach:.985,shift:.3,shMax:.05,shk:18,lean:.6,dk:10,settle:.05,hold:.18,s:null,out:null};
// is the slow side-step wanted this frame? (hysteresis on the speed; keeps going through a stop until the feet settle)
function sstWant(){if(!SST.on||!strafing())return 0;const v=Math.hypot(P.vx,P.vz),S=SST.s,on=S&&S.on;
 if(v<.1)return on?1:0;// standing still: only finishes what it started
 // (speed: what the stick asks for, P.sfv from moveLock, not the current one: a full-speed strafe passes through the slow
 // range while it accelerates and must not start a shuffle on the way)
 const a=Math.abs(angd(Math.atan2(P.vx,P.vz),P.yaw)),vt=P.sfv===undefined?v:P.sfv;if(!on&&vt<.1)return 0;// (slowing down from a side-run with the stick released: no new shuffle)
 return a>=SST.aLo&&a<=SST.aHi&&vt<(on?SST.vOut:SST.vIn)?1:0}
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
 if(!want&&S.w<.02){SST.s=null;SST.out=null;return}
 const v=[P.vx,P.vz],sp=Math.hypot(v[0],v[1]),[fw,lf]=sstFrame(),Tsw=cl(.36-.07*sp,.26,.36),hm=[sstHome(0),sstHome(1)];
 S.lastT+=dt;
 // swings in progress: advance, land on the moving target
 const target=(i,rem)=>{let b=[hm[i][0]+v[0]*rem,hm[i][1]+v[1]*rem];
   if(sp>.1){const k=SST.over*SST.R/sp;b=[b[0]+v[0]*k,b[1]+v[1]*k]}
   // the trailing foot closes no nearer than SST.gap to the other (planted) foot, measured across the body
   const o=S.feet[1-i].p,sg=i?-1:1,dl=((b[0]-o[0])*lf[0]+(b[1]-o[1])*lf[1])*sg;
   if(dl<SST.gap){const c=(SST.gap-dl)*sg;b=[b[0]+lf[0]*c,b[1]+lf[1]*c]}return b};
 for(let i=0;i<2;i++){const F=S.feet[i],w=F.sw;if(!w)continue;w.t+=dt;const u=Math.min(1,w.t/w.T),b=target(i,Math.max(0,w.T-w.t));
  w.b=b;if(u>=1){F.p=b;F.sw=null;S.last=i;S.lastT=0}}
 // pick the next step: only one foot in the air, the one furthest behind its home (lead foot on a tie, not the same
 // foot twice in a row unless it is clearly further out)
 if(S.on&&!S.feet[0].sw&&!S.feet[1].sw&&S.lastT>=.03){const err=[0,1].map(i=>Math.hypot(S.feet[i].p[0]-hm[i][0],S.feet[i].p[1]-hm[i][1]));
  const moving=sp>.1,lim=moving?SST.R:SST.settle,lead=moving?((v[0]*lf[0]+v[1]*lf[1])>=0?0:1):-1;
  const sc=err.map((e,i)=>e*(i===lead?1.15:1)*(i===S.last?.8:1));let i=sc[0]>=sc[1]?0:1;
  if(err[i]>lim){S.feet[i].sw={a:S.feet[i].p.slice(),b:null,t:0,T:moving?Tsw:.24}}
  else if(!moving){S.still+=dt;if(S.still>SST.hold)S.on=false}}
 if(sp>.1)S.still=0;
 // ankle targets (world): planted = pinned spot, swing = eased path with a lift arc
 const O=[0,1].map(i=>{const F=S.feet[i],f=H[(i?'right':'left')+'Foot'],ah=B[f].r[1];let x=F.p[0],z=F.p[1],lift=0,v01=0;
  // (the foot rises before it travels and is set down before it stops, so it never skims the ground)
  if(F.sw){const w=F.sw,u=Math.min(1,w.t/w.T),s=sst(.15,.87,u),b=w.b||target(i,w.T);x=lp(w.a[0],b[0],s);z=lp(w.a[1],b[1],s);lift=SST.swH*Math.pow(Math.sin(PI*u),.55);v01=u}
  F.h*=Math.exp(-dt*12);if(F.sw)lift=Math.max(lift,F.h);
  return{p:[x,hAt(x,z)+ah+Math.max(lift,F.h),z],pl:!F.sw,v:v01}});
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
  const nrm=fikToModel(M,fikNormal(O[i].p[0],O[i].p[2])),G=r3m(fromTo([0,1,0],nrm),rX(O[i].pl?0:-.08*Math.sin(PI*O[i].v))),Gb=wb<1?slerp3(Gf0,G,wb):G;
  const t=wp<1?vadd(SK.GP[f],vmul(vsub(T[i],SK.GP[f]),wp)):T[i];
  // knee pole: ahead of the body, splayed outwards a little (a guard stance's knees), eased in from the pose's knee
  const pf=[i?-SST.splay:SST.splay,0,1],pk=vnorm(vadd([0,0,.3],vmul(vsub(kn,vmul(vadd(hip,t),.5)),4))),pole=wb<1?vadd(vmul(pk,1-wb),vmul(pf,wb)):pf;
  limbIK(U,Lo,t,pole,1);skUpdate();SK.R[f]=r3m(r3t(SK.GR[Lo]),Gb);skUpdate()}
 SST.out=O}
