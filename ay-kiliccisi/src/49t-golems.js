// ===================== rock golems (feature 4): old stone guardians of the Kayalık Dağlar =====================
// Model: tools/sculpt/models/golem.mjs, one mesh on 11 bones: root(pelvis), chest, head, uarmL, farmL, uarmR, farmR,
// thighL, shinL, thighR, shinR. GOL.CHEST/HEAD/SH/EL/WR/HIP/KN/AN must match GOLEM_RIG (bind = idle stance, rotations 0).
// Behaviour:
//   DORMANT: squats on the mountainside like a mossy boulder (rune glow dark). Kael walking within 9 m (4.5 m crouched),
//   or any hit, wakes it: WAKE (2.2 s: rumble, rises, the runes light up) -> CHASE (slow, heavy walk).
//   Three moves, each with a long readable tell:
//     SWIPE  (blockable, parryable; red "!"): right arm drawn back to the side, then a backhand sweep in front.
//     SLAM   (unblockable; red "!!" + a ground ring): both fists overhead, then smashed into the ground 2 m ahead.
//     THROW  (unblockable; red "!!"; at 8-24 m): tears a rock out of the ground, lifts it overhead and hurls it on an arc;
//            a ring marks where it will land the moment it leaves the hand.
//   Stone skin: from the front, ordinary blows do ×0.55 ("TAŞ"); heavy / jump attacks, skills, executions and
//   assassinations hit fully; from behind every blow strikes the glowing rune core in its back ×1.8 ("ÇEKİRDEK").
//   Golems never flinch. A parried swipe staggers it (open for a counter); posture breaks as usual.
//   Death: it falls apart into a heap of stones; it re-forms at its spot after 4 minutes, out of sight.
//   Too far from home (48 m) or Kael lost -> RETURN, and after a while at home it squats down DORMANT again.
// Legs: biped stepping, feet pinned in the world while planted, one foot at a time; analytic two-bone IK (knee forward).
const GOL={on:1,n:4,H:1.0,CHEST:[0,.25,0],HEAD:[0,.84,.36],SH:[[.74,.66,.04],[-.74,.66,.04]],EL:[[.94,.08,.12],[-.94,.08,.12]],WR:[[.98,-.5,.2],[-.98,-.5,.2]],
 HIP:[[.3,-.08,0],[-.3,-.08,0]],KN:[[.36,-.5,.07],[-.36,-.5,.07]],AN:[[.38,-.88,0],[-.38,-.88,0]],
 hp:180,walkV:1.3,chaseV:2.3,wakeR:9,wakeRc:4.5,range:26,leash:48,dist:130,respawn:240,front:.55,back:1.8,
 swipe:{r:3.5,windup:.8,parry:.55,strike:.5,hitU:.42,reach:3.4,arc:1.25,dmg:24,guard:55},
 slam:{r:3.3,windup:1.15,strike:.45,hitU:.38,fwd:1.9,R:3.2,dmg:36},
 throw:{min:8,max:24,windup:1.45,grab:.5,rel:1.25,v:15,g:16,R:1.6,dmg:28,cd:8},
 step:{r:.26,dur:.48,lift:.17,lead:.22},bend:.06,bendV:.05,maxReach:.97,lock:1};
const GOL_HOSTILE={wake:1,chase:1,windup:1,strike:1,recover:1,stagger:1};
const GOL_FULL={heavy:1,jumpatk:1,exec:1,assn:1,skill:1,stab:1,fire:1,burst:1};
const GOLEMS=[],GROCKS=[];let GOLM=null,grockGeo=null;
function golDef(){const G=GOL;return[{p:-1,o:[0,0,0]},{p:0,o:G.CHEST},{p:1,o:vsub(G.HEAD,G.CHEST)},
 {p:1,o:vsub(G.SH[0],G.CHEST)},{p:3,o:vsub(G.EL[0],G.SH[0])},{p:1,o:vsub(G.SH[1],G.CHEST)},{p:5,o:vsub(G.EL[1],G.SH[1])},
 {p:0,o:G.HIP[0]},{p:7,o:vsub(G.KN[0],G.HIP[0])},{p:0,o:G.HIP[1]},{p:9,o:vsub(G.KN[1],G.HIP[1])}]}
const GB={root:0,chest:1,head:2,ua:[3,5],fa:[4,6],th:[7,9],sh:[8,10]};
// rest leg frames + lengths (same construction as the spider legs: bone direction + leg-plane normal)
function golRest(){if(GOL.F0)return;GOL.F0=[];GOL.G0=[];GOL.la=[];GOL.lb=[];
 for(let l=0;l<2;l++){const h=GOL.HIP[l],k=GOL.KN[l],f=GOL.AN[l],a=vsub(k,h),b=vsub(f,k),an=spN(a),bn=spN(b),n=spN(spX(an,bn));
  GOL.F0[l]=spFrame(an,n);GOL.G0[l]=spFrame(bn,n);GOL.la[l]=Math.hypot(...a);GOL.lb[l]=Math.hypot(...b)}}
