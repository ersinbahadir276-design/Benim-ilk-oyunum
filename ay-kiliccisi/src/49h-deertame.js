// ===================== berries + deer taming + deer companion (features 4 + 5) =====================
// BERRIES: about 12 % of the scenery bushes carry red berries (21-scenery.js, t.berry). ETKİLEŞ next to one: Kael kneels and
//   picks DTAME.pick berries (SYS.berries, saved, at most DTAME.carry). The bush's berries disappear (its forest chunk is
//   rebuilt without them) and grow back after DTAME.regrow s.
// TAMING (the old game's deer method, yaban.html: crouch + 3 berries): crouched, within DTAME.offerR m of a wild deer that
//   isn't fleeing, ETKİLEŞ holds out a berry. While Kael stays crouched and still, that deer stops treating him as a threat:
//   it hesitates, then comes in a few steps at a time (stop, head up, ears, step again) and eats from his hand (neck down,
//   nibbling). Each berry = DTAME.gain trust; 3 berries -> tamed. Between berries the deer lingers near a crouched Kael,
//   curious ('tlook'). Standing up, moving, or a swing ends it: the normal deer AI takes over (it usually bolts) and a
//   sword swing also resets its trust. A herd mate's alarm still sends it running with the herd.
// COMPANION (max DTAME.max): the tamed deer leaves its herd, follows Kael (walk / trot / gallop to catch up, matched to his
//   speed), grazes beside him when he stands still, and keeps well away from fights (runs to the far side of Kael, bolts
//   from awake foes within DTAME.bolt m). Wolves don't hunt it and Kael's bow/sword skip it. Saved as SYS.deer (deer ids);
//   it rejoins Kael on load. DTAME.on=0 turns taming off.
const DTAME={on:1,pick:3,carry:20,regrow:240,offerR:12,still:.35,gain:34,eatT:2.6,stopD:2.15,stepT:1.4,pauseT:.7,stepV:.95,offerT:45,lingerT:25,
 max:1,follow:3.6,clear:2.6,grazeIdle:4,bolt:9,hideD:12,calm:3,far:80,offer:null,picked:[],rT:0};
// ---------- berries
function berryNear(r=1.9){let best=null,bd=r;const k0=tchKey(P.x,P.z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=TCH.get(k0+i*100+j);if(!a)continue;
  for(const t of a){if(!t.berry||t.picked)continue;const d=Math.hypot(t.x-P.x,t.z-P.z);if(d<bd){bd=d;best=t}}}return best}
// rebuild the streamed forest chunk that holds bush t (new geometry first, then swap, so nothing blinks)
function forestRebuild(t){const k=tchKey(t.x,t.z),o=TREEGEO.get(k);if(!o)return;const cx=Math.floor(k/100)*TCS-WS+TCS/2,cz=(k%100)*TCS-WS+TCS/2,g=treeChunkGeo(TCH.get(k));
 TREEGEO.set(k,obj(geo(g),{shade:.75,pos:[cx,0,cz],cull:310}));unobj(o);freeGeo(o.geo)}
function berryPick(t){if(!t||t.picked)return 0;const n=Math.min(DTAME.pick,berryCarry()-(SYS.berries||0));if(n<=0)return 0;SYS.berries=(SYS.berries||0)+n;t.picked=GT.clock;DTAME.picked.push(t);forestRebuild(t);return n}
function berryInteract(){const t=berryNear();if(!t)return false;if((SYS.berries||0)>=berryCarry()){note('Kesen dolu: en çok '+berryCarry()+' böğürtlen taşıyabilirsin');return true}
 startUse('kneel',[t.x,t.z],.8,()=>{const n=berryPick(t);if(n){note('+'+n+' böğürtlen (toplam '+SYS.berries+')','gold');save(P)}});return true}
