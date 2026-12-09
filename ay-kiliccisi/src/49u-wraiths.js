// ===================== swamp wraiths (feature 4): drowned souls that haunt the Sisli Bataklık at night =====================
// Model: tools/sculpt/models/wraith.mjs, one mesh on 9 bones: root(hover point), chest, head, uarmL, farmL, uarmR, farmR,
// robe1, robe2. WRA.CHEST/HEAD/SH/EL/WR/R1/R2 must match WRAITH_RIG (bind = hover pose, rotations 0).
// Behaviour:
//   By day a wraith is not in the world at all (no AI, radar, lock-on or draw cost). At night, when Kael comes within
//   150 m of its haunt, it fades in there (APPEAR) and DRIFTS over the bog (it hovers over the water as well).
//   It sees like any foe (cone + line of sight, crouching helps). When it sees Kael: NOTICE (a shriek, it turns),
//   then CHASE (a fast glide). Three things it does:
//     CLAW   (blockable, parryable; red "!"): both claws raised, then two rakes. A parry on the first rake staggers it
//            (open for a counter) and cancels the second.
//     WAIL   (unblockable; red "!!" + a ring round it): arms spread, head back, then a scream: damage + stamina drain
//            + flinch to anyone inside the ring. Dodge (i-frames) or leave the ring.
//     PHASE  it turns almost invisible and untouchable and glides through the air: (a) as a dodge — when Kael starts
//            an attack close to it, it may fade and reappear at his back, then rakes at once with a short tell;
//            (b) to close distance — from 7–15 m it blinks to his side.
//   Ethereal: ordinary light blows do ×0.7 ("HAYALET"); heavy / jump attacks, skills, executions and assassinations
//   hit fully; a staggered (parried) wraith takes full damage + the usual open-foe bonus.
//   Death: it dissolves upward into blue sparks and is gone for the rest of the night; at dawn the others fade away.
const WRA={on:1,n:5,H:1.05,hover:.28,CHEST:[0,.28,0],HEAD:[0,.8,.1],SH:[[.24,.62,0],[-.24,.62,0]],EL:[[.34,.28,.08],[-.34,.28,.08]],WR:[[.37,-.04,.22],[-.37,-.04,.22]],
 R1:[0,-.3,-.03],R2:[0,-.64,-.09],hp:110,driftV:.7,chaseV:3.6,range:24,fov:1.3,leash:75,dist:110,keep:1.9,appearR:150,fadeT:1.4,light:.7,
 claw:{r:2.5,windup:.62,ambush:.42,parry:.4,strike:.62,hits:[.3,.65],reach:2.7,arc:1.05,dmg:14,guard:26},
 wail:{r:3.4,windup:1.1,R:4.6,dmg:18,sta:45,cd:9},
 phase:{dur:.75,cd:5.5,react:.55,behind:2.2,blinkMin:7,blinkMax:15,blinkCd:7},xp:75,gold:10};
const WRA_HOSTILE={notice:1,chase:1,windup:1,strike:1,recover:1,stagger:1,phase:1};
const WRA_FULL={heavy:1,jumpatk:1,exec:1,assn:1,skill:1,stab:1,fire:1,burst:1};
const WRA_ATK={attack:1,heavy:1,runatk:1,jumpatk:1};
const WRAITHS=[];let WRAM=null;
function wraDef(){const W=WRA;return[{p:-1,o:[0,0,0]},{p:0,o:W.CHEST},{p:1,o:vsub(W.HEAD,W.CHEST)},
 {p:1,o:vsub(W.SH[0],W.CHEST)},{p:3,o:vsub(W.EL[0],W.SH[0])},{p:1,o:vsub(W.SH[1],W.CHEST)},{p:5,o:vsub(W.EL[1],W.SH[1])},
 {p:0,o:W.R1},{p:7,o:vsub(W.R2,W.R1)}]}
