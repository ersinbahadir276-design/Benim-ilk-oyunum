// ===================== deer companion: a living alarm (features 5 + 2) =====================
// A tamed deer is prey: it scents and hears danger long before Kael sees it. While it follows or grazes calmly, every
// DSENSE.scan s it checks the foes around it (any state, awake or not, except the ones already in a fight with Kael,
// which the 'phide' flight in 49h-deertame.js handles):
//   scent range R = DSENSE.r * (1 + DSENSE.wind * c * ws) * hearing, where c = cos of the angle between the world wind
//   (33-cape.js windAt) and the foe -> deer direction (1 = the wind blows from the foe straight to the deer), ws = wind
//   strength / WIND.base (≤ 1), hearing = DSENSE.move for a foe on the move, DSENSE.sleep for a sleeping one.
//   So an upwind foe is caught at ~60-70 m, a downwind one only at ~17-20 m.
// The nearest foe relative to its range starts the 'psense' state: the deer stops dead, snaps its head up (neck raised,
// head turned to the foe), swings its body round to face it, raises its tail (white flag), snorts, and stamps a fore hoof
// every DSENSE.stampT s. Kael gets a note with the kind, the side and the distance, and the foe a pale "!" mark (the
// deer's own, separate from the fox's gold one). If the foe keeps closing in to DSENSE.bark of its range the deer gives
// one alarm bark. After DSENSE.hold s (or when the foe is gone) it goes back to following; each foe is pointed out once
// per DSENSE.again s. DSENSE.on=0 turns it off (the deer only flees fights, as in run 59).
// The stamp itself (deerStamp, used by every alert deer in 49c-deer.js): a real strike instead of the old symmetric sine
// lift: the fore leg folds up and a little forward (0.13 m), holds, then is driven down hard (accelerating) and hits the
// ground, with a small jolt through the body and a dull thud.
const DSENSE={on:1,r:38,wind:.55,move:1.25,sleep:.7,scan:.4,hold:3.4,again:75,stampT:.9,bark:.5,mark:8,
 lift:.13,fwd:.07,up:.5,peak:.62,hit:.74,jolt:.014};
// stamp profile: s runs 1 -> 0 (d.stamp, 1/3 s). Returns {lift, sw (forward, body units), hit (true on the strike frame)}
function deerStamp(s){const u=1-s,L=DSENSE.lift;let lift=0;
 if(u<DSENSE.up)lift=L*sst(0,1,u/DSENSE.up);else if(u<DSENSE.peak)lift=L;else if(u<DSENSE.hit){const v=(u-DSENSE.peak)/(DSENSE.hit-DSENSE.peak);lift=L*(1-v*v)}
 return{lift,sw:DSENSE.fwd*lift/L}}
// a stamp that just struck the ground: body jolt + thud (called once per stamp from deerPose)
function deerStampHit(d){d.sjolt=1;if(typeof sfx==='undefined')return;const k=Math.hypot(d.x-P.x,d.z-P.z);if(k>30)return;sfx.noise(.09,260,90,.22*(1-k/34),'lowpass')}
function deerSnort(d){if(typeof sfx==='undefined')return;const k=Math.hypot(d.x-P.x,d.z-P.z);if(k>40)return;const v=1-k/45;sfx.noise(.22,1400,500,.2*v);setTimeout(()=>sfx.noise(.16,1100,400,.14*v),260)}
// how far this deer scents / hears foe o (metres)
function deerScentR(d,o){let R=DSENSE.r;if(typeof windAt!=='undefined'){const w=windAt(d.x,d.z,GT.clock||0),ws=Math.min(1,Math.hypot(w[0],w[1])/WIND.base);
  const dx=d.x-o.x,dz=d.z-o.z,k=Math.hypot(dx,dz)||1,wl=Math.hypot(w[0],w[1])||1,c=(dx*w[0]+dz*w[1])/(k*wl);R*=1+DSENSE.wind*c*ws}
 if(o.st==='sleep')R*=DSENSE.sleep;else if(!(o.st==='idle'||o.st==='alert'))R*=DSENSE.move;return R}
// foes already fighting near Kael (the fox's 'fight' test) are left to the phide flight
const deerSenseFight=o=>typeof fwCalm!=='undefined'&&!fwCalm(o)&&Math.hypot(o.x-P.x,o.z-P.z)<FWARN.fight;
function deerSenseFind(d){let best=null,bq=1;for(const o of foes()){if(o.buried||o.dead||deerSenseFight(o))continue;if(o.deerSeen&&GT.clock-o.deerSeen<DSENSE.again)continue;
  const k=Math.hypot(o.x-d.x,o.z-d.z);if(k>110)continue;const R=deerScentR(d,o),q=k/R;if(q<bq){bq=q;best={o,R,k}}}return best}
function deerSenseName(o){return typeof foxFoeName!=='undefined'?foxFoeName(o):'düşman'}
function deerSenseSide(o){return typeof foxSide!=='undefined'?foxSide(o):''}
// called from deerPetStep while the companion is calm (not hiding from a fight). Returns a step {w,f,nk,hp,hy,tail} or null
function deerSense(d,dt){if(!DSENSE.on)return null;
 if(d.st==='psense'){const S=d.sense,o=S&&S.o;
  if(!o||o.dead||o.buried||d.t>DSENSE.hold){d.st='pet';d.t=0;d.sense=null;return null}
  const ang=Math.atan2(o.x-d.x,o.z-d.z),k=Math.hypot(o.x-d.x,o.z-d.z);
  // stamps: the first after .45 s, then every stampT s
  S.sT-=dt;if(S.sT<=0&&d.t>.45){S.sT=DSENSE.stampT;d.stamp=1;S.n++}
  if(!S.barked&&k<S.R*DSENSE.bark&&k<S.k0-2){S.barked=1;deerBark(d)}
  return{w:0,f:ang,nk:-.2,hp:.12,hy:cl(angd(ang,d.yaw),-.9,.9),tail:-.95}}
 if(d.st!=='pet'&&d.st!=='pgraze')return null;
 d.senseT=(d.senseT===undefined?Math.random()*DSENSE.scan:d.senseT)-dt;if(d.senseT>0)return null;d.senseT=DSENSE.scan;
 const f=deerSenseFind(d);if(!f)return null;const o=f.o;
 o.deerSeen=GT.clock;o.deerMark=GT.clock+DSENSE.mark;d.st='psense';d.t=0;d.sense={o,R:f.R,k0:f.k,sT:0,n:0,barked:0};deerSnort(d);
 const up=f.R>DSENSE.r*1.15?' (rüzgâr oradan esiyor)':'';
 note('[Geyik] Başını kaldırdı, toynağını yere vuruyor: '+deerSenseSide(o)+' bir '+deerSenseName(o)+' kokusu aldı ('+Math.round(Math.hypot(o.x-P.x,o.z-P.z))+' m)'+up+'.','gold');
 return{w:0,f:Math.atan2(o.x-d.x,o.z-d.z),nk:-.2,hp:.12,hy:0,tail:-.95}}
// pale "!" over foes the deer scented, for DSENSE.mark s
function deerMarks(dt){DSENSE.mT=(DSENSE.mT||0)-dt;if(DSENSE.mT>0)return;DSENSE.mT=1.2;for(const o of foes()){if(!o.deerMark)continue;
  if(GT.clock>o.deerMark||o.dead){o.deerMark=0;continue}if(Math.hypot(o.x-P.x,o.z-P.z)<90)floatText(o.x,(o.y||hAt(o.x,o.z))+(o.big?3:o===DRAGON?5:1.9),o.z,'!','scent')}}