function berryRegrow(){for(let i=DTAME.picked.length-1;i>=0;i--){const t=DTAME.picked[i];if(GT.clock-t.picked<DTAME.regrow)continue;t.picked=0;DTAME.picked.splice(i,1);forestRebuild(t)}}
// ---------- taming
const deerTameN=()=>DEERS.filter(d=>d.tame).length;
const kaelStill=()=>P.alive&&P.crouch&&P.st==='move'&&(P.spd||0)<DTAME.still&&!P.atk&&!P.heavy;
// the nearest wild deer Kael could hold a berry out to
function deerOfferTarget(){let n=null,nd=DTAME.offerR;for(const d of DEERS){if(d.dead||d.tame||(d.st==='flee'&&d.t>=0))continue;const k=Math.hypot(d.x-P.x,d.z-P.z);if(k<nd){nd=k;n=d}}return n}
function deerInteract(){if(!DTAME.on||!DEERS.length)return false;const d=deerOfferTarget();if(!d)return false;
 if(deerTameN()>=DTAME.max){note('Zaten bir geyik yoldaşın var');return true}
 if(!P.crouch){note('Geyik ürkek: EĞİL, sonra böğürtlen uzat');return true}
 if((SYS.berries||0)<1){note('Böğürtlen yok (kırmızı meyveli çalılardan topla)');return true}
 if(DTAME.offer&&DTAME.offer.d===d){note('Kıpırdama… geyik geliyor');return true}
 startUse('kneel',[d.x,d.z],.6,()=>{P.crouch=true;deerOffer(d)});return true}
function deerOffer(d){if(d.dead||d.tame||d.st==='flee')return false;DTAME.offer={d,t:0};d.st='offer';d.t=0;d.hes=.8+Math.random()*.8;d.step=0;d.stepT=0;
 note('Elinde böğürtlen. Eğik kal ve kıpırdama…');return true}
function deerTamed(d){d.tame=1;d.trust=100;d.st='pet';d.t=0;d.thr=null;const h=d.herd;if(h&&h.m){const i=h.m.indexOf(d);if(i>=0)h.m.splice(i,1)}
 d.herd={m:[d],hx:d.x,hz:d.z,cx:d.x,cz:d.z,fh:0,fl:false,alarm:0,id:-1};SYS.deer=(SYS.deer||[]).filter(i=>i!==d.id).concat([d.id])}
function deerAte(d){DTAME.offer=null;SYS.berries=Math.max(0,(SYS.berries||0)-1);d.trust=Math.min(100,(d.trust||0)+DTAME.gain);floatText(d.x,d.y+1.7*d.sc,d.z,'♥','gold');
 if(d.trust>=100&&deerTameN()<DTAME.max){deerTamed(d);SYS.tamed++;addXP(60,P);note('[Sistem] '+(d.stag?'Erkek geyik':'Dişi geyik')+' evcilleşti! Peşinden gelir, durunca yanında otlar.','gold');questEvent('tame',d)}
 else{d.st='tlook';d.t=0;note('Geyik böğürtleni elinden yedi. Güven %'+Math.min(100,d.trust)+(d.trust<100?' — bir tane daha uzat':''))}save(P)}
function deerNear(d){const a=P.yaw+PI;d.x=P.x+Math.sin(a)*DTAME.follow;d.z=P.z+Math.cos(a)*DTAME.follow;d.y=hAt(d.x,d.z);d.st='pet';d.t=0;d.v=0;d.legs=[{},{},{},{}];d.lk=null}
function deerTameRestore(){if(DTAME.restored)return;DTAME.restored=1;for(const id of SYS.deer||[]){const d=DEERS[id];if(!d||d.tame)continue;deerTamed(d);deerNear(d)}}
// once per frame, before the deer AI
function deerTameTick(dt){if(!DEERS.length)return;deerTameRestore();if(typeof deerMarks!=='undefined'&&DSENSE.on&&deerTameN()>0)deerMarks(dt);DTAME.rT-=dt;if(DTAME.rT<=0){DTAME.rT=2;berryRegrow()}
 const o=DTAME.offer;if(o){o.t+=dt;if(o.d.st!=='offer'&&o.d.st!=='eatH')DTAME.offer=null}}
