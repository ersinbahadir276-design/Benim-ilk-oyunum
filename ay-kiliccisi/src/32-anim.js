// ===================== hero animation layer: gait detail, idle weight shift, turn banking, terrain foot IK =====================
// poseTarget() (55-player.js) gives the base joint angles per state. This file adds what makes the body read as a real,
// heavy person: pelvis yaw/roll and counter-rotation in the gait, toe-off / heel-strike on the feet, a stabilised head,
// leaning into turns and acceleration, contrapposto weight shifts + breathing at rest, and two-bone leg IK that puts each
// foot on the terrain under it (the pelvis drops so the downhill foot can reach, the foot turns to the slope).
const ANIM={ik:1,tune:{bank:.075,bankMax:.22,acc:.035,accMax:.16,toe:.42,heel:.16,clear:.14,pY:.11,pZ:.045}};
function animState(){return P.anim||(P.anim={yaw:P.yaw,yr:0,spd:0,acc:0,ikW:0,off:[0,0],drop:0,glance:0,glT:4,err:[0,0]})}
const gBump=(ph,c,w)=>{const d=angd(ph,c);return Math.exp(-d*d/w)};
// gait extras for the base run() pose; mv = 0..1 speed, s/c = sin/cos of the step phase
function gaitDetail(q,mv,sprint){const A=animState(),T=ANIM.tune,ph=P.ph,s=Math.sin(ph),c=Math.cos(ph),k=sprint?1.35:1;
 // pelvis turns with the forward leg and rolls down on the swing side; spine and thighs counter it
 q.pY=-s*T.pY*mv*k;q.pZ=c*T.pZ*mv;q.spY-=q.pY*.85;q.spZ-=q.pZ*1.2;q.LthZ-=q.pZ;q.RthZ-=q.pZ;
 // feet: push off with the toes just before the swing, lift the toes mid-swing, heel first at contact
 const tL=gBump(ph,1.5*PI-.25,.22),tR=gBump(ph,.5*PI-.25,.22),sL=gBump(ph,0,.5),sR=gBump(ph,PI,.5),hL=gBump(ph,.5*PI+.1,.12),hR=gBump(ph,1.5*PI+.1,.12);
 q.LfX=(T.toe*tL-T.clear*sL-T.heel*hL)*mv*k;q.RfX=(T.toe*tR-T.clear*sR-T.heel*hR)*mv*k;
 // elbows pump a little with the arm swing, more when sprinting
 q.Lel+=Math.max(0,s)*.18*mv*k;q.Rel+=Math.max(0,-s)*.12*mv*k;
 // lean into turns and into acceleration
 q.spZ+=cl(-A.yr*T.bank*mv,-T.bankMax,T.bankMax);q.pZ+=cl(-A.yr*T.bank*.35*mv,-.08,.08);q.spX+=cl(A.acc*T.acc,-T.accMax*.6,T.accMax);
 headSteady(q,.75)}
// keep the eyes level and looking ahead: undo most of the torso's yaw/pitch at the neck/head
function headSteady(q,w){q.hdY-=(q.pY+q.spY+q.chY)*w;q.hdX-=(q.spX+q.chX+q.pel*.6)*w*.7}
// standing still: slow contrapposto weight shift, breathing, an occasional glance around
function idleDetail(q,t){const A=animState(),sh=Math.sin(t*.37)*.8+Math.sin(t*.13+1)*.2,b=Math.sin(t*1.6);
 const pz=sh*.032,hx=sh*.022;q.pZ=pz;q.hipX=hx;q.LthZ+=-pz-hx;q.RthZ+=-pz-hx;q.Lkn+=Math.max(0,-sh)*.16;q.Rkn+=Math.max(0,sh)*.16;q.spZ-=pz*1.4;
 q.chX+=b*.018;q.spX+=b*.008;q.LaZ-=b*.012;q.RaZ-=b*.012;
 A.glT-=GT.dt;if(A.glT<0){A.glance=(Math.random()<.5?-1:1)*(.35+Math.random()*.3);A.glT=5+Math.random()*6}
 if(A.glT<4.2)A.glance*=Math.max(0,1-GT.dt*1.5);q.hdY+=A.glance;q.chY+=A.glance*.25}
// per-frame motion measures used by the lean terms (yaw rate, forward acceleration)
function animMeasure(dt){const A=animState();if(dt<=0)return;const yr=angd(P.yaw,A.yaw)/dt;A.yaw=P.yaw;A.yr+=(cl(yr,-8,8)-A.yr)*Math.min(1,dt*8);
 const a=(P.spd-A.spd)/dt;A.spd=P.spd;A.acc+=(cl(a,-12,12)-A.acc)*Math.min(1,dt*6)}
