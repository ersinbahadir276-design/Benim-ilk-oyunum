// ===================== giant forest spiders (feature 4): hunting spiders in the Kara Orman =====================
// Model: tools/sculpt/models/spider.mjs, one skinned mesh on 20 bones: body, abd, fangL, fangR, fem0..7, tib0..7.
// SPID.ABD/FANG/HIP/KNEE/FOOT must match SPIDER_RIG in spider.mjs (bind pose = resting stance, all rotations zero).
// Nests of 3 in the dense forest (zone 'dense', x < -430). Behaviour:
//   IDLE / WANDER near the nest -> ALERT (faces the noise, front legs half raised) -> CHASE (fast skitter; when the bite
//   is on cooldown it circles Kael at ~4 m instead of standing in front of him) -> WINDUP (the tell: rears up, front legs
//   lifted, fangs spread; red "!" mark; blocking from the moment it is fully reared = parry) -> LUNGE (a short leap, bite
//   on the way: damage + poison) -> RETREAT (hit and run: skitters back a few metres facing Kael) -> CHASE ...
//   A parried spider is thrown back and flails (STAGGER, open to a counter). Poison: 2.5 HP/s for 5 s; drinking a flask
//   cures it. A dead spider flips onto its back and curls its legs; it respawns at its nest after 3 minutes, out of sight.
// Legs: procedural stepping. Each foot is pinned in the world while planted. A foot steps when it is further than R from
// its home spot (rest foot position + velocity lead); the eight legs move as two alternating tetrapods (L1 R2 L3 R4 /
// R1 L2 R3 L4): a group may only lift while the other one is fully planted, so the body is always on four feet. A step is
// an eased arc to the moving home spot. Each leg is then solved with an analytic two-bone IK (femur + tibia, knee up) to
// its foot; the body height, pitch and roll follow the ground under the planted feet.
const SPID={on:1,nests:4,per:3,H:.5,ABD:[0,.04,-.16],FANG:[[.055,-.03,.235],[-.055,-.03,.235]],
 HIP:[[.081,-.02,.2035],[.1415,-.02,.1235],[.1525,-.02,.0179],[.1103,-.02,-.0765],[-.081,-.02,.2035],[-.1415,-.02,.1235],[-.1525,-.02,.0179],[-.1103,-.02,-.0765]],
 KNEE:[[.2182,.28,.5225],[.416,.28,.2302],[.4162,.28,-.0992],[.269,.28,-.3802],[-.2182,.28,.5225],[-.416,.28,.2302],[-.4162,.28,-.0992],[-.269,.28,-.3802]],
 FOOT:[[.4078,-.5,.9631],[.7952,-.5,.3776],[.7803,-.5,-.261],[.4883,-.5,-.7997],[-.4078,-.5,.9631],[-.7952,-.5,.3776],[-.7803,-.5,-.261],[-.4883,-.5,-.7997]],
 hp:85,walkV:.9,runV:5.6,closeV:3,circV:3.4,circR:4.2,range:16,dist:120,leash:55,
 step:{r:.26,rRun:.5,lead:.12,leadRun:.07,dur:.2,durRun:.085,lift:.13,liftRun:.18},
 bite:{r:3.4,windup:.55,parry:.32,lunge:.32,v:8.5,reach:1.35,dmg:13,guard:38},retreatT:.7,retreatV:4.2,
 poison:2.5,poisonT:5,maxP:.45,maxR:.4,respawn:180,lock:1};
const SP_HOSTILE={chase:1,windup:1,lunge:1,retreat:1,stagger:1,hurt:1};
const SPGRP=[0,1,0,1,1,0,1,0];// tetrapod groups: 0 = L1 R2 L3 R4, 1 = R1 L2 R3 L4
const SPIDERS=[];let SPM=null;
function spDef(){const{ABD,FANG,HIP,KNEE}=SPID;return[{p:-1,o:[0,0,0]},{p:0,o:ABD},{p:0,o:FANG[0]},{p:0,o:FANG[1]},...HIP.map(h=>({p:0,o:h})),
 ...KNEE.map((k,l)=>({p:4+l,o:[k[0]-HIP[l][0],k[1]-HIP[l][1],k[2]-HIP[l][2]]}))]}
