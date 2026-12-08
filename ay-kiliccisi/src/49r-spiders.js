// ===================== giant forest spiders «Orman Dokumacısı» (run 73, feature 4) =====================
// Model: tools/sculpt/models/spider.mjs (18 bones: body, abdomen, femur + tibia per leg; bind = standing, identity
// rotations). SPIDER.H/AB/HIP*/YAW/LEN/LF/LT/EL must match SPIDER_RIG there.
// Nests of 3 in the densest forest. A spider waits in its nest by day; at night it hunts a wider ring round it and sees
// further. Once it has seen Kael it skitters in fast, circles at 4-5 m while another spider is attacking, and has two moves:
//   BITE  (windup 'bite', 0.55 s): rears up, front legs high, then lunges. Parryable from the moment the front legs are up.
//   LEAP  (windup 'leap', 0.7 s, from 5-9 m): crouches, then jumps at the spot where Kael stood. Unblockable — dodge it.
//         After a leap it needs 1.2 s to gather itself: an open window (★).
// Gait (SGAIT): every foot is planted in world space and only steps when it lags too far behind its nominal spot; the
// two alternating tetrapods (L0 R1 L2 R3 / R0 L1 R2 L3) never swing at the same time. Each leg is a two-bone IK from the
// hip to the planted foot with the knee bent up along the body's up axis. The body pitches/rolls with the ground.
// Killed: the spider flips onto its back and curls its legs. Drops 1-2 spider silk (the merchant buys it).
// SPIDER.on=0 = no spiders.
const SPIDER={on:1,nests:4,per:3,H:.42,AB:[0,.05,-.17],HIPZ:[.2,.09,-.02,-.12],HIPX:[.13,.155,.155,.135],HIPY:-.01,YAW:[.55,1.22,1.92,2.52],LEN:[1.12,1,.95,1.06],LF:.55,LT:.95,EL:.75,
 hp:85,range:[16,23],speed:6.4,leash:70,dist:110,silkPrice:12,tokens:2};
const SGAIT={on:1,s0:.35,sk:.1,smax:.95,tk:.8,tmin:.055,tmax:.26,thr:.3,still:.07,emerg:.75,reach:.96,sync:.4,lift:.13,lead:1};
const SPIDERS=[];let SPGEO=null,SPBIND=null;
const SPIDER_HOSTILE={chase:1,circle:1,windup:1,bite:1,leap:1,recover:1,stagger:1,hurt:1};
// bind joints (sc = 1, body-local): hip, knee, foot of leg li (0..3 left, 4..7 right) — same maths as legBind() in spider.mjs
function spiderLegBind(li){const S=SPIDER,s=li<4?1:-1,j=li%4,k=S.LEN[j],hip=[s*S.HIPX[j],S.HIPY,S.HIPZ[j]],a=S.YAW[j],out=[s*Math.sin(a),0,Math.cos(a)];
 const Lf=S.LF*k,Lt=S.LT*k,knee=[hip[0]+out[0]*Lf*Math.cos(S.EL),hip[1]+Lf*Math.sin(S.EL),hip[2]+out[2]*Lf*Math.cos(S.EL)];
 const drop=knee[1]+S.H,hz=Math.sqrt(Math.max(.01,Lt*Lt-drop*drop)),foot=[knee[0]+out[0]*hz,knee[1]-drop,knee[2]+out[2]*hz];return{hip,knee,foot,out,Lf,Lt,s,j}}
const spGroup=li=>((li%4)+(li<4?0:1))%2;
function spiderSpot(R){for(let t=0;t<600;t++){const a=R()*6.283,d=160+R()*560,x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(zoneAt(x,z)!=='forest'||depthAt(x,z)>.01||waterAt(x,z)>hAt(x,z)-.3)continue;
  if(Math.abs(hAt(x+3,z)-hAt(x-3,z))>1.1||Math.abs(hAt(x,z+3)-hAt(x,z-3))>1.1)continue;
  if(CAMPSITES.some(c=>Math.hypot(c.x-x,c.z-z)<70)||RUINS.some(r=>Math.hypot(r[0]-x,r[1]-z)<60))continue;
  if(SPIDERS.some(s=>Math.hypot(s.hx-x,s.hz-z)<200))continue;
  let n=0;for(const tr of TREES)if(Math.abs(tr.x-x)<14&&Math.abs(tr.z-z)<14)n++;if(n>=5)return[x,z]}return null}
