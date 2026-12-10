// ===================== Snake Priestess «Yılan Rahibe» (feature 3: the submitted gwyndolin rig) — boss of the drowned swamp temple =====================
// Model: tools/sculpt/models/priestess.mjs (16 bones). Its bone *structure* follows the submitted rig
// tools/rigs/rig_dark_sun_gwyndolin.json: a robed caster with a staff ("rod"), whose lower body is a serpent chain and
// whose hips carry serpents with their own heads. Here: root(waist), chest, head, two arms, five tail links (t1..t5),
// and two hip vipers of two links each. PRS.CHEST/HEAD/SH/EL/WR/T/SN must match PRIESTESS_RIG.
// Arena: a ring of broken pillars on a mound in the Sisli Bataklık (PRS.temple). She waits in prayer at its centre.
// Fight (each move has its own tell; phase two adds an idea, not just health):
//   STAFF  (red "!", blockable + parryable): two staff blows. Parry the first -> she staggers (open, full damage).
//   VIPER  (red "!", short tell, blockable): a hip viper lunges; a hit poisons (the potion cures it).
//   TAIL   (red "!!" + a ring, unblockable): she spins and sweeps the whole ring with her tail. Jump it or dodge it.
//   BOLT   (from 7–22 m, red "!"): the staff gem spits a venom orb that homes a little. Block, dodge or close in.
//   Phase 2 (below 50 %): she hisses, sinks into the bog and reappears behind Kael (SUBMERGE), and fires bolts in a fan of three.
// Reward: "Yılan Rahibe'nin Gözü" (legendary charm: venom — light blows can poison), XP, gold; SYS.priestess.
const PRS={on:1,H:1.25,sc:1.15,GRIP:[-.33,.04,.28],CHEST:[0,.3,0],HEAD:[0,.78,.03],SH:[[.2,.6,0],[-.2,.6,0]],EL:[[.3,.32,.04],[-.3,.32,.04]],WR:[[.33,.06,.22],[-.33,.06,.22]],
 T:[[0,-.5,-.08],[0,-1,-.36],[0,-1.08,-.96],[0,-1.1,-1.58],[0,-1.12,-2.18]],SN:[[[.19,-.14,.05],[.4,.1,.42]],[[-.19,-.14,.05],[-.4,.1,.42]]],
 temple:null,lv:10,hp:900,arenaR:17,wakeR:16,leash:34,chaseV:3.4,keep:2.8,dist:140,
 staff:{r:3.4,windup:.72,parry:.4,strike:.75,hits:[.32,.72],reach:3.7,arc:1.0,dmg:22,guard:34},
 viper:{r:3.0,windup:.42,strike:.4,reach:3.3,arc:.8,dmg:12,guard:20,poison:4},
 tail:{r:4.2,windup:1.05,strike:.6,R:5.2,dmg:26,cd:8},
 bolt:{rMin:7,rMax:22,windup:.8,v:15,dmg:16,guard:24,poison:3,cd:5.5,turn:1.1,life:3},
 sub:{dur:1.6,cd:11},xp:400,gold:120};
const PRS_HOSTILE={rise:1,chase:1,windup:1,strike:1,recover:1,stagger:1,sub:1};
const PRS_SUB={dur:0};let PRIESTESS=null,PRSM=null,prsOrbGeo=null;const PRS_ORBS=[];
function prsDef(){const W=PRS,d=[{p:-1,o:[0,0,0]},{p:0,o:W.CHEST},{p:1,o:vsub(W.HEAD,W.CHEST)},{p:1,o:vsub(W.SH[0],W.CHEST)},{p:3,o:vsub(W.EL[0],W.SH[0])},{p:1,o:vsub(W.SH[1],W.CHEST)},{p:5,o:vsub(W.EL[1],W.SH[1])}];
 d.push({p:0,o:W.T[0]});for(let i=1;i<5;i++)d.push({p:6+i,o:vsub(W.T[i],W.T[i-1])});
 for(const s of W.SN){const b=d.length;d.push({p:0,o:s[0]});d.push({p:b,o:vsub(s[1],s[0])})}d.push({p:4+2,o:vsub(W.GRIP,W.EL[1])});return d}
const PB={root:0,chest:1,head:2,ua:[3,5],fa:[4,6],t:[7,8,9,10,11],sn:[[12,13],[14,15]],staff:16};
// the temple: a dry mound in the swamp, away from altars; deterministic
function prsTempleSpot(){const R=mkRng(5150);let best=null,bs=-1e9;for(let t=0;t<600;t++){const a=R()*6.283,r=90+R()*170,x=SWAMP[0]+Math.cos(a)*r,z=SWAMP[1]+Math.sin(a)*r;
  if(zoneAt(x,z)!=='swamp')continue;if(ALTARS.some(al=>Math.hypot(al.x-x,al.z-z)<45))continue;let dry=0;for(let k=0;k<8;k++){const b=k/8*6.283;dry+=hAt(x+Math.cos(b)*12,z+Math.sin(b)*12)>WATER_S?1:0}
  const s=dry*2-Math.abs(r-170)/60;if(s>bs){bs=s;best=[x,z]}}return best||[SWAMP[0]+150,SWAMP[1]]}
function prsFloor(x,z){return Math.max(hAt(x,z),WATER_S)}
// eight broken pillars round the arena + a cracked altar stone behind her
function prsTemple(cx,cz){const g=G(),R=mkRng(808),st=[.42,.44,.4],mo=[.3,.36,.28];
 for(let i=0;i<8;i++){const a=i/8*6.283+.2,x=cx+Math.cos(a)*PRS.arenaR,z=cz+Math.sin(a)*PRS.arenaR,y=hAt(x,z)-.3,h=i%3===1?1.2+R()*.8:3.2+R()*2.2,w=.55;
  box(g,x-w,y,z-w,x+w,y+h,z+w,st,mo);box(g,x-w-.15,y+h,z-w-.15,x+w+.15,y+h+.3,z+w+.15,st,st);box(g,x-w-.2,y,z-w-.2,x+w+.2,y+.5,z+w+.2,mo,mo);addBox(x-w-.2,z-w-.2,x+w+.2,z+w+.2,h)}
 for(let k=0;k<6;k++){const a=R()*6.283,r=3+R()*10,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=hAt(x,z)-.15,s=.3+R()*.4;box(g,x-s,y,z-s*.6,x+s,y+s*.5,z+s*.6,st,mo)}
 const ax=cx,az=cz-6.5,ay=hAt(ax,az)-.1;box(g,ax-1.6,ay,az-.8,ax+1.6,ay+1.0,az+.8,[.36,.38,.34],[.3,.42,.3]);addBox(ax-1.6,az-.8,ax+1.6,az+.8,1);
 PRS.templeOb=obj(geo(g),{shade:.95,pos:[0,0,0],cull:240,out:.01,outCol:[.05,.06,.05]})}