// small 3-vector / 3x3 helpers (row-major, like r3m/r3v)
const spN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},spX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const spT=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
const spFrame=(d,n)=>{const c=spX(d,n);return[d[0],n[0],c[0],d[1],n[1],c[1],d[2],n[2],c[2]]};
// rest leg frames (femur / tibia direction + leg-plane normal) and lengths, once
function spRest(){if(SPID.F0)return;SPID.F0=[];SPID.G0=[];SPID.la=[];SPID.lb=[];
 for(let l=0;l<8;l++){const h=SPID.HIP[l],k=SPID.KNEE[l],f=SPID.FOOT[l],a=[k[0]-h[0],k[1]-h[1],k[2]-h[2]],b=[f[0]-k[0],f[1]-k[1],f[2]-k[2]],an=spN(a),bn=spN(b),n=spN(spX(an,bn));
  SPID.F0[l]=spFrame(an,n);SPID.G0[l]=spFrame(bn,n);SPID.la[l]=Math.hypot(...a);SPID.lb[l]=Math.hypot(...b)}}
function spSpot(R){for(let t=0;t<800;t++){const x=-470-R()*(WS-560),z=(R()*2-1)*(WS-120);if(zoneAt(x,z)!=='dense'||depthAt(x,z)>.01)continue;
  if(Math.abs(hAt(x+4,z)-hAt(x-4,z))>1.6||Math.abs(hAt(x,z+4)-hAt(x,z-4))>1.6)continue;return[x,z]}return[-600,0]}
function mkSpider(x,z,nest){const p=collide(x,z,.6);x=p[0];z=p[1];
 const s={x,z,y:hAt(x,z),yaw:rnd()*6.28,hx:x,hz:z,st:'idle',t:rr(0,3),dur:rr(3,8),hp:SPID.hp,max:SPID.hp,spd:0,aware:0,ls:[x,z],unseen:9,group:'nest'+nest,rad:.55,sc:rr(1.05,1.3),eye:.45,
  flash:0,kx:0,kz:0,dead:0,deadT:0,R:null,cd:rr(.4,1.2),side:rnd()<.5?1:-1,openAt:-9,hitDone:false,spider:1,id:SPIDERS.length,legs:null,pitch:0,roll:0,by:null,rear:0,fang:0,vx:0,vz:0,hop:0,flip:0,rel:0,lastG:1};
 s.hostile=()=>!!SP_HOSTILE[s.st];s.open=()=>s.st==='stagger';
 s.hurt=(dmg,dx,dz,kind)=>{if(s.dead)return false;s.hp-=dmg;s.flash=1;s.aware=1;s.ls=[P.x,P.z];
  if(s.hp<=0){s.hp=0;s.dead=1;s.st='dead';s.t=0;s.deadT=0;spChitter(s,1.4);return true}
  spReact(s,dmg,dx,dz,kind);s.kx=dx*2.5;s.kz=dz*2.5;if(s.st!=='stagger'&&s.st!=='lunge'){s.st='hurt';s.t=0}alertGroup(s,P,22,SPIDERS);return false};
 s.onParried=()=>{s.st='stagger';s.t=0;s.flash=1;s.hop=0;s.kx=-Math.sin(s.yaw)*4.5;s.kz=-Math.cos(s.yaw)*4.5};
 s.calmDown=()=>{if(!s.dead){s.aware=0;if(s.hostile()){s.st='return';s.t=0}}};
 s.onKilled=()=>{SYS.spKills=(SYS.spKills||0)+1;addXP(55,P);note('[Sistem] Dev örümcek öldürüldü · +55 XP');save(P)};
 s.onAlerted=()=>{if(!s.hostile()&&!s.dead){s.st='alert';s.t=0}};
 SPIDERS.push(s);return s}