function mkSpider(x,z,group,nest){const s={x,z,y:hAt(x,z),yaw:rnd()*6.28,hyaw:0,hx:x,hz:z,nest,st:'idle',t:rr(0,3),hp:SPIDER.hp,max:SPIDER.hp,spd:0,aware:0,ls:[x,z],unseen:9,group,
  rad:.55,sc:rr(.92,1.08),ph:rnd()*6,cd:rr(.5,1.5),eye:.5,flash:0,kx:0,kz:0,dead:0,deadT:0,openAt:-9,hitDone:false,move:'bite',wantLeap:0,side:rnd()<.5?1:-1,
  legs:null,vx:0,vz:0,lx:x,lz:z,pitch:0,roll:0,lift:0,abd:0,flip:0,raise:0,air:0,vy:0,ob:null,sh:null,M:null};
 s.hostile=()=>!!SPIDER_HOSTILE[s.st];
 s.open=()=>s.st==='stagger'||(s.st==='recover'&&s.move==='leap');
 s.hurt=(dmg,dx,dz,kind)=>spiderHurt(s,dmg,dx,dz,kind);
 s.onParried=()=>{s.st='stagger';s.t=0;s.flash=1;s.raise=0;s.kx=-Math.sin(s.yaw)*4;s.kz=-Math.cos(s.yaw)*4};
 s.calmDown=()=>{if(s.dead)return;s.aware=0;if(s.hostile()&&s.st!=='leap'){s.st='return';s.t=0}};
 s.onAlerted=()=>{if(!s.hostile()&&!s.dead){s.st='alert';s.t=0}};
 s.onKilled=()=>{const n=1+(Math.random()<.5?1:0);SYS.spkills=(SYS.spkills||0)+1;SYS.silk=(SYS.silk||0)+n;addXP(75,P);note('[Sistem] Dev örümcek öldürüldü · +75 XP · +'+n+' örümcek ipeği');save(P)};
 s.hitPts=()=>{const B=spiderBody(s),h=spPt(B,[0,0,.12]),a=spPt(B,[0,.1,-.45]);return[[h[0],h[1],h[2],.45*s.sc],[a[0],a[1],a[2],.4*s.sc]]};
 SPIDERS.push(s);return s}
function spiderInit(){if(!SPIDER.on||!MODEL.spider)return;SPGEO=sculptGeo('spider');const R=mkRng(4242);
 SPBIND=[[0,0,0],SPIDER.AB];for(let li=0;li<8;li++){const L=spiderLegBind(li);SPBIND.push(L.hip,L.knee)}
 for(let n=0;n<SPIDER.nests;n++){const p=spiderSpot(R);if(!p)break;for(let k=0;k<SPIDER.per;k++){const a=k/SPIDER.per*6.283+R(),q=collide(p[0]+Math.cos(a)*3.5,p[1]+Math.sin(a)*3.5,.6);mkSpider(q[0],q[1],'nest'+n,p)}}
 for(const s of SPIDERS){s.ob=obj(SPGEO,{bones:new Float32Array(MAXB*12),out:.005,outCol:[.04,.03,.03],shade:.9,pbr:1,pos:[0,0,0],cull:SPIDER.dist+10});s.ob.vis=false;
  s.sh=obj(WG.shadow,{unlit:1,blend:1,col:[0,0,.03],noOff:0,shade:0,pos:[0,0,0],cull:SPIDER.dist});s.sh.alpha=.32;s.sh.vis=false;spLegsReset(s)}}