function priestessInit(){if(!PRS.on||!MODEL.priestess)return;const def=prsDef();PRSM={def,geo:sculptGeo('priestess'),binv:bindInv(def,null)};
 const [cx,cz]=PRS.temple=prsTempleSpot();prsTemple(cx,cz);
 prsOrbGeo=geo(sphere(10,8,d=>[d[0]*.2,d[1]*.2,d[2]*.2],{col:()=>[.5,1.2,.45]}));
 const g={x:cx,z:cz,hx:cx,hz:cz,y:prsFloor(cx,cz),yaw:Math.PI,st:'dormant',t:0,hp:PRS.hp,max:PRS.hp,spd:0,vx:0,vz:0,aware:0,ls:[cx,cz],unseen:0,group:'priestess',rad:.6,sc:PRS.sc,eye:2.4,
  flash:0,kx:0,kz:0,dead:0,R:null,cd:1,tailCd:4,boltCd:2,subCd:6,move:null,openAt:-9,hits:0,priestess:1,boss:true,title:'YILAN RAHİBE · BATAKLIK TAPINAĞI',phase:1,jolt:0,pz:null,q:null,vs:0,sway:0,spin:0,sn:-1};
 g.hostile=()=>!!PRS_HOSTILE[g.st];g.open=()=>g.st==='stagger';g.phased=()=>g.st==='sub'&&g.subU>.25&&g.subU<.8;
 g.hurt=(dmg,dx,dz,kind)=>{if(g.dead||g.phased())return false;if(g.st==='dormant'){prsWake(g)}prsReact(g,dmg,dx,dz,kind);g.hp-=dmg;g.flash=1;g.jolt=Math.min(1,g.jolt+.5);g.ls=[P.x,P.z];g.aware=1;
  if(g.hp<=0){g.hp=0;g.dead=1;g.st='dead';g.t=0;prsHiss(g,1.2,1.4);spawnSparks(g.x,g.y+1.6,g.z,30,[.5,1.1,.4],4);return true}
  if(g.st==='chase'||g.st==='recover'){g.kx=dx*1.2;g.kz=dz*1.2}return false};
 g.onParried=()=>{g.st='stagger';g.t=0;g.flash=1;g.kx=-Math.sin(g.yaw)*2;g.kz=-Math.cos(g.yaw)*2;prsReact(g,22,-Math.sin(g.yaw),-Math.cos(g.yaw),'parry');addPosture(g,60);spawnSparks(g.x,g.y+1.8,g.z,12,[1,.9,.5],3)};
 g.calmDown=()=>{if(!g.dead&&g.st!=='dormant'){g.aware=0;g.st='return';g.t=0}};
 g.onKilled=()=>{SYS.priestess=1;SYS.gold=(SYS.gold||0)+PRS.gold;addXP(PRS.xp,P);giveItem(makeItem(null,Math.max(8,g.lv||PRS.lv),4,'viper'));
  note('[Sistem] Yılan Rahibe düştü! · +'+PRS.xp+' XP · +'+PRS.gold+' altın · Efsanevi: Yılan Rahibe\'nin Gözü','gold');save(P)};
 g.onAlerted=()=>{if(g.st==='dormant')prsWake(g)};
 g.hitPts=()=>{const fx=Math.sin(g.yaw),fz=Math.cos(g.yaw);return[[g.x,g.y+1.8*g.sc,g.z,.55*g.sc],[g.x-fx*1.3*g.sc,g.y+.4,g.z-fz*1.3*g.sc,.45*g.sc]]};
 g.R=rigObj(PRSM,{out:.008,cull:PRS.dist+10,outCol:[.03,.06,.04]});PRIESTESS=g;scaleFoe(g,PRS.lv,PRS.hp);prsPose(g,0,0)}
function prsHiss(g,dur,n){if(!sfx.noise)return;const k=Math.hypot(g.x-P.x,g.z-P.z);if(k>70)return;const a=(n||1)*(1-k/75)*.1;sfx.noise(dur,5200,2400,a);if(sfx.tone)sfx.tone(dur*.6,220,140,a*.5,'sawtooth')}
function prsWake(g){if(g.st!=='dormant')return;g.st='rise';g.t=0;g.aware=1;prsHiss(g,1,1.2);note('[!] Tapınağın sessizliği bozuldu… YILAN RAHİBE uyanıyor!','red');CAM.shake=Math.max(CAM.shake,.3)}
function prsStart(g,mv){g.move=mv;g.st='windup';g.t=0;g.hits=0;g.openAt=-9;g.kx=g.kz=0;
 if(mv==='tail'){g.tailCd=PRS.tail.cd*(g.phase>1?.75:1);g.ring=dangerRing(g.x,g.z,PRS.tail.R*g.sc*.9,PRS.tail.windup+.05,[.5,1,.4]);prsHiss(g,.6,.8)}
 else if(mv==='bolt'){g.boltCd=PRS.bolt.cd*(g.phase>1?.7:1);if(sfx.tone)sfx.tone(.7,300,900,.05,'sine')}
 else if(mv==='viper'){g.sn=rnd()<.5?0:1;prsHiss(g,.3,.6)}else if(sfx.growl)sfx.growl()}
function prsStaffTip(g){const d=g.R&&g.R.def,W=d&&d.WR&&d.WR[PB.staff],Pp=d&&d.WP&&d.WP[PB.staff];if(!W)return[g.x,g.y+3,g.z];
 const o=r3v(W,[.02,1.05,.16]);return[Pp[0]+o[0]*g.sc,Pp[1]+o[1]*g.sc,Pp[2]+o[2]*g.sc]}
function prsFire(g){const B=PRS.bolt,m=prsStaffTip(g),n=g.phase>1?3:1;for(let k=0;k<n;k++){const off=(k-(n-1)/2)*.22,dx=P.x-m[0],dz=P.z-m[2],a=Math.atan2(dx,dz)+off,dh=Math.hypot(dx,dz)||1,vy=(P.y+1-m[1])/dh*B.v;
  let o=PRS_ORBS.find(o=>!o.on);if(!o){o={ob:obj(prsOrbGeo,{unlit:1,shade:1,pos:[0,0,0],cull:120,col:[1,1,1]})};PRS_ORBS.push(o)}
  Object.assign(o,{on:1,x:m[0],y:m[1],z:m[2],vx:Math.sin(a)*B.v,vy,vz:Math.cos(a)*B.v,life:B.life,src:g,lv:g.lv});o.ob.vis=true;o.ob.em=[.5,1.3,.4]}
 if(sfx.noise)sfx.noise(.25,2600,900,.06)}