// End a taming moment: the normal AI decides from here (close and standing = it bolts)
function deerSpook(d,msg){if(DTAME.offer&&DTAME.offer.d===d)DTAME.offer=null;d.st='alert';d.t=0;d.appT=0;d.calmT=0;d.lastD=Math.hypot(d.x-P.x,d.z-P.z);if(msg)note(msg)}
// Per-deer step for the taming/companion states. Returns null (normal deer AI) or {w: wanted speed, f: facing or null,
// nk/hp/hy: neck pitch, head pitch, head yaw targets}.
function deerTameStep(d,dt,kd){if(!DTAME.on)return null;if(d.tame)return deerPetStep(d,dt,kd);const S=d.st,toK=Math.atan2(P.x-d.x,P.z-d.z);
 if(S==='offer'){const o=DTAME.offer;
  if(!o||o.d!==d){d.st='tlook';d.t=0;return null}
  if(!kaelStill()&&P.st!=='use'){deerSpook(d,'Geyik ürktü: eğik ve hareketsiz kalmalıydın');return null}
  if(kd>DTAME.offerR+4||o.t>DTAME.offerT){DTAME.offer=null;d.st='look';d.t=0;d.dur=2;return null}
  if((SYS.berries||0)<1){DTAME.offer=null;d.st='tlook';d.t=0;return null}
  // hesitate, then come in a few steps at a time
  if(d.t<d.hes)return{w:0,f:toK,nk:-.12,hp:.12,hy:Math.sin(d.t*2.2+d.id)*.25};
  if(kd<deerStopD()){d.st='eatH';d.t=0;return{w:0,f:toK}}
  d.stepT+=dt;const cyc=DTAME.stepT+DTAME.pauseT,u=d.stepT%cyc;
  if(u<DTAME.stepT)return{w:DTAME.stepV*cl((kd-deerStopD())/.6+.25,.25,1),f:toK,nk:.18,hp:.02};
  return{w:0,f:toK,nk:-.1,hp:.12,hy:Math.sin(d.t*3+d.id)*.18}}
 if(S==='eatH'){if(!kaelStill()&&P.st!=='use'){deerSpook(d,'Geyik ürktü');return null}
  // muzzle down to the berry in Kael's hand, nibbling
  const nib=Math.sin(d.t*11)*.05;if(d.t>DTAME.eatT){deerAte(d);return{w:0,f:toK}}
  if(typeof sfx!=='undefined'&&Math.floor(d.t*3)!==Math.floor((d.t-dt)*3))sfx.tone(.04,260,180,.05,'triangle');
  return{w:0,f:toK,nk:DEER.graze*.68+nib,hp:DEER.gHead*.6,hy:0}}
 if(S==='tlook'){
  if(!P.crouch&&kd<DEER.R.walk*DEER.flee+2){deerSpook(d);return null}
  if(d.t>DTAME.lingerT||kd>30){d.st='look';d.t=0;d.dur=2;return null}
  return{w:0,f:kd<14?toK:null,nk:0,hp:.08,hy:Math.sin(d.t*.9+d.id)*.35}}
 return null}