function spiderInit(){if(!SPID.on||!MODEL.spider)return;spRest();const def=spDef();SPM={def,geo:sculptGeo('spider'),binv:bindInv(def,null)};const R=mkRng(919);
 for(let n=0;n<SPID.nests;n++){const[nx,nz]=spSpot(R);for(let i=0;i<SPID.per;i++){const a=R()*6.283,r=2+R()*6;mkSpider(nx+Math.cos(a)*r,nz+Math.sin(a)*r,n)}}
 for(const s of SPIDERS){s.R=rigObj(SPM,{out:.008,cull:SPID.dist+10,outCol:[.05,.04,.03]});rigHide(s.R)}}
function spRevive(s){Object.assign(s,{rx:null,hfA:0,hfT:9,dead:0,hp:s.max,x:s.hx,z:s.hz,st:'idle',t:0,aware:0,deadT:0,legs:null,flip:0,rear:0,fang:0,hop:0,by:null,pitch:0,roll:0,kx:0,kz:0,_yw:undefined,wy:0});s.y=hAt(s.x,s.z)}
function spChitter(s,v=1){if(typeof sfx==='undefined'||!sfx.tone)return;const k=Math.hypot(s.x-P.x,s.z-P.z);if(k>45)return;const a=v*(1-k/50)*.12;sfx.tone(.07,2300,1200,a,'square');setTimeout(()=>sfx.tone(.06,2000,1100,a*.8,'square'),70)}
// direct move (no yaw coupling, so a spider can side-step and back off while it faces Kael); returns the distance left
function spMove(s,tx,tz,v,dt){const dx=tx-s.x,dz=tz-s.z,d=Math.hypot(dx,dz);if(d<.05)return d;const k=Math.min(v*dt,d)/d,p=collide(s.x+dx*k,s.z+dz*k,s.rad);
 if(depthAt(p[0],p[1])>.15)return d;s.x=p[0];s.z=p[1];return d}
function spPoison(sec){const was=P.poisonT>0;P.poisonT=Math.max(P.poisonT||0,sec);if(!was)note('[!] Zehirlendin! Canın birkaç saniye eriyecek. İksir zehri keser.','red')}
function spPoisonTick(dt){if(!(P.poisonT>0))return;if(!P.alive){P.poisonT=0;return}
 if(P.st==='drink'){P.poisonT=0;note('[Sistem] İksir zehri temizledi.');return}
 P.poisonT-=dt;P.hp-=SPID.poison*dt;P._pzT=(P._pzT||0)+dt;if(P._pzT>=1){P._pzT=0;floatText(P.x,P.y+1.7,P.z,'-'+SPID.poison+' zehir','red')}
 if(P.hp<=0){P.poisonT=0;die()}}
