// ===================== foot IK: feet planted on uneven ground =====================
// Runs after applyPose + playerMatrix. Each ankle is moved by the terrain height under it (relative to the body
// centre), the pelvis drops to the lower foot so the downhill leg can reach, a two-bone leg IK bends the knee
// towards the front, and planted soles tilt to follow the slope. Off in the air, lying, rolling, swimming.
const FIK={on:1,w:0,off:0,dbg:null,lock:1,turn:1,om:0,py:null,sa:[null,null],rel:[null,null],step:[null,null],mv:[null,null],stepGap:0,steps:0,lockW:[0,0],anc:[null,null],held:[0,0],pw:[null,null],v:[0,0],clr:[0,0]};
// stride foot locking: while walking/running, a foot that touches down is pinned to its world spot until the
// animation lifts it again (or the leg would have to stretch too far), so the sole does not skate over the ground.
// A foot that reaches the ground while still sweeping forward fast is finishing its swing: it gets a little clearance
// and is pinned only once it has slowed down (vSlow), so it never skates on touchdown.
const FLOCK={on:.03,off:.075,drift:.34,up:30,down:14,vSlow:1.2,vFast:3.5,lift:.045};
// standing plant (turn in place): while the hero stands (idle, guard, charging, drinking, aiming) both feet are pinned to the
// ground where they stand, so turning the body on the spot no longer drags the soles round in a circle. When a pinned foot ends
// up too far (or too twisted) from where the pose wants it, it takes a short lifted step there; one foot steps at a time.
const FTURN={dist:.11,yaw:.42,dur:.27,durMin:.15,lift:.065,gap:.04,vSet:.35,drop:.45,lead:.65};
const FST=['move','block','parry','charge','drink','shoot','land'];
function fikStandable(){return FIK.turn&&!P.air&&P.spd<.35&&FST.includes(P.st)&&!P.td&&!P.pinBy&&!(P.st==='move'&&P.crouch&&P.spd>.1)}
function fikLockable(){return FIK.lock&&P.st==='move'&&!P.air&&P.spd>.3&&!P.td&&!P.pinBy}
function fikTarget(){const st=P.st;if(!FIK.on)return 0;
 if(P.air||st==='jump'||st==='down'||st==='dead'||st==='getup'||st==='td'||P.td||P.pinBy)return 0;
 if(st==='dodge'&&(P.spin||P.roll))return 0;
 if(P.rag&&P.rag.ang>.05)return 0;if(P.lift>.002)return 0;
 if(waterAt(P.x,P.z)-1.25>hAt(P.x,P.z)-.05)return 0;// swimming / wading deep
 return 1}