// ---- body frame: R (3x3 row-major, includes scale), p (world origin of the body bone)
function spiderBody(s){const R=eul(s.pitch,s.yaw,s.roll+s.flip),k=s.sc;return{R:R.map(v=>v*k),U:[R[1],R[4],R[7]],p:[s.x,s.y,s.z]}}
const spPt=(B,q)=>{const v=r3v(B.R,q);return[B.p[0]+v[0],B.p[1]+v[1],B.p[2]+v[2]]};
// nominal (planted) foot of leg li on the ground under the body
function spNominal(s,li){const L=spiderLegBind(li),c=Math.cos(s.yaw),n=Math.sin(s.yaw),fx=L.foot[0]*s.sc,fz=L.foot[2]*s.sc,x=s.x+fx*c+fz*n,z=s.z-fx*n+fz*c;return[x,hAt(x,z),z]}
function spLegsReset(s){s.legs=[];for(let li=0;li<8;li++){const p=spNominal(s,li);s.legs.push({p,from:p.slice(),u:0,sw:0,free:null})}}
// leg li's body-local override target (state poses), or null = planted foot
function spFree(s,li){const L=spiderLegBind(li),j=L.j;
 if(s.dead)return[L.hip[0]*1.6,L.hip[1]-.32-.05*j,L.hip[2]*1.3+(j<2?.12:-.05)];// curled (the body is upside down)
 if(s.air>0){const f=L.foot;return[f[0]*1.05,f[1]+.22+(j<2?.1:0),f[2]*1.1+(j<2?.15:-.1)]}
 if(s.raise>.05&&j===0){const f=L.foot,r=s.raise;return[f[0]*(1-.3*r),f[1]+(.75)*r,f[2]+.25*r]}
 return null}
// stepping: planted feet stay put; a lagging foot steps (alternating tetrapods). The stride grows with the feet's speed
// (body speed + turning), and the swing time shrinks so a stride never needs more reach than the legs have:
// stride S = .35 + .1·v (≤ .95 m), swing T = .8·S / 2v (.055–.26 s; the .8 leaves slack so the tetrapods never have to
// overlap); a foot lands T/2·v ahead of where its nominal spot will be. A foot that falls too far behind or overstretches
// its leg (reach > 96 %) steps at once, whatever the other group is doing.
function spiderLegs(s,dt){if(!s.legs)spLegsReset(s);const G=SGAIT,swing=[0,0];let vf=0;
 s.legs.forEach((l,li)=>{const n=spNominal(s,li);if(l.np&&dt>0){const k=Math.min(1,dt*30);l.nv=[lp(l.nv[0],(n[0]-l.np[0])/dt,k),lp(l.nv[1],(n[2]-l.np[2])/dt,k)]}else l.nv=[0,0];
  l.np=n;l.n=n;vf=Math.max(vf,Math.hypot(l.nv[0],l.nv[1]));if(l.sw)swing[spGroup(li)]++});
 const S=cl(G.s0+vf*G.sk,G.s0,G.smax),T=cl(S/(2*Math.max(vf,.01))*G.tk,G.tmin,G.tmax);s.gaitT=T;s.gaitS=S;
 const B0=spiderBody(s),thr=(vf<.25&&s.st!=='leap'?G.still:Math.max(G.still,S*G.thr))*s.sc,go=(l,li)=>{l.sw=1;l.u=0;l.from=l.p.slice();l.want=0;swing[spGroup(li)]++};
 s.legs.forEach((l,li)=>{const fr=spFree(s,li);
  if(fr){const B=B0;l.p=spPt(B,fr);l.sw=0;l.free=1;return}
  if(l.free){l.free=null;l.from=l.p.slice();l.u=0;l.sw=1;swing[spGroup(li)]++}
  const n=l.n;
  if(l.sw){l.u+=dt/T;const lt=Math.max(0,1-l.u)*T+T*G.lead*.5,tx=n[0]+l.nv[0]*lt,tz=n[2]+l.nv[1]*lt,ty=hAt(tx,tz),u=Math.min(1,l.u),e=sst(0,1,u);
   l.p=[lp(l.from[0],tx,e),lp(l.from[1],ty,e)+Math.sin(PI*u)*G.lift*s.sc*cl(.5+S,.6,1.2),lp(l.from[2],tz,e)];if(l.u>=1){l.sw=0;l.p=[tx,ty,tz]}return}
  if(!G.on){l.p=n;return}
  l.p[1]=hAt(l.p[0],l.p[2]);const err=Math.hypot(l.p[0]-n[0],l.p[2]-n[2]),L=spiderLegBind(li),hp=spPt(B0,L.hip),rch=Math.hypot(l.p[0]-hp[0],l.p[1]-hp[1],l.p[2]-hp[2])/((L.Lf+L.Lt)*s.sc);
  l.err=err;l.want=err>thr;if(err>(S*G.emerg+.3)*s.sc||rch>G.reach)go(l,li)});
 // a group steps together (every lagging foot of it), and only while the other group is planted
 for(const g of[0,1]){if(swing[1-g])continue;if(s.legs.some((l,li)=>spGroup(li)===g&&!l.sw&&!l.free&&l.want))s.legs.forEach((l,li)=>{if(spGroup(li)===g&&!l.sw&&!l.free&&l.err>thr*G.sync)go(l,li)})}}