const WB={root:0,chest:1,head:2,ua:[3,5],fa:[4,6],r1:7,r2:8};
function wraSpot(R,taken){for(let t=0;t<900;t++){const a=R()*6.283,r=40+R()*240,x=SWAMP[0]+Math.cos(a)*r,z=SWAMP[1]+Math.sin(a)*r;
  if(zoneAt(x,z)!=='swamp')continue;if(ALTARS.some(al=>Math.hypot(al.x-x,al.z-z)<30))continue;if(taken.some(q=>Math.hypot(q[0]-x,q[1]-z)<55))continue;return[x,z]}return[SWAMP[0]+60,SWAMP[1]]}
// the height the wraith hovers over: the ground, or the bog's water surface
function wraFloor(x,z){return Math.max(hAt(x,z),WATER_S)}
function mkWraith(x,z,i){const g={x,z,y:wraFloor(x,z),yaw:rnd()*6.28,hx:x,hz:z,st:'gone',t:0,hp:WRA.hp,max:WRA.hp,spd:0,vx:0,vz:0,aware:0,ls:[x,z],unseen:0,group:'wraith',rad:.45,sc:1,eye:1.9,
  flash:0,kx:0,kz:0,dead:0,deadT:0,R:null,cd:rr(.4,1),wailCd:rr(2,5),phaseCd:0,blinkCd:rr(2,5),move:null,openAt:-9,hits:0,wraith:1,elite:1,id:i,alpha:0,jolt:0,ph:rnd()*6,
  wt:null,wtT:0,rollT:-9,ph0:null,ph1:null,ambush:0,nightGone:0,pz:null,q:null};
 g.present=()=>g.st!=='gone';g.hostile=()=>!!WRA_HOSTILE[g.st];g.open=()=>g.st==='stagger';g.phased=()=>g.st==='phase';
 g.dmgK=(kind,ux,uz)=>wraDmgK(g,kind);
 g.hurt=(dmg,dx,dz,kind)=>{if(g.dead||g.phased()||!g.present())return false;g.hp-=dmg;g.flash=1;g.jolt=Math.min(1,g.jolt+(WRA_FULL[kind]?.9:.45));g.ls=[P.x,P.z];g.aware=1;
  if(g.hp<=0){g.hp=0;g.dead=1;g.st='dead';g.t=0;g.deadT=0;wraSparks(g,30,4);wraWail(g,.6,1);return true}
  if(g.st==='drift'||g.st==='appear'||g.st==='return'){g.st='chase';g.t=0;alertGroup(g,P,35,WRAITHS)}
  if(g.st==='chase'||g.st==='recover'){g.kx=dx*1.6;g.kz=dz*1.6}return false};
 g.onParried=()=>{g.st='stagger';g.t=0;g.flash=1;g.kx=-Math.sin(g.yaw)*2.4;g.kz=-Math.cos(g.yaw)*2.4;addPosture(g,40);wraSparks(g,12,2)};
 g.calmDown=()=>{if(!g.dead&&g.present()){g.aware=0;if(g.hostile()){g.st='return';g.t=0}}};
 g.onKilled=()=>{SYS.wraithKills=(SYS.wraithKills||0)+1;SYS.gold=(SYS.gold||0)+WRA.gold;addXP(WRA.xp,P);note('[Sistem] Bataklık hortlağı huzura kavuştu · +'+WRA.xp+' XP · +'+WRA.gold+' altın','gold');save(P)};
 g.onAlerted=()=>{if(g.st==='drift'||g.st==='appear'){g.aware=1;g.st='chase';g.t=0}};
 g.hitPts=()=>[[g.x,g.y+1.15,g.z,.45]];
 WRAITHS.push(g);return g}
function wraithInit(){if(!WRA.on||!MODEL.wraith)return;const def=wraDef();WRAM={def,geo:sculptGeo('wraith'),binv:bindInv(def,null)};const R=mkRng(9127),taken=[];
 for(let i=0;i<WRA.n;i++){const s=wraSpot(R,taken);taken.push(s);mkWraith(s[0],s[1],i)}
 for(const g of WRAITHS){g.R=rigObj(WRAM,{out:.007,cull:WRA.dist+10,outCol:[.03,.05,.07]});rigHide(g.R)}}
