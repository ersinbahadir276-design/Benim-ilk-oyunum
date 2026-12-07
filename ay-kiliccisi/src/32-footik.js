// ===================== foot IK: feet planted on uneven ground =====================
// Runs after applyPose + playerMatrix. Each ankle is moved by the terrain height under it (relative to the body
// centre), the pelvis drops to the lower foot so the downhill leg can reach, a two-bone leg IK bends the knee
// towards the front, and planted soles tilt to follow the slope. Off in the air, lying, rolling, swimming.
const FIK={on:1,pinH:1,w:0,off:0,dbg:null,lock:1,rh:[0,0],rd:[0,0],lockW:[0,0],anc:[null,null],held:[0,0],pw:[null,null],v:[0,0],clr:[0,0],cpi:[0,0],dl:[[0,0],[0,0]]};
// stride foot locking: while walking/running, a foot that touches down is pinned to its world spot until the
// animation lifts it again (or the leg would have to stretch too far), so the sole does not skate over the ground.
// A foot that reaches the ground while still sweeping forward fast is finishing its swing: it gets a little clearance
// and is pinned only once it has slowed down (vSlow), so it never skates on touchdown.
// Contact point: the ankle or the toe joint, whichever is nearer its rest height. The motion clips plant on the heel,
// roll over the sole and push off from the toes (heel already up), so an ankle-only test never saw a planted clip foot.
// When the contact moves from heel to toe the anchor is handed over where the toe is drawn, so nothing jumps.
const FLOCK={rclr:1,on:.03,off:.075,drift:.34,up:30,down:14,vSlow:1.2,vFast:3.5,lift:.045};
// plant lock (PLANT): states without a stride-matched gait (standing/turning in place, crouch-walk, guarding while
// side-stepping, charging) pin each foot that the pose marks as planted at its world spot, like the NPC rigs (RLOCK).
// When a pinned foot drifts too far from where the pose wants it (or the body has turned too far over it), it re-steps:
// the offset eases out with a small lift, one foot at a time. A pinned foot also keeps its world yaw until it re-steps.
// Run 25: the plant lock pins the foot's contact point (heel/ankle or toe, the same point the stride lock uses), not the
// ankle. Coming to a stop the clip foot rolls from the toe onto the sole; with the ankle pinned the toe swept 7-18 cm over
// the ground while 'planted'. A heel <-> toe switch moves the anchor by the same amount, so the drawn foot never jumps.
// PLANT.cp=0 = the old ankle pin.
// PLANT.step: the hero's re-step shape (see rigLockOffsets in 45-rig.js): lift first, cross while lifted, set down.
// step.on=0 = the NPC re-step (smoothstep across the whole step, 8 cm lift, 0.22 s).
const PLANT={on:1,cp:1,step:{on:1,a:.15,b:.85,lift:.09,relT:.28},ysg:1,maxYawFoot:.7,w:0,e:{soft:1},last:null,off:[[0,0,0],[0,0,0]],yaw:[0,0],ti:[-1,-1]};
// ground snap (GSNAP, run 26): a foot the plant lock marks as planted while the hero stands (idle, combat guard, block,
// parry, charge) is lowered by its contact gap, so the lower of heel/toe touches the ground. Sword_Idle (the guard stance's
// legs) raises the back heel and the whole back foot: toe 6 cm, ankle 9.5 cm above the ground. The sole keeps its clip
// orientation, so the back foot now stands on its toes with the heel up. A foot whose toe dips into a slope (sole tilt)
// is raised by up to GSNAP.up. If the leg can't reach that far, the pelvis
// drops just enough (at most GSNAP.pel; the block pose's straight back leg needs ~9 cm). Smoothed per foot (rate GSNAP.k), off while moving or in the air.
// GSNAP.on=0 = the old clip height.
const GSNAP={on:1,vmax:.25,max:.2,up:.04,fo:40,k:12,pel:.1,reach:.995,g:[0,0],e:[0,0],pd:0};
// CREEP (run 57): below 0.3 m/s the walk clip still swings its legs (WSTR gives it 50-60 % of the pose), but plantState
// pinned both feet ([1,1]) and moved them with the plant lock's own drift re-steps. Those ran on their own timer, so a
// re-step often ended while the clip foot was still swinging forward at ~1 m/s: the foot set down low and still moving,
// then froze mid-glide (0.25 m/s: 1-2 cm off the ground for ~10 frames, 0.06-0.14 m of slide per metre walked).
// Now a creeping walk plants by the clip foot's own motion: a foot is held while its contact point is near-still in the
// world (< vp m/s, and within pl of the ground) and released once it moves faster than vr (at this blend the clip lifts its
// swing foot only ~4 cm, so height can't tell swing from stance). The released foot follows the clip's swing and gets a
// minimum clearance (CREEP.lift, fading in with its speed and out near the ground height the clip already gives), so it
// no longer skims the ground. Only while the stick is held (> inp: a walk or jog decelerating to a stop passes through
// these speeds too, and its stop step keeps the old plant), with a real walk share (CGAIT.w.walk > ww) and speed > v0;
// standing still and lock-on keep [1,1]. CREEP.on=0 = the old behaviour.
const CREEP={on:1,v0:.08,inp:.02,ww:.2,vp:.15,vr:.35,pl:.03,lift:.06,act:0,was:0,t0:0,latch:.6,s:[1,1],c:[0,0]};
function plantState(legs){const cw=CREEP.was;CREEP.act=CREEP.was=0;if(!PLANT.on||P.air||P.td||P.pinBy)return null;const st=P.st;
 if(st==='move'){if(P.crouch){if(P.spd<.25)return[1,1];
   // clip-driven crouch walk (motion clip layer): a foot is planted while its contact point (heel or toe) is on the ground
   if(legs&&(P.ps.clipW||0)>.5&&!CRG.on)return legs.map(L=>L.c<FLOCK.on?1:0);
   const c=Math.cos(P.ph);return[c<.15?1:0,c>-.15?1:0]}
  if(P.spd<.3){// (run 57) creeping walk: plant by contact, not both feet at once (CREEP below)
   // (a foot CREEP released stays in its swing until it lands, even if the stick is let go or the speed drops mid-step:
   // forcing it planted mid-swing handed a half-swung foot to the stop step, an 18 cm one-frame pop; capped at latch s)
   const mid=cw&&CREEP.s.includes(0)&&GT.time-CREEP.t0<CREEP.latch;
   if(CREEP.on&&legs&&!P.lock&&(mid||P.spd>CREEP.v0&&Math.hypot(IN.mx,IN.mz)>CREEP.inp&&(CGAIT.w.walk||0)>CREEP.ww)){if(!mid)CREEP.t0=GT.time;CREEP.act=CREEP.was=1;return legs.map((L,i)=>CREEP.s[i]=CREEP.s[i]?(FIK.v[i]<CREEP.vr?1:0):(FIK.v[i]<CREEP.vp&&L.c<CREEP.pl?1:0))}
   CREEP.s=[1,1];return[1,1]}
  return null}
 if(st==='block'||st==='parry'||st==='charge')return[1,1];
 return null}