// model-space direction from a world-space one (M is a rigid transform: inverse rotation = transpose)
const fikToModel=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[4]*v[0]+M[5]*v[1]+M[6]*v[2],M[8]*v[0]+M[9]*v[1]+M[10]*v[2]];
function fikNormal(x,z){const e=.18,hx=(hAt(x+e,z)-hAt(x-e,z))/(2*e),hz=(hAt(x,z+e)-hAt(x,z-e))/(2*e);return vnorm([-hx,1,-hz])}
function footIK(M,dt){const H=HB,B=PLD.bones,k=Math.min(1,(dt||0)*12);
 FIK.w+=(fikTarget()-FIK.w)*(dt?k:1);
 if(FIK.w<.01){FIK.w=Math.max(0,FIK.w);FIK.off*=1-k;FIK.dbg=null;FIK.lockW=[0,0];FIK.anc=[null,null];FIK.held=[0,0];FIK.pw=[null,null];FIK.clr=[0,0];FIK.sa=[null,null];FIK.step=[null,null];FIK.mv=[null,null];FIK.rel=[null,null];return}
 const w=FIK.w,legs=[];
 for(const S of['left','right']){const f=H[S+'Foot'],a=SK.GP[f],wp=mpt(M,a),g=hAt(wp[0],wp[2]);
  // swing height = how far the animation lifted this ankle above its rest height (no tilt mid-swing)
  const lift=Math.max(0,a[1]-B[f].r[1]);
  legs.push({S,f,a:a.slice(),wp,d:cl(g-P.y,-.45,.45),lift})}
 const can=fikLockable()&&w>.5;
 legs.forEach((L,i)=>{let A=FIK.anc[i];const pw=FIK.pw[i];
  FIK.v[i]=pw&&dt?Math.hypot(L.wp[0]-pw[0],L.wp[2]-pw[2])/dt:0;FIK.pw[i]=L.wp;
  const sweep=can&&!FIK.held[i]?sst(FLOCK.vSlow,FLOCK.vFast,FIK.v[i])*(1-sst(.03,.08,L.lift)):0;FIK.clr[i]=Math.max(sweep,FIK.clr[i]*(1-(dt?Math.min(1,dt*20):1)));L.clr=FIK.clr[i]*FLOCK.lift*(1+cl((FIK.v[i]-FLOCK.vFast)/8,0,1.5));
  if(A&&(!can||L.lift>FLOCK.off||Math.hypot(L.wp[0]-A[0],L.wp[2]-A[2])>FLOCK.drift))FIK.held[i]=0;
  if(!FIK.held[i]&&can&&L.lift<FLOCK.on&&FIK.v[i]<FLOCK.vSlow){
   // pin where the foot is shown right now (FK blended with a fading old anchor), so re-planting never pops
   const lw=A?FIK.lockW[i]:0;FIK.anc[i]=A=A?[lp(L.wp[0],A[0],lw),L.wp[1],lp(L.wp[2],A[2],lw)]:[L.wp[0],L.wp[1],L.wp[2]];FIK.held[i]=1}
  const tgt=FIK.held[i]?1:0;FIK.lockW[i]+=(tgt-FIK.lockW[i])*(dt?Math.min(1,dt*(tgt?FLOCK.up:FLOCK.down)):1);
  if(FIK.lockW[i]<.01){FIK.lockW[i]=0;if(!FIK.held[i])FIK.anc[i]=null}
  if(FIK.anc[i]&&FIK.lockW[i]>0){const q=fikToModel(M,[A[0]-M[12],A[1]-M[13],A[2]-M[14]]);L.lk=[q[0],q[2],FIK.lockW[i]]}});
 standPlant(M,legs,can,dt);
 // pelvis offset: drop to the lower foot (never lift much: the body centre already stands on the ground)
 const want=cl(Math.min(legs[0].d,legs[1].d),-.4,.06)*w;FIK.off+=(want-FIK.off)*(dt?Math.min(1,dt*16):1);
 SK.root=vadd(SK.root,[0,FIK.off,0]);skUpdate();
 for(const L of legs){const U=H[L.S+'UpperLeg'],Lo=H[L.S+'LowerLeg'],f=L.f;
  const T=[SK.GP[f][0],L.a[1]+L.d*w+(L.clr||0)+(L.up||0),SK.GP[f][2]];
  if(L.lk){T[0]=lp(T[0],L.lk[0],L.lk[2]);T[2]=lp(T[2],L.lk[1],L.lk[2])}
  const Gf0=SK.GR[f].slice();
  if(Math.abs(T[1]-SK.GP[f][1])+Math.abs(T[0]-SK.GP[f][0])+Math.abs(T[2]-SK.GP[f][2])>1e-4){const hip=SK.GP[U],kn=SK.GP[Lo],mid=vmul(vadd(hip,T),.5);
   const tw=L.yaw||0,pl=Math.abs(tw)>1e-3?r3v(rY(tw*.5),[0,0,.3]):[0,0,.3];
   limbIK(U,Lo,T,vadd(pl,vmul(vsub(kn,mid),4)),1);skUpdate()}
  // sole: keep the pre-IK foot orientation (applyPose keeps it level), then tilt it with the ground under it
  const n=fikToModel(M,fikNormal(L.wp[0],L.wp[2])),plant=w*(1-sst(.03,.14,L.lift));
  let tn=vnorm(vadd([0,1,0],vmul(vsub(n,[0,1,0]),plant)));const ang=Math.acos(cl(tn[1],-1,1));
  if(ang>.4){const h=Math.hypot(tn[0],tn[2]);tn=[tn[0]/h*Math.sin(.4),Math.cos(.4),tn[2]/h*Math.sin(.4)]}
  // a pinned foot keeps its own heading on the ground while the body turns above it
  const Gf=L.yaw?r3m(rY(L.yaw),Gf0):Gf0;
  SK.R[f]=r3m(r3t(SK.GR[Lo]),r3m(fromTo([0,1,0],tn),Gf));skUpdate();
  L.err=SK.GP[f][1]-T[1]}
 FIK.dbg=legs}