// damage multiplier for one blow
function wraDmgK(g,kind){if(WRA_FULL[kind]||g.open()){g._tag='';return 1}g._tag='HAYALET ';return .7}
// a body that can't be struck right now (phasing); used by every hit path (sword, skills, arrows, burns)
function untouchable(f){return!!(f&&f.phased&&f.phased())}
function wraSparks(g,n,s){spawnSparks(g.x,g.y+1.1,g.z,n,[.45,.85,1.3],s||3)}
// a thin, wavering scream (two detuned sawtooth sweeps); n = loudness
function wraWail(g,dur,n){if(!sfx.tone)return;const k=Math.hypot(g.x-P.x,g.z-P.z);if(k>70)return;const a=(n||1)*(1-k/75)*.07;sfx.tone(dur,1250,520,a,'sawtooth');sfx.tone(dur*.9,1330,470,a*.8,'triangle');sfx.tone(dur,310,190,a*.6,'sine')}
function wraAppear(g){Object.assign(g,{st:'appear',t:0,x:g.hx,z:g.hz,alpha:0,aware:0,hp:g.max,dead:0,deadT:0,kx:0,kz:0,move:null,pos:0,pz:null,unseen:0});g.y=wraFloor(g.x,g.z);
 if(!wraAppear.warned||GT.clock-wraAppear.warned>90){if(Math.hypot(g.x-P.x,g.z-P.z)<90){wraAppear.warned=GT.clock;note('[!] Bataklığın sisinde soluk ışıklar… HORTLAKLAR uyanıyor.','red')}}}
function wraStart(g,mv,ambush){g.move=mv;g.st='windup';g.t=0;g.hits=0;g.openAt=-9;g.ambush=ambush?1:0;g.kx=g.kz=0;
 if(mv==='wail'){g.wailCd=WRA.wail.cd;g.ring=dangerRing(g.x,g.z,WRA.wail.R,WRA.wail.windup+.05,[.45,.8,1.3]);wraWail(g,.5,.5)}
 else if(sfx.growl)sfx.growl()}
// start a phase glide to a spot; dodge = reappear behind Kael and rake at once
function wraPhase(g,tx,tz,dodge){g.st='phase';g.t=0;g.ph0=[g.x,g.z];g.ph1=[tx,tz];g.phDodge=dodge?1:0;g.phaseCd=WRA.phase.cd;if(!dodge)g.blinkCd=WRA.phase.blinkCd;wraSparks(g,10,2);
 if(sfx.tone)sfx.tone(.35,700,1400,.04,'sine');if(dodge&&!SYS.wraHint){SYS.wraHint=1;note('[Sistem] Hortlak bedenini sise çevirdi ve arkana geçti! Belirdiği an pençesini SAVUŞTUR (BLOK) — sendelerse tam hasar alır.','gold')}}