function updateSpider(s,dt){s.t+=dt;s.flash=Math.max(0,s.flash-dt*6);s.cd-=dt;s.spitCd=(s.spitCd===undefined?rr(1.5,3.5):s.spitCd)-dt;const d=Math.hypot(P.x-s.x,P.z-s.z),px=s.x,pz=s.z;
 if(Math.abs(s.kx)+Math.abs(s.kz)>.05){const p=collide(s.x+s.kx*dt,s.z+s.kz*dt,s.rad);s.x=p[0];s.z=p[1];const k=Math.exp(-dt*6);s.kx*=k;s.kz*=k}
 let rearT=0,fangT=.08+.06*Math.sin(s.t*2.3+s.id),hopT=0;
 if(s.dead){s.deadT+=dt;s.spd=0;if(s.deadT>SPID.respawn&&d>110)spRevive(s);else{s.y=hAt(s.x,s.z);s.flip=Math.min(1,s.flip+dt*1.8);s.vx=s.vz=0;spLegs(s,dt);spBody(s,dt);return}}
 const sees=senseTick(s,P,dt,SPID.range,.9),B=SPID.bite;
 if(!s.hostile()){if(fillAware(s,P,sees,dt,SPID.range)){sfx.hiss();spChitter(s);if(!spiderInit.warned||GT.clock-spiderInit.warned>45){spiderInit.warned=GT.clock;note('[!] Dev bir örümcek seni fark etti!','red')}alertGroup(s,P,22,SPIDERS)}
  if(s.aware>=1&&s.st!=='return'){s.st='chase';s.t=0}}
 else if(sees||d<4&&P.alive){s.ls=[P.x,P.z];s.unseen=0}else s.unseen=(s.unseen||0)+dt;
 const home=Math.hypot(s.x-s.hx,s.z-s.hz);
 switch(s.st){
 case'idle':if(s.aware>.3){s.st='alert';s.t=0}else if(s.t>s.dur){s.st='wander';s.t=0;const a=rnd()*6.28,r=rr(1.5,7);s.tx=s.hx+Math.cos(a)*r;s.tz=s.hz+Math.sin(a)*r}break;
 case'wander':agentFace(s,s.tx,s.tz,dt,2.5);if(Math.abs(angd(Math.atan2(s.tx-s.x,s.tz-s.z),s.yaw))<.8&&spMove(s,s.tx,s.tz,SPID.walkV,dt)<.4||s.t>14){s.st='idle';s.t=0;s.dur=rr(3,9)}if(s.aware>.3){s.st='alert';s.t=0}break;
 case'alert':rearT=.22;agentFace(s,s.ls[0],s.ls[1],dt,3);if(s.aware>=1){s.st='chase';s.t=0}else if(s.t>5&&s.aware<.3){s.st='idle';s.t=0;s.dur=rr(2,5)}break;
 case'return':agentFace(s,s.hx,s.hz,dt,4);if(spMove(s,s.hx,s.hz,2.8,dt)<1.5||s.t>30){s.st='idle';s.t=0;s.aware=0;s.dur=rr(3,8)}break;
 case'chase':{if(!P.alive||home>SPID.leash||s.unseen>6){s.st='return';s.t=0;s.aware=0;break}
  const tx=s.unseen<1?P.x:s.ls[0],tz=s.unseen<1?P.z:s.ls[1];
  if(d<B.r&&s.cd<=0&&P.st!=='down'&&P.st!=='dead'&&s.unseen<1){s.st='windup';s.t=0;s.hitDone=false;spChitter(s,1.2);break}
  if(typeof spSpitWants!=='undefined'&&d>B.r+2&&spSpitWants(s,d,sees)&&rnd()<dt*1.3){spSpitStart(s);break}
  if(s.cd>0&&d<7){// circle at circR while the bite is on cooldown: a tangent point on the ring, facing Kael
   const a=Math.atan2(s.x-P.x,s.z-P.z)+s.side*.75,cx=P.x+Math.sin(a)*SPID.circR,cz=P.z+Math.cos(a)*SPID.circR;spMove(s,cx,cz,SPID.circV,dt);agentFace(s,P.x,P.z,dt,7)}
  else{agentFace(s,tx,tz,dt,6);if(d>1.6)spMove(s,tx,tz,d>6?SPID.runV:SPID.closeV,dt)}
  break}
 case'windup':{// the tell: rears up, front legs high, fangs spread; fully reared from B.parry on
  agentFace(s,P.x,P.z,dt,6);rearT=sst(0,.4,s.t);fangT=sst(.1,.45,s.t);
  if(s.t>=B.parry&&s.openAt<GT.clock-1)s.openAt=GT.clock;if(s.t>=B.windup){s.st='lunge';s.t=0;s.hitDone=false;if(sfx.snap)sfx.snap()}break}
 case'lunge':{const u=s.t/B.lunge,fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),p=collide(s.x+fx*B.v*(1-u*.6)*dt,s.z+fz*B.v*(1-u*.6)*dt,s.rad);
  if(depthAt(p[0],p[1])<.15){s.x=p[0];s.z=p[1]}hopT=Math.sin(PI*Math.min(1,u))*.32;rearT=.6*(1-u);fangT=u<.45?1:lp(1,0,sst(.45,.7,u));
  if(!s.hitDone&&u>=.45){s.hitDone=true;const hx=s.x+fx*.95*s.sc,hz=s.z+fz*.95*s.sc;
   if(Math.hypot(P.x-hx,P.z-hz)<B.reach&&P.y<s.y+1.9){const r=hitPlayer({src:s,dmg:B.dmg,guard:B.guard,dir:[fx,fz],knock:'flinch',power:.8,parryFrom:s.openAt,name:'Dev örümcek'});if(r==='hit'&&P.alive)spPoison(SPID.poisonT)}}
  if(u>=1&&s.st==='lunge'){s.st='retreat';s.t=0}break}
 case'retreat':{const ax=s.x-P.x,az=s.z-P.z,k=Math.hypot(ax,az)||1;spMove(s,s.x+ax/k*2,s.z+az/k*2,SPID.retreatV*(1-s.t/SPID.retreatT*.5),dt);agentFace(s,P.x,P.z,dt,6);
  if(s.t>SPID.retreatT){s.st='chase';s.t=0;s.cd=rr(1.4,2.4);if(rnd()<.4)s.side=-s.side}break}
 case'spit':rearT=.34*sst(0,.3,s.t)*(s.t<SPW.windup+.1?1:.4);fangT=.55;spSpitUpdate(s,dt);break;
 case'stagger':rearT=-.15;fangT=.6+.4*Math.sin(s.t*20);if(s.t>1.7){s.st='chase';s.t=0;s.cd=rr(.8,1.4)}break;
 case'hurt':fangT=SPRX.on?SPRX.fang:fangT;if(SPRX.on&&s.t>SPRX.turnDelay)agentFace(s,s.x-s.hdx*4,s.z-s.hdz*4,dt,SPRX.turn);if(s.t>.32){if(rnd()<.35){s.st='retreat';s.t=0}else{s.st='chase';s.t=0}}break}
 if(home>SPID.leash+10&&!s.hostile()&&s.st!=='return'){s.st='return';s.t=0}
 s.y=hAt(s.x,s.z);
 // smoothed velocity (feeds the step lead) and pose channels
 const k=Math.min(1,dt*10),ivx=(s.x-px)/Math.max(dt,1e-4),ivz=(s.z-pz)/Math.max(dt,1e-4);s.vx+=(ivx-s.vx)*k;s.vz+=(ivz-s.vz)*k;s.spd=Math.hypot(s.vx,s.vz);
 spReactTick(s,dt);
 s.rear+=(rearT-s.rear)*Math.min(1,dt*(s.st==='windup'?9:6));s.fang+=(fangT-s.fang)*Math.min(1,dt*14);s.hop=s.st==='lunge'?hopT:s.hop*Math.exp(-dt*12);
 spLegs(s,dt);spBody(s,dt)}