// standing plant: pins each foot at its world spot and world heading; steps a foot back under the pose when it drifts too far
function standPlant(M,legs,walking,dt){const on=!walking&&fikStandable()&&FIK.w>.5;
 legs.forEach((L,i)=>{// how fast the pose itself moves this ankle (model space): pin only a settled foot
  const pm=FIK.mv[i];FIK.mv[i]=L.a;const vm=pm&&dt?Math.hypot(L.a[0]-pm[0],L.a[2]-pm[2])/dt:0;L.vm=vm;
  if(!on){const r=FIK.rel[i];if(r){r.w-=(dt||1)*12;if(r.w<=0)FIK.rel[i]=null;else pinTo(M,L,r.x,r.z,r.yaw,r.w)}FIK.sa[i]=null;FIK.step[i]=null;return}
  FIK.rel[i]=null;
  if(!FIK.sa[i]&&vm<FTURN.vSet&&L.lift<FLOCK.on)FIK.sa[i]={p:[L.wp[0],L.wp[1],L.wp[2]],yaw:P.yaw}});
 // body turn rate (smoothed): fast turns take quicker steps that land ahead of the turn
 if(FIK.py!==null&&dt)FIK.om+=(angd(P.yaw,FIK.py)/dt-FIK.om)*Math.min(1,dt*10);FIK.py=P.yaw;
 if(!on){FIK.stepGap=0;return}
 const om=FIK.om,dur=cl(FTURN.dur/(1+Math.abs(om)*.35),FTURN.durMin,FTURN.dur);
 FIK.stepGap=Math.max(0,FIK.stepGap-(dt||0));
 // pick the foot that is furthest off (only when neither foot is mid-step)
 if(!FIK.step[0]&&!FIK.step[1]&&FIK.stepGap<=0){let best=-1,bs=1;
  legs.forEach((L,i)=>{const A=FIK.sa[i];if(!A)return;const e=Math.max(Math.hypot(L.wp[0]-A.p[0],L.wp[2]-A.p[2])/FTURN.dist,Math.abs(angd(P.yaw,A.yaw))/FTURN.yaw);if(e>bs){bs=e;best=i}});
  if(best>=0){const A=FIK.sa[best];FIK.step[best]={t:0,p:A.p.slice(),yaw:A.yaw};FIK.steps++}}
 legs.forEach((L,i)=>{const A=FIK.sa[i];if(!A)return;let px=A.p[0],pz=A.p[2],yw=A.yaw;const st=FIK.step[i];
  if(st){st.t+=(dt||0)/dur;const u=Math.min(1,st.t),e=sst(.12,.88,u);// lift first, travel while up, set down last
   // the landing spot follows the pose while the foot is up, and is fixed for the set-down
   if(u<.8||!st.d){const ld=cl(om*(dur*(1-u)+dur+FTURN.gap)*.5,-FTURN.lead,FTURN.lead),c=Math.cos(ld),sn=Math.sin(ld),rx=L.wp[0]-M[12],rz=L.wp[2]-M[14];
    st.d=[M[12]+rx*c+rz*sn,M[14]-rx*sn+rz*c,P.yaw+ld]}const D=st.d;
   px=lp(st.p[0],D[0],e);pz=lp(st.p[2],D[1],e);yw=st.yaw+angd(D[2],st.yaw)*e;L.up=FTURN.lift*Math.sin(Math.PI*u);
   if(u>=1){FIK.step[i]=null;FIK.sa[i]={p:[D[0],L.wp[1],D[1]],yaw:D[2]};FIK.stepGap=FTURN.gap;px=D[0];pz=D[1];yw=D[2];L.up=0}}
  else if(Math.hypot(L.wp[0]-px,L.wp[2]-pz)>FTURN.drop){FIK.sa[i]=null;return}// pushed or teleported away: let go
  pinTo(M,L,px,pz,yw,1);FIK.rel[i]={x:px,z:pz,yaw:yw,w:1}})}
// pin leg L at world (x,z) with world heading yw, blended by w (the release fades out over a few frames)
function pinTo(M,L,x,z,yw,w){const q=fikToModel(M,[x-M[12],0,z-M[14]]),sc=Math.hypot(M[0],M[1],M[2])||1;
 L.lk=[q[0]/(sc*sc),q[2]/(sc*sc),w*FIK.w];L.d=lp(L.d,cl(hAt(x,z)-P.y,-.45,.45),w);L.yaw=cl(angd(yw,P.yaw),-.9,.9)*w}
