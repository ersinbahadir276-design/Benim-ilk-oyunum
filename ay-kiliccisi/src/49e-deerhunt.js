// ===================== Kael hunts deer (features 4 + 5 + 6): bow and sword on wild game =====================
// Deer were untouchable until now (a sword swing only scared them). Now:
//   BOW   : with no foe in front, YAY aims at the nearest deer in front within 40 m (body centre, leading a running deer).
//           Hero arrows that miss every foe are tested against each living deer: a body capsule (rump → chest) and a
//           neck/head capsule, both scaled with the deer. A head hit does ×1.5.
//   SWORD : a swing whose reach covers a deer's body hits it (doHit → deerSwing); deer further out are only scared.
//   STEALTH: a deer that hasn't noticed Kael (graze/look/walk) takes ×3 ("GİZLİ"), so one quiet arrow drops a doe
//           with the starting sword's damage; a stag (more HP) usually runs on wounded.
//   WOUND : a hit deer bolts with its herd, bleeds (DHUNT.bleed HP/s for DHUNT.bleedT s, blood drops on the ground every
//           0.25 s) and runs at 80 % speed, so a wounded deer can drop dead at the end of its flight and be tracked.
//   KILL  : the carcass (deerKill with killer=P) gives Kael meat (doe 2, stag 3) and a deer hide on ETKİLEŞ (kneel),
//           plus XP. Wolf kills still give meat only (torn hide). The merchant buys hides for DHUNT.hidePrice gold.
// DHUNT.on=0 restores the old behaviour (deer can't be hurt; swings only scare).
const DHUNT={on:1,hp:{doe:30,stag:50},sneak:3,head:1.5,bleed:2.5,bleedT:8,slow:.8,meat:{doe:2,stag:3},xp:{doe:20,stag:35},
 hidePrice:8,bowR:40,bowArc:.7,drop:.25};
const DHLOG=[];
function deerMaxHp(d){return Math.round((d.stag?DHUNT.hp.stag:DHUNT.hp.doe)*d.sc)}
function deerUnaware(d){return d.st==='graze'||d.st==='look'||d.st==='walk'}
// world points of the body and head capsules for this deer's current pose (approximate: yaw, scale, neck state)
function deerCaps(d){const s=d.sc,fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),y=d.y,P3=(f,h)=>[d.x+fx*f*s,y+h*s,d.z+fz*f*s];
 const g=d.st==='graze'?1:0,neck=P3(.48,1.08),head=g?P3(.86,.35):P3(.72,1.5);
 return[{a:P3(-.5,.95),b:P3(.42,1.0),r:.33*s,head:0},{a:neck,b:head,r:.17*s,head:1}]}
function segDist(p,a,b){const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ap=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],L=ab[0]*ab[0]+ab[1]*ab[1]+ab[2]*ab[2]||1;
 const t=cl((ap[0]*ab[0]+ap[1]*ab[1]+ap[2]*ab[2])/L,0,1);return Math.hypot(ap[0]-ab[0]*t,ap[1]-ab[1]*t,ap[2]-ab[2]*t)}
// hit test for one point; returns the capsule hit (or null). The head is tested first: it overlaps the front of the body.
function deerHitAt(d,p){if(d.dead||d.tame)return null;if(Math.abs(p[0]-d.x)>2.2||Math.abs(p[2]-d.z)>2.2)return null;const C=deerCaps(d);for(let i=C.length-1;i>=0;i--)if(segDist(p,C[i].a,C[i].b)<C[i].r)return C[i];return null}
// damage a deer. src: 'arrow' | 'sword'. dir: unit [x,z] of the blow. Returns true when it died.
function deerHurt(d,dmg,src,head,dir){if(!DHUNT.on||d.dead)return false;if(d.life===undefined)d.life=deerMaxHp(d);
 const sneak=deerUnaware(d);dmg=Math.round(dmg*(sneak?DHUNT.sneak:1)*(head?DHUNT.head:1));d.life-=dmg;
 const c=deerCaps(d)[head?1:0],hp=[(c.a[0]+c.b[0])/2,(c.a[1]+c.b[1])/2,(c.a[2]+c.b[2])/2];
 if(typeof spawnSparks!=='undefined')spawnSparks(hp[0],hp[1],hp[2],8,[.65,.05,.04],2.5);
 if(typeof floatText!=='undefined')floatText(hp[0],hp[1]+.5,hp[2],(sneak?'GİZLİ ':head?'BAŞ ':'')+dmg,sneak||head?'crit':'');
 DHLOG.push({t:GT.clock,ev:'hit',deer:d.id,src,dmg,sneak,head:!!head,hp:d.life});
 if(d.life<=0){deerKill(d,P);return true}
 if(typeof deerReact!=='undefined')deerReact(d,dir,head,dmg);
 d.wound=DHUNT.bleedT;d.thr=P;if(d.st!=='flee')deerFlee(d);else d.fleeT=Math.max(d.fleeT,1);deerAlarm(d.herd,d);return false}