// home spot of foot l (world): rest foot under the moving body + velocity lead
function spHome(s,l,lead){const F=SPID.FOOT[l],c=Math.cos(s.yaw),sn=Math.sin(s.yaw),sc=s.sc,x=s.x+(F[0]*c+F[2]*sn)*sc+s.vx*lead,z=s.z+(-F[0]*sn+F[2]*c)*sc+s.vz*lead;return[x,hAt(x,z),z]}
function spLegs(s,dt){const S=SPID.step,sc=s.sc;
 // turning counts as foot speed too (the outer feet travel ~1 m per radian): yaw rate, smoothed
 const wy=s._yw===undefined?0:angd(s.yaw,s._yw)/Math.max(dt,1e-4);s._yw=s.yaw;s.wy=(s.wy||0)+(wy-(s.wy||0))*Math.min(1,dt*10);
 const eff=s.spd+Math.abs(s.wy)*.95*sc,run=cl((eff-1)/3.5,0,1);
 if(!s.legs){s.legs=[];for(let l=0;l<8;l++)s.legs.push({p:spHome(s,l,0),s0:null,s1:null,u:1,sw:0,dur:.2})}
 const lead=lp(S.lead,S.leadRun,run)*(1+s.spd*.04),R=lp(S.r,S.rRun,run)*sc,dur=lp(S.dur,S.durRun,run),L=s.legs;
 const swing=[0,0];
 for(let l=0;l<8;l++){const q=L[l];if(!q.sw)continue;q.s1=spHome(s,l,lead);q.u+=dt/q.dur;
  if(q.u>=1){q.sw=0;q.u=1;q.p=[q.s1[0],hAt(q.s1[0],q.s1[2]),q.s1[2]]}else swing[SPGRP[l]]++}
 if(!SPID.lock){for(let l=0;l<8;l++){const h=spHome(s,l,0);L[l].p=h;L[l].sw=0}return}
 if(s.dead)return;
 // which group wants to step: largest home error; alternate on ties
 const err=L.map((q,l)=>{const h=spHome(s,l,lead);const e=Math.hypot(q.p[0]-h[0],q.p[2]-h[2]);if(e>2.5*sc){q.p=h;q.sw=0;return 0}return e});
 const gE=[0,0];for(let l=0;l<8;l++)if(!L[l].sw)gE[SPGRP[l]]=Math.max(gE[SPGRP[l]],err[l]);
 const still=eff<.08,thr=still?Math.min(R,.07*sc):R;
 let g=gE[0]>thr&&gE[1]>thr?1-s.lastG:gE[0]>thr?0:gE[1]>thr?1:-1;
 if(g>=0&&!swing[0]&&!swing[1]||g>=0&&swing[g]&&!swing[1-g]){
  let any=0;for(let l=0;l<8;l++){const q=L[l];if(SPGRP[l]!==g||q.sw||err[l]<thr*.35)continue;q.sw=1;q.u=0;q.dur=dur*(still?1.3:1);q.s0=q.p.slice();q.s1=spHome(s,l,lead);any=1;s.rel++}
  if(any)s.lastG=g}}