function golSpot(R,taken){for(let t=0;t<900;t++){const a=R()*6.283,r=170+R()*220,x=MOUNT[0]+Math.cos(a)*r,z=MOUNT[1]+Math.sin(a)*r;
  if(zoneAt(x,z)!=='mountain'||depthAt(x,z)>.01)continue;if(Math.abs(hAt(x+4,z)-hAt(x-4,z))>2.2||Math.abs(hAt(x,z+4)-hAt(x,z-4))>2.2)continue;
  if(ALTARS.some(al=>Math.hypot(al.x-x,al.z-z)<45))continue;if(taken.some(q=>Math.hypot(q[0]-x,q[1]-z)<70))continue;return[x,z]}return[MOUNT[0]+200,MOUNT[1]+200]}
function mkGolem(x,z,i){const p=collide(x,z,.9);x=p[0];z=p[1];
 const g={x,z,y:hAt(x,z),yaw:Math.atan2(-x+MOUNT[0],-z+MOUNT[1])+PI,hx:x,hz:z,st:'dormant',t:0,hp:GOL.hp,max:GOL.hp,spd:0,aware:0,ls:[x,z],unseen:0,group:'golem'+i,rad:.95,sc:1,eye:2.2,
  flash:0,kx:0,kz:0,dead:0,deadT:0,R:null,cd:rr(.6,1.4),thCd:rr(2,4),move:null,openAt:-9,hitDone:false,golem:1,big:1,elite:1,id:i,legs:null,pitch:0,roll:0,by:null,vx:0,vz:0,
  crouch:.55,glow:0,jolt:0,ph:0,lastL:1,q:null,rock:null,homeT:0};
 g.hostile=()=>!!GOL_HOSTILE[g.st];g.open=()=>g.st==='stagger';
 g.dmgK=(kind,ux,uz)=>golDmgK(g,kind,ux,uz);
 g.hurt=(dmg,dx,dz,kind)=>{if(g.dead)return false;golReact(g,dmg,dx,dz,kind);g.hp-=dmg;g.flash=1;g.jolt=Math.min(1,g.jolt+(GOL_FULL[kind]?.9:.35));g.ls=[P.x,P.z];
  if(g.hp<=0){g.hp=0;g.dead=1;g.st='dead';g.t=0;g.deadT=0;golDrop(g);golRumble(g,1.4);spawnSparks(g.x,g.y+1.2,g.z,26,[.55,.52,.48],4);CAM.shake=Math.max(CAM.shake,.6);return true}
  if(g.st==='dormant'){golWake(g)}g.aware=1;if(g.st==='idle'||g.st==='return'){g.st='chase';g.t=0}return false};
 g.onParried=()=>{golDrop(g);g.st='stagger';g.t=0;g.flash=1;g.kx=-Math.sin(g.yaw)*2;g.kz=-Math.cos(g.yaw)*2;addPosture(g,60)};
 g.calmDown=()=>{if(!g.dead&&g.st!=='dormant'){g.aware=0;if(g.hostile()&&g.st!=='wake'){golDrop(g);g.st='return';g.t=0}}};
 g.onKilled=()=>{SYS.golemKills=(SYS.golemKills||0)+1;addXP(120,P);note('[Sistem] Kaya golemi parçalandı · +120 XP','gold');save(P)};
 g.onAlerted=()=>{if(g.st==='dormant'&&!g.dead)golWake(g)};
 GOLEMS.push(g);return g}
function golemInit(){if(!GOL.on||!MODEL.golem)return;golRest();const def=golDef();GOLM={def,geo:sculptGeo('golem'),binv:bindInv(def,null)};const R=mkRng(4517),taken=[];
 for(let i=0;i<GOL.n;i++){const s=golSpot(R,taken);taken.push(s);mkGolem(s[0],s[1],i)}
 for(const g of GOLEMS){g.R=rigObj(GOLM,{out:.008,cull:GOL.dist+10,outCol:[.06,.06,.07]});rigHide(g.R)}
 const rg=G(),RR=mkRng(77);rock(rg,0,0,0,.36,RR);grockGeo=geo(rg)}
function golRevive(g){Object.assign(g,{dead:0,hp:g.max,x:g.hx,z:g.hz,st:'dormant',t:0,aware:0,deadT:0,legs:null,by:null,pitch:0,roll:0,kx:0,kz:0,crouch:.55,glow:0,jolt:0,move:null,rock:null,pos:0});g.y=hAt(g.x,g.z)}
function golRumble(g,v=1){if(typeof sfx==='undefined'||!sfx.tone)return;const k=Math.hypot(g.x-P.x,g.z-P.z);if(k>60)return;const a=v*(1-k/65)*.16;sfx.tone(.5,70,38,a,'sawtooth');setTimeout(()=>sfx.tone(.35,55,30,a*.7,'triangle'),120)}
function golWake(g){if(g.st!=='dormant')return;g.st='wake';g.t=0;g.aware=1;g.ls=[P.x,P.z];golRumble(g,1.2);CAM.shake=Math.max(CAM.shake,Math.hypot(g.x-P.x,g.z-P.z)<20?.35:.1);
 spawnSparks(g.x,g.y+.3,g.z,16,[.5,.47,.42],3);if(!golWake.warned||GT.clock-golWake.warned>40){golWake.warned=GT.clock;note('[!] Bir kaya uyandı — KAYA GOLEMİ! Önden taş derisi sert, sırtındaki rün çekirdeğine vur.','red')}}