// body height/pitch/roll from the ground under it
function spiderPose(s,dt){if(s.air>0)return;const c=Math.cos(s.yaw),n=Math.sin(s.yaw),k=s.sc,h=(fx,fz)=>hAt(s.x+fx*c+fz*n,s.z-fx*n+fz*c);
 const hf=h(0,.55*k),hb=h(0,-.5*k),hl=h(.6*k,0),hr=h(-.6*k,0),g=(hf+hb+hl+hr+hAt(s.x,s.z))/5,a=Math.min(1,dt*8);
 const pitch=cl(Math.atan2(hb-hf,1.05*k),-.5,.5)-(s.raise*.42),roll=cl(Math.atan2(hl-hr,1.2*k),-.4,.4);
 s.pitch=lp(s.pitch,s.dead?0:pitch,a);s.roll=lp(s.roll,s.dead?0:roll,a);
 const crouch=s.st==='windup'&&s.move==='leap'?sst(0,.5,s.t)*.17:0,bob=s.spd>.5?Math.abs(Math.sin(s.ph*2))*.025:Math.sin(GT.time*1.7+s.ph)*.008;
 s.y=lp(s.y,s.dead?g+.34*k:g+(SPIDER.H-crouch+s.raise*.12)*k+bob,s.dead?Math.min(1,dt*6):Math.min(1,dt*14))}
const spTokens=()=>SPIDERS.filter(s=>!s.dead&&(s.st==='windup'||s.st==='bite'||s.st==='leap')).length;
function spiderHurt(s,dmg,dx,dz,kind){if(s.dead)return false;s.hp-=dmg;s.flash=1;s.aware=1;s.ls=[P.x,P.z];
 if(s.hp<=0){s.hp=0;s.dead=1;s.st='dead';s.t=0;s.deadT=0;s.raise=0;s.air=0;sfx.hiss&&sfx.hiss();return true}
 s.kx=dx*3.5;s.kz=dz*3.5;if(s.st!=='leap'&&s.st!=='stagger'&&!(s.st==='windup'&&s.move==='leap')){s.st='hurt';s.t=0;s.raise=0}alertGroup(s,P,24,SPIDERS);return false}