// companion behaviour
function deerPetStep(d,dt,kd){const toK=Math.atan2(P.x-d.x,P.z-d.z);if(!P.alive)return{w:0,f:null};if(kd>DTAME.far){deerNear(d);return{w:0,f:null}}
 if(d.st!=='pet'&&d.st!=='pgraze'&&d.st!=='phide'&&d.st!=='psense'){d.st='pet';d.t=0}
 // fights: keep well away (the fox's threat test: an awake foe near Kael or near the deer)
 d.thrT=(d.thrT||0)-dt;if(d.thrT<=0){d.thrT=.25;d.foe=typeof foxThreat!=='undefined'&&FWARN.on?foxThreat(d):null}
 const th=d.foe&&!d.foe.dead?d.foe:null;
 if(th&&d.st!=='phide'){d.st='phide';d.t=0;d.calmT=0;d.sense=null;if(!DTAME.hidNote||GT.clock-DTAME.hidNote>20){DTAME.hidNote=GT.clock;note('[Geyik] Kavgadan uzaklaşıyor.','gold')}}
 if(d.st==='phide'){if(!th){d.calmT=(d.calmT||0)+dt;if(d.calmT>DTAME.calm){d.st='pet';d.t=0}}else{d.calmT=0;d.lastThr=th}
  let bx=0,bz=0;for(const o of foes()){if(o.buried||(typeof fwCalm!=='undefined'&&fwCalm(o)))continue;const dx=d.x-o.x,dz=d.z-o.z,k=Math.hypot(dx,dz);if(k<DTAME.bolt&&k>1e-3){const w=(DTAME.bolt-k)/k;bx+=dx*w;bz+=dz*w}}
  if(bx||bz)return{w:DEER.runV*.8,f:Math.atan2(bx,bz),nk:.42,hp:.05,tail:-1.1};
  const src=th||d.lastThr;let ax=0,az=-1;if(src){ax=P.x-src.x;az=P.z-src.z;const l=Math.hypot(ax,az)||1;ax/=l;az/=l}
  const gx=P.x+ax*DTAME.hideD,gz=P.z+az*DTAME.hideD,dx=gx-d.x,dz=gz-d.z,k=Math.hypot(dx,dz);
  if(k<1.2)return{w:0,f:src?Math.atan2(src.x-d.x,src.z-d.z):null,nk:-.12,hp:.1,tail:-.9};
  return{w:k>4?DEER.trotV*1.6:cl(k*.9,.4,DEER.walkV*1.4),f:Math.atan2(dx,dz),nk:.3,hp:.05}}
 // living alarm (49j-deersense.js): scents/hears foes long before Kael sees them
 if(typeof deerSense!=='undefined'){const S=deerSense(d,dt);if(S)return S}
 const still=(P.spd||0)<.3&&P.st==='move';d.stillT=still?(d.stillT||0)+dt:0;
 if(d.st==='pgraze'){if(kd>5.5||!still){d.st='pet';d.t=0}else{const c=(d.t+d.id*1.7)%9;return c<6.5?{w:0,f:null,nk:DEER.graze,hp:DEER.gHead,hy:Math.sin(d.t*.7)*.12}:{w:0,f:null,nk:0,hp:.06,hy:Math.sin(d.t*1.3+d.id)*.6}}}
 if(d.stillT>DTAME.grazeIdle&&kd<5){d.st='pgraze';d.t=0;return{w:0,f:null}}
 // follow slot: behind Kael (on the side opposite a fox companion's first slot)
 const a=P.yaw+PI-.35,gx=P.x+Math.sin(a)*DTAME.follow,gz=P.z+Math.cos(a)*DTAME.follow,dx=gx-d.x,dz=gz-d.z,k=Math.hypot(dx,dz),pv=Math.max(P.spd||0,0);
 if(k<.6)return{w:0,f:kd>1.2?toK:null,nk:0,hp:.05,hy:Math.sin(d.t*.8+d.id)*.4};
 const w=k>6?Math.min(DEER.runV,pv+3+k*.15):cl(k*1.1,.3,Math.max(k>1.5?DEER.walkV*1.6:DEER.walkV,pv*1.05));
 // steer round Kael instead of walking through him on the way to the slot
 let ux=dx/k,uz=dz/k;if(kd<DTAME.clear&&kd>1e-3){const rx=(d.x-P.x)/kd,rz=(d.z-P.z)/kd,q=(DTAME.clear-kd)/DTAME.clear*2.5;ux+=rx*q;uz+=rz*q}
 return{w,f:Math.atan2(ux,uz),nk:w>DEER.trotV*1.35?.42:.3,hp:.05}}
// ETKİLEŞ prompt line (60-game.js promptText)
function deerTamePrompt(){if(!DTAME.on)return'';if(berryNear())return'ETKİLEŞ: böğürtlen topla';const d=deerOfferTarget();if(!d||deerTameN()>=DTAME.max||d.st==='offer'||d.st==='eatH')return'';
 return P.crouch&&(SYS.berries||0)>0?'ETKİLEŞ: geyiğe böğürtlen uzat':''}