// damage multiplier for one blow: ux,uz = direction from Kael to the golem
function golDmgK(g,kind,ux,uz){const fx=Math.sin(g.yaw),fz=Math.cos(g.yaw),behind=fx*ux+fz*uz>.35;
 if(behind){g._tag='ÇEKİRDEK ';return GOL.back}if(GOL_FULL[kind]||g.open()||g.st==='dormant'){g._tag='';return 1}g._tag='TAŞ ';return GOL.front}
// a rock that is held (in the fist) or flying
function golDrop(g){if(g.rock&&g.rock.held){g.rock.on=0;g.rock.ob.vis=false}g.rock=null}
function golRockObj(){let r=GROCKS.find(q=>!q.on);if(!r){r={ob:obj(grockGeo,{col:[1,1,1],shade:.9,pos:[0,0,0],cull:200,out:.01,outCol:[.06,.06,.07]})};GROCKS.push(r)}Object.assign(r,{on:1,held:1,t:0,p:[0,0,0],v:[0,0,0],spin:0,src:null});return r}
function golFist(g,i){const d=g.R.def,W=d.WR&&d.WR[GB.fa[i]],Pp=d.WP&&d.WP[GB.fa[i]];if(!W)return[g.x,g.y+1,g.z];const o=r3v(W,vsub(vadd(GOL.WR[i],[i?-.02:.02,-.16,.04]),GOL.EL[i]));return[Pp[0]+o[0]*g.sc,Pp[1]+o[1]*g.sc,Pp[2]+o[2]*g.sc]}
function golThrow(g){const T=GOL.throw,r=g.rock;if(!r)return;r.held=0;r.src=g;const s=golFist(g,1);r.p=s;
 // aim with lead: flight time from distance / horizontal speed, then solve vy for that time
 const lead=.5;let tx=P.x+(P.vx||0)*lead,tz=P.z+(P.vz||0)*lead;const dx=tx-s[0],dz=tz-s[2],dh=Math.hypot(dx,dz)||1,ft=cl(dh/T.v,.35,1.8),ty=hAt(tx,tz)+.4;
 r.v=[dx/ft,(ty-s[1]+.5*T.g*ft*ft)/ft,dz/ft];r.ft=ft;r.ring=dangerRing(tx,tz,T.R,ft+.1);r.spin=rr(4,8);g.rock=null;sfx.swing&&sfx.swing()}
function updateGRocks(dt){const T=GOL.throw;for(const r of GROCKS){if(!r.on){r.ob.vis=false;continue}
 if(r.held){r.ob.vis=true;r.ob.M=mtrs(r.p,[r.t*.5,r.t,0]);r.ob.pos=r.p;continue}
 r.t+=dt;r.v[1]-=T.g*dt;r.p=[r.p[0]+r.v[0]*dt,r.p[1]+r.v[1]*dt,r.p[2]+r.v[2]*dt];r.ob.M=mtrs(r.p,[r.t*r.spin,r.t*r.spin*.7,0]);r.ob.pos=r.p;r.ob.vis=true;
 const pc=[P.x,P.y+.9,P.z],dp=Math.hypot(r.p[0]-pc[0],r.p[1]-pc[1],r.p[2]-pc[2]),gy=hAt(r.p[0],r.p[2]);
 if(dp<.9&&P.alive){hitPlayer({src:r.src,dmg:T.dmg,dir:spN([r.v[0],0,r.v[2]]).filter((_,i)=>i!==1),knock:'down',power:1,unblockable:true,name:'Kaya golemi'});golShatter(r)}
 else if(r.p[1]<gy+.2||r.t>4){if(Math.hypot(P.x-r.p[0],P.z-r.p[2])<T.R*.8&&P.alive&&P.y<gy+.9)hitPlayer({src:r.src,dmg:T.dmg*.6,dir:spN([P.x-r.p[0],0,P.z-r.p[2]]).filter((_,i)=>i!==1),knock:'flinch',power:.7,unblockable:true,name:'Kaya golemi'});golShatter(r)}}}
function golShatter(r){r.on=0;r.ob.vis=false;if(r.ring)r.ring.on=false;spawnSparks(r.p[0],hAt(r.p[0],r.p[2])+.3,r.p[2],18,[.5,.47,.42],5);CAM.shake=Math.max(CAM.shake,Math.hypot(r.p[0]-P.x,r.p[2]-P.z)<8?.35:.1);if(sfx.thud)sfx.thud()}
function golMove(g,tx,tz,v,dt){const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.05)return d;const k=Math.min(v*dt,d)/d,p=collide(g.x+dx*k,g.z+dz*k,g.rad);if(depthAt(p[0],p[1])>.2)return d;g.x=p[0];g.z=p[1];return d}
function golStart(g,mv){g.move=mv;g.st='windup';g.t=0;g.hitDone=false;g.openAt=-9;
 if(mv==='slam'){const f=GOL.slam,fx=Math.sin(g.yaw),fz=Math.cos(g.yaw);g.slamAt=[g.x+fx*f.fwd*g.sc,g.z+fz*f.fwd*g.sc];g.ring=dangerRing(g.slamAt[0],g.slamAt[1],f.R*g.sc,f.windup+f.strike*f.hitU+.05)}
 if(mv==='throw'){g.thCd=GOL.throw.cd}golRumble(g,.6)}