function prsOrbs(dt){const B=PRS.bolt;for(const o of PRS_ORBS){if(!o.on){o.ob.vis=false;continue}o.life-=dt;
  // light homing in the horizontal plane
  const sp=Math.hypot(o.vx,o.vz),want=Math.atan2(P.x-o.x,P.z-o.z),cur=Math.atan2(o.vx,o.vz),na=cur+cl(angd(want,cur),-B.turn*dt,B.turn*dt);o.vx=Math.sin(na)*sp;o.vz=Math.cos(na)*sp;
  o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.vy+=(P.y+1-o.y)*dt*1.5-o.vy*dt;o.ob.pos=[o.x,o.y,o.z];if(rnd()<.5)spawnSparks(o.x,o.y,o.z,1,[.4,1,.35],1);
  const ph=Math.hypot(P.x-o.x,P.z-o.z);if(P.alive&&ph<.55&&o.y>P.y&&o.y<P.y+1.9){o.on=0;spawnSparks(o.x,o.y,o.z,10,[.5,1.1,.4],3);
   const r=hitPlayer({src:o.src,dmg:B.dmg,guard:B.guard,dir:[o.vx,o.vz],knock:'flinch',power:.6,parryable:false,name:'Yılan Rahibe'});if(r!=='iframe'&&r!=='none'&&r!=='block'&&r!=='parry'&&typeof spPoison!=='undefined')spPoison(B.poison);continue}
  if(o.life<=0||o.y<prsFloor(o.x,o.z)){o.on=0;spawnSparks(o.x,Math.max(o.y,prsFloor(o.x,o.z)),o.z,6,[.4,1,.35],2)}}}
function prsMove(g,tx,tz,v,dt){const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.05)return d;const k=Math.min(v*dt,d)/d;const p=collide(g.x+dx*k,g.z+dz*k,.7);g.x=p[0];g.z=p[1];return d}
function updatePriestess(dt){const g=PRIESTESS;if(!g){return}prsOrbs(dt);if(SYS.priestess&&!g.dead){g.dead=1;g.st='gone'}if(g.st==='gone')return;const W=PRS,d=Math.hypot(P.x-g.x,P.z-g.z),px=g.x,pz=g.z;
 if(d>W.dist+40&&g.st==='dormant')return;g.t+=dt;prsReactTick(g,dt);g.flash=Math.max(0,g.flash-dt*6);g.jolt=Math.max(0,g.jolt-dt*3);g.cd-=dt;g.tailCd-=dt;g.boltCd-=dt;g.subCd-=dt;
 if(Math.abs(g.kx)+Math.abs(g.kz)>.05){const p=collide(g.x+g.kx*dt,g.z+g.kz*dt,.7);g.x=p[0];g.z=p[1];const k=Math.exp(-dt*5);g.kx*=k;g.kz*=k}
 if(g.st==='dead'){g.spd=0;if(g.t>2.4&&!g.lootDone){g.lootDone=1}prsPose(g,dt,GT.time);return}
 if(g.st!=='dormant'&&g.st!=='sub'){const sees=senseTick(g,P,dt,30,1.6);if(sees||d<6&&P.alive){g.ls=[P.x,P.z];g.unseen=0}else g.unseen=(g.unseen||0)+dt}
 const home=Math.hypot(g.x-g.hx,g.z-g.hz);
 if(g.phase===1&&g.hp<g.max*.5&&g.st!=='dead'){g.phase=2;g.subCd=0;note('[!] Yılan Rahibe tısladı: bataklığın altına çekiliyor! Arkana dikkat et.','red');prsHiss(g,1.1,1.5)}
 switch(g.st){
 case'dormant':{agentFace(g,g.hx,g.hz-1,dt,.5);if(P.alive&&d<W.wakeR&&(!P.crouch||canSee(g,P,W.wakeR,2.4)||d<5))prsWake(g);break}
 case'rise':agentFace(g,P.x,P.z,dt,2);if(g.t>2.1){g.st='chase';g.t=0;g.cd=.5}break;
 case'return':agentFace(g,g.hx,g.hz,dt,2);if(prsMove(g,g.hx,g.hz,W.chaseV*.7,dt)<1){g.st='dormant';g.t=0;g.aware=0;g.hp=g.max;g.phase=1;g.pos=0}
  if(P.alive&&d<W.wakeR*.8&&g.sees){g.st='chase';g.t=0}break;
 case'chase':{if(!P.alive||home>W.leash||g.unseen>8){g.st='return';g.t=0;g.aware=0;break}
  agentFace(g,P.x,P.z,dt,2.6);const fa=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));
  if(P.st!=='dead'&&g.unseen<1){
   if(g.phase>1&&g.subCd<=0&&d<16&&g.cd<=0){prsSub(g);break}
   if(g.cd<=0&&d<W.tail.r*g.sc&&g.tailCd<=0&&rnd()<.45){prsStart(g,'tail');break}
   if(g.cd<=0&&d<W.viper.r*g.sc&&fa<.6&&rnd()<.35){prsStart(g,'viper');break}
   if(g.cd<=0&&d<W.staff.r*g.sc&&fa<.5){prsStart(g,'staff');break}
   if(g.cd<=0&&d>W.bolt.rMin&&d<W.bolt.rMax&&g.boltCd<=0){prsStart(g,'bolt');break}}
  const keep=W.keep*g.sc;if(d>keep)prsMove(g,P.x,P.z,d>9?W.chaseV:W.chaseV*.65,dt);else if(d<keep-.8)prsMove(g,g.x-(P.x-g.x),g.z-(P.z-g.z),1.2,dt);break}
 case'windup':{const mv=g.move,M=W[mv];agentFace(g,P.x,P.z,dt,mv==='tail'?1:5);
  if((mv==='staff'||mv==='viper')&&g.t>=M.windup-(M.parry||.3)&&g.openAt<0)g.openAt=GT.clock;
  if(mv==='staff'&&d>2.2*g.sc)prsMove(g,P.x,P.z,1.8,dt);
  if(g.t>=M.windup){g.st='strike';g.t=0;g.hits=0;g.spin0=g.yaw;if(mv==='bolt')prsFire(g);else if(mv==='tail'){prsHiss(g,.5,1);CAM.shake=Math.max(CAM.shake,d<8?.35:.1)}else if(sfx.swing)sfx.swing()}break}
 case'strike':{const mv=g.move,M=W[mv],u=g.t/(M.strike||.4),fx=Math.sin(g.yaw),fz=Math.cos(g.yaw);
  if(mv==='staff'){while(g.hits<M.hits.length&&u>=M.hits[g.hits]){const first=g.hits===0;g.hits++;const a=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));
    if(d<M.reach*g.sc&&a<M.arc&&Math.abs(P.y-g.y)<2.5){const r=hitPlayer({src:g,dmg:M.dmg,guard:M.guard,dir:[fx,fz],knock:first?'flinch':'down',power:first?.8:1.1,parryFrom:first?g.openAt:GT.clock+9,name:'Yılan Rahibe'});if(r==='parry')break}
    if(sfx.swing&&!first)sfx.swing()}
   if(g.st==='strike'&&u>=1){g.st='recover';g.t=0;g.recT=.8}}
  else if(mv==='viper'){if(!g.hits&&u>=.45){g.hits=1;const a=Math.abs(angd(Math.atan2(P.x-g.x,P.z-g.z),g.yaw));
    if(d<M.reach*g.sc&&a<M.arc){const r=hitPlayer({src:g,dmg:M.dmg,guard:M.guard,dir:[fx,fz],knock:'flinch',power:.5,parryFrom:g.openAt,name:'Yılan Rahibe'});
     if(r!=='iframe'&&r!=='none'&&r!=='block'&&r!=='parry'&&typeof spPoison!=='undefined')spPoison(M.poison)}}
   if(g.st==='strike'&&u>=1){g.st='recover';g.t=0;g.recT=.5}}
  else if(mv==='tail'){const e=sst(0,1,Math.min(1,u));g.yaw=g.spin0+e*6.283;
   if(!g.hits&&u>=.35){g.hits=1;if(d<M.R*g.sc&&P.y<prsFloor(P.x,P.z)+.7)hitPlayer({src:g,dmg:M.dmg,dir:[P.x-g.x,P.z-g.z],knock:'down',power:1.2,unblockable:true,name:'Yılan Rahibe'});
    for(let i=0;i<16;i++){const a=i/16*6.283;spawnSparks(g.x+Math.cos(a)*M.R*.85,prsFloor(g.x,g.z)+.2,g.z+Math.sin(a)*M.R*.85,2,[.35,.45,.25],3)}}
   if(u>=1){g.yaw=g.spin0;g.st='recover';g.t=0;g.recT=1.0}}
  else if(mv==='bolt'){if(g.t>.45){g.st='recover';g.t=0;g.recT=.6}}break}
 case'recover':if(g.t>g.recT){g.st='chase';g.t=0;g.cd=rr(.7,1.5)*(g.phase>1?.7:1)}break;
 case'stagger':if(g.t>1.7){g.st='chase';g.t=0;g.cd=rr(.4,.9)}break;
 case'sub':{const M=W.sub,u=g.subU=Math.min(1,g.t/M.dur);if(u>.45&&!g.subMoved){g.subMoved=1;const bx=P.x-Math.sin(P.yaw)*2.8,bz=P.z-Math.cos(P.yaw)*2.8,p=collide(bx,bz,.7);g.x=p[0];g.z=p[1];g.yaw=Math.atan2(P.x-g.x,P.z-g.z)}
  if(u>.45)agentFace(g,P.x,P.z,dt,8);if(u>=1){spawnSparks(g.x,prsFloor(g.x,g.z)+.3,g.z,18,[.3,.4,.25],4);prsStart(g,'staff');g.t=W.staff.windup*.35}break}}
 if(g.st!=='dead'&&g.st!=='return'&&g.st!=='dormant'&&g.st!=='sub'&&home>W.leash+12){g.st='return';g.t=0;g.aware=0}
 g.y=prsFloor(g.x,g.z);const k=Math.min(1,dt*8),ivx=(g.x-px)/Math.max(dt,1e-4),ivz=(g.z-pz)/Math.max(dt,1e-4);g.vx+=(ivx-g.vx)*k;g.vz+=(ivz-g.vz)*k;g.spd=Math.hypot(g.vx,g.vz);prsPose(g,dt,GT.time)}
