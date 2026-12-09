// ===================== Ak Kurt — the White Wolf (features 4 + 5) =====================
// SENARYO.md: "dolunay gecesi Kara Orman'da beyaz bir kurt; evcilleştirilirse en güçlü yoldaş kurt."
// One unique wolf on the normal wolf rig/model (40-wolves.js), drawn white (AKURT.tint) and bigger (AKURT.sc).
// PRESENCE: it is only in the world at night (GT.night). At dusk it appears at its den in the Kara Orman (a howl and a
//   note the first time each night); at dawn, unless it is fighting or has yielded, it trots off and is gone.
//   While it is away it is not in `wolves` at all, so nothing else (AI, lock-on, radar) sees it.
// SHY: seen by Kael standing within AKURT.shyR m, or sprinting within AKURT.runR m, it bolts ('aflee') and comes back
//   to the den later. Crouched, Kael can creep in: it watches him ('awatch', head up, facing him). Within AKURT.closeR m
//   it CHALLENGES him ('achal': a 1.6 s howl) and fights. Hitting it first also starts the fight.
// FIGHT: the normal wolf combat AI (windup / pounce / circle / evade, parry, dodge), but bigger, faster (AKURT.chaseK),
//   harder bites (AKURT.dmgK), and every pounce is followed by a quicker second pounce (the chain) — still telegraphed.
//   It never dies: at AKURT.yieldK of its health it YIELDS ('ayield': lies down, head low, tail tucked). Leaving its
//   den by more than AKURT.leash m makes it break off, heal and go home.
// TAMING: crouch next to the yielded wolf and ETKİLEŞ with raw meat -> Kael kneels and feeds it -> tamed at FULL
//   strength (ordinary tamed wolves get 75 %). Striking a yielded wolf (after a 1.2 s grace) is a betrayal: it flees,
//   heals and the fight has to be won again. Feeding a wild Ak Kurt without a fight is refused.
// COMPANION: follows Kael day and night, attacks any foe near him (not just wolves: goblins, skeletons, spiders,
//   crocodiles; not the dragon), AKURT.bite damage per bite scaled by Kael's level. At 0 HP it goes down for
//   AKURT.downT s and gets back up at half health (it never dies). Saved as SYS.akKurt and rejoins Kael on load.
// AKURT.on=0 removes it.
const AKURT={on:1,hp:180,sc:1.32,tint:[1.95,1.95,2.08],lvAdd:2,shyR:22,runR:32,seeR:40,seeRc:26,closeR:8.5,smellR:5,yieldK:.25,
 grace:1.2,leash:75,chaseK:1.15,dmgK:1.8,chainT:.5,fleeV:9,fleeT:5,downT:20,bite:16,biteCd:.85,guardR:16,follow:2.8,
 w:null,den:null,nightSeen:0,log:[]};
function akLog(s){AKURT.log.push(s);if(AKURT.log.length>40)AKURT.log.shift()}
// den: a dry, gentle spot deep in the Kara Orman, away from the spider nests and Kül Yele's den
function akDenSpot(){const R=mkRng(9191);for(let k=0;k<4000;k++){const x=-560-R()*620,z=-650+R()*1300;
  if(zoneAt(x,z)!=='dense'||depthAt(x,z)>0||waterAt(x,z)>-50&&hAt(x,z)<waterAt(x,z)+1)continue;
  if(Math.abs(hAt(x+3,z)-hAt(x-3,z))+Math.abs(hAt(x,z+3)-hAt(x,z-3))>1.6)continue;
  if(Math.hypot(x-DEN[0],z-DEN[1])<120)continue;if(SPIDERS.some(s=>Math.hypot(s.hx-x,s.hz-z)<70))continue;
  if(typeof ALTARS!=='undefined'&&ALTARS.some(a=>Math.hypot(a.x-x,a.z-z)<40))continue;
  const[cx,cz]=collide(x,z,1);if(akOpen(cx,cz,20).length<5)continue;return[cx,cz]}return collide(-820,420,1)}
