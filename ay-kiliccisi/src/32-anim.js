// ===================== hero animation layer: gait blending, body dynamics, terrain foot IK =====================
// Sits between poseTarget() (55-player.js) and applyPose() (30-player-model.js).
//  * heroGait(): walk → jog → sprint blended by speed. Walk has heel strike, loading-response knee bend,
//    toe-off push, pelvis twist and hip drop; sprint has high knee drive, long arm pump and forward lean.
//  * heroIdle(): breathing (chest + shoulders), slow weight shift onto one leg, small head drift.
//  * animPost(): lean into acceleration, bank into turns, settle after landing.
//  * footIK(): each foot is planted on the terrain under it; the pelvis drops to the lower foot and the
//    higher leg bends (two-bone IK), feet tilt with the slope. Only while grounded and upright.
const ANIM={use:0,spd:0,acc:0,yaw:null,turn:0,bank:0,lean:0,gL:0,gR:0,pitch:0,roll:0,ikW:0,drop:0};
Object.assign(POSE0,{pelY:0,pelZ:0,swX:0,LftX:0,RftX:0});
const ANIM_GROUND={move:1,land:1,attack:1,charge:1,heavy:1,block:1,parry:1,gbreak:1,exec:1,assn:1,shoot:1,drink:1,hurt:1,runatk:.6,skill:1};

// s=sin(phase), c=cos(phase); left leg is forward at s=1 (heel strike), swings while c>0.
function heroGait(q,mv,sprint,ph){const s=Math.sin(ph),c=Math.cos(ph),run=sprint?1:sst(.55,.95,mv),walk=1-run,sw=sprint?1:0;
 const A=lp(.38,.5,run)*mv+sw*.4*mv,B=lp(.7,.95,run)*mv+sw*.6*mv;
 // hips: swing knee bends (more when running), stance knee takes the load just after heel strike
 const load=(a,b)=>Math.max(0,a)*Math.max(0,-b)*2;
 q.LthX=-s*A;q.RthX=s*A;
 q.Lkn=.1+Math.max(0,c)*B+load(s,c)*lp(.2,.32,run);q.Rkn=.1+Math.max(0,-c)*B+load(-s,-c)*lp(.2,.32,run);
 if(sw){q.LthX-=Math.max(0,c)*.35*mv;q.RthX-=Math.max(0,-c)*.35*mv}// knee drive
 // ankles: heel strike (toe up) on contact, push-off (toe down) at the end of stance
 const heel=(a)=>Math.pow(Math.max(0,a),6),push=(a,b)=>Math.max(0,-a)*Math.max(0,-b)*2;
 q.LftX=(-heel(s)*.3*walk+push(s,c)*lp(.35,.55,run))*mv;q.RftX=(-heel(-s)*.3*walk+push(-s,-c)*lp(.35,.55,run))*mv;
 // pelvis: twists with the forward leg, drops on the swing side; weight moves over the stance foot
 q.pelY=s*lp(.12,.07,run)*mv;q.pelZ=c*lp(.05,.03,run)*mv;q.swX=-c*lp(.022,.01,run)*mv;
 // upper body counter-rotates; arms swing opposite to the legs (bent and pumping when running)
 q.chY=-s*lp(.1,.16,run)*mv;q.spY=-s*.05*mv;
 q.LaZ=lp(1.25,1.12,run);q.LaX=s*A*lp(.6,.9,run);q.Lel=lp(.3,.95,run)+sw*.25+Math.max(0,s)*.25*run;
 q.RaX=-.3-s*A*lp(.35,.5,run);q.Rel=lp(.55,.8,run)+sw*.1;
 q.spX=lp(.04,.1,run)+sw*.16;q.pel=lp(.02,.06,run)+sw*.06;q.hdX=-q.spX*.5;
 // vertical bob: walking vaults over the stance leg (high at mid-stance), running is low at mid-stance
 q.hipY=walk*(Math.abs(s)*-.02*mv)+run*(-Math.abs(c)*lp(.025,.04,sw)*mv)}

function heroIdle(q,t){const br=Math.sin(t*1.7),sh=sst(-.4,.4,Math.sin(t*.23));// breathing + slow weight shift (left ↔ right)
 q.chX=br*.025;q.hdX=-br*.012+Math.sin(t*.37)*.03;q.hdY=Math.sin(t*.5)*.14;
 q.LaZ=1.22-br*.03;q.RaZ=1.12-br*.025;q.LaX=.05+br*.02;
 const k=.16;q.swX=lp(.025,-.025,sh);q.pelZ=lp(-.035,.035,sh);q.Lkn=.04+k*sh;q.Rkn=.04+k*(1-sh);q.LthX=-.06*sh;q.RthX=-.06*(1-sh);q.spZ=lp(.02,-.02,sh)}

