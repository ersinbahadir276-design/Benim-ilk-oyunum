// ===================== jump attack + Yer Yaran slam: the downswing lands with the feet =====================
// Before, both moves swung on a clock that ignored the fall:
//  - the jump attack finished its downswing 0.25 s after the button, usually still half a metre up in the air, and on
//    landing the pose switched to the plain landing crouch: the blade snapped 0.7 m and then 1.2 m in two frames and never
//    touched the ground it was meant to strike;
//  - the slam skill held the sword overhead for the whole jump and switched to the struck pose on the landing frame:
//    the tip jumped 2.6 m and then 1.7 m, and it then snapped again (0.6 m) into the walk 0.13 s later.
// Now both use a swing phase P.asw (0 = raised overhead, 1 = struck) driven by the predicted time to touchdown:
//  - the downswing starts when the landing is ASTR.lead s away, so the blade meets the ground together with the feet
//    (aimed ASTR.lag s early: the pose filter trails the target by ~2 frames; the air part ends at ASTR.airMax of the arc; the rest runs on the ground and stops on contact; never faster than ASTR.minT for the whole arc, so a jump attack started just above the ground still reads as a swing);
//  - if the blade reaches the ground before the arc is done (low jump, hillside) the swing stops there (ASTR.stop);
//  - on touchdown: a short rebound (ASTR.kick rad over ASTR.kT s), dust at the contact point, then the arm recovers
//    into a guard over the rest of the landing instead of snapping.
// The hits are unchanged: the jump attack still hits on the landing frame, the slam on its first ground frame.
// ASTR.on=0 restores the old poses.
const ASTR={on:1,lead:.2,lag:.05,airMax:.85,minT:.12,kick:.2,kT:.22,slamRec:.42,dbg:null};
ASTR.up={RaZ:-1.55,RaX:-1.15,RaY:.2,Rel:.75,RwX:-.6,chX:-.3,spX:-.15};
ASTR.dn={RaZ:-.75,RaX:.4,RaY:.25,Rel:.05,RwX:-.4,chX:.3,spX:.35};
ASTR.rdy={RaZ:-.3,RaX:-.45,RaY:.2,Rel:.8,RwX:-.3,chX:.05,spX:.08};
// seconds until the feet reach the ground on the current fall (the jump attack adds its own extra pull, 55-player.js)
function landIn(){if(!P.air)return 0;const g=19+(P.st==='jumpatk'?8:0),h=Math.max(0,P.y-Math.max(hAt(P.x,P.z),waterAt(P.x,P.z)-1.25)),v=P.vy;
 return(v+Math.sqrt(v*v+2*g*h))/g}
// is Kael in one of the two air strikes, and in which part: 'air' (before touchdown) or 'ground' (after)
function airStrike(){if(!ASTR.on)return null;
 if(P.st==='jumpatk')return{k:'jump',ph:P.air?'air':'ground',tau:0};
 if(P.st==='land'&&P.landAtk)return{k:'jump',ph:'ground',tau:P.t};
 if(P.st==='skill'&&P.skill==='slam')return{k:'slam',ph:P.air||P.slamT===undefined?'air':'ground',tau:P.slamT===undefined?0:P.t-P.slamT};
 return null}
// advances the swing phase (from poseTarget, once per frame)
function airSwing(dt){const A=airStrike();if(!A){P.asw=0;P.aswStop=0;P.aswGnd=0;P.aswHold=null;return null}
 if(!P.aswStop){const tgt=A.ph==='air'?ASTR.airMax*(1-cl((landIn()-ASTR.lag)/ASTR.lead,0,1)):1;P.asw=Math.max(P.asw||0,Math.min(tgt,(P.asw||0)+dt/ASTR.minT))}
 return A}
function astrLerp(q,a,b,s){for(const k in a)q[k]=a[k]+(b[k]-a[k])*s}
// pose target for both moves; returns false when the move is not an air strike (or ASTR is off)
function airStrikePose(q,dt){const A=airSwing(dt);if(!A)return false;
 const s=sst(0,1,P.asw||0),H=P.aswHold;q.two=1;astrLerp(q,ASTR.up,ASTR.dn,s);if(H&&A.ph==='ground')Object.assign(q,H);
 if(A.ph==='air'){
  if(A.k==='jump'){q.pel=.3;q.LthX=-1.2;q.Lkn=1.6;q.RthX=-.6;q.Rkn=1.4}
  else{const up=P.vy>0;q.pel=.1;q.LthX=-1;q.Lkn=1.3;q.RthX=up?-.6:-.4;q.Rkn=up?1.2:.9}
  // legs reach for the ground in the last moment of the fall
  const r=sst(.6,1,s);q.LthX=lp(q.LthX,-.9,r);q.Lkn=lp(q.Lkn,1.1,r);q.RthX=lp(q.RthX,-.3,r);q.Rkn=lp(q.Rkn,.8,r)}
 else{const tau=A.tau,kick=tau<ASTR.kT?ASTR.kick*Math.sin(Math.PI*tau/ASTR.kT):0;
  // recovery into a raised guard over the rest of the move
  const end=A.k==='jump'?(P.landT||.38):ASTR.slamRec,rec=sst(.4*end,end,tau);
  if(rec>0){const t2={};astrLerp(t2,ASTR.up,ASTR.dn,s);if(H)Object.assign(t2,H);for(const k in ASTR.rdy)q[k]=lp(t2[k],ASTR.rdy[k],rec)}
  q.RaX-=kick;q.chX-=kick*.35;q.RwX-=kick*.4;
  if(A.k==='jump'){q.pel=lp(.35,.15,rec);q.LthX=lp(-.95,-.5,rec);q.Lkn=lp(1.3,.7,rec);q.RthX=lp(-.4,-.1,rec);q.Rkn=lp(1.0,.4,rec);q.hipY=lp(-.12,0,rec)}
  else{q.pel=lp(.4,.15,rec);q.LthX=lp(-1.2,-.55,rec);q.Lkn=lp(1.5,.7,rec);q.RthX=lp(.4,.3,rec);q.Rkn=lp(.6,.35,rec);q.hipY=lp(-.15,0,rec)}}
 return true}
// after the foot IK, before the clearance pass: a swing still running on the ground stops where the blade meets the ground;
// on touchdown dust rises where the blade bites
function airImpact(M){const A=airStrike();if(!A){ASTR.dbg=null;return}
 if(A.ph==='ground'&&!P.aswGnd){P.aswGnd=1;const w=bladeSeg(M).w,c=w.reduce((a,b)=>b[1]-hAt(b[0],b[2])<a[1]-hAt(a[0],a[2])?b:a),y=hAt(c[0],c[2]);
  if(c[1]-y<.5)spawnSparks(c[0],y+.05,c[2],8,[.45,.38,.3],2.2);ASTR.dbg={land:P.asw,gap:bladeGap(M)}}
 if(A.ph==='air')P.aswGnd=0;
 // the swing stops: hold the arm where it is drawn now (the pose filter lags the target), so the blade doesn't sink on
 if(A.ph==='ground'&&!P.aswStop&&(P.asw||0)<1&&bladeGap(M)<BIMP.thr){P.aswStop=1;P.aswHold={};for(const k in ASTR.dn)P.aswHold[k]=P.ps[k]}}