// directions (of 8) with a clear line of sight r m out: the den is a small glade, so Kael can be seen coming
function akOpen(x,z,r){const out=[];for(let i=0;i<8;i++){const a=i*PI/4;if(los(x,z,x+Math.sin(a)*r,z+Math.cos(a)*r,1))out.push(a)}return out}
function akInit(){if(!AKURT.on||AKURT.w)return;const[x,z]=akDenSpot();AKURT.den=[x,z];
 const s0=_s,w=mkWolf(x,z,{yaw:0,sc:AKURT.sc});_s=s0;// keep the shared random stream untouched (tests replay it)
 wolves.splice(wolves.indexOf(w),1);w.white=1;w.title='AK KURT';w.spdK=AKURT.chaseK;w.dmgK=AKURT.dmgK;scaleFoe(w,regionLevel(x,z)+AKURT.lvAdd,AKURT.hp);w.st='idle';AKURT.w=w;
 if(SYS.akKurt){w.tame=true;akNear(w);wolves.push(w)}}
function akNear(w){const a=P.yaw+PI-.9;const p=collide(P.x+Math.sin(a)*AKURT.follow,P.z+Math.cos(a)*AKURT.follow,.6);w.x=p[0];w.z=p[1];w.y=hAt(w.x,w.z);w.st='idle';w.t=0;w.dead=0;w.roll=0;w.crouch=0}
const akIn=()=>!!AKURT.w&&wolves.includes(AKURT.w);
function akShow(){const w=AKURT.w;if(akIn())return;w.x=AKURT.den[0];w.z=AKURT.den[1];w.y=hAt(w.x,w.z);w.st='idle';w.t=0;w.hp=w.max;w.aware=0;w.calm=0;w.air=0;w.pitch=0;w.crouch=0;w.roll=0;w.dead=0;w.kx=w.kz=0;w.chain=0;wolves.push(w);akLog('show')}
function akHide(){const w=AKURT.w;const i=wolves.indexOf(w);if(i>=0)wolves.splice(i,1);if(P.pinBy===w)P.pinBy=null;akLog('hide')}
// once per frame, before the wolf loop: night presence, the dusk howl
function akTick(dt){const w=AKURT.w;if(!AKURT.on||!w)return;
 if(w.tame){if(!akIn()){akNear(w);wolves.push(w)}return}
 if(GT.night){if(!akIn())akShow();if(!AKURT.nightSeen){AKURT.nightSeen=1;if(Math.hypot(P.x-w.x,P.z-w.z)<500){sfx.howl&&sfx.howl();note('Kara Orman\'dan uzun, berrak bir uluma… Ak Kurt avda.','gold')}}}
 else{AKURT.nightSeen=0;if(akIn()&&!hostileSt(w)&&w.st!=='ayield'&&w.st!=='achal'&&w.st!=='afade'){w.st='afade';w.t=0}}}
const akTint=w=>w.tame?[1.85,1.95,2.15]:AKURT.tint;
// takes the hit instead of wolfHurt when it returns true
function akHurt(w,dmg,dx,dz,P){
 if(w.tame){if(w.hp-dmg<=0){w.hp=0;w.st='adown';w.t=0;w.flash=1;w.air=0;w.pitch=0;note('Ak Kurt yere düştü — birazdan kalkar','red');return true}return false}
 if(w.st==='ayield'){if(w.t<AKURT.grace)return true;w.st='aflee';w.t=0;w.hp=w.max;w.flash=1;AKURT.betray=(AKURT.betray||0)+1;akLog('betray');
  note('[!] Boyun eğmiş kurda vurdun. Ak Kurt güvenini yitirdi ve kaçtı.','red');return true}
 if(w.st==='aflee'||w.st==='afade')return true;
 if(w.hp-dmg<=w.max*AKURT.yieldK){w.hp=Math.round(w.max*AKURT.yieldK);w.st='ayield';w.t=0;w.flash=1;w.kx=dx*4;w.kz=dz*4;w.air=0;w.pitch=0;w.aware=0;
  if(P.pinBy===w)P.pinBy=null;if(!w.yielded){w.yielded=1;addXP(60,P)}akLog('yield');
  note('[Sistem] Ak Kurt boyun eğdi! EĞİL ve ona çiğ et uzat (ETKİLEŞ).','gold');GT.stop=Math.max(GT.stop,.15);return true}
 return false}