function wraMove(g,tx,tz,v,dt){const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.05)return d;const k=Math.min(v*dt,d)/d;g.x+=dx*k;g.z+=dz*k;return d}
function updateWraith(g,dt){const W=WRA,d=Math.hypot(P.x-g.x,P.z-g.z),px=g.x,pz=g.z;g.t+=dt;g.flash=Math.max(0,g.flash-dt*6);g.jolt=Math.max(0,g.jolt-dt*3);
 g.cd-=dt;g.wailCd-=dt;g.phaseCd-=dt;g.blinkCd-=dt;const dh=Math.hypot(g.hx-P.x,g.hz-P.z);
 if(!GT.night)g.nightGone=0;
 if(g.st==='gone'){g.alpha=0;g.spd=0;if(GT.night&&!g.nightGone&&P.alive&&dh<W.appearR&&d>18)wraAppear(g);return}
 if(Math.abs(g.kx)+Math.abs(g.kz)>.05){g.x+=g.kx*dt;g.z+=g.kz*dt;const k=Math.exp(-dt*5);g.kx*=k;g.kz*=k}
 let aT=1;
 if(g.st==='dead'){g.deadT+=dt;aT=0;g.alpha=Math.max(0,1-g.deadT/1.5);if(g.deadT>1.6){g.st='gone';g.nightGone=1;g.alpha=0}g.spd=0;wraPose(g,dt,GT.time);return}
 // dawn: fade out unless in a close fight
 if(!GT.night&&g.st!=='vanish'&&!(g.hostile()&&d<25)){g.st='vanish';g.t=0}
 if(g.st!=='appear'&&g.st!=='vanish'&&g.st!=='phase'){const sees=senseTick(g,P,dt,W.range,W.fov);if(sees||d<4&&P.alive){g.ls=[P.x,P.z];g.unseen=0}else g.unseen=(g.unseen||0)+dt}
 const home=Math.hypot(g.x-g.hx,g.z-g.hz);
 switch(g.st){
 case'appear':aT=sst(0,W.fadeT,g.t);if(g.t>W.fadeT){g.st='drift';g.t=0}break;
 case'vanish':aT=1-sst(0,W.fadeT,g.t);if(g.t>W.fadeT){g.st='gone';g.alpha=0;g.nightGone=GT.night?1:0;return}break;
 case'drift':{if(!g.wt||g.wtT<=0||Math.hypot(g.wt[0]-g.x,g.wt[1]-g.z)<.6){const a=rnd()*6.283,r=rnd()*12;g.wt=[g.hx+Math.cos(a)*r,g.hz+Math.sin(a)*r];g.wtT=rr(5,10)}g.wtT-=dt;
  agentFace(g,g.wt[0],g.wt[1],dt,1.2);wraMove(g,g.wt[0],g.wt[1],W.driftV,dt);
  if(g.sees&&P.alive){g.st='notice';g.t=0;g.aware=1;wraWail(g,.45,.7)}break}
 case'notice':agentFace(g,P.x,P.z,dt,4);if(g.t>.9){g.st='chase';g.t=0;alertGroup(g,P,35,WRAITHS)}break;
 case'return':aT=1;agentFace(g,g.hx,g.hz,dt,2);if(wraMove(g,g.hx,g.hz,W.chaseV*.6,dt)<1){g.st='drift';g.t=0;g.aware=0}if(g.sees&&P.alive&&home<W.leash*.7){g.st='notice';g.t=0}break;
 case'chase':{if(!P.alive||home>W.leash||g.unseen>7){g.st='return';g.t=0;g.aware=0;break}
  const tx=g.unseen<1?P.x:g.ls[0],tz=g.unseen<1?P.z:g.ls[1];agentFace(g,tx,tz,dt,3);const fa=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));
  if(g.unseen<1&&P.st!=='dead'){
   if(g.cd<=0&&d<W.wail.r&&g.wailCd<=0&&rnd()<.4){wraStart(g,'wail');break}
   if(g.cd<=0&&d<W.claw.r&&fa<.5){wraStart(g,'claw');break}
   if(d>W.phase.blinkMin&&d<W.phase.blinkMax&&g.blinkCd<=0&&g.phaseCd<=0){const s=rnd()<.5?1:-1,a=Math.atan2(g.x-P.x,g.z-P.z)+s*1.1;wraPhase(g,P.x+Math.sin(a)*2.2,P.z+Math.cos(a)*2.2,false);break}}
  if(d>W.keep)wraMove(g,tx,tz,d>8?W.chaseV:W.chaseV*.7,dt);else if(d<W.keep-.6){const k=(W.keep-d)/Math.max(d,.1);g.x-=(P.x-g.x)*k*dt*2;g.z-=(P.z-g.z)*k*dt*2}
  break}
 case'windup':{const mv=g.move,M=W[mv];if(mv==='claw'){agentFace(g,P.x,P.z,dt,5);const wu=g.ambush?M.ambush:M.windup;if(g.t>=wu-M.parry&&g.openAt<0)g.openAt=GT.clock;
   if(d>1.4)wraMove(g,P.x,P.z,2.2,dt);if(g.t>=wu){g.st='strike';g.t=0;if(sfx.swing)sfx.swing()}}
  else if(mv==='wail'&&g.t>=M.windup){g.st='strike';g.t=0;wraWail(g,1.1,1.6);CAM.shake=Math.max(CAM.shake,d<10?.45:.15);
   for(let i=0;i<14;i++){const a=i/14*6.283;spawnSparks(g.x+Math.cos(a)*M.R*.8,wraFloor(g.x,g.z)+.4,g.z+Math.sin(a)*M.R*.8,2,[.45,.85,1.3],2)}
   if(d<M.R&&P.y<wraFloor(P.x,P.z)+1.2){const r=hitPlayer({src:g,dmg:M.dmg,dir:spN([P.x-g.x,0,P.z-g.z]).filter((_,i)=>i!==1),knock:'flinch',power:.8,unblockable:true,name:'Hortlak'});if(r!=='iframe'&&r!=='none')P.sta=Math.max(0,P.sta-M.sta)}}
  break}
 case'strike':{const mv=g.move,M=W[mv];
  if(mv==='claw'){const u=g.t/M.strike,fx=Math.sin(g.yaw),fz=Math.cos(g.yaw);if(d>1.3)wraMove(g,P.x,P.z,1.5,dt);
   while(g.hits<M.hits.length&&u>=M.hits[g.hits]){const first=g.hits===0;g.hits++;const a=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));
    if(d<M.reach&&a<M.arc&&Math.abs(P.y-g.y)<2.2){const r=hitPlayer({src:g,dmg:M.dmg,guard:M.guard,dir:[fx,fz],knock:'flinch',power:.7,parryFrom:first?g.openAt:GT.clock+9,name:'Hortlak'});if(r==='parry')break}
    if(sfx.swing&&!first)sfx.swing()}
   if(g.st==='strike'&&u>=1){g.st='recover';g.t=0;g.recT=.75}}
  else if(g.t>.5){g.st='recover';g.t=0;g.recT=.9}break}
 case'recover':if(g.t>g.recT){g.st='chase';g.t=0;g.cd=rr(.9,1.8)}break;
 case'stagger':if(g.t>1.8){g.st='chase';g.t=0;g.cd=rr(.5,1)}break;
 case'phase':{const M=W.phase,u=Math.min(1,g.t/M.dur),e=sst(0,1,u);aT=u<.5?1-sst(0,.35,u)*.9:.1+.9*sst(.65,1,u);
  if(g.phDodge){const bx=P.x-Math.sin(P.yaw)*M.behind,bz=P.z-Math.cos(P.yaw)*M.behind;g.ph1=[bx,bz]}
  g.x=lp(g.ph0[0],g.ph1[0],e);g.z=lp(g.ph0[1],g.ph1[1],e);if(u>.5)agentFace(g,P.x,P.z,dt,10);
  if(u>=1){g.yaw=Math.atan2(P.x-g.x,P.z-g.z);wraSparks(g,8,2);if(g.phDodge&&P.alive)wraStart(g,'claw',true);else{g.st='chase';g.t=0;g.cd=Math.min(g.cd,.2)}}break}}
 // reactive phase: Kael starts a swing close by -> it may turn to mist and reappear at his back
 if((g.st==='chase'||g.st==='recover')&&WRA_ATK[P.st]&&P.t<.14&&d<3.6&&g.phaseCd<=0&&GT.clock-g.rollT>.6){g.rollT=GT.clock;if(rnd()<WRA.phase.react)wraPhase(g,g.x,g.z,true)}
 if(g.st!=='phase'&&g.st!=='dead'&&g.st!=='return'&&g.st!=='vanish'&&home>WRA.leash+15){g.st='return';g.t=0;g.aware=0}
 g.y=wraFloor(g.x,g.z);g.alpha+=(aT-g.alpha)*Math.min(1,dt*(g.st==='phase'?30:6));
 const k=Math.min(1,dt*8),ivx=(g.x-px)/Math.max(dt,1e-4),ivz=(g.z-pz)/Math.max(dt,1e-4);g.vx+=(ivx-g.vx)*k;g.vz+=(ivz-g.vz)*k;g.spd=Math.hypot(g.vx,g.vz);wraPose(g,dt,GT.time)}
