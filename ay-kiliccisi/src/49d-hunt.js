// ===================== wolves hunt deer (features 4 + 5): predator–prey AI =====================
// A hungry wild wolf that is idle or wandering looks for deer every 1.2 s (40 m, line of sight). It takes the nearest one
// and the calm, hungry packmates within 22 m join the hunt, each with its own flank angle.
//   STALK  : crouched, head low, 1.4 m/s toward a spot beside the prey on its flank; deer only notice a stalking wolf
//            within 13 m (wolfDeerR). The pack charges together once one wolf is within 16 m, the prey is fleeing or
//            alerted, or after 40 s.
//   HCHASE : sprint with acceleration (7 m/s²) to a top speed of 8.8–9.8 m/s, aiming a little ahead of the running deer
//            (lead 0.35 s). Turning costs speed (wolfMove), and a gallop starts from a standstill, so a charge started
//            from 16 m usually catches a deer that reacts late, and one started too far away fails. Within 1.5 m → kill.
//            After 12 s or 60 m behind, the wolf gives up, tired (no new hunt for 70 s).
//   FEED   : the hunters gather round the carcass at their flank angles, crouch, heads down, tear and chew for 45 s,
//            then go home sated (no hunting for 5 min). A feeding wolf sees Kael at 55 % of its normal range.
// Any wolf that notices Kael (awareness > 0.3) drops the hunt and goes back to the normal wolf AI.
// A carcass gives 2 raw meat to Kael (ETKİLEŞ, kneel) once no wolf feeds on it within 7 m. WHUNT.on=0 = no hunting.
const WHUNT={on:1,scanT:1.2,R:40,join:22,stalkV:1.4,chargeR:16,stalkMax:40,acc:7,vMin:8.8,vMax:9.8,lead:.35,chaseT:12,lose:60,catchR:1.5,
 feedT:45,ring:1.25,fedT:300,tiredT:70,feedSee:.55,meat:2,harvestR:2.4,guardR:7,seeR:{stalk:13,hchase:45,feed:14,other:10}};
const HUNTLOG=[];
// how far a deer notices this wolf (0 = ignores it)
function wolfDeerR(w){if(w.dead||w.tame||w.st==='mounted'||w.st==='pin')return 0;const S=WHUNT.seeR;
 return w.st==='stalk'?S.stalk:w.st==='hchase'?S.hchase:w.st==='feed'?S.feed:hostileSt(w)?S.hchase*.5:S.other}
function huntDrop(w){w.prey=null;w.hv=0}
function huntPick(w){let best=null,bd=WHUNT.R;for(const d of DEERS){if(d.dead||d.tame||d.st==='flee')continue;const k=Math.hypot(d.x-w.x,d.z-w.z);
  if(k<bd&&los(w.x,w.z,d.x,d.z,1.0)){bd=k;best=d}}return best}
function huntStart(w,d){const pack=[w];
 for(const o of wolves)if(o!==w&&!o.dead&&!o.tame&&!(o.fed>0)&&o.aware<.3&&(o.st==='idle'||o.st==='wander')&&Math.hypot(o.x-w.x,o.z-w.z)<WHUNT.join)pack.push(o);
 pack.forEach((o,i)=>{o.prey=d;o.st='stalk';o.t=0;o.hv=0;o.hang=pack.length<2?0:(i/(pack.length-1)-.5)*1.6;o.calm=0});
 HUNTLOG.push({t:GT.clock,ev:'start',n:pack.length,deer:d.id})}
function huntCharge(d){for(const o of wolves)if(o.prey===d&&o.st==='stalk'){o.st='hchase';o.t=0;o.hv=Math.max(o.spd||0,1.4);o.vTop=rr(WHUNT.vMin,WHUNT.vMax)}}
function deerKill(d,w){d.dead=.001;d.v=0;d.meat=WHUNT.meat;d.hide=0;d.eaten=0;d.killer=w;d.st='dead';d.thr=w;deerAlarm(d.herd,d);
 if(w===P&&typeof deerKilledByKael!=='undefined'){deerKilledByKael(d);return}
 const hunters=wolves.filter(o=>o.prey===d&&!o.dead);for(const o of hunters){o.st='feed';o.t=0;o.hv=0}
 HUNTLOG.push({t:GT.clock,ev:'kill',deer:d.id,by:hunters.length});
 const k=Math.hypot(d.x-P.x,d.z-P.z);if(typeof sfx!=='undefined'&&k<90)sfx.tone(.22,d.stag?260:380,120,.2*(1-k/95),'sawtooth');
 if(k<70)note('Kurtlar bir '+(d.stag?'erkek geyik':'geyik')+' avladı.')}