function updateGolem(g,dt){g.t+=dt;golReactTick(g,dt);g.flash=Math.max(0,g.flash-dt*6);g.cd-=dt;g.thCd-=dt;g.jolt=Math.max(0,g.jolt-dt*3);const d=Math.hypot(P.x-g.x,P.z-g.z),px=g.x,pz=g.z;
 if(Math.abs(g.kx)+Math.abs(g.kz)>.05){const p=collide(g.x+g.kx*dt,g.z+g.kz*dt,g.rad);g.x=p[0];g.z=p[1];const k=Math.exp(-dt*5);g.kx*=k;g.kz*=k}
 let crT=0,glowT=1;
 if(g.dead){g.deadT+=dt;g.spd=0;g.vx=g.vz=0;if(g.deadT>GOL.respawn&&d>110)golRevive(g);else{golPose(g,dt);return}}
 if(g.st==='dormant'){crT=.55;glowT=0;g.y=hAt(g.x,g.z);const wr=P.crouch?GOL.wakeRc:GOL.wakeR;if(P.alive&&(d<wr||d<14&&(P.noise||0)>10))golWake(g)}
 else{const sees=senseTick(g,P,dt,GOL.range,1.2);if(sees||d<5&&P.alive){g.ls=[P.x,P.z];g.unseen=0}else g.unseen=(g.unseen||0)+dt}
 const home=Math.hypot(g.x-g.hx,g.z-g.hz),B=GOL;
 switch(g.st){
 case'wake':crT=.55*(1-sst(.2,1.8,g.t));glowT=sst(0,1.2,g.t);agentFace(g,P.x,P.z,dt,1.2);if(g.t>2.2){g.st='chase';g.t=0;alertGroup(g,P,30,GOLEMS)}break;
 case'idle':agentFace(g,g.ls[0],g.ls[1],dt,1.5);if(g.t>6){g.st='return';g.t=0}break;
 case'return':if(golMove(g,g.hx,g.hz,B.walkV,dt)<1.2||g.t>60){g.homeT+=dt;if(g.homeT>3){g.st='dormant';g.t=0;g.homeT=0;g.aware=0}}else{agentFace(g,g.hx,g.hz,dt,2)}glowT=.6;break;
 case'chase':{if(!P.alive||home>B.leash||g.unseen>8){g.st='return';g.t=0;g.aware=0;g.homeT=0;break}
  const tx=g.unseen<1?P.x:g.ls[0],tz=g.unseen<1?P.z:g.ls[1];agentFace(g,tx,tz,dt,2.2);const fa=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));
  if(g.cd<=0&&g.unseen<1&&P.st!=='dead'&&fa<.6){
   if(d<B.slam.r*g.sc&&(rnd()<.4||g.lastMove==='swipe'&&rnd()<.7)){golStart(g,'slam');g.lastMove='slam';break}
   if(d<B.swipe.r*g.sc){golStart(g,'swipe');g.lastMove='swipe';break}
   if(d>B.throw.min&&d<B.throw.max&&g.thCd<=0){golStart(g,'throw');g.lastMove='throw';break}}
  if(d>2.2*g.sc)golMove(g,tx,tz,d>9?B.chaseV:B.chaseV*.75,dt);break}
 case'windup':{const mv=g.move,W=B[mv];if(mv!=='slam')agentFace(g,P.x,P.z,dt,mv==='throw'?3:2.4);
  if(mv==='swipe'&&g.t>=W.parry&&g.openAt<0)g.openAt=GT.clock;
  if(mv==='throw'&&g.t>=W.grab&&!g.rock){g.rock=golRockObj();g.rock.src=g;spawnSparks(g.x+Math.sin(g.yaw)*1.3,g.y+.2,g.z+Math.cos(g.yaw)*1.3,12,[.5,.47,.42],3);if(sfx.thud)sfx.thud()}
  if(mv==='throw'&&g.rock&&g.rock.held&&g.R.def.WP)g.rock.p=golFist(g,1);
  if(mv==='throw'&&g.t>=W.rel){golThrow(g);g.st='recover';g.t=0;g.recT=1.1;break}
  if(mv!=='throw'&&g.t>=W.windup){g.st='strike';g.t=0;if(sfx.swing)sfx.swing()}break}
 case'strike':{const mv=g.move,W=B[mv],u=g.t/W.strike,fx=Math.sin(g.yaw),fz=Math.cos(g.yaw);
  if(!g.hitDone&&u>=W.hitU){g.hitDone=true;
   if(mv==='swipe'){const a=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));if(d<W.reach*g.sc+.3&&a<W.arc&&P.y<g.y+2.6)hitPlayer({src:g,dmg:W.dmg,guard:W.guard,dir:[fx,fz],knock:'flinch',power:1,parryFrom:g.openAt,name:'Kaya golemi'})}
   else{const s=g.slamAt;spawnSparks(s[0],hAt(s[0],s[1])+.2,s[1],28,[.55,.5,.45],6);CAM.shake=Math.max(CAM.shake,Math.hypot(s[0]-P.x,s[1]-P.z)<12?.85:.25);if(sfx.thud)sfx.thud();golRumble(g,1);
    if(Math.hypot(P.x-s[0],P.z-s[1])<W.R*g.sc&&P.y<hAt(P.x,P.z)+.8)hitPlayer({src:g,dmg:W.dmg,dir:spN([P.x-s[0],0,P.z-s[1]]).filter((_,i)=>i!==1),knock:'down',power:1.1,unblockable:true,name:'Kaya golemi'})}}
  if(u>=1){g.st='recover';g.t=0;g.recT=mv==='slam'?1.5:.9}break}
 case'recover':if(g.t>g.recT){g.st='chase';g.t=0;g.cd=rr(1.2,2.4)}break;
 case'stagger':if(g.t>1.6){g.st='chase';g.t=0;g.cd=rr(.8,1.4)}break}
 if(g.st!=='dormant'&&g.st!=='return'&&home>B.leash+12){g.st='return';g.t=0;g.homeT=0}
 if(g.st!=='windup'&&g.st!=='strike'&&g.rock&&g.rock.held)golDrop(g);
 g.y=hAt(g.x,g.z);
 const k=Math.min(1,dt*8),ivx=(g.x-px)/Math.max(dt,1e-4),ivz=(g.z-pz)/Math.max(dt,1e-4);g.vx+=(ivx-g.vx)*k;g.vz+=(ivz-g.vz)*k;g.spd=Math.hypot(g.vx,g.vz);
 g.crouch+=(crT-g.crouch)*Math.min(1,dt*(g.st==='wake'?2:4));g.glow+=(glowT-g.glow)*Math.min(1,dt*3);
 golPose(g,dt)}