function prsSub(g){g.st='sub';g.t=0;g.subU=0;g.subMoved=0;g.subCd=PRS.sub.cd;prsHiss(g,.8,1);spawnSparks(g.x,prsFloor(g.x,g.z)+.3,g.z,18,[.3,.4,.25],4);
 if(!SYS.prsHint){SYS.prsHint=1;note('[Sistem] Rahibe bataklığa gömüldü — arkandan çıkıp asasını savurur. Çıktığı an SAVUŞTUR!','gold')}}
// ---- pose: the tail slithers in an S-wave and follows the ground; arms carry staff, bolt and the prayer; vipers strike
function prsTargets(g,time){const T={rootP:0,rootR:0,lift:0,chP:.05,chY:0,chR:0,hdP:0,hdY:0,ua:[[-.1,0,.12],[-.2,0,-.1]],fa:[[-.4,0,0],[.1,0,0]],t:[[0,0],[0,0],[0,0],[0,0],[0,0]],sn:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]]},s=g.st,u=g.t;
 const fwd=g.vx*Math.sin(g.yaw)+g.vz*Math.cos(g.yaw),mv=cl(Math.abs(fwd)/PRS.chaseV,0,1),ph=g.wph||0;
 for(let i=0;i<5;i++)T.t[i][1]=(.12+.28*mv)*Math.sin(ph-i*1.25)*(i?1:.4);// S-wave yaw per link
 T.lift=Math.sin(time*1.3)*.03;T.rootR=Math.sin(ph)*.05*mv;T.chY=-Math.sin(ph)*.08*mv;
 for(let k=0;k<2;k++){const w=Math.sin(time*2.1+k*2);T.sn[k*2]=[.1*w,.25*Math.sin(time*1.3+k),0];T.sn[k*2+1]=[-.2+.15*w,.2*Math.sin(time*1.7+k*3),0]}
 if(s==='dormant'){T.chP=.45;T.hdP=.35;T.ua[0]=[-.9,0,-.5];T.ua[1]=[-.4,0,.2];T.fa[0]=[-1.2,.3,0];T.fa[1]=[.3,0,0];T.lift=-.08;for(let k=0;k<4;k++)T.sn[k][0]+=.5}
 else if(s==='rise'){const k=sst(0,1.6,u);T.chP=lp(.45,-.25,k)+.25*sst(1.6,2.1,u);T.hdP=lp(.35,-.3,k);T.lift=lp(-.08,.25,k)-.2*sst(1.6,2.1,u);T.ua[0]=[lp(-.9,-1.6,k),0,lp(-.5,.9,k)];T.ua[1]=[lp(-.4,-.9,k),0,lp(.2,-.3,k)];T.fa[1]=[lp(.3,-.4,k),0,0];for(let j=0;j<4;j++)T.sn[j][0]-=.6*k}
 else if(s==='windup'||s==='strike'){const mvn=g.move,M=PRS[mvn],a=s==='windup'?sst(0,M.windup*.85,u):1;
  if(mvn==='staff'){const S=M.strike,b1=s==='strike'?sst(M.hits[0]*S-.14,M.hits[0]*S+.03,u):0,b2=s==='strike'?sst(M.hits[1]*S-.14,M.hits[1]*S+.03,u):0;
   T.chP=lp(lp(.05,-.25,a),.35,Math.max(b1,b2));T.chY=lp(lp(0,.55,a),-.5,b1)+.9*b2;T.ua[1]=[lp(lp(lp(-.2,-.9,a),.5,b1),-.2,b2),0,lp(lp(-.1,-.4,a),.2,b1)-.5*b2];T.fa[1]=[lp(lp(lp(.1,-.5,a),.8,b1),.5,b2),0,0];T.lift=.12*a-.1*b1;T.hdP=-.1*a}
  else if(mvn==='viper'){const b=s==='strike'?sst(.1,.45,u/M.strike)*(1-sst(.6,1,u/M.strike)):0,k=g.sn*2;T.sn[k]=[lp(.4*a,-.9,b),0,0];T.sn[k+1]=[lp(.6*a,-.5,b),0,0];T.chY=(g.sn?-1:1)*.25*a;T.hdP=-.1*a}
  else if(mvn==='tail'){T.chP=lp(.05,.35,a);T.lift=-.15*a;T.ua[0]=[-.4,0,1.2*a];T.ua[1]=[-.4,0,-1.2*a];for(let i=1;i<5;i++)T.t[i][1]=lp(T.t[i][1],(s==='strike'?-.45:.35)*a,1)}
  else if(mvn==='bolt'){T.ua[1]=[lp(-.2,-.6,a),0,lp(-.1,.15,a)];T.fa[1]=[lp(.1,-.6,a),0,0];T.ua[0]=[lp(-.1,-1.2,a),0,.4*a];T.chP=lp(.05,-.3,a);T.hdP=-.2*a;if(s==='strike'){T.chP=.2;T.ua[1]=[.1,0,.15];T.fa[1]=[.9,0,0]}}}
 else if(s==='recover'){const b=1-sst(0,g.recT||.8,u);T.chP+=.25*b}
 else if(s==='stagger'){const w=Math.sin(u*9)*(1-u/1.7);T.chP=-.45+w*.1;T.hdP=-.4;T.chR=w*.2;T.ua[0]=[.3,0,1];T.ua[1]=[.1,0,-.9];T.lift=-.1}
 else if(s==='sub'){const k=g.subU<.45?sst(0,.4,g.subU):1-sst(.6,1,g.subU);T.lift=-2.6*k;T.chP=.4*k}
 else if(s==='dead'){const k=sst(0,1.6,u);T.chP=-.5*k+.9*sst(1.2,2.4,u);T.hdP=-.6*k;T.ua[0]=[-.3*k,0,1.2*k];T.ua[1]=[-.3*k,0,-1.2*k];T.lift=-.9*sst(1,2.6,u);for(let j=0;j<4;j++)T.sn[j][0]=.8*k}
 if(!PRX.on)T.chP-=g.jolt*.2;return T}