function updateWraiths(dt){if(!WRAITHS.length)return;for(const g of WRAITHS)if(g.st!=='gone'||Math.hypot(g.hx-P.x,g.hz-P.z)<WRA.appearR+20)updateWraith(g,dt)}
// ---- pose: no legs; the robe trails behind the glide and sways, the arms carry every move
function wraTargets(g,time){const T={lean:0,chP:0,chY:0,chR:0,hdP:0,hdY:0,ua:[[-.12,0,.08],[-.12,0,-.08]],fa:[[-.35,0,0],[-.35,0,0]],r1:[0,0],r2:[0,0],lift:0},s=g.st,u=g.t;
 const fwd=(g.vx*Math.sin(g.yaw)+g.vz*Math.cos(g.yaw)),side=(g.vx*Math.cos(g.yaw)-g.vz*Math.sin(g.yaw)),sw=Math.sin(time*1.7+g.id*1.3);
 T.lean=cl(fwd*.07,-.15,.3);T.r1=[cl(fwd*.12,-.25,.5)+sw*.06,cl(-side*.08,-.3,.3)];T.r2=[cl(fwd*.1,-.2,.45)+Math.sin(time*1.7+g.id*1.3-1)*.09,cl(-side*.06,-.25,.25)+Math.sin(time*1.1+g.id)*.05];
 T.ua[0][0]+=sw*.08;T.ua[1][0]-=sw*.08;T.chP=.12+Math.sin(time*1.1+g.id)*.03;T.hdP=-.05;
 if(g.spd>1.5){T.ua[0]=[.5,0,.25];T.ua[1]=[.5,0,-.25];T.fa[0]=[-.2,0,0];T.fa[1]=[-.2,0,0]}// arms trail when gliding fast
 if(s==='notice'){const k=sst(0,.3,u);T.chP=lp(T.chP,-.25,k);T.hdP=-.35*k;T.ua[0]=[-.5*k,0,.9*k];T.ua[1]=[-.5*k,0,-.9*k];T.fa[0]=[-.6,0,0];T.fa[1]=[-.6,0,0]}
 else if(s==='windup'||s==='strike'){const mv=g.move,M=WRA[mv];
  if(mv==='claw'){const wu=g.ambush?M.ambush:M.windup,a=s==='windup'?sst(0,wu*.8,u):1,b1=s==='strike'?sst(M.hits[0]*M.strike-.12,M.hits[0]*M.strike+.04,u):0,b2=s==='strike'?sst(M.hits[1]*M.strike-.12,M.hits[1]*M.strike+.04,u):0;
   T.chP=lp(lp(.12,-.2,a),.35,Math.max(b1,b2));T.chY=lp(lp(0,.25,a),-.35,b1)+.6*b2;T.hdP=lp(-.2*a,.15,Math.max(b1,b2));T.lift=.12*a-.1*Math.max(b1,b2);T.lean=lp(T.lean,.25,b1);
   T.ua[1]=[lp(lp(-.12,-2.3,a),-.2,b1),0,lp(-.4*a,.25,b1)];T.fa[1]=[lp(-.35,-.9,a)+.6*b1,0,0];
   T.ua[0]=[lp(lp(-.12,-2.1,a),-.2,b2),0,lp(.4*a,-.25,b2)];T.fa[0]=[lp(-.35,-.9,a)+.6*b2,0,0]}
  else{const a=s==='windup'?sst(0,M.windup*.85,u):1,b=s==='strike'?sst(0,.12,u)*(1-sst(.3,.5,u)):0;
   T.chP=lp(lp(.12,-.4,a),.3,b);T.hdP=lp(-.6*a,.1,b);T.lift=.25*a;T.ua[0]=[lp(-.6*a,-.9,b),0,lp(1.3*a,1.6,b)];T.ua[1]=[lp(-.6*a,-.9,b),0,lp(-1.3*a,-1.6,b)];T.fa[0]=[-.2,0,0];T.fa[1]=[-.2,0,0];
   T.r1[0]+=Math.sin(time*40)*.05*b;T.r2[0]+=Math.sin(time*40+1)*.08*b}}
 else if(s==='recover'){const b=1-sst(0,g.recT||.8,u);T.chP+=.25*b;T.ua[0][0]+=-.3*b;T.ua[1][0]+=-.3*b}
 else if(s==='stagger'){const w=Math.sin(u*10)*(1-u/1.8);T.chP=-.5+w*.12;T.hdP=-.45;T.chR=w*.15;T.ua[0]=[.4,0,.9];T.ua[1]=[.4,0,-.9];T.fa[0]=[-.1,0,0];T.fa[1]=[-.1,0,0];T.r1=[-.3,0];T.r2=[-.25,0]}
 else if(s==='phase'){T.lean=.5;T.chP=.4;T.ua[0]=[.9,0,.3];T.ua[1]=[.9,0,-.3];T.r1=[.6,0];T.r2=[.5,0]}
 else if(s==='dead'){const k=sst(0,1.2,u);T.chP=-.6*k;T.hdP=-.7*k;T.ua[0]=[-.4*k,0,1.4*k];T.ua[1]=[-.4*k,0,-1.4*k];T.lift=.8*k}
 else if(s==='appear'||s==='vanish'){const k=s==='appear'?1-sst(0,WRA.fadeT,u):sst(0,WRA.fadeT,u);T.lift=-.6*k;T.chP+=.5*k;T.hdP+=.4*k}
 T.chP-=g.jolt*.25;return T}