// ---- legs: biped stepping with world-pinned feet
function golHome(g,l,lead){const F=GOL.AN[l],c=Math.cos(g.yaw),sn=Math.sin(g.yaw),sc=g.sc,x=g.x+(F[0]*c+F[2]*sn)*sc+g.vx*lead,z=g.z+(-F[0]*sn+F[2]*c)*sc+g.vz*lead;return[x,hAt(x,z),z]}
function golLegs(g,dt){const S=GOL.step,sc=g.sc,wy=g._yw===undefined?0:angd(g.yaw,g._yw)/Math.max(dt,1e-4);g._yw=g.yaw;g.wy=(g.wy||0)+(wy-(g.wy||0))*Math.min(1,dt*8);
 if(!g.legs){g.legs=[0,1].map(l=>({p:golHome(g,l,0),sw:0,u:1,s0:null,s1:null,dur:S.dur}))}
 const L=g.legs,lead=S.lead;
 for(let l=0;l<2;l++){const q=L[l];if(!q.sw)continue;q.s1=golHome(g,l,lead);q.u+=dt/q.dur;if(q.u>=1){q.sw=0;q.u=1;q.p=[q.s1[0],hAt(q.s1[0],q.s1[2]),q.s1[2]];if(g.spd>.5&&Math.hypot(g.x-P.x,g.z-P.z)<30){CAM.shake=Math.max(CAM.shake,.06);if(sfx.tone)sfx.tone(.12,60,40,.05,'triangle')}}}
 if(!GOL.lock||g.dead||g.crouch>.4){for(let l=0;l<2;l++){if(!L[l].sw)L[l].p=golHome(g,l,0)}if(g.dead)return}
 const err=L.map((q,l)=>{const h=golHome(g,l,lead),e=Math.hypot(q.p[0]-h[0],q.p[2]-h[2]);if(e>2.5*sc){q.p=h;q.sw=0;return 0}return e});
 if(L[0].sw||L[1].sw)return;
 const still=g.spd<.1&&Math.abs(g.wy)<.15,thr=still?.06*sc:S.r*sc;let l=err[0]>thr&&err[1]>thr?1-g.lastL:err[0]>err[1]?0:1;if(err[l]<=thr)return;
 const q=L[l];q.sw=1;q.u=0;q.dur=S.dur*(still?1.2:1);q.s0=q.p.slice();q.s1=golHome(g,l,lead);g.lastL=l}
