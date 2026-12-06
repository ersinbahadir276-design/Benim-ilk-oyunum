// ===================== deer hit reactions + limp (feature 2: animations, on top of 49e-deerhunt.js) =====================
// Before: a hit deer just switched to its flee gallop in the same frame — no flinch, no sign of where it was hit, and a
// deer that survived a wound ran and walked exactly like a healthy one.
// FLINCH (every non-lethal hit): a critically damped impulse s(t) = w·t·e^(1-w·t) (peak 1 at 1/w, ~0 after 0.8 s) drives
//   - a body shove along the blow (DERX.shove m) and a roll that tips the back away from it (DERX.roll rad),
//   - a short buckle (body drops DERX.dip, the leg IK bends the knees),
//   - the neck lagging behind the body (yaw against the shove, slower spring), and a head toss on head hits.
// KICK (body hits): the classic "mule kick" — the rump comes up and both hind legs fire back and up for 0.35 s while the
//   deer is already turning to bolt.
// LIMP: the wounded leg is the one on the side the blow came from (front for head hits and blows from ahead, hind for blows
//   from behind). Lameness Lm = 2·(1 − life/max), clamped to 0..1. While the lame leg is planted the head nods up (it takes
//   weight off a front leg) or the hip on that side hikes up (hind leg); the lame leg swings a little higher; walk speed and
//   flight speed drop. The deer heals DERX.heal HP/s once it stops bleeding, so a deer that escaped limps less and less.
// DERX.on=0 turns all of it off (pose and speed as before).
const DERX={on:1,w:9,wNeck:6,shove:.09,roll:.2,dip:.07,neck:.35,toss:.5,kickT:.35,kickSw:.3,kickLift:.2,kickP:.14,
 nod:.1,nodSound:.04,hike:.1,walkCap:1.3,lift:.035,slow:.35,fleeSlow:.2,heal:.12,gallop:.4};
const dImp=(t,w)=>t<0?0:w*t*Math.exp(1-w*t);
// record a hit: dir = unit [x,z] of the blow in the world (the way it pushes)
function deerReact(d,dir,head,dmg){if(!DERX.on||d.dead||!dir)return;const fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),rx=fz,rz=-fx;
 const side=dir[0]*rx+dir[1]*rz,fwd=dir[0]*fx+dir[1]*fz,k=cl(dmg/20,.5,1);
 d.hr={t:0,dx:dir[0],dz:dir[1],side,fwd,k,head:!!head,kick:!head};
 // the lame leg: on the side the blow came from (side>0 = pushed toward +x, so it came from −x)
 const front=head||fwd<-.3?1:fwd>.3?0:d.id%2;const sx=side>.15?-1:side<-.15?1:(d.id%3?1:-1);
 let leg=0;for(let l=0;l<4;l++){const h=DEER.HIP[l];if((h[2]>0)===!!front&&Math.sign(h[0])===sx)leg=l}
 if(!d.lame)d.lame={leg};}
function deerLm(d){if(!DERX.on||!d.lame||d.life===undefined)return 0;return cl(2*(1-d.life/deerMaxHp(d)),0,1)}
// per frame (from updateDeer): advance the flinch, heal once the bleeding has stopped
function deerReactTick(d,dt){if(d.hr){d.hr.t+=dt;if(d.hr.t>1.5)d.hr=null}
 if(d.lame&&!(d.wound>0)&&d.life!==undefined){const mx=deerMaxHp(d);d.life=Math.min(mx,d.life+DERX.heal*dt);if(d.life>=mx)d.lame=null}}
// speed for a lame deer: slower everywhere, and one that is badly lame walks instead of trotting to a far spot
function deerLameWant(d,want){const Lm=deerLm(d);if(!Lm||!want)return want;want*=1-(d.st==='flee'?DERX.fleeSlow:DERX.slow)*Lm;
 if(d.st==='walk'&&Lm>.4)want=Math.min(want,DEER.walkV*DERX.walkCap);return want}
// pose offsets for this frame. u0 = gait cycle position, G = gait. Returns null when there is nothing to add.
function deerReactPose(d,u0,moving){if(!DERX.on)return null;const R={ox:0,oz:0,dy:0,pitch:0,roll:0,nk:0,ny:0,kick:0,fsw:0,lameLeg:-1,lameLift:0};let any=0;
 const fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),rx=fz,rz=-fx,Hs=DEER.H*d.sc;
 const h=d.hr;if(h){any=1;const s=dImp(h.t,DERX.w),sn=dImp(h.t-.04,DERX.wNeck)*(1-.35*dImp(h.t-.3,DERX.wNeck)),k=h.k;
  // shove: the lateral part is a roll about the ground under the deer (hooves stay put, the back tips along the blow);
  // the lengthwise part moves the body and is taken out of every leg's stride offset (hooves stay put)
  const lat=h.side*DERX.shove*k*s,lon=h.fwd*DERX.shove*k*s;R.roll=-lat/Hs;R.ox=fx*lon;R.oz=fz*lon;R.fsw=-lon/d.sc;
  R.pitch=h.fwd*.06*k*s;R.dy=DERX.dip*k*s;
  R.ny=-h.side*DERX.neck*k*sn;if(h.head)R.nk=-DERX.toss*k*sn;else R.nk=h.fwd*.12*k*sn;
  if(h.kick&&h.t<DERX.kickT){const e=Math.sin(PI*h.t/DERX.kickT);R.kick=e*k;R.pitch-=DERX.kickP*e*k}}
 const Lm=deerLm(d);if(Lm&&moving){any=1;const G=DEER.gaits[d.gait],l=d.lame.leg,hip=DEER.HIP[l],f=d.gait==='gallop'?DERX.gallop:1;
  const st=(u)=>{u=(u%1+1)%1;return u<G.d?Math.sin(PI*u/G.d):0};
  // the sound leg on the same girdle takes the extra weight
  const pl=l^1,a=st(u0+G.off[l]),b=st(u0+G.off[pl]);
  if(hip[2]>0)R.nk+=(-DERX.nod*a+DERX.nodSound*b)*Lm*f;      // front: head up on the lame leg, down on the sound one
  else R.roll+=Math.sign(hip[0])*DERX.hike*(a-.5*b)*Lm*f;   // hind: hip on the lame side hikes up while it is planted
  R.lameLeg=l;R.lameLift=DERX.lift*Lm*f}
 if(!any)return null;
 // every roll pivots about the ground under the deer: shift the body sideways by H·roll
 const sh=-R.roll*Hs;R.ox+=rx*sh;R.oz+=rz*sh;return R}