// world foot position for leg l (planted pin, or the swing arc)
function spFoot(s,l){const q=s.legs[l];if(!q.sw)return q.p;const S=SPID.step,run=cl((s.spd+Math.abs(s.wy||0)*.95*s.sc-1)/3.5,0,1),e=sst(0,1,q.u),a=q.s0,b=q.s1;
 return[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+Math.sin(PI*q.u)*lp(S.lift,S.liftRun,run)*s.sc,a[2]+(b[2]-a[2])*e]}
// body height / pitch / roll from the ground under the feet (smoothed)
function spBody(s,dt){if(!s.legs)return;const sc=s.sc;let yf=0,yb=0,yl=0,yr=0,ya=0;
 for(let l=0;l<8;l++){const p=spFoot(s,l),g=hAt(p[0],p[2]);ya+=g/8;if(l%4<2)yf+=g/4;else yb+=g/4;if(l<4)yl+=g/4;else yr+=g/4}
 const pT=-cl(Math.atan2(yf-yb,1.25*sc),-SPID.maxP,SPID.maxP),rT=cl(Math.atan2(yl-yr,1.45*sc),-SPID.maxR,SPID.maxR),k=Math.min(1,dt*10);
 const yT=Math.max(ya,s.y-.25*sc);if(s.by===null||Math.abs(s.by-yT)>2){s.by=yT;s.pitch=pT;s.roll=rT}else{s.by+=(yT-s.by)*k;s.pitch+=(pT-s.pitch)*k;s.roll+=(rT-s.roll)*k}}
// analytic two-bone leg solve in the body frame: hip -> knee (pole side) -> foot target t (local units)
function spLegIK(rot,l,t,pole){const h=SPID.HIP[l],a=SPID.la[l],b=SPID.lb[l];let v=[t[0]-h[0],t[1]-h[1],t[2]-h[2]];const d=Math.hypot(v[0],v[1],v[2])||1e-4,dc=cl(d,Math.abs(a-b)+.02,(a+b)*.995);
 const e1=[v[0]/d,v[1]/d,v[2]/d],p=pole||[0,1,0],pd=p[0]*e1[0]+p[1]*e1[1]+p[2]*e1[2];let e2=[p[0]-pd*e1[0],p[1]-pd*e1[1],p[2]-pd*e1[2]];if(Math.hypot(...e2)<1e-4)e2=[0,0,1];e2=spN(e2);
 const ca=cl((a*a+dc*dc-b*b)/(2*a*dc),-1,1),sa=Math.sqrt(1-ca*ca),kn=[h[0]+(e1[0]*ca+e2[0]*sa)*a,h[1]+(e1[1]*ca+e2[1]*sa)*a,h[2]+(e1[2]*ca+e2[2]*sa)*a];
 const ft=[h[0]+e1[0]*dc,h[1]+e1[1]*dc,h[2]+e1[2]*dc],fd=spN([kn[0]-h[0],kn[1]-h[1],kn[2]-h[2]]),td=spN([ft[0]-kn[0],ft[1]-kn[1],ft[2]-kn[2]]);let n=spX(fd,td);if(Math.hypot(...n)<1e-5)n=spX(e1,e2);n=spN(n);
 const Rf=r3m(spFrame(fd,n),spT(SPID.F0[l])),Rt=r3m(spFrame(td,n),spT(SPID.G0[l]));rot[4+l]=Rf;rot[12+l]=r3m(spT(Rf),Rt);return d/(a+b)}