function updateSpider(s,dt){s.t+=dt;s.flash=Math.max(0,s.flash-dt*6);s.cd-=dt;const d=Math.hypot(P.x-s.x,P.z-s.z);
 if(Math.abs(s.kx)+Math.abs(s.kz)>.05&&s.air<=0){const p=collide(s.x+s.kx*dt,s.z+s.kz*dt,s.rad);s.x=p[0];s.z=p[1];const k=Math.exp(-dt*6);s.kx*=k;s.kz*=k}
 if(s.dead){s.deadT+=dt;s.flip=lp(0,PI,sst(0,.55,s.deadT));s.spd=0;
  if(s.deadT>160&&d>110){Object.assign(s,{dead:0,hp:s.max,x:s.hx,z:s.hz,st:'idle',aware:0,deadT:0,flip:0});s.y=hAt(s.x,s.z)+SPIDER.H*s.sc;spLegsReset(s)}
  spiderPose(s,dt);spiderLegs(s,dt);return}
 const night=!!GT.night,range=SPIDER.range[night?1:0],sees=senseTick(s,P,dt,range,1.1);
 if(!s.hostile()){if(fillAware(s,P,sees,dt,range)){sfx.hiss&&sfx.hiss();note('[!] Dev bir örümcek seni fark etti!','red');alertGroup(s,P,26,SPIDERS)}
  if(P.noise>0&&d<P.noise*1.2&&s.st!=='alert'){s.st='alert';s.t=0;s.ls=[P.x,P.z]}if(s.aware>=1&&s.st!=='return'){s.st='chase';s.t=0;s.wantLeap=rnd()<.5;alertGroup(s,P,26,SPIDERS)}}
 else if(sees||d<4&&P.alive){s.ls=[P.x,P.z];s.unseen=0}else s.unseen=(s.unseen||0)+dt;
 const home=Math.hypot(s.x-s.nest[0],s.z-s.nest[1]),move=(tx,tz,sp,turn)=>agentMove(s,tx,tz,sp,dt,s.rad,turn);
 switch(s.st){
 case'idle':s.spd=lp(s.spd,0,.2);s.raise=lp(s.raise,0,.1);if(s.aware>.25){s.st='alert';s.t=0}
  else if(s.t>rr(4,9)){s.st='wander';s.t=0;const a=rnd()*6.28,r=night?rr(6,25):rr(1,6);s.tx=s.nest[0]+Math.cos(a)*r;s.tz=s.nest[1]+Math.sin(a)*r}break;
 case'wander':if(move(s.tx,s.tz,night?2.4:1.4,4)<.8||s.t>14){s.st='idle';s.t=0}break;
 case'alert':s.spd=lp(s.spd,0,.25);agentFace(s,s.ls[0],s.ls[1],dt,4);if(s.aware>=1){s.st='chase';s.t=0}else if(s.t>5&&s.aware<.3){s.st='idle';s.t=0}break;
 case'return':if(move(s.hx,s.hz,3.2,4)<1.5||s.t>30){s.st='idle';s.t=0;s.aware=0}break;
 case'chase':{s.raise=lp(s.raise,0,.2);if(!P.alive||home>SPIDER.leash||s.unseen>7){s.st='return';s.t=0;s.aware=0;break}
  const can=s.cd<=0&&P.st!=='down'&&spTokens()<SPIDER.tokens;
  if(can&&d<2.7){s.st='windup';s.move='bite';s.t=0;s.hitDone=false;s.openAt=GT.clock+.35;sfx.snap&&sfx.snap();break}
  if(can&&d>5&&d<9&&s.unseen<.5&&s.wantLeap){s.wantLeap=0;s.st='windup';s.move='leap';s.t=0;s.hitDone=false;s.lt=[P.x,P.z];sfx.hiss&&sfx.hiss();break}
  if(d<5.5&&s.cd<=0&&spTokens()>=SPIDER.tokens){s.st='circle';s.t=0;s.cdur=rr(1.4,2.6);break}
  if(d<4.2&&s.cd>0){s.st='circle';s.t=0;s.cdur=Math.max(.6,s.cd);break}
  const tx=s.unseen<1?P.x:s.ls[0],tz=s.unseen<1?P.z:s.ls[1];move(tx,tz,d>6?SPIDER.speed:3.6,6);break}
 case'circle':{const a=Math.atan2(s.x-P.x,s.z-P.z)+s.side*dt*1.3,r=4.6;move(P.x+Math.sin(a)*r,P.z+Math.cos(a)*r,3.8,8);agentFace(s,P.x,P.z,dt,6);
  if(s.t>s.cdur||d>8){s.st='chase';s.t=0;if(rnd()<.3)s.side=-s.side}break}
 case'windup':{s.spd=lp(s.spd,0,.35);agentFace(s,P.x,P.z,dt,s.move==='bite'?5:7);
  if(s.move==='bite'){s.raise=sst(0,.35,s.t);if(s.t>=.55){s.st='bite';s.t=0}}
  else{s.lt=[lp(s.lt[0],P.x,Math.min(1,dt*2)),lp(s.lt[1],P.z,Math.min(1,dt*2))];if(s.t>=.7){s.st='leap';s.t=0;const dx=s.lt[0]-s.x,dz=s.lt[1]-s.z,L=Math.hypot(dx,dz)||1,go=Math.max(0,L-.6);
   s.la=[s.x,s.z,s.y];s.lb=[s.x+dx/L*go,s.z+dz/L*go];s.ldur=cl(.32+go*.035,.36,.62);s.yaw=Math.atan2(dx,dz);s.air=1}}break}
 case'bite':{const u=s.t/.26;s.raise=lp(1,0,sst(.2,.7,u));const f=6*(1-u);s.x+=Math.sin(s.yaw)*f*dt;s.z+=Math.cos(s.yaw)*f*dt;
  if(!s.hitDone&&u>=.5){s.hitDone=true;const B=spiderBody(s),h=spPt(B,[0,-.12,.45]);
   if(Math.hypot(P.x-h[0],P.z-h[2])<1.35&&Math.abs(P.y-(s.y-SPIDER.H*s.sc))<1.4)hitPlayer({src:s,dmg:14,guard:32,dir:[Math.sin(s.yaw),Math.cos(s.yaw)],knock:'flinch',power:.9,parryFrom:s.openAt,name:'Dev örümcek'})}
  if(u>=1){s.st='recover';s.t=0;s.cd=rr(1,1.8)}break}
 case'leap':{const u=Math.min(1,s.t/s.ldur),x=lp(s.la[0],s.lb[0],u),z=lp(s.la[1],s.lb[1],u),p=collide(x,z,s.rad);s.x=p[0];s.z=p[1];
  const g=hAt(s.x,s.z)+SPIDER.H*s.sc;s.y=lp(s.la[2],g,u)+Math.sin(PI*u)*(1.1+s.ldur)*s.sc;s.pitch=lp(-.35,.25,u);s.spd=0;
  if(u>=1){s.air=0;s.y=g;s.st='recover';s.t=0;s.cd=rr(1.8,2.6);CAM.shake=Math.max(CAM.shake,d<6?.25:0);spawnSparks(s.x,hAt(s.x,s.z)+.1,s.z,10,[.45,.4,.32],3);
   if(!s.hitDone&&Math.hypot(P.x-s.x,P.z-s.z)<1.5*s.sc+.2&&P.y<g+1.2){s.hitDone=true;const L=Math.hypot(P.x-s.x,P.z-s.z)||1;
    hitPlayer({src:s,dmg:22,guard:60,dir:[(P.x-s.x)/L,(P.z-s.z)/L],knock:'down',power:1.15,unblockable:true,parryable:false,name:'Dev örümcek'})}}break}
 case'recover':s.spd=lp(s.spd,0,.3);s.raise=lp(s.raise,0,.2);if(s.t>(s.move==='leap'?1.2:.7)){s.st='chase';s.t=0;s.wantLeap=rnd()<.4}break;
 case'stagger':s.spd=0;s.raise=0;s.hyaw=Math.sin(s.t*14)*.3*(1-s.t/1.8);if(s.t>1.8){s.st='chase';s.t=0;s.hyaw=0}break;
 case'hurt':s.spd=0;if(s.t>.3){s.st='chase';s.t=0}break}
 if(s.st!=='bite'&&s.st!=='windup'&&s.st!=='leap')s.raise=lp(s.raise,0,Math.min(1,dt*6));
 const iv=1/Math.max(dt,1e-3);s.vx=lp(s.vx,(s.x-s.lx)*iv,Math.min(1,dt*12));s.vz=lp(s.vz,(s.z-s.lz)*iv,Math.min(1,dt*12));s.lx=s.x;s.lz=s.z;
 if(s.spd>.1)s.ph+=s.spd*dt*3;
 if(s.st!=='leap')spiderPose(s,dt);if(d<SPIDER.dist)spiderLegs(s,dt);else s.legs=null}