function golFoot(g,l){const q=g.legs[l];if(!q.sw)return q.p;const e=sst(0,1,q.u),a=q.s0,b=q.s1;return[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+Math.sin(PI*q.u)*GOL.step.lift*g.sc,a[2]+(b[2]-a[2])*e]}
function golLegIK(rot,l,t){const h=GOL.HIP[l],a=GOL.la[l],b=GOL.lb[l],v=[t[0]-h[0],t[1]-h[1],t[2]-h[2]],d=Math.hypot(v[0],v[1],v[2])||1e-4,dc=cl(d,Math.abs(a-b)+.02,(a+b)*.995);
 const e1=[v[0]/d,v[1]/d,v[2]/d],p=[0,0,1],pd=e1[2];let e2=[p[0]-pd*e1[0],p[1]-pd*e1[1],p[2]-pd*e1[2]];if(Math.hypot(...e2)<1e-4)e2=[0,1,0];e2=spN(e2);
 const ca=cl((a*a+dc*dc-b*b)/(2*a*dc),-1,1),sa=Math.sqrt(1-ca*ca),kn=[h[0]+(e1[0]*ca+e2[0]*sa)*a,h[1]+(e1[1]*ca+e2[1]*sa)*a,h[2]+(e1[2]*ca+e2[2]*sa)*a];
 const ft=[h[0]+e1[0]*dc,h[1]+e1[1]*dc,h[2]+e1[2]*dc],fd=spN(vsub(kn,h)),td=spN(vsub(ft,kn));let n=spX(fd,td);if(Math.hypot(...n)<1e-5)n=[1,0,0];n=spN(n);if(n[0]<0)n=[-n[0],-n[1],-n[2]];
 const Rf=r3m(spFrame(fd,n),spT(GOL.F0[l])),Rt=r3m(spFrame(td,n),spT(GOL.G0[l]));rot[GB.th[l]]=Rf;rot[GB.sh[l]]=r3m(spT(Rf),Rt);return d/(a+b)}
// ---- arm / body pose targets per state (euler angles, local to the parent bone), smoothed per golem
function golTargets(g,time){const T={chP:0,chY:0,chR:0,hdP:0,hdY:0,ua:[[0,0,0],[0,0,0]],fa:[[0,0,0],[0,0,0]],lift:0},s=g.st,u=g.t,sw=Math.sin(g.ph||0);
 const walk=Math.min(1,g.spd/1.5);T.ua[0][0]=-sw*.3*walk;T.ua[1][0]=sw*.3*walk;T.fa[0][0]=-.2*walk;T.fa[1][0]=-.2*walk;T.chY=-sw*.08*walk;T.chP=.08+.06*walk;
 T.chP+=Math.sin(time*1.1+g.id)*.015;
 if(s==='dormant'||s==='wake'&&u<.8){T.chP=.75;T.hdP=.45;T.ua[0]=[-.55,0,-.25];T.ua[1]=[-.55,0,.25];T.fa[0]=[-.9,0,0];T.fa[1]=[-.9,0,0]}
 else if(s==='wake'){const k=sst(.8,2.1,u);T.chP=lp(.75,-.15,k)+.15*sst(1.7,2.2,u);T.hdP=lp(.45,-.2,k);T.ua[0]=[lp(-.55,-.4,k),0,lp(-.25,.5,k)];T.ua[1]=[lp(-.55,-.4,k),0,lp(.25,-.5,k)];T.fa[0]=[-.9*(1-k)-.4*k,0,0];T.fa[1]=[-.9*(1-k)-.4*k,0,0]}
 else if(s==='windup'||s==='strike'){const mv=g.move,W=GOL[mv];
  if(mv==='swipe'){const a=s==='windup'?sst(0,W.windup*.75,u):1,b=s==='strike'?sst(0,W.strike*.6,u):0;
   T.chY=lp(lp(0,-.6,a),.75,b);T.chP=.12;T.ua[1]=[lp(lp(0,.35,a),-1.2,b),0,lp(lp(0,-1.35,a),-.25,b)];T.fa[1]=[lp(-.3,-.5,b),0,0];T.ua[0]=[-.2,0,.2];T.hdY=T.chY*-.4}
  else if(mv==='slam'){const a=s==='windup'?sst(0,W.windup*.8,u):1,b=s==='strike'?sst(0,W.strike*W.hitU,u):0;
   T.chP=lp(lp(.1,-.3,a),.6,b);T.lift=lp(.12*a,-.18,b);T.hdP=lp(-.2*a,.2,b);for(const i of[0,1]){const sg=i?-1:1;T.ua[i]=[lp(lp(0,-2.7,a),-1.0,b),0,sg*lp(.15,.05,b)];T.fa[i]=[lp(-.5*a,-.1,b),0,0]}}
  else if(mv==='throw'){const a=sst(0,W.grab,u),c=sst(W.grab,W.rel-.15,u),e=sst(W.rel-.15,W.rel,u);
   T.chP=lp(lp(.1,.7,a),-.35,c)+.55*e;T.lift=lp(-.3*a,.1,c);T.chY=lp(0,-.3,c)+.5*e;T.ua[1]=[lp(lp(0,-.95,a),-2.8,c)+1.6*e,0,lp(-.2*a,-.35,c)];T.fa[1]=[lp(-.2,-.8,c)+.5*e,0,0];T.ua[0]=[lp(0,-.45,a),0,.2*a];T.fa[0]=[-.5*a,0,0]}}
 else if(s==='recover'){const b=1-sst(0,g.recT||1,u);if(g.move==='slam'){T.chP=.6*b+.08;T.lift=-.18*b;for(const i of[0,1])T.ua[i]=[-1.0*b,0,0]}else if(g.move==='swipe'){T.chY=.75*b;T.ua[1]=[-1.2*b,0,-.25*b]}else{T.chP=.4*b;T.ua[1]=[-1.2*b,0,0]}}
 else if(s==='stagger'){const w=Math.sin(u*9)*(1-u/1.6);T.chP=-.45+w*.1;T.hdP=-.35;T.chR=w*.12;T.ua[0]=[.3,0,.7];T.ua[1]=[.3,0,-.7];T.lift=-.05}
 else if(s==='dead'){const k=sst(0,1.3,u);T.chP=1.25*k;T.hdP=.6*k;T.chR=.25*k;T.ua[0]=[-.3*k,0,1.1*k];T.ua[1]=[-.6*k,0,-1.3*k];T.fa[0]=[-.4*k,0,0];T.fa[1]=[-.9*k,0,0]}
 if(!GRX.on)T.chP+=g.jolt*-.12;return T}