// full pose: root position, root tilt (extra) and bone rotations
function spPose(s,time){const sc=s.sc,rot=[],rear=Math.max(0,s.rear),fl=sst(0,1,s.flip);
 const by=(s.by===null?s.y:s.by),bob=s.spd>.3?Math.abs(Math.sin(time*14+s.id))*.012*sc:Math.sin(time*1.6+s.id)*.004*sc;
 const rx=s.rx&&!s.dead?s.rx:null,y=by+(SPID.H*(1-fl*.62)+rear*.12+s.hop+(rx?rx.y:0))*sc+bob-(s.st==='stagger'?.05*sc:0);
 const extra=r3m(eul(s.pitch*(1-fl)-rear*.55+(s.rear<0?-s.rear*.4:0)+(rx?rx.p:0),0,s.roll*(1-fl)+(rx?rx.r:0)),rZ(PI*fl));
 const hw=s.dead?0:spFlinchW(s);
 const base=r3m(rY(s.yaw),extra),X=s.x,Z=s.z;s.reach=0;
 for(let l=0;l<8;l++){const f=spFoot(s,l),v=[f[0]-X,f[1]-y,f[2]-Z];let t=[(base[0]*v[0]+base[3]*v[1]+base[6]*v[2])/sc,(base[1]*v[0]+base[4]*v[1]+base[7]*v[2])/sc,(base[2]*v[0]+base[5]*v[1]+base[8]*v[2])/sc];
  const k=l%4,F=SPID.FOOT[l],H=SPID.HIP[l];
  // windup: the front two pairs are lifted (first pair high, second pair half), reaching toward Kael
  const wr=k===0?rear:k===1?rear*.55:0;if(wr>0){const up=[F[0]*.7,.32,F[2]*.8+.12];t=[t[0]+(up[0]-t[0])*wr,t[1]+(up[1]-t[1])*wr,t[2]+(up[2]-t[2])*wr]}
  // hit flinch: the front legs on the struck side snap up and in to guard the head, then go back down
  const fw=hw*SPRX.leg*(k===0?1:k===1?.55:0)*(s.hfSide===0?.8:Math.sign(H[0])===s.hfSide?1:.15);
  if(fw>0){const g=[H[0]*1.55,.2,H[2]*1.35+.12];t=[t[0]+(g[0]-t[0])*fw,t[1]+(g[1]-t[1])*fw,t[2]+(g[2]-t[2])*fw]}
  // stagger: legs flail
  if(s.st==='stagger'){const w=Math.sin(time*22+l*1.7)*.12;t=[t[0],t[1]+Math.max(0,w)+.05,t[2]+w*.5]}
  // death: the legs curl in under the belly (the body is on its back)
  let pole=null;if(fl>0){const c=[H[0]*2.1,-.26,H[2]*1.5+.02];t=[t[0]+(c[0]-t[0])*fl,t[1]+(c[1]-t[1])*fl,t[2]+(c[2]-t[2])*fl];pole=spN([H[0]*fl,1-fl*1.6,H[2]*fl])}
  s.reach=Math.max(s.reach,spLegIK(rot,l,t,pole))}
 const fo=s.fang;rot[2]=eul(-fo*.3,0,fo*.6);rot[3]=eul(-fo*.3,0,-fo*.6);
 rot[1]=eul(Math.sin(time*1.3+s.id)*.03+rear*.35+(s.spd>.3?Math.sin(time*14+s.id)*.02:0),Math.sin(time*.9+s.id)*.04,0);
 return{x:X,y,z:Z,rot,extra}}