// the White Wolf's own brain; returns true when it handled this frame (else the normal wolf combat AI runs)
function akUpdate(w,P,dt,GS){const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz),den=AKURT.den,dd=Math.hypot(w.x-den[0],w.z-den[1]);
 if(w.tame)return akCompanion(w,P,dt,d);
 switch(w.st){
 case'ayield':w.spd=lp(w.spd,0,.3);w.crouch=lp(w.crouch,.95,Math.min(1,dt*4));w.hpit=lp(w.hpit||0,.45,.1);w.hyaw=lp(w.hyaw,0,.1);w.jaw=lp(w.jaw,0,.2);w.tail=lp(w.tail,-.7,.1);
  if(d<12)wolfFace(w,P.x,P.z,dt,1.5);if(d>40||w.t>90){w.st='aflee';w.t=0;w.hp=w.max;akLog('yieldGone')}w.y=hAt(w.x,w.z);return true;
 case'achal':w.spd=lp(w.spd,0,.3);w.crouch=lp(w.crouch,0,.2);wolfFace(w,P.x,P.z,dt,6);w.hpit=lp(w.hpit||0,w.t<1.3?-.9:0,.2);w.jaw=w.t<1.3?.9:.3;
  if(w.t>1.6){w.st='chase';w.t=0;w.hpit=0;w.aware=1;w.unseen=0;w.ls=[P.x,P.z];w.chain=0;GS.onAggro(w);akLog('fight')}w.y=hAt(w.x,w.z);return true;
 case'aflee':case'afade':{w.hpit=lp(w.hpit||0,0,.2);w.crouch=lp(w.crouch,0,.2);w.jaw=lp(w.jaw,.2,.1);const k=d||1,ax=w.x-dx/k*20,az=w.z-dz/k*20;
  wolfMove(w,ax,az,w.st==='afade'?6:AKURT.fleeV,dt,6);
  if(w.st==='afade'){if(d>45||w.t>8){akHide();return true}}
  else if(w.t>AKURT.fleeT&&d>30||w.t>12){w.st='return';w.t=0;w.aware=0;w.hp=w.max}w.y=hAt(w.x,w.z);return true}}
 if(hostileSt(w)){// the fight: leash, the chained second pounce; the rest is the normal wolf combat AI
  if(dd>AKURT.leash&&w.st!=='pounce'&&w.st!=='pin'){if(P.pinBy===w)P.pinBy=null;w.st='aflee';w.t=0;w.hp=w.max;w.air=0;w.pitch=0;note('Ak Kurt inine döndü','yel');akLog('leash');return true}
  if(w.st==='recover'&&!w.chain&&w.t>.25&&d<8&&P.alive&&P.st!=='down'&&P.st!=='getup'){w.chain=1;w.st='windup';w.t=AKURT.chainT;w.dodged=false;w.resolved=false;GS.onWindup(w);akLog('chain')}
  else if(w.st==='chase'||w.st==='circle')w.chain=0;return false}
 // calm: perception of its own (farther sight, shy of a standing Kael)
 w.seeT=(w.seeT||0)-dt;if(w.seeT<=0){w.seeT=.1;w.sees=P.alive&&d<(P.crouch?AKURT.seeRc:AKURT.seeR)&&Math.abs(angd(Math.atan2(dx,dz),w.yaw+w.hyaw))<SENSE.fov*1.2&&los(w.x,w.z,P.x,P.z,1)}
 const loud=P.alive&&(P.sprinting&&d<AKURT.runR||(P.noise>0&&d<P.noise));if(!w.sees&&P.alive&&d<AKURT.smellR)w.sees=true;// close enough to smell him
 if(w.sees||loud){if(!P.crouch&&d<AKURT.shyR||P.sprinting&&d<AKURT.runR||loud&&!w.sees){w.st='aflee';w.t=0;if(!AKURT.shyNote){AKURT.shyNote=1;note('Ak Kurt ürktü — EĞİL ve sessizce yaklaş','yel')}akLog('shy');w.y=hAt(w.x,w.z);return true}
  if(d<AKURT.closeR){w.st='achal';w.t=0;sfx.howl&&sfx.howl();CAM.shake=Math.max(CAM.shake,.35);note('[!] Ak Kurt meydan okuyor! Yenersen boyun eğer.','red');akLog('challenge');w.y=hAt(w.x,w.z);return true}
  w.st='awatch';w.spd=lp(w.spd,0,.3);wolfFace(w,P.x,P.z,dt,3);w.hpit=lp(w.hpit||0,-.25,.1);w.crouch=lp(w.crouch,0,.1);w.jaw=lp(w.jaw,0,.1);w.tail=lp(w.tail,0,.1);w.y=hAt(w.x,w.z);return true}
 if(w.st==='awatch'){if(w.t>3){w.st='idle';w.t=0}w.y=hAt(w.x,w.z);return true}
 w.hpit=lp(w.hpit||0,0,.1);
 if(w.st==='return'){if(wolfMove(w,den[0],den[1],2.6,dt,3)<2||w.t>40){w.st='idle';w.t=0}w.y=hAt(w.x,w.z);return true}
 if(w.st==='wander'){if(wolfMove(w,w.tx,w.tz,1.4,dt,3)<1||w.t>12){w.st='idle';w.t=0}w.y=hAt(w.x,w.z);return true}
 w.st='idle';w.spd=lp(w.spd,0,.2);w.hyaw=Math.sin(w.t*.6+w.ph)*.6;if(w.t>rr(4,8)){w.st='wander';w.t=0;const a=rnd()*6.28,r=rr(3,12);w.tx=den[0]+Math.cos(a)*r;w.tz=den[1]+Math.sin(a)*r}
 w.y=hAt(w.x,w.z);return true}