// hook from updateWolf (before its state machine). Returns true when it moved the wolf this frame.
function wolfHunt(w,P,dt,GS){if(!WHUNT.on||w.tame||w.dead)return false;
 if(w.fed>0)w.fed-=dt;
 const hs=w.st==='stalk'||w.st==='hchase'||w.st==='feed';
 if(w.st!=='feed'&&w.hpit)w.hpit=lp(w.hpit,0,Math.min(1,dt*6));
 if(!hs){if(w.prey)huntDrop(w);
  if((w.st==='idle'||w.st==='wander')&&!(w.fed>0)&&w.calm<=0&&w.aware<.3){w.hsT=(w.hsT===undefined?Math.random()*WHUNT.scanT:w.hsT)-dt;
   if(w.hsT<=0){w.hsT=WHUNT.scanT;const d=huntPick(w);if(d)huntStart(w,d)}}
  if(w.st!=='stalk')return false}
 if(w.aware>.3){huntDrop(w);w.st='alert';w.t=0;return false}
 const d=w.prey;if(!d){w.st='return';w.t=0;return true}
 const ex=d.x-w.x,ez=d.z-w.z,k=Math.hypot(ex,ez);
 if(w.st==='stalk'){
  if(d.dead){w.st='feed';w.t=0}
  else{w.crouch=lp(w.crouch,.42,Math.min(1,dt*4));w.hyaw=lp(w.hyaw,0,.1);w.jaw=lp(w.jaw,0,.1);w.hpit=lp(w.hpit||0,.22,Math.min(1,dt*3));
   // flank spot: beside the prey, swung by the wolf's own angle, never closer than 6 m while stalking
   const a=Math.atan2(-ex,-ez)+(w.hang||0),r=Math.max(6,k-4),gx=d.x+Math.sin(a)*r,gz=d.z+Math.cos(a)*r;wolfMove(w,gx,gz,WHUNT.stalkV,dt,4);
   if(k<WHUNT.chargeR||d.st==='flee'||(d.st==='alert'&&d.t>.8)||w.t>WHUNT.stalkMax)huntCharge(d);return true}}
 if(w.st==='hchase'){w.crouch=lp(w.crouch,0,.2);w.jaw=lp(w.jaw,.35,.1);w.hyaw=lp(w.hyaw,0,.2);w.hpit=lp(w.hpit||0,.08,.1);w.tail=lp(w.tail,0,.1);
  if(d.dead){w.st='feed';w.t=0;return true}
  if(k<WHUNT.catchR*d.sc){deerKill(d,w);return true}
  if(w.t>WHUNT.chaseT||k>WHUNT.lose){HUNTLOG.push({t:GT.clock,ev:'fail',deer:d.id,dist:+k.toFixed(1)});
   for(const o of wolves)if(o.prey===d&&o.st==='hchase'){huntDrop(o);o.st='return';o.t=0;o.fed=WHUNT.tiredT}return true}
  w.hv=Math.min(w.vTop||WHUNT.vMin,(w.hv||0)+WHUNT.acc*dt);
  const ld=Math.min(k/Math.max(w.hv,1),1)*WHUNT.lead*2;wolfMove(w,d.x+Math.sin(d.yaw)*d.v*ld,d.z+Math.cos(d.yaw)*d.v*ld,w.hv,dt,9);return true}
 if(w.st==='feed'){if(!d.dead){huntDrop(w);w.st='idle';w.t=0;return false}
  const a=d.yaw+(w.hang||0)*1.6+PI*.5,R=WHUNT.ring*d.sc,gx=d.x+Math.sin(a)*R,gz=d.z+Math.cos(a)*R,q=Math.hypot(gx-w.x,gz-w.z);
  if(q>.35&&w.t<8){wolfMove(w,gx,gz,q>3?4.5:1.8,dt,6);w.hpit=lp(w.hpit||0,.2,.1)}
  else{w.spd=lp(w.spd,0,.3);wolfFace(w,d.x,d.z,dt,5);w.crouch=lp(w.crouch,.62,Math.min(1,dt*3));
   // tearing: head down, short tugs back, chewing jaw
   const tug=Math.max(0,Math.sin(w.t*2.3+(w.hang||0)*3));w.hpit=lp(w.hpit||0,.78-tug*.35,Math.min(1,dt*8));w.jaw=.35+.3*Math.abs(Math.sin(w.t*9));w.hyaw=Math.sin(w.t*1.7+(w.hang||0))*.25;
   d.eaten=(d.eaten||0)+dt}
  w.tail=lp(w.tail,Math.sin(w.t*2)*.2,.1);
  if(w.t>WHUNT.feedT){huntDrop(w);w.st='return';w.t=0;w.fed=WHUNT.fedT;w.hpit=lp(w.hpit,0,.3)}return true}
 return false}
// ETKİLEŞ near a carcass: kneel and cut the meat (once), unless wolves are still feeding on it
function carcassNear(){let n=null,nd=WHUNT.harvestR;for(const d of DEERS){if(!d.dead||d.dead<.6)continue;const k=Math.hypot(d.x-P.x,d.z-P.z);if(k<nd){nd=k;n=d}}return n}
function carcassInteract(){const d=carcassNear();if(!d)return false;
 if(wolves.some(w=>!w.dead&&!w.tame&&w.st==='feed'&&Math.hypot(w.x-d.x,w.z-d.z)<WHUNT.guardR)){note('Kurtlar leşin başında: önce onlar gitmeli');return true}
 if(!(d.meat>0)){note('Leşte alınacak bir şey kalmadı');return true}
 startUse('kneel',[d.x,d.z],1.1,()=>{if(!d.dead||!(d.meat>0))return;const n=d.meat+(typeof hcHas!=='undefined'&&hcHas('bag')?HCRAFT.meat:0),h=d.hide||0;SYS.meat+=n;d.meat=0;d.hide=0;if(h)SYS.hides=(SYS.hides||0)+h;note('[Sistem] Geyik leşinden +'+n+' çiğ et'+(h?' · +'+h+' geyik postu':''),'gold');save(P)});return true}