function wraPose(g,dt,time){const T=wraTargets(g,time),k=Math.min(1,dt*(g.st==='strike'?16:g.st==='windup'?8:5));if(!g.pz)g.pz=JSON.parse(JSON.stringify(T));const Z=g.pz;const sm=(a,b)=>a+(b-a)*k;
 for(const key of['lean','chP','chY','chR','hdP','hdY','lift'])Z[key]=sm(Z[key],T[key]);for(const i of[0,1])for(const j of[0,1,2]){Z.ua[i][j]=sm(Z.ua[i][j],T.ua[i][j]);Z.fa[i][j]=sm(Z.fa[i][j],T.fa[i][j])}
 const kr=Math.min(1,dt*3.5);for(const j of[0,1]){Z.r1[j]+=(T.r1[j]-Z.r1[j])*kr;Z.r2[j]+=(T.r2[j]-Z.r2[j])*kr}
 const bob=Math.sin(time*1.9+g.id*2.1)*.07,y=g.y+(WRA.H+WRA.hover+Z.lift)*g.sc+bob,rot=[];
 rot[0]=eul(Z.lean,0,0);rot[WB.chest]=eul(Z.chP,Z.chY,Z.chR);rot[WB.head]=eul(Z.hdP-Z.chP*.3,Z.hdY,0);
 for(const i of[0,1]){rot[WB.ua[i]]=eul(Z.ua[i][0],Z.ua[i][1],Z.ua[i][2]);rot[WB.fa[i]]=eul(Z.fa[i][0],Z.fa[i][1],Z.fa[i][2])}
 rot[WB.r1]=eul(Z.r1[0]-Z.lean,0,Z.r1[1]);rot[WB.r2]=eul(Z.r2[0],0,Z.r2[1]);g.q={x:g.x,y,z:g.z,rot}}
function drawWraiths(time){for(const g of WRAITHS){const d=Math.hypot(g.x-P.x,g.z-P.z);if(g.st==='gone'||d>WRA.dist||g.alpha<.02||!g.q){rigHide(g.R);continue}
 const q=g.q;rigDraw(g.R,q.x,q.y,q.z,g.yaw,g.sc,q.rot,.9);const ob=g.R.ob;ob.flash=g.flash;
 const bl=g.alpha<.97?1:0;if(ob.blend!==bl){ob.blend=bl;objsDirty=true}ob.alpha=Math.min(1,g.alpha);g.R.sh.alpha=.22*g.alpha;
 const fl=.85+.15*Math.sin(time*13+g.id)*Math.sin(time*7.3),pulse=g.st==='windup'?.5+.5*Math.sin(time*20):0,gl=(1+pulse)*fl;
 ob.em=[.45*gl,.85*gl,1.3*gl];ob.col=g.st==='stagger'?[1.15,1.2,1.3]:[.95,1,1.05]}}