// tamed: follow, guard Kael against any foe, go down instead of dying
function akCompanion(w,P,dt,d){w.hpit=lp(w.hpit||0,0,.2);
 if(w.st==='adown'){w.spd=0;w.crouch=lp(w.crouch,1,.2);w.roll=lp(w.roll,1.2,Math.min(1,dt*5));w.jaw=.3;if(w.t>AKURT.downT){w.st='idle';w.t=0;w.hp=Math.round(w.max*.5);w.roll=0;note('Ak Kurt yeniden ayağa kalktı','gold')}w.y=hAt(w.x,w.z);return true}
 w.roll=lp(w.roll,0,.2);w.crouch=lp(w.crouch,0,.2);w.jaw=lp(w.jaw,0,.2);
 let foe=null,fd=AKURT.guardR;for(const f of foes()){if(f===w||f.dead||f===DRAGON)continue;if(f.st==='ayield')continue;const q=Math.hypot(f.x-P.x,f.z-P.z);if(q<fd){fd=q;foe=f}}
 if(foe){const q=Math.hypot(foe.x-w.x,foe.z-w.z);w.foe=foe;
  if(q>1.7)wolfMove(w,foe.x,foe.z,8,dt);else{wolfFace(w,foe.x,foe.z,dt);w.spd=lp(w.spd,0,.3);if(w.cd<=0){w.cd=AKURT.biteCd;w.jaw=.9;const k=q||1,dmg=Math.round(AKURT.bite*lvMul(SYS.lv)/lvMul(1));
    if(foeHurt(foe,dmg,(foe.x-w.x)/k,(foe.z-w.z)/k,'pet'))onFoeKilled(foe,true);AKURT.bites=(AKURT.bites||0)+1}}}
 else{w.foe=null;const a=P.yaw+PI-.9,gx=P.x+Math.sin(a)*AKURT.follow,gz=P.z+Math.cos(a)*AKURT.follow,q=Math.hypot(gx-w.x,gz-w.z);
  if(q>1.2)wolfMove(w,gx,gz,q>5?8:q>3?5:2,dt);else{w.spd=lp(w.spd,0,.2);wolfFace(w,P.x+Math.sin(P.yaw)*4,P.z+Math.cos(P.yaw)*4,dt,3)}
  if(d>60)akNear(w)}
 w.tail=Math.sin(w.t*8)*.45;w.y=hAt(w.x,w.z);return true}
// ETKİLEŞ: feed the yielded White Wolf. Returns true when it handled the button.
function akInteract(){const w=AKURT.w;if(!w||!akIn()||w.tame)return false;const d=Math.hypot(w.x-P.x,w.z-P.z);if(d>3.6)return false;
 if(w.st!=='ayield'){if(!hostileSt(w))note('Ak Kurt elden yem almaz: önce gücünü göster');return!hostileSt(w)}
 if(!P.crouch){note('Yavaş ol: EĞİL ve öyle yaklaş');return true}if(SYS.meat<1){note('Çiğ et yok (kurtlardan düşer, tüccardan alınır)');return true}
 w.t=Math.min(w.t,5);startUse('kneel',[w.x,w.z],1.05,()=>akTame(w));return true}
function akTame(w){if(w.tame||w.st!=='ayield'||SYS.meat<1)return;SYS.meat--;w.tame=true;w.hp=w.max;w.trust=100;w.calm=0;w.st='idle';w.t=0;w.crouch=0;
 SYS.akKurt=1;SYS.tamed++;addXP(150,P);akLog('tamed');note('[Sistem] Ak Kurt seni lider kabul etti! En güçlü yoldaşın artık yanında (tam güç).','gold');save(P)}