function updateSpiders(dt){for(const s of SPIDERS)if(Math.hypot(s.x-P.x,s.z-P.z)<190)updateSpider(s,dt)}
// ---- two-bone leg IK + bone matrices
function spFrame(x,up){const d=up[0]*x[0]+up[1]*x[1]+up[2]*x[2];let y=[up[0]-x[0]*d,up[1]-x[1]*d,up[2]-x[2]*d];const l=Math.hypot(y[0],y[1],y[2])||1;y=[y[0]/l,y[1]/l,y[2]/l];
 const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];return[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]]}
const spN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
function spBone(Bn,i,R,J,Jb){const k=i*12;for(let r=0;r<3;r++){const a=R[r*3],b=R[r*3+1],c=R[r*3+2];Bn[k+r*4]=a;Bn[k+r*4+1]=b;Bn[k+r*4+2]=c;Bn[k+r*4+3]=J[r]-(a*Jb[0]+b*Jb[1]+c*Jb[2])}}
// returns {hip, knee, foot} world positions of every leg (also used by the tests)
function spiderSolve(s){const B=spiderBody(s),out=[];if(!s.legs)spLegsReset(s);
 for(let li=0;li<8;li++){const L=spiderLegBind(li),H=spPt(B,L.hip),F=s.legs[li].p,Lf=L.Lf*s.sc,Lt=L.Lt*s.sc;
  let dx=F[0]-H[0],dy=F[1]-H[1],dz=F[2]-H[2],dd=Math.hypot(dx,dy,dz)||1e-3;const u=[dx/dd,dy/dd,dz/dd],d=cl(dd,Math.abs(Lf-Lt)+.01,(Lf+Lt)*.999);
  const a=(Lf*Lf-Lt*Lt+d*d)/(2*d),h=Math.sqrt(Math.max(0,Lf*Lf-a*a)),U=B.U,ud=U[0]*u[0]+U[1]*u[1]+U[2]*u[2],w=spN([U[0]-u[0]*ud,U[1]-u[1]*ud,U[2]-u[2]*ud]);
  const K=[H[0]+u[0]*a+w[0]*h,H[1]+u[1]*a+w[1]*h,H[2]+u[2]*a+w[2]*h],Fe=[H[0]+u[0]*d,H[1]+u[1]*d,H[2]+u[2]*d];out.push({hip:H,knee:K,foot:Fe,reach:dd/(Lf+Lt)})}
 return{B,legs:out}}