function prsPose(g,dt,time){g.wph=(g.wph||0)+dt*(1.2+Math.abs(g.spd)*1.6);const T=prsTargets(g,time),k=Math.min(1,dt*(g.st==='strike'?16:g.st==='windup'?8:5));
 if(!g.pz)g.pz=JSON.parse(JSON.stringify(T));const Z=g.pz,sm=(a,b)=>a+(b-a)*(dt?k:1);
 for(const key of['rootP','rootR','lift','chP','chY','chR','hdP','hdY'])Z[key]=sm(Z[key],T[key]);
 for(const i of[0,1])for(const j of[0,1,2]){Z.ua[i][j]=sm(Z.ua[i][j],T.ua[i][j]);Z.fa[i][j]=sm(Z.fa[i][j],T.fa[i][j])}
 for(let i=0;i<5;i++)for(const j of[0,1])Z.t[i][j]=sm(Z.t[i][j],T.t[i][j]);for(let i=0;i<4;i++)for(const j of[0,1,2])Z.sn[i][j]=sm(Z.sn[i][j],T.sn[i][j]);
 // the tail follows the ground: pitch t2 (where it meets the ground) by the slope from under her to under the tail's middle
 const sc=g.sc,bx=-Math.sin(g.yaw),bz=-Math.cos(g.yaw),h0=g.y,h1=prsFloor(g.x+bx*1.6*sc,g.z+bz*1.6*sc),h2=prsFloor(g.x+bx*2.6*sc,g.z+bz*2.6*sc);
 const p1=Math.atan2(h1-h0,1.4*sc),p2=Math.atan2(h2-h1,1.0*sc)-p1;g.tp=[cl(p1,-.5,.5),cl(p2,-.4,.4)];
  const X=PRX.on&&g.rx&&!g.dead?g.rx:PRX0,R=PRX,sv=PRX.on&&!g.dead?prsViperRx(g):null;
 const y=g.y+(PRS.H+Z.lift+X.y)*sc,rot=[];rot[0]=eul(Z.rootP+X.p*R.root,0,Z.rootR+X.r*R.root);rot[PB.chest]=eul(Z.chP+X.p*R.chest,Z.chY+X.w,Z.chR+X.r*R.chest);rot[PB.head]=eul(Z.hdP-Z.chP*.4+X.p*R.head,Z.hdY+X.w*R.head,X.r*R.head);
 for(const i of[0,1]){rot[PB.ua[i]]=eul(Z.ua[i][0]-X.p*R.arm,Z.ua[i][1],Z.ua[i][2]+(i?-1:1)*Math.abs(X.r)*R.arm*.5);rot[PB.fa[i]]=eul(Z.fa[i][0]-X.p*R.arm*.5,Z.fa[i][1],Z.fa[i][2])}
 // the serpent tail stays on the ground under the rocking waist (t1 cancels the root pitch) and lags behind a side blow
 for(let i=0;i<5;i++)rot[PB.t[i]]=eul(Z.t[i][0]+(i===1?g.tp[0]:i===2?g.tp[1]:0)-(i===0?Z.lift*.5+X.p*R.root-X.y*R.tailY:i===1?X.y*R.tailY:0),Z.t[i][1]+X.r*R.tail*(i?.35:.2)*(i<3?1:-.6),0);
 // hip vipers: rear back and turn their heads to the attacker for a moment
 for(let i=0;i<2;i++){const a=sv?sv[0]:0,b=sv?sv[1]:0;rot[PB.sn[i][0]]=eul(Z.sn[i*2][0]+a*R.rear,Z.sn[i*2][1]+b*.7,Z.sn[i*2][2]);rot[PB.sn[i][1]]=eul(Z.sn[i*2+1][0]+a*R.rear*.7,Z.sn[i*2+1][1]+b*.5,Z.sn[i*2+1][2])}
 if(PRSG.on)prsGrip(g,rot,dt,y);else if(g.R)g.R.def[PB.staff].o=vsub(PRS.GRIP,PRS.EL[1]);
 g.q={x:g.x,y,z:g.z,rot}}