function fikLockable(){return FIK.lock&&P.st==='move'&&!P.air&&P.spd>.3&&!P.td&&!P.pinBy}
function fikTarget(){const st=P.st;if(!FIK.on)return 0;
 if(P.air||st==='jump'||st==='down'||st==='dead'||st==='getup'||st==='td'||P.td||P.pinBy)return 0;
 if(st==='dodge'&&(P.spin||P.roll||sdgActive()))return 0;
 if(P.rag&&P.rag.ang>.05)return 0;if(P.lift>.002)return 0;
 if(waterAt(P.x,P.z)-1.25>hAt(P.x,P.z)-.05)return 0;// swimming / wading deep
 return 1}
// model-space direction from a world-space one (M is a rigid transform: inverse rotation = transpose)
const fikToModel=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[4]*v[0]+M[5]*v[1]+M[6]*v[2],M[8]*v[0]+M[9]*v[1]+M[10]*v[2]];
function fikNormal(x,z){const e=.18,hx=(hAt(x+e,z)-hAt(x-e,z))/(2*e),hz=(hAt(x,z+e)-hAt(x,z-e))/(2*e);return vnorm([-hx,1,-hz])}
// knee pole: forward, plus 4x the FK knee's offset from the hip-target midline. A foot pinned during the start ramp
// (FIK.rh / rd) stays behind while the clip already swings its leg forward; that FK knee swings out sideways (17 cm), and
// the knee snapped back when the pin let go. For such a foot the sideways part is damped by its lock weight.
function fikPole(kn,mid,i){const p=vadd([0,0,.3],vmul(vsub(kn,mid),4)),r=(FIK.rh[i]||FIK.rd[i])?FIK.lockW[i]:0;if(r<=0)return p;
 return[p[0]*(1-.8*r),p[1],lp(p[2],Math.max(p[2],.3),r)]}