function golPose(g,dt){if(!g.R)return;const time=GT.time,sc=g.sc;golLegs(g,dt);
 g.ph=(g.ph||0)+dt*(g.spd/(GOL.step.r*2.2*sc))*PI;
 const T=golTargets(g,time),k=Math.min(1,dt*(g.st==='strike'?18:g.st==='windup'?7:5));if(!g.pz)g.pz=JSON.parse(JSON.stringify(T));const Z=g.pz;
 const sm=(a,b)=>a+(b-a)*k;for(const key of['chP','chY','chR','hdP','hdY','lift'])Z[key]=g.st==='strike'?sm(Z[key],T[key]):sm(Z[key],T[key]);for(const i of[0,1])for(const j of[0,1,2]){Z.ua[i][j]=sm(Z.ua[i][j],T.ua[i][j]);Z.fa[i][j]=sm(Z.fa[i][j],T.fa[i][j])}
 // body: height / pitch / roll from the ground under the feet; dead: the heap sinks to the ground
 const fl=g.dead?sst(0,1.3,g.t):0;let ya=0,yf=0;const F=[golFoot(g,0),golFoot(g,1)];for(const f of F){const h=hAt(f[0],f[2]);ya+=h/2}
 const pT=0,rT=cl(Math.atan2(hAt(F[0][0],F[0][2])-hAt(F[1][0],F[1][2]),.76*sc),-.25,.25)*.5,kk=Math.min(1,dt*8);
 const yT=Math.min(ya,g.y+.15*sc);if(g.by===null||Math.abs(g.by-yT)>2){g.by=yT;g.roll=rT}else{g.by+=(yT-g.by)*kk;g.roll+=(rT-g.roll)*kk}
 const sway=g.legs&&g.spd>.3?Math.sin(g.ph)*.04:0,bob=g.spd>.3?-Math.abs(Math.cos(g.ph))*.04*sc:Math.sin(time*1.1+g.id)*.008*sc;
 let y=g.by+(GOL.H-g.crouch-.62*fl+Z.lift-GOL.bend-GOL.bendV*Math.min(1,g.spd/2))*sc+bob;
 const rx=GRX.on&&g.rx&&!g.dead?g.rx:GRX0;y+=rx.y*sc;
 const extra=eul(rx.p,0,g.roll+sway+rx.r+(g.dead?.15*fl:0)),base=r3m(rY(g.yaw),extra),rot=[];rot[0]=R3I;
 rot[GB.chest]=eul(Z.chP+rx.p*GRX.chest,Z.chY+rx.w,Z.chR+rx.r*GRX.chest);rot[GB.head]=eul(Z.hdP-Z.chP*.35+rx.p*GRX.head,Z.hdY+rx.w*GRX.head,rx.r*GRX.head);
 for(const i of[0,1]){rot[GB.ua[i]]=eul(Z.ua[i][0]-rx.p*GRX.arm,Z.ua[i][1],Z.ua[i][2]+(i?-1:1)*Math.abs(rx.r)*GRX.arm*.5);rot[GB.fa[i]]=eul(Z.fa[i][0],Z.fa[i][1],Z.fa[i][2])}
 // leg solve; if a leg would still over-reach (long stride, a foot on lower ground) the pelvis sinks until it fits
 const legs=()=>{let m=0;for(let l=0;l<2;l++){let f=F[l];if(fl>0){const sd=l?-1:1;f=[f[0]+Math.cos(g.yaw)*sd*.3*fl,f[1],f[2]-Math.sin(g.yaw)*sd*.3*fl]}
  const v=[f[0]-g.x,f[1]+.12*sc-y,f[2]-g.z],t=[(base[0]*v[0]+base[3]*v[1]+base[6]*v[2])/sc,(base[1]*v[0]+base[4]*v[1]+base[7]*v[2])/sc,(base[2]*v[0]+base[5]*v[1]+base[8]*v[2])/sc];m=Math.max(m,golLegIK(rot,l,t))}return m};
 g.reach=legs();for(let it=0;it<3&&g.reach>GOL.maxReach;it++){y-=(g.reach-GOL.maxReach+.004)*(GOL.la[0]+GOL.lb[0])*sc*1.15;g.reach=legs()}
 g.q={x:g.x,y,z:g.z,rot,extra};rigFK(g.R.def,rot,[g.x,y,g.z],g.yaw,sc,g.R.ob.bones,extra)}