function drawPriestess(time){const g=PRIESTESS;for(const o of PRS_ORBS)if(o.on){const f=.8+.3*Math.sin(time*30);o.ob.em=[.5*f,1.3*f,.4*f]}
 if(!g)return;const d=Math.hypot(g.x-P.x,g.z-P.z);if(g.st==='gone'||d>PRS.dist||!g.q||(g.st==='dead'&&g.t>3)){rigHide(g.R);if(g.st==='dead'&&g.t>3)g.st='gone';return}
 const q=g.q;rigDraw(g.R,q.x,q.y,q.z,g.yaw,g.sc,q.rot,1.3);const ob=g.R.ob;ob.flash=g.flash;
 const pulse=g.st==='windup'?.5+.5*Math.sin(time*18):0,gl=1+pulse;ob.em=[.4*gl,1.1*gl,.4*gl];ob.col=g.st==='stagger'?[1.15,1.15,1.1]:g.phase>1?[1.05,.95,.95]:[1,1,1]}

// ---- the staff in her hands (feature 2): the staff is its own bone (16) pivoting at the right-hand grip.
// WALK: a walking staff — its butt is planted on the ground a little ahead of her right side and stays pinned there
//   while she glides past (the staff tilts about the planted butt and slides through her fist), then it is lifted and
//   swung forward to the next spot when it leans back too far or the hand would run off the shaft.
// TWO: staff blows and the venom bolt are two-handed — the left hand takes the shaft below the right (two-bone arm IK).
// PRAY: dormant, the left hand rests on the shaft above the right. FREE (tail spin, stagger, submerge, death): rigid in the fist.
// PRSG.on=0 restores the old rigid staff. g.sg holds the state; PRSG.last the latest measurements (tests).
const PRSG={on:1,lock:1,lean:.55,slideMin:-.36,slideMax:.32,swing:.2,ahead:.35,side:.08,lift:.14,w:9,low:-.25,last:null,
 // two-handed staff path in the chest frame (x = her left, y up, z forward; model units): [right fist, staff direction]
 K:{rest:[[-.04,.06,.3],[-.15,.9,.35]],cock:[[-.12,.16,.24],[-.35,.55,-.6]],chop:[[-.02,-.02,.4],[0,-.15,1]],sweep:[[.06,-.06,.36],[.85,-.1,.5]],aim:[[-.03,.06,.3],[-.2,1,.15]],thrust:[[-.04,.04,.42],[0,.2,1]]}};
const PRSG_BOT=[-.01,-1.35,-.035],PRSG_A0=vnorm(vmul(PRSG_BOT,-1)),PRSG_LB=Math.hypot(...PRSG_BOT);// staff butt (from the grip), axis (butt -> grip), butt length
const PRSG_C0=vnorm(vsub([0,0,1],vmul(PRSG_A0,PRSG_A0[2])));// the crook's side (forward) in the bind
function prsFrame(d,h){const y=vnorm(d),z=vnorm(vsub(h,vmul(y,vdot(h,y)))),x=vcross(y,z);return[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]]}
const PRSG_FB=prsFrame(PRSG_A0,PRSG_C0);
function prsMode(g){const s=g.st;if(s==='dormant')return'pray';if((s==='windup'||s==='strike')&&(g.move==='staff'||g.move==='bolt'))return'two';
 if(s==='chase'||s==='return'||s==='rise'||s==='recover'||(s==='windup'||s==='strike')&&g.move==='viper')return'walk';return'free'}
// two-bone arm IK on (upper, fore) towards T; end effector = the palm (local point in the forearm's bind frame)
function prsArmIK(def,rot,i,T,pole,w){const W=def.WR,Pw=def.WP,ua=PB.ua[i],fa=PB.fa[i],sh=PRS.SH[i],el=PRS.EL[i],wr=PRS.WR[i];
 const u0=vsub(el,sh),pl=i?PRS.GRIP:vadd(wr,vmul(vnorm(vsub(wr,el)),.05)),f0=vsub(pl,el),a=Math.hypot(...u0)*PRSG.sc,b=Math.hypot(...f0)*PRSG.sc;
 const S=Pw[ua],E0=Pw[fa],H0=vadd(E0,vmul(r3v(W[fa],f0),PRSG.sc)),Tt=vadd(H0,vmul(vsub(T,H0),w));
 const v=vsub(Tt,S),L0=Math.hypot(...v),L=cl(L0,Math.abs(a-b)+.01,(a+b)*.999),n=vmul(v,1/(L0||1));
 const pp=vsub(pole,vmul(n,vdot(pole,n))),m=vnorm(pp),cA=cl((a*a+L*L-b*b)/(2*a*L),-1,1),sA=Math.sqrt(1-cA*cA);
 const E=vadd(S,vmul(vadd(vmul(n,cA),vmul(m,sA)),a)),u1=vmul(vsub(E,S),1/a),f1=vnorm(vsub(vadd(S,vmul(n,L)),E));
 const Ru=r3m(fromTo(vnorm(r3v(W[ua],u0)),u1),W[ua]);rot[ua]=r3m(r3t(W[PB.chest]),Ru);const Rf0=r3m(Ru,rot[fa]||R3I);
 const Rf=r3m(fromTo(vnorm(r3v(Rf0,f0)),f1),Rf0);rot[fa]=r3m(r3t(Ru),Rf);return{reach:L0/(a+b),err:Math.max(0,L0-(a+b)*.999)}}