function footIK(M,dt){const H=HB,B=PLD.bones,k=Math.min(1,(dt||0)*12);
 FIK.w+=(fikTarget()-FIK.w)*(dt?k:1);
 if(FIK.w<.01){FIK.w=Math.max(0,FIK.w);FIK.off*=1-k;FIK.dbg=null;FIK.lockW=[0,0];FIK.anc=[null,null];FIK.held=[0,0];FIK.rh=[0,0];FIK.rd=[0,0];FIK.pw=[null,null];FIK.clr=[0,0];FIK.cpi=[0,0];return}
 const w=FIK.w,legs=[];
 for(const S of['left','right']){const f=H[S+'Foot'],a=SK.GP[f],wp=mpt(M,a),g=hAt(wp[0],wp[2]);
  // swing height = how far the animation lifted this ankle above its rest height (no tilt mid-swing)
  const lift=Math.max(0,a[1]-B[f].r[1]),t=H[S+'Toes'],ct=SK.GP[t][1]-B[t].r[1],ti=ct<a[1]-B[f].r[1]?1:0,wt=mpt(M,SK.GP[t]);
  legs.push({S,f,a:a.slice(),wp,wt,ti,cp:ti?wt:wp,c:Math.max(0,Math.min(lift,ct)),d:cl(g-P.y,-.45,.45),lift})}
 const pst=w>.5?plantState(legs):null;
 // stride lock -> plant lock hand-over (coming to a stop, raising the guard while walking): the plant lock anchors and
 // measures each foot where it is drawn (FK + the stride-lock offset still applied) and takes over at full weight, so
 // the feet don't slide from their stride anchors back to the raw clip positions while the stride lock fades.
 // (SSTART.on=0: the old hand-over, anchored at the raw clip positions with the plant weight easing in.)
 const ho=SSTART.on&&pst&&(FIK.lockW[0]>0||FIK.lockW[1]>0||PLANT.ho);PLANT.ho=ho&&(FIK.lockW[0]>0||FIK.lockW[1]>0)?1:0;
 PLANT.w=ho?1:PLANT.w+((pst?1:0)-PLANT.w)*(dt?Math.min(1,dt*12):1);if(PLANT.w<.01)PLANT.w=0;
 if(pst){
  // a toe contact of a foot that keeps its world yaw (PLANT.yaw, applied about the ankle below) is where that yaw puts
  // it, not where the turning body's FK toe is; without this the ankle orbited the toe pin when turning on the spot
  const fl0=PLANT.e._fl,fy=i=>{const l=fl0&&fl0[i];return l&&l.on?cl(angd(l.y,P.yaw),-PLANT.maxYawFoot,PLANT.maxYawFoot)*PLANT.ysg:0};
  const tc=i=>{const L=legs[i],a=fy(i);if(!a)return L.wt;
   const c=Math.cos(a),s=Math.sin(a),dx=L.wt[0]-L.wp[0],dz=L.wt[2]-L.wp[2];return[L.wp[0]+dx*c+dz*s,L.wt[1],L.wp[2]-dx*s+dz*c]};
  const pc=i=>PLANT.cp&&legs[i].ti?tc(i):legs[i].wp;
  // stride pin offset of foot i measured this frame, from the point the stride anchor belongs to (heel or toe: its
  // switch is handled further down, so a switch on the hand-over frame would otherwise pop the foot by a foot length)
  const hd=i=>{const L=legs[i],A=FIK.anc[i];if(!PLANT.cp||!A)return FIK.dl[i];const r=FIK.cpi[i]===L.ti?L.cp:(FIK.cpi[i]?L.wt:L.wp);return[A[0]-r[0],A[2]-r[2]]};
  const HD=[hd(0),hd(1)],dw=i=>{const L=legs[i],D=HD[i],k=FIK.anc[i]?FIK.lockW[i]:0,c=pc(i);return ho&&k>0?[c[0]+D[0]*k,c[1],c[2]+D[1]*k]:c};
  // heel <-> toe switch of a pinned foot: shift its anchor by the jump of the contact point, the ankle offset stays
  const fl=PLANT.e._fl;for(let i=0;i<2;i++){const L=legs[i];if(PLANT.cp&&fl&&fl[i].on&&PLANT.ti[i]>=0&&PLANT.ti[i]!==L.ti){const a=L.ti?tc(i):L.wp,b=L.ti?L.wp:tc(i);fl[i].p[0]+=a[0]-b[0];fl[i].p[1]+=a[2]-b[2]}PLANT.ti[i]=L.ti}
  PLANT.e._step=PLANT.step.on?PLANT.step:null;const o=rigLockOffsets(PLANT.e,[dw(0),dw(1)],pst,P.x,P.z,P.yaw,1);
  if(ho)for(let i=0;i<2;i++){const D=HD[i],k=FIK.anc[i]?FIK.lockW[i]:0;if(k>0){o[i]=o[i].slice();o[i][0]+=D[0]*k;o[i][1]+=D[1]*k}}
  PLANT.off=o;
  const L=PLANT.e._fl;PLANT.yaw=[0,1].map(i=>{const l=L[i];if(l.on)return cl(angd(l.y,P.yaw),-PLANT.maxYawFoot,PLANT.maxYawFoot);
   if(l.r>0){const k=l.r*l.r*(3-2*l.r);return cl(angd(l.y,P.yaw),-PLANT.maxYawFoot,PLANT.maxYawFoot)*k}return 0});
  PLANT.last=RLOCK.last}
 else{PLANT.e={soft:1};PLANT.ti=[-1,-1];if(!PLANT.w){PLANT.off=[[0,0,0],[0,0,0]];PLANT.yaw=[0,0]}}
 // ground snap per foot (see GSNAP): while standing, the drop is driven by the contact gap measured in the world after
 // last frame's IK (GSNAP.e, ground under the heel and under the toe), so it also holds on slopes where the toe and the
 // ankle stand over different ground. Not updated while the foot re-steps (its lift would read as a gap). Walking off,
 // the drop fades out and is never more than the clip's own contact gap, so a planted walking foot can't sink.
 const gsk=dt?Math.min(1,dt*GSNAP.k):1,still=pst&&(P.st!=='move'||P.spd<.3);
 legs.forEach((L,i)=>{let g=GSNAP.g[i];const pl=PLANT.w>0&&PLANT.off[i][2]>.002;
  // (adapts only while the plant lock holds the foot still: pinned, not re-stepping, contact point slow. Coming to a
  // stop the clip feet are still travelling, and reading their gap pulled them onto the ground mid-step.)
  const fl=PLANT.e._fl&&PLANT.e._fl[i],held=fl&&fl.on&&!(fl.r>0)&&FIK.v[i]<GSNAP.vmax;
  if(GSNAP.on&&still&&pst[i]&&!pl&&held){const t=cl(g+GSNAP.e[i],-GSNAP.up,GSNAP.max)*w;g+=(t-g)*gsk}
  else if(!(GSNAP.on&&still&&pst[i]))g=Math.min(g*(1-(dt?Math.min(1,dt*GSNAP.fo):1)),L.c);
  else g=Math.min(g,L.c);
  GSNAP.g[i]=Math.abs(g)<1e-4?0:g;L.gs=GSNAP.g[i]});
 const can=fikLockable()&&w>.5&&!pst;
 legs.forEach((L,i)=>{let A=FIK.anc[i];const pw=FIK.pw[i];
  // heel <-> toe hand-over while anchored: the new point is anchored where it is shown now (FK + current pin offset)
  if(A&&FIK.cpi[i]!==L.ti){const D=FIK.dl[i];A=FIK.anc[i]=[L.cp[0]+D[0],L.cp[1],L.cp[2]+D[1]]}FIK.cpi[i]=L.ti;
  const pp=pw&&(L.ti?pw.t:pw.a);FIK.v[i]=pp&&dt?Math.hypot(L.cp[0]-pp[0],L.cp[2]-pp[2])/dt:0;FIK.pw[i]={a:L.wp,t:L.wt};
  // (a start-ramp swing foot, see startSwing in 32-anim.js, also gets the clearance: the clip lifts it only by its blend share)
  const ss=startSwing(i),clr=()=>{const sweep=can&&!FIK.held[i]?Math.max(ss?1:0,sst(FLOCK.vSlow,FLOCK.vFast,FIK.v[i]))*(1-sst(.03,.08,L.c)):0;FIK.clr[i]=Math.max(sweep,FIK.clr[i]*(1-(dt?Math.min(1,dt*20):1)));L.clr=FIK.clr[i]*FLOCK.lift*(1+cl((FIK.v[i]-FLOCK.vFast)/8,0,1.5))};
  if(!FLOCK.rclr)clr();
  // (in the start ramp the stance foot falls behind the clip's own foot while the walk share is small: it may drift
  // further, and keeps that allowance (FIK.rh) until it lifts, so it is not torn loose on the ground when the ramp ends)
  const sr=startRamp();if(sr&&FIK.held[i])FIK.rh[i]=1;
  if(A&&(!can||ss||L.c>FLOCK.off||Math.hypot(L.cp[0]-A[0],L.cp[2]-A[2])>FLOCK.drift*(sr||FIK.rh[i]?SSTART.drift:1)))FIK.held[i]=0;
  if(!FIK.held[i]){if(FIK.rh[i])FIK.rd[i]=1;FIK.rh[i]=0}// rd: a ramp-held foot unwinds its larger offset over the swing
  // (run 55: the clearance is decided after the release, so a foot let go on the ground this frame (a start-ramp swing
  // foot: in a very slow walk the clip lifts it only by its 35 % share) is lifted on the same frame its pin starts to
  // unwind. Before, the first 23 % of the pin offset unwound with the sole still on the ground: a 1.4-3.7 cm slide per step.)
  if(FLOCK.rclr)clr();
  // creeping walk: a released foot that is still moving gets a minimum clearance, fading out as it slows to land
  {const want=CREEP.act&&pst&&!pst[i]?sst(CREEP.vp,CREEP.vr+.2,FIK.v[i])*(1-sst(.03,.08,L.c)):0;CREEP.c[i]+=(want-CREEP.c[i])*(dt?Math.min(1,dt*20):1);
   // (tops up the plant lock's own re-step lift instead of stacking on it: they summed to 14 cm at a 0.26 m/s creep)
   const fl=PLANT.e._fl&&PLANT.e._fl[i],rl=fl&&fl.r>0?Math.sin(PI*fl.r)*PLANT.step.lift:0;
   if(CREEP.c[i]<1e-3)CREEP.c[i]=0;else L.clr=Math.max(L.clr||0,CREEP.c[i]*CREEP.lift-rl)}
  if(!FIK.held[i]&&can&&!ss&&L.c<FLOCK.on&&(FIK.v[i]<FLOCK.vSlow||startRamp())){
   // pin where the foot is shown right now (FK blended with a fading old anchor), so re-planting never pops
   const lw=A?FIK.lockW[i]:0;FIK.anc[i]=A=A?[lp(L.cp[0],A[0],lw),L.cp[1],lp(L.cp[2],A[2],lw)]:[L.cp[0],L.cp[1],L.cp[2]];FIK.held[i]=1}
  const tgt=FIK.held[i]?1:0;let dw=(tgt-FIK.lockW[i])*(dt?Math.min(1,dt*(tgt?FLOCK.up:FLOCK.down)):1);
  // a ramp-held foot can be far behind its clip position: unwind its offset by at most SSTART.unwind m per frame
  if(FIK.rd[i]&&dw<0&&A){const D=Math.hypot(A[0]-L.cp[0],A[2]-L.cp[2]);if(D>1e-3)dw=Math.max(dw,-SSTART.unwind/D)}
  FIK.lockW[i]+=dw;
  if(FIK.lockW[i]<.01){FIK.lockW[i]=0;FIK.rd[i]=0;if(!FIK.held[i])FIK.anc[i]=null}
  // pin offset (world xz) of the contact point; the ankle target is shifted by it (the sole keeps its orientation, so the
  // contact point lands on the anchor)
  // (during a plant hand-over the plant offsets already carry this pin, measured from the raw FK position)
  if(FIK.anc[i]&&FIK.lockW[i]>0){const D=FIK.dl[i]=[A[0]-L.cp[0],A[2]-L.cp[2]],q=fikToModel(M,[D[0],0,D[1]]);if(!ho)L.lk=[q[0],q[2],FIK.lockW[i],cl(hAt(A[0],A[2])-hAt(L.cp[0],L.cp[2]),-.2,.2)]}
  if(PLANT.w>0){const o=PLANT.off[i],pw=PLANT.w;if(Math.abs(o[0])+Math.abs(o[1])+o[2]>1e-5){const q=fikToModel(M,[o[0],0,o[1]]);L.pl=[q[0]*pw,q[2]*pw,o[2]*pw]}L.fy=PLANT.yaw[i]*pw}});
 // pelvis offset: drop to the lower foot (never lift much: the body centre already stands on the ground)
 const want=cl(Math.min(legs[0].d,legs[1].d),-.4,.06)*w;FIK.off+=(want-FIK.off)*(dt?Math.min(1,dt*16):1);
 // (ground snap: drop the pelvis only by what a snapped leg can't reach, measured before the pelvis offset)
 let pd=0;if(GSNAP.on)for(const L of legs)if(L.gs>0){const U=H[L.S+'UpperLeg'],Lo=H[L.S+'LowerLeg'],h=SK.GP[U],len=vlen(vsub(SK.GP[Lo],h))+vlen(vsub(SK.GP[L.f],SK.GP[Lo]));
  const T=[SK.GP[L.f][0],L.a[1]+L.d*w-L.gs-FIK.off,SK.GP[L.f][2]],need=vlen(vsub(T,h))-len*GSNAP.reach;if(need>0){const dy=T[1]-h[1];
   // lowering the hip by x shortens the hip-target distance; solve dist(x)=len*reach along y only
   const hx=Math.hypot(T[0]-h[0],T[2]-h[2]),r=len*GSNAP.reach;pd=Math.max(pd,hx<r?(-dy)-Math.sqrt(r*r-hx*hx):need)}}
 GSNAP.pd+=(Math.min(pd,GSNAP.pel)-GSNAP.pd)*(dt?Math.min(1,dt*GSNAP.k):1);if(GSNAP.pd<1e-4)GSNAP.pd=0;
 SK.root=vadd(SK.root,[0,FIK.off-GSNAP.pd,0]);skUpdate();
 for(const L of legs){const U=H[L.S+'UpperLeg'],Lo=H[L.S+'LowerLeg'],f=L.f;
  const T=[SK.GP[f][0],L.a[1]+L.d*w+(L.clr||0)-(L.gs||0),SK.GP[f][2]];
  // (a pinned foot stands on the ground under its pin, not under where the clip would put it: matters on slopes)
  if(L.lk){T[0]+=L.lk[0]*L.lk[2];T[2]+=L.lk[1]*L.lk[2];if(FIK.pinH)T[1]+=L.lk[3]*L.lk[2]*w}
  if(L.pl){T[0]+=L.pl[0];T[1]+=L.pl[2];T[2]+=L.pl[1]}
  let Gf0=SK.GR[f].slice();if(L.fy)Gf0=r3m(axisAng([0,1,0],L.fy*PLANT.ysg),Gf0);
  if(Math.abs(T[1]-SK.GP[f][1])+Math.abs(T[0]-SK.GP[f][0])+Math.abs(T[2]-SK.GP[f][2])>1e-4){const hip=SK.GP[U],kn=SK.GP[Lo],mid=vmul(vadd(hip,T),.5);
   limbIK(U,Lo,T,fikPole(kn,mid,L.S==='left'?0:1),1);skUpdate()}
  // sole: keep the pre-IK foot orientation (applyPose keeps it level), then tilt it with the ground under it
  const n=fikToModel(M,fikNormal(L.wp[0],L.wp[2])),plant=w*(1-sst(.03,.14,L.lift));
  let tn=vnorm(vadd([0,1,0],vmul(vsub(n,[0,1,0]),plant)));const ang=Math.acos(cl(tn[1],-1,1));
  if(ang>.4){const h=Math.hypot(tn[0],tn[2]);tn=[tn[0]/h*Math.sin(.4),Math.cos(.4),tn[2]/h*Math.sin(.4)]}
  SK.R[f]=r3m(r3t(SK.GR[Lo]),r3m(fromTo([0,1,0],tn),Gf0));skUpdate();
  L.err=SK.GP[f][1]-T[1];
  // world contact gap after the IK (heel/ankle or toe, whichever is lower), for next frame's ground snap
  if(GSNAP.on){const t=H[L.S+'Toes'],wa=mpt(M,SK.GP[f]),wt=mpt(M,SK.GP[t]);
   GSNAP.e[L.S==='left'?0:1]=Math.min(wa[1]-B[f].r[1]-hAt(wa[0],wa[2]),wt[1]-B[t].r[1]-hAt(wt[0],wt[2]))}}
 FIK.dbg=legs}