// called every frame from updateDeer for wounded deer
function deerBleed(d,dt){if(!(d.wound>0)||d.dead)return;d.wound-=dt;d.life-=DHUNT.bleed*dt;d.dropT=(d.dropT||0)-dt;
 if(d.dropT<=0){d.dropT=DHUNT.drop;BLOOD.push({x:d.x-Math.sin(d.yaw)*.4*d.sc,z:d.z-Math.cos(d.yaw)*.4*d.sc,t:GT.clock});if(BLOOD.length>160)BLOOD.shift()}
 if(d.life<=0){DHLOG.push({t:GT.clock,ev:'bled',deer:d.id});deerKill(d,P)}}
const BLOOD=[];
// Kael's kill: meat + hide + XP; called from deerKill when the killer is Kael
function deerKilledByKael(d){const k=d.stag?'stag':'doe';d.meat=DHUNT.meat[k];d.hide=1;d.wound=0;SYS.dkills=(SYS.dkills||0)+1;addXP(DHUNT.xp[k],P);
 DHLOG.push({t:GT.clock,ev:'kill',deer:d.id});note('[Sistem] '+(d.stag?'Erkek geyik':'Geyik')+' avlandı · +'+DHUNT.xp[k]+' XP · leşten et ve post alabilirsin','gold');save(P)}
// bow target: nearest deer in front of the camera (used only when no foe qualifies)
function deerBowTarget(){if(!DHUNT.on)return null;let t=null,bs=1e9;for(const d of DEERS){if(d.dead||d.tame)continue;const k=Math.hypot(d.x-P.x,d.z-P.z),a=Math.abs(angd(Math.atan2(d.x-P.x,d.z-P.z),CAM.yaw));
  if(k<DHUNT.bowR&&a<DHUNT.bowArc&&k*(1+a*3)<bs&&los(P.x,P.z,d.x,d.z,1.0)){bs=k*(1+a*3);t=d}}return t}
function isDeer(t){return!!t&&t.herd!==undefined&&t.gait!==undefined}
function deerAim(d){const c=deerCaps(d)[0];return[(c.a[0]+c.b[0])/2,(c.a[1]+c.b[1])/2,(c.a[2]+c.b[2])/2]}
// arrow vs deer (hero arrows only), sampled along the last step so a fast arrow can't tunnel through
function deerArrow(a,dt){if(!DHUNT.on)return false;for(let s=0;s<=3;s++){const f=s/3,p=[a.x-a.vx*dt*f,a.y-a.vy*dt*f,a.z-a.vz*dt*f];
  for(const d of DEERS){const c=deerHitAt(d,p);if(!c)continue;const k=Math.hypot(a.vx,a.vz)||1;deerHurt(d,a.dmg,'arrow',c.head,[a.vx/k,a.vz/k]);a.on=false;return true}}return false}
// sword: deer inside the swing's reach and arc are hit; returns how many
function deerSlash(r,arc){if(!DHUNT.on)return 0;let n=0;const dmg0=weaponDmg()*dmgMul();for(const d of DEERS){if(d.dead||d.tame)continue;const dx=d.x-P.x,dz=d.z-P.z,k=Math.hypot(dx,dz);
  if(k>r+.45*d.sc)continue;if(k>.8&&Math.abs(angd(Math.atan2(dx,dz),P.yaw))>arc)continue;deerHurt(d,Math.round(dmg0*(.9+Math.random()*.2)),'sword',0,[dx/(k||1),dz/(k||1)]);n++}return n}
function sellHides(){const keep=Math.min(SYS.hides||0,typeof hcReserve!=='undefined'?hcReserve():0),n=(SYS.hides||0)-keep;if(!n)return false;SYS.hides=keep;SYS.gold=(SYS.gold||0)+n*DHUNT.hidePrice;note('[Ticaret] '+n+' geyik postu → +'+n*DHUNT.hidePrice+' altın (altın: '+SYS.gold+')'+(keep?' · Lena için '+keep+' post ayrıldı':''),'gold');save(P);return true}
// blood drops of wounded deer: small dark flat splats, the 40 nearest within 45 m, fading over 2 minutes
const bslots=[];let bloodGeo=null;
function drawBlood(){if(!BLOOD.length&&!bslots.length)return;if(!bloodGeo){const g=G();box(g,-.07,0,-.05,.07,.012,.05,[.32,.03,.03],[.42,.04,.04]);box(g,.05,0,.03,.1,.01,.08,[.32,.03,.03],[.4,.04,.04]);bloodGeo=geo(g)}
 const near=BLOOD.filter(b=>GT.clock-b.t<120&&Math.abs(b.x-P.x)<45&&Math.abs(b.z-P.z)<45).slice(-40);
 while(bslots.length<near.length)bslots.push(obj(bloodGeo,{shade:.8,pos:[0,0,0],cull:50}));
 for(let i=0;i<bslots.length;i++){const o=bslots[i],b=near[i];o.vis=!!b;if(!b)continue;const s=1-(GT.clock-b.t)/150;o.M=mtrs([b.x,hAt(b.x,b.z)+.02,b.z],[0,(b.x*7.3+b.z*3.1)%6.28,0]);o.M[0]*=s;o.M[10]*=s;o.pos=[b.x,0,b.z]}}