// where the two-handed staff is now: chest-frame [fist, direction] from the move's timing (same curves as prsTargets)
function prsTwoKey(g){const K=PRSG.K,L=(A,B,t)=>[A[0].map((x,j)=>x+(B[0][j]-x)*t),A[1].map((x,j)=>x+(B[1][j]-x)*t)];
 if(g.move==='bolt'){const a=g.st==='strike'?1:sst(0,PRS.bolt.windup*.85,g.t),f=g.st==='strike'?1:sst(PRS.bolt.windup*.6,PRS.bolt.windup,g.t);return L(L(K.rest,K.aim,a),K.thrust,f)}
 const M=PRS.staff,S=M.strike,u=g.t,a=g.st==='windup'?sst(0,M.windup*.85,u):1,b1=g.st==='strike'?sst(M.hits[0]*S-.14,M.hits[0]*S+.03,u):0,b2=g.st==='strike'?sst(M.hits[1]*S-.14,M.hits[1]*S+.03,u):0;
 return L(L(L(K.rest,K.cock,a),K.chop,b1),K.sweep,b2)}
function prsGrip(g,rot,dt,y){const def=g.R.def,sc=g.sc,tmp=prsGrip.tmp||(prsGrip.tmp=new Float32Array(MAXB*12));PRSG.sc=sc;def[PB.staff].o=vsub(PRS.GRIP,PRS.EL[1]);
 rigFK(def,rot,[g.x,y,g.z],g.yaw,sc,tmp,null);const W=def.WR,Pw=def.WP,fa=PB.fa[1],mode=prsMode(g),S=g.sg||(g.sg={pl:0,B:null,sw:0,slide:0,ww:mode==='walk'?1:0,wl:0,d:null,steps:0,from:null});
 const fw=[Math.sin(g.yaw),0,Math.cos(g.yaw)],rt=[-Math.cos(g.yaw),0,Math.sin(g.yaw)],Rfa=W[fa];let grip=Pw[PB.staff].slice();const k=Math.min(1,(dt||1)*PRSG.w);
 let dFree=r3v(Rfa,PRSG_A0),hFree=r3v(Rfa,PRSG_C0);let dT=dFree,hT=hFree,slideT=0,ikR=null;
 // ----- two-handed moves: the right fist follows the staff path (arm IK), the staff takes the path's direction
 const twoW=mode==='two'?1:0;S.wt=(S.wt||0)+(twoW-(S.wt||0))*(dt?Math.min(1,dt*(twoW?14:6)):1);
 if(S.wt>.01&&g.st!=='dormant'){const kk=mode==='two'?prsTwoKey(g):S.lastKey||prsTwoKey(g);if(mode==='two')S.lastKey=kk;const C=W[PB.chest],Pc=Pw[PB.chest];
  const Rt=vadd(Pc,vmul(r3v(C,kk[0]),sc));ikR=prsArmIK(def,rot,1,Rt,r3v(C,[-.7,-.5,-.5]),S.wt);rigFK(def,rot,[g.x,y,g.z],g.yaw,sc,tmp,null);
  dFree=r3v(W[fa],PRSG_A0);hFree=r3v(W[fa],PRSG_C0);const Dk=vnorm(r3v(C,kk[1])),hk=r3v(C,[0,.7,.7]);dFree=vnorm(vadd(vmul(dFree,1-S.wt),vmul(Dk,S.wt)));hFree=vadd(vmul(hFree,1-S.wt),vmul(hk,S.wt));dT=dFree;hT=hFree;grip=Pw[PB.staff].slice()}
 // ----- walking staff with a planted butt
 const walk=mode==='walk'&&PRSG.lock;
 if(walk){const spot=()=>{const vx=g.vx||0,vz=g.vz||0,am=PRSG.ahead*sc*(1-.6*cl((g.spd||0)/PRS.chaseV,0,1)),ax=grip[0]+fw[0]*am+rt[0]*PRSG.side*sc+vx*PRSG.swing,az=grip[2]+fw[2]*am+rt[2]*PRSG.side*sc+vz*PRSG.swing;return[ax,prsFloor(ax,az),az]};
  if(!S.B){S.B=spot();S.pl=1;S.sw=0}
  const reachB=(B)=>{const v=vsub(grip,B),L=Math.hypot(...v);return{d:vmul(v,1/(L||1)),slide:PRSG_LB*sc-L,tilt:Math.acos(cl(v[1]/(L||1),-1,1)),back:vdot(vsub(B,grip),fw)}};
  if(S.pl){const r=reachB(S.B);// lift when it leans back past the limit, or the fist would run off the shaft
   if((r.tilt>PRSG.lean&&r.back<0)||r.slide<PRSG.slideMin*sc||r.slide>PRSG.slideMax*sc||r.tilt>PRSG.lean*1.6){S.pl=0;S.sw=0;S.from=S.B.slice();S.steps++}}
  if(!S.pl){S.sw+=dt||0;const u=Math.min(1,S.sw/PRSG.swing),to=spot(),e=u*u*(3-2*u),B=vadd(vmul(S.from||to,1-e),vmul(to,e));B[1]+=Math.sin(u*Math.PI)*PRSG.lift*sc;S.Bs=B;if(u>=1){S.B=to;S.pl=1;S.Bs=null}}
  const B=S.pl?S.B:S.Bs,r=reachB(B);dT=r.d;hT=fw;slideT=cl(r.slide,PRSG.slideMin*sc,PRSG.slideMax*sc)/sc;if(!S.pl)slideT=cl(slideT,0,PRSG.slideMax)*.6}
 else{S.B=null;S.pl=0;if(mode==='two'&&g.move==='bolt'){const tx=P.x-grip[0],tz=P.z-grip[2],L=Math.hypot(tx,tz)||1,a=g.st==='strike'?1:sst(PRS.bolt.windup*.6,PRS.bolt.windup,g.t);
   dT=vnorm(vadd(vmul([tx/L,.12,tz/L],a),vmul(dFree,1-a)));hT=vadd(vmul([0,1,0],a),vmul(hFree,1-a))}
  else if(mode==='pray'){dT=vnorm(vadd([0,1,0],vmul(fw,-.12)));hT=fw}}
 // blend the staff direction between rigid-in-the-fist and the mode's target (smoothed; exact once the walking staff has settled)
 const has=walk||mode==='pray'||mode==='two'&&g.move==='bolt';S.ww+=((has?1:0)-S.ww)*(dt?k:1);S.settle=walk?(S.settle||0)+(dt||1):0;
 if(!S.d||!dt||walk&&S.settle>.3){S.d=dT.slice();S.h=hT.slice()}else if(has){S.d=vnorm(vadd(S.d,vmul(vsub(dT,S.d),k)));S.h=vadd(S.h,vmul(vsub(hT,S.h),k))}
 const exact=walk&&S.settle>.3&&S.ww>.98,d=exact?S.d:vnorm(vadd(vmul(dFree,1-S.ww),vmul(S.d,S.ww))),h=exact?S.h:vadd(vmul(hFree,1-S.ww),vmul(S.h,S.ww));
 S.slide=exact?slideT:S.slide+(slideT*S.ww-S.slide)*(dt?k:1);
 const Rw=r3m(prsFrame(d,h),r3t(PRSG_FB));rot[PB.staff]=r3m(r3t(W[fa]),Rw);
 // never through the ground: if the butt would sink, the staff slides up through the fist (to its limit)
 if(!exact){const bw=r3v(Rw,PRSG_BOT),aw=r3v(Rw,PRSG_A0),by=grip[1]+(bw[1]+aw[1]*S.slide)*sc,fl=prsFloor(grip[0]+bw[0]*sc,grip[2]+bw[2]*sc)+.01;
  if(by<fl&&aw[1]>.2){S.slide=Math.min(PRSG.slideMax,S.slide+(fl-by)/(aw[1]*sc));S.clamp=(S.clamp||0)+1}}
 def[PB.staff].o=vadd(vsub(PRS.GRIP,PRS.EL[1]),r3v(rot[PB.staff],vmul(PRSG_A0,S.slide)));
 // ----- left hand on the shaft (TWO: below the right fist, PRAY: above it)
 const want=mode==='two'?1:mode==='pray'?1:0;S.wl+=(want-S.wl)*(dt?Math.min(1,dt*(want?14:6)):1);let ik=null,gripW=null;
 if(S.wl>.01){rigFK(def,rot,[g.x,y,g.z],g.yaw,sc,tmp,null);const Gs=Pw[PB.staff],Rs=W[PB.staff],off=mode==='pray'?.17:PRSG.low;
  gripW=vadd(Gs,vmul(r3v(Rs,PRSG_A0),off*sc));const C=W[PB.chest],pole=r3v(C,mode==='pray'?[.5,-.7,.1]:[.7,-.6,-.4]);
  ik=prsArmIK(def,rot,0,gripW,pole,S.wl)}
 PRSG.last={mode,ikR,wt:S.wt,pl:S.pl,B:S.B&&S.B.slice(),slide:S.slide,wl:S.wl,ik,gripW,steps:S.steps,d}}