// ---- hit reaction (run 81, feature 2): before, a struck spider only slid back on pinned feet with no body response.
// Now a blow kicks a damped spring in the body frame along the push direction (dx,dz = attacker -> spider):
//   from the front -> the body pitches nose-up and the abdomen dips; from behind -> nose-down, abdomen up;
//   from the side -> it rolls away from the blow (the struck side lifts). The body also sinks onto bent legs.
// The front legs on the struck side snap up and in for ~0.4 s (both front pairs for a head-on blow), the fangs flare,
// and in the HURT state it turns back toward where the blow came from. Heavy blows / finishers kick ×1.3, a lunging
// spider (committed) only ×0.5. SPRX.on=0 restores the old reaction for comparison.
const SPRX={on:1,K:170,damp:.5,pitch:.24,roll:.3,drop:.06,leg:.75,legT:.4,fang:.95,turn:9,turnDelay:.06};
const SP_FULL={heavy:1,jumpatk:1,exec:1,assn:1,skill:1,stab:1,burst:1,fire:1};
function spReact(s,dmg,dx,dz,kind){const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;s.hdx=dx;s.hdz=dz;if(!SPRX.on)return;
 const c=Math.cos(s.yaw),sn=Math.sin(s.yaw),px=dx*c-dz*sn,pz=dx*sn+dz*c,k=cl(dmg/18,.45,1.25)*(SP_FULL[kind]?1.3:1)*(s.st==='lunge'?.5:1),w=Math.sqrt(SPRX.K)*1.75*k;
 if(!s.rx)s.rx={p:0,r:0,y:0,vp:0,vr:0,vy:0};const r=s.rx;
 r.vp+=pz*SPRX.pitch*w;r.vr+=-px*SPRX.roll*w;r.vy+=-SPRX.drop*w;
 s.hfA=Math.min(1,Math.max(spFlinchW(s),k));s.hfT=0;s.hfSide=Math.abs(px)<.45?0:px>0?-1:1}
function spReactTick(s,dt){s.hfT=(s.hfT===undefined?9:s.hfT)+dt;const r=s.rx;if(!r)return;if(s.dead){s.rx=null;return}
 const K=SPRX.K,C=2*Math.sqrt(K)*SPRX.damp,n=Math.ceil(dt*120),h=dt/n;
 for(let i=0;i<n;i++)for(const a of['p','r','y']){const v='v'+a;r[v]+=(-K*r[a]-C*r[v])*h;r[a]+=r[v]*h}
 if(Math.abs(r.p)+Math.abs(r.r)+Math.abs(r.y)+(Math.abs(r.vp)+Math.abs(r.vr)+Math.abs(r.vy))*.05<1e-5)s.rx=null}
// flinch weight of the guarding legs: fast rise (0.1 s), slower settle
function spFlinchW(s){const u=(s.hfT===undefined?9:s.hfT)/SPRX.legT;if(!SPRX.on||u>=1||!s.hfA)return 0;return s.hfA*(u<.25?sst(0,.25,u):1-sst(.25,1,u))}
function updateSpiders(dt){if(!SPIDERS.length)return;spPoisonTick(dt);for(const s of SPIDERS)if(Math.hypot(s.x-P.x,s.z-P.z)<200)updateSpider(s,dt)}
function drawSpiders(time){for(const s of SPIDERS){const d=Math.hypot(s.x-P.x,s.z-P.z);if(d>SPID.dist||(s.dead&&s.deadT>40)||!s.legs){rigHide(s.R);continue}
 const q=spPose(s,time);rigDraw(s.R,q.x,q.y,q.z,s.yaw,s.sc,q.rot,1.25,q.extra);s.R.ob.flash=s.flash;s.R.ob.col=s.st==='windup'?[1.12,.92,.88]:s.st==='stagger'?[1.15,1.05,.8]:[1,1,1]}}