// ---- directional hit reaction (run 82). Golems never flinch (no state change, the attack goes on), but the stone body
// now shows where a blow lands: a heavy, low-frequency damped spring tips the whole body (feet stay pinned: the legs are
// solved under it) and the chest/head follow further. From the front it rocks back, from behind (the rune core) it is
// shoved forward and the core flares, from the side it tilts away from the blow (the struck shoulder lifts) and the
// chest twists away. The arms swing against the motion. Stone chips burst from the struck face. Heavy blows, skills and
// finishers kick ×1.4, a golem in its windup/strike (committed) only ×0.55. GRX.on=0 restores the old jolt.
const GRX={on:1,K:60,damp:.5,pitch:.12,roll:.11,twist:.16,drop:.045,chest:.9,head:.6,arm:1.4,core:1.35,heavy:1.4,busy:.55,coreT:.6};
const GRX0={p:0,r:0,y:0,w:0};
function golReact(g,dmg,dx,dz,kind){const l=Math.hypot(dx,dz);if(l<1e-6){dx=-Math.sin(g.yaw);dz=-Math.cos(g.yaw)}else{dx/=l;dz/=l}g.hdx=dx;g.hdz=dz;if(!GRX.on)return;
 const c=Math.cos(g.yaw),sn=Math.sin(g.yaw),px=dx*c-dz*sn,pz=dx*sn+dz*c,core=pz>.35,
  k=cl(dmg/22,.5,1.3)*(GOL_FULL[kind]?GRX.heavy:1)*(core?GRX.core:1)*(g.st==='windup'||g.st==='strike'?GRX.busy:1)*(g.st==='dormant'?.6:1),w=Math.sqrt(GRX.K)*1.6*k;
 if(!g.rx)g.rx={p:0,r:0,y:0,w:0,vp:0,vr:0,vy:0,vw:0};const r=g.rx;
 r.vp+=pz*GRX.pitch*w;r.vr+=-px*GRX.roll*w;r.vy+=-GRX.drop*w;r.vw+=px*GRX.twist*w*(Math.abs(pz)<.7?1:.3);
 if(core)g.coreT=GRX.coreT;
 if(g.R){const hx=g.x-dx*g.rad*.9,hz=g.z-dz*g.rad*.9;spawnSparks(hx,g.y+1.3*g.sc,hz,Math.round(6+6*k),core?[.45,.75,1]:[.55,.52,.47],2.5+k)}}
function golReactTick(g,dt){g.coreT=Math.max(0,(g.coreT||0)-dt);const r=g.rx;if(!r)return;if(g.dead){g.rx=null;return}
 const K=GRX.K,C=2*Math.sqrt(K)*GRX.damp,n=Math.ceil(dt*120),h=dt/n;
 for(let i=0;i<n;i++)for(const a of['p','r','y','w']){const v='v'+a;r[v]+=(-K*r[a]-C*r[v])*h;r[a]+=r[v]*h}
 if(Math.abs(r.p)+Math.abs(r.r)+Math.abs(r.y)+Math.abs(r.w)+(Math.abs(r.vp)+Math.abs(r.vr)+Math.abs(r.vy)+Math.abs(r.vw))*.05<1e-5)g.rx=null}
function updateGolems(dt){if(!GOLEMS.length)return;for(const g of GOLEMS)if(Math.hypot(g.x-P.x,g.z-P.z)<220)updateGolem(g,dt);updateGRocks(dt)}
function drawGolems(time){for(const g of GOLEMS){const d=Math.hypot(g.x-P.x,g.z-P.z);if(d>GOL.dist||!g.q){rigHide(g.R);continue}const q=g.q;
 rigDraw(g.R,q.x,q.y,q.z,g.yaw,g.sc,q.rot,1.35,q.extra);const ob=g.R.ob;ob.flash=g.flash;ob.col=g.st==='stagger'?[1.12,1.06,.86]:[1,1,1];
 const pulse=g.st==='windup'?.35+.35*Math.sin(time*18):0,gl=g.dead?0:g.glow;ob.em=gl>.02?[(.3+pulse)*gl,(.6+pulse)*gl,(.9+pulse)*gl]:[-.6,-1.6,-2.4];if(gl>.02&&gl<1)ob.em=[lp(-.6,.3,gl),lp(-1.6,.6,gl),lp(-2.4,.9,gl)];
 if(GRX.on&&g.coreT>0&&!g.dead){const f=g.coreT/GRX.coreT;ob.em=[ob.em[0]+.5*f,ob.em[1]+.9*f,ob.em[2]+1.2*f]}}}