// ---- directional hit reactions (feature 2). Before: every blow only bowed her chest back a little (g.jolt), whatever its side.
// Now a damped spring (pitch, roll, twist, drop) in her body frame along the push: from the front the upper body rocks
// back over the serpent coil, from behind it is shoved forward, from the side it bends away from the blow (struck shoulder
// lifts, chest twists away) while the heavy tail lags the other way. The arms fling against the motion, the waist sinks.
// The hip vipers rear back and snap their heads round to the attacker, with a hiss. A parried staff blow kicks hardest
// (straight back, on top of the stagger pose). Heavy blows, skills and finishers ×1.35; while she is committed to a move
// (windup/strike) ×0.5 and the move goes on. PRX.on=0 restores the old jolt. g.rx = spring, g.snT/g.snA = viper reaction.
const PRX={on:1,K:90,damp:.45,pitch:.15,roll:.13,twist:.18,drop:.05,root:.3,chest:1,head:.6,arm:1.3,tail:1.4,rear:-.55,tailY:-3.6,heavy:1.35,busy:.5,parry:1.5,snT:.8,last:null};
const PRX0={p:0,r:0,y:0,w:0};
const PRX_FULL={heavy:1,jumpatk:1,exec:1,assn:1,skill:1,stab:1,fire:1,burst:1,parry:1};
function prsReact(g,dmg,dx,dz,kind){const l=Math.hypot(dx,dz);if(l<1e-6){dx=-Math.sin(g.yaw);dz=-Math.cos(g.yaw)}else{dx/=l;dz/=l}if(!PRX.on||g.dead)return;
 const c=Math.cos(g.yaw),sn=Math.sin(g.yaw),px=dx*c-dz*sn,pz=dx*sn+dz*c,busy=g.st==='windup'||g.st==='strike',
  k=cl(dmg/22,.5,1.3)*(PRX_FULL[kind]?PRX.heavy:1)*(kind==='parry'?PRX.parry:1)*(busy?PRX.busy:1)*(g.st==='sub'?.5:1),w=Math.sqrt(PRX.K)*1.6*k;
 if(!g.rx)g.rx={p:0,r:0,y:0,w:0,vp:0,vr:0,vy:0,vw:0};const r=g.rx;
 r.vp+=pz*PRX.pitch*w;r.vr+=-px*PRX.roll*w;r.vy+=-PRX.drop*w;r.vw+=px*PRX.twist*w*(Math.abs(pz)<.7?1:.3);
 // vipers: local angle to the attacker (the attacker is opposite the push)
 if(!busy||g.move!=='viper'){if((g.snT||0)<.25)prsHiss(g,.35,.5);g.snT=PRX.snT;g.snA=Math.atan2(-px,-pz)}
 PRX.last={px:+px.toFixed(3),pz:+pz.toFixed(3),k:+k.toFixed(3)}}
function prsViperRx(g){const t=g.snT||0;if(t<=0)return null;const u=1-t/PRX.snT,e=Math.min(1,u*6)*(1-sst(.55,1,u));return[e,cl(g.snA||0,-1.2,1.2)*e]}
function prsReactTick(g,dt){g.snT=Math.max(0,(g.snT||0)-dt);const r=g.rx;if(!r)return;if(g.dead){g.rx=null;return}
 const K=PRX.K,C=2*Math.sqrt(K)*PRX.damp,n=Math.ceil(dt*120),h=dt/n;
 for(let i=0;i<n;i++)for(const a of['p','r','y','w']){const v='v'+a;r[v]+=(-K*r[a]-C*r[v])*h;r[a]+=r[v]*h}
 if(Math.abs(r.p)+Math.abs(r.r)+Math.abs(r.y)+Math.abs(r.w)+(Math.abs(r.vp)+Math.abs(r.vr)+Math.abs(r.vy)+Math.abs(r.vw))*.05<1e-5)g.rx=null}