// body dynamics added on top of the state pose (called at the end of poseTarget, before smoothing)
function animPost(q){const dt=GT.dt;if(dt<=0)return;
 const spd=P.st==='move'?P.spd:0,acc=(spd-ANIM.spd)/dt;ANIM.spd=lp(ANIM.spd,spd,Math.min(1,dt*10));ANIM.acc=lp(ANIM.acc,cl(acc,-25,25),Math.min(1,dt*6));
 if(ANIM.yaw===null)ANIM.yaw=P.yaw;const tr=angd(P.yaw,ANIM.yaw)/dt;ANIM.yaw=P.yaw;ANIM.turn=lp(ANIM.turn,cl(tr,-12,12),Math.min(1,dt*8));
 if(P.st==='move'&&!P.crouch){
  // forward lean while speeding up, lean back while braking; bank into turns (yaw+ turns toward +x = model left)
  ANIM.lean=lp(ANIM.lean,cl(ANIM.acc*.018,-.18,.2),Math.min(1,dt*8));ANIM.bank=lp(ANIM.bank,cl(-ANIM.spd*ANIM.turn*.02,-.22,.22),Math.min(1,dt*8));
  q.spX+=ANIM.lean;q.pel+=ANIM.lean*.4;q.spZ+=ANIM.bank*.7;q.pelZ+=ANIM.bank*.3;q.hdX-=ANIM.lean*.5;q.hdY+=cl(ANIM.turn*.05,-.35,.35)}
 else{ANIM.lean*=Math.max(0,1-dt*8);ANIM.bank*=Math.max(0,1-dt*8)}
 // foot planting: ground height under each foot relative to the root (feet positions from the last frame)
 const w=(ANIM_GROUND[P.st]||0)*(P.air||P.rag.ang>.05||P.y-hAt(P.x,P.z)>.05||(P.st==='skill'&&P.air)?0:1);
 ANIM.ikW=lp(ANIM.ikW,w,Math.min(1,dt*10));
 if(ANIM.ikW>.01){
  // slope under the hero in model space (pitch: uphill ahead, roll: uphill on the left)
  const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),e=.35,h0=hAt(P.x,P.z),pf=Math.atan2(hAt(P.x+fx*e,P.z+fz*e)-h0,e),pl=Math.atan2(hAt(P.x+fz*e,P.z-fx*e)-h0,e);
  ANIM.pitch=lp(ANIM.pitch,cl(pf,-.5,.5),Math.min(1,dt*10));ANIM.roll=lp(ANIM.roll,cl(pl,-.5,.5),Math.min(1,dt*10))}
 ANIM.use=1}

// two-bone leg IK (model space): hip→knee→ankle reaches T, knee bends toward `pole`
function legIK(side,T,pole,footG){const H=HB,U=H[side+'UpperLeg'],Lo=H[side+'LowerLeg'],Ft=H[side+'Foot'],B=PLD.bones;
 const S=SK.GP[U],L1=Math.hypot(...vsub(B[Lo].r,B[U].r)),L2=Math.hypot(...vsub(B[Ft].r,B[Lo].r));
 const st=vsub(T,S),d=cl(Math.hypot(...st),.05,L1+L2-.002),u=vnorm(st),pv=vsub(pole,vmul(u,vdot(pole,u))),v=vnorm(Math.hypot(...pv)>1e-4?pv:[0,0,1]);
 const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),E=vadd(S,vadd(vmul(u,L1*ca),vmul(v,L1*sa)));
 // keep the thigh's current twist: rotate its present direction onto the new one
 const Gu0=SK.GR[U],Gu=r3m(fromTo(vnorm(vsub(SK.GP[Lo],S)),vnorm(vsub(E,S))),Gu0);
 const Gl0=r3m(Gu,r3t(Gu0)),Gl1=r3m(Gl0,SK.GR[Lo]),dir0=vnorm(r3v(Gl1,vsub(B[Ft].r,B[Lo].r)));
 const Gl=r3m(fromTo(dir0,vnorm(vsub(vadd(S,vmul(u,d)),E))),Gl1);
 SK.R[U]=r3m(r3t(SK.GR[SK.par[U]]),Gu);SK.R[Lo]=r3m(r3t(Gu),Gl);SK.R[Ft]=r3m(r3t(Gl),footG)}

// applied inside applyPose after the first skUpdate (only on frames that went through animPost)
function footIK(q){if(!ANIM.use)return;ANIM.use=0;const w=ANIM.ikW;if(w<.01)return;const H=HB;
 // ground under each foot where the pose puts it this frame (relative to the root, model units)
 const M=mtrs([P.x,P.y,P.z],[0,P.yaw,0]);for(let k=0;k<12;k++)M[k]*=PSC;
 const g=(b)=>{const p=mpt(M,SK.GP[b]);return cl(hAt(p[0],p[2])-P.y,-.45,.45)/PSC};ANIM.gL=g(H.leftFoot);ANIM.gR=g(H.rightFoot);
 const gL=ANIM.gL*w,gR=ANIM.gR*w,drop=Math.min(0,Math.min(gL,gR));ANIM.drop=drop;
 // slope tilt for the feet (model space), applied on top of the flat-foot orientation
 const tilt=r3m(rX(-ANIM.pitch*w*.8),rZ(-ANIM.roll*w*.8));
 if(drop<-.002){SK.root=vadd(SK.root,[0,drop,0]);skUpdate()}
 for(const[side,g]of[['left',gL],['right',gR]]){const F=H[side+'Foot'];
  // never below the ground under this foot: rest ankle height + ground offset (also keeps the stance foot planted
  // while the pelvis bobs down in the gait — the knee bends instead of the foot sinking)
  const floor=PLD.bones[F].r[1]+g,up=Math.min(.5,floor-SK.GP[F][1]);
  const footG=r3m(tilt,SK.GR[F]);
  if(up>.002)legIK(side,vadd(SK.GP[F],[0,up,0]),[side==='left'?.15:-.15,0,1],footG);else SK.R[F]=r3m(r3t(SK.GR[SK.par[F]]),footG)}
 skUpdate()}