// two-bone IK that keeps the current twist: rotate the upper bone, then the lower, by the smallest turn
function limbIK(U,Lo,E,T,pole){const S=SK.GP[U],K=SK.GP[Lo],F=SK.GP[E],L1=Math.hypot(...vsub(K,S)),L2=Math.hypot(...vsub(F,K));
 const st=vsub(T,S),d=cl(Math.hypot(...st),.05,L1+L2-.001),u=vnorm(st),pv=vsub(pole,vmul(u,vdot(pole,u))),v=vnorm(Math.hypot(...pv)>1e-4?pv:[0,0,1]);
 const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),Kn=vadd(S,vadd(vmul(u,L1*ca),vmul(v,L1*sa)));
 const G1=r3m(fromTo(vnorm(vsub(K,S)),vnorm(vsub(Kn,S))),SK.GR[U]);SK.R[U]=r3m(r3t(SK.GR[SK.par[U]]),G1);skUpdate();
 const K2=SK.GP[Lo],F2=SK.GP[E],G2=r3m(fromTo(vnorm(vsub(F2,K2)),vnorm(vsub(vadd(S,vmul(u,d)),K2))),SK.GR[Lo]);SK.R[Lo]=r3m(r3t(SK.GR[U]),G2);skUpdate()}
const IK_ST={move:1,land:1,block:1,parry:1,attack:1,charge:1,heavy:1,exec:1,shoot:1,drink:1,hurt:1,gbreak:1,runatk:1,assn:1,skill:1};
// terrain foot IK, run after applyPose(): feet onto the ground under them, pelvis lowered for the downhill foot
function footIK(dt){const A=animState(),H=HB,B=PLD.bones;
 const ok=ANIM.ik&&IK_ST[P.st]&&!P.air&&P.alive&&P.rag.ang<.03&&!(P.st==='skill'&&P.air);
 A.ikW+=((ok?1:0)-A.ikW)*Math.min(1,(dt||0)*10);if(!dt&&ok)A.ikW=1;const w=A.ikW;
 const M=mtrs([P.x,P.y,P.z],[0,P.yaw,0]),ex=[M[0],M[1],M[2]],ez=[M[8],M[9],M[10]],sides=['left','right'],ft=[],ka=Math.min(1,(dt||1)*30);
 for(let i=0;i<2;i++){const F=H[sides[i]+'Foot'],a=SK.GP[F],wa=mpt(M,vmul(a,PSC)),lift=Math.max(0,a[1]-B[F].r[1]);
  const g=w>.01?cl(hAt(wa[0],wa[2])-P.y,-.45,.45):0;A.off[i]+=(g-A.off[i])*ka;ft.push({F,wa,lift})}
 if(w<.01){A.drop=0;A.err=[0,0];return}
 const drop=Math.min(0,A.off[0]+ft[0].lift*.8,A.off[1]+ft[1].lift*.8);A.drop+=(drop-A.drop)*Math.min(1,(dt||1)*12);
 SK.root=[SK.root[0],SK.root[1]+A.drop*w,SK.root[2]];skUpdate();
 for(let i=0;i<2;i++){const s=sides[i],U=H[s+'UpperLeg'],Lo=H[s+'LowerLeg'],F=ft[i].F,Gf=SK.GR[F].slice();
  const T=vadd(SK.GP[F],[0,(A.off[i]-A.drop)*w,0]),mid=vmul(vadd(SK.GP[U],SK.GP[F]),.5),pole=vadd(vmul(vsub(SK.GP[Lo],mid),4),[0,0,.12]);
  limbIK(U,Lo,F,T,pole);
  // turn the foot to the slope (less while it swings through the air)
  const wa=ft[i].wa,e=.18,hx=(hAt(wa[0]+ex[0]*e,wa[2]+ex[2]*e)-hAt(wa[0]-ex[0]*e,wa[2]-ex[2]*e))/(2*e),hz=(hAt(wa[0]+ez[0]*e,wa[2]+ez[2]*e)-hAt(wa[0]-ez[0]*e,wa[2]-ez[2]*e))/(2*e);
  const aw=w*(1-sst(.03,.14,ft[i].lift)),n=vnorm([-cl(hx,-1,1)*aw,1,-cl(hz,-1,1)*aw]),Gn=r3m(fromTo([0,1,0],n),Gf);SK.R[F]=r3m(r3t(SK.GR[Lo]),Gn);skUpdate();
  const p=mpt(M,vmul(SK.GP[F],PSC));A.err[i]=p[1]-B[F].r[1]-hAt(p[0],p[2])}}