const spRot=(F1,F0,k)=>{const R=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)R.push((F1[r*3]*F0[c*3]+F1[r*3+1]*F0[c*3+1]+F1[r*3+2]*F0[c*3+2])*k);return R};
function drawSpiders(){if(!SPGEO)return;const dmax=SPIDER.dist*GFX.animK;
 for(const s of SPIDERS){const d=Math.hypot(s.x-CAM.tx,s.z-CAM.tz);if(d>dmax||(s.dead&&s.deadT>40)){s.ob.vis=s.sh.vis=false;continue}
  const S=spiderSolve(s),B=S.B,Bn=s.ob.bones,up=[0,1,0];spBone(Bn,0,B.R,B.p,[0,0,0]);
  const ab=Math.sin(GT.time*1.3+s.ph)*.05+(s.st==='windup'&&s.move==='bite'?-.2*s.raise:0)+(s.air>0?.25:0),RA=r3m(B.R,rX(ab));spBone(Bn,1,RA,spPt(B,SPIDER.AB),SPIDER.AB);
  S.legs.forEach((g,li)=>{const L=spiderLegBind(li),Bu=B.U;
   spBone(Bn,2+li*2,spRot(spFrame(spN([g.knee[0]-g.hip[0],g.knee[1]-g.hip[1],g.knee[2]-g.hip[2]]),Bu),spFrame(spN([L.knee[0]-L.hip[0],L.knee[1]-L.hip[1],L.knee[2]-L.hip[2]]),up),s.sc),g.hip,L.hip);
   spBone(Bn,3+li*2,spRot(spFrame(spN([g.foot[0]-g.knee[0],g.foot[1]-g.knee[1],g.foot[2]-g.knee[2]]),Bu),spFrame(spN([L.foot[0]-L.knee[0],L.foot[1]-L.knee[1],L.foot[2]-L.knee[2]]),up),s.sc),g.knee,L.knee)});
  s.ob.pos=[s.x,s.y,s.z];s.ob.vis=true;s.ob.flash=s.flash;s.solved=S;
  {const gy=hAt(s.x,s.z),k=1.15*s.sc*(1-Math.min(.7,(s.y-gy-SPIDER.H*s.sc)/3));s.sh.M=mtrs([s.x,gy+.06,s.z],[0,s.yaw,0]);s.sh.M[0]*=k;s.sh.M[2]*=k;s.sh.M[8]*=k*1.2;s.sh.M[10]*=k*1.2;s.sh.vis=true}
  s.ob.col=s.st==='windup'?[1.1,.92,.88]:s.st==='stagger'||s.open()?[1.15,1.05,.8]:[1,1,1]}}
function sellSilk(){const n=SYS.silk||0;if(!n)return false;SYS.silk=0;SYS.gold=(SYS.gold||0)+n*SPIDER.silkPrice;note('[Ticaret] '+n+' örümcek ipeği → +'+n*SPIDER.silkPrice+' altın (altın: '+SYS.gold+')','gold');save(P);return true}
