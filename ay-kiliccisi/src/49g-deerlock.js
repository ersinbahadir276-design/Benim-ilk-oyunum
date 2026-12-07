// ===================== deer hoof lock (feature 2): planted hooves stay put in the world =====================
// The deer gait (49c-deer.js) is distance-matched, so on a straight line a planted hoof already sweeps back by exactly the
// distance travelled. But the sweep is along the body axis: when the deer turns, every planted hoof is carried round with
// the body (walking in a curve slid 0.21 m per metre), a deer turning on the spot (alert, facing a threat, turning to a new
// grazing spot) skated all four hooves round (1.4 m per hoof in 2 s), and stopping eased the sweep back to zero with the
// hooves on the ground. Now:
//   * a hoof that touches down is pinned at its world spot (x, z); deerPose solves that leg to the pin, with a hip
//     abduction (roll about the body axis) for the sideways part, so legs splay instead of sliding. A body roll that the
//     hit flinch / limp hip hike already puts in (it pivots on the hooves) is measured and not corrected twice;
//   * a hoof that lifts into its swing lets go and blends from where it stood back onto the gait over DRLOCK.T;
//   * a pin pulled more than DRLOCK.maxD from where the gait wants the hoof (or a leg that would over-stretch) makes a short
//     lifted re-step. Standing still, only one hoof or one diagonal pair re-steps at a time, so a deer turning on the spot
//     walks round on its hooves, and a deer that stops closes up its stance with a couple of steps;
//   * a teleport (> DRLOCK.jump m in a frame) or a yaw jump (> DRLOCK.yawJ) drops every pin.
// DRLOCK.on=0 = old behaviour (bit-identical pose).
const DRLOCK={on:1,over:.03,maxD:.2,hard:.36,T:.2,lift:.08,jump:1,yawJ:.8,last:null};
// called once per pose, before the legs: resets on teleports and gives each leg its state
function deerLockBegin(d,dt){if(!DRLOCK.on){d.lk=null;return}
 if(!d.lk||d.lkx===undefined||Math.hypot(d.x-d.lkx,d.z-d.lkz)>DRLOCK.jump||Math.abs(angd(d.yaw,d.lkyaw))>DRLOCK.yawJ)d.lk=[0,1,2,3].map(()=>({pin:null,off:null,ot:0,re:0}));
 d.lkx=d.x;d.lkz=d.z;d.lkyaw=d.yaw;d.lkdt=dt;d.lkn=0}
// leg l: (nx, nz) = where the gait puts the hoof this frame, lift = gait lift (local units), hw = hip in world.
// Returns [x, z, lift] for the hoof.
function deerLock(d,l,nx,nz,lift,hw,moving){const k=d.lk[l],sc=d.sc,dt=d.lkdt,planted=lift<.004;let ox=0,oz=0,ol=0;
 if(k.off){k.ot+=dt;const u=Math.min(1,k.ot/DRLOCK.T),w=1-u*u*(3-2*u);ox=k.off[0]*w;oz=k.off[1]*w;ol=k.re?Math.sin(PI*u)*DRLOCK.lift:0;if(u>=1){k.off=null;k.re=0}}
 // swing: let go and blend from the pinned spot onto the gait
 if(!planted){if(k.pin){k.off=[k.pin[0]-nx,k.pin[1]-nz];k.ot=0;k.re=0;k.pin=null;ox=k.off[0];oz=k.off[1]}return[nx+ox,nz+oz,lift+ol]}
 if(k.off&&k.re)return[nx+ox,nz+oz,lift+ol];          // a re-step still in the air
 if(k.off){k.off=null}                                    // swing blend not done but the gait sets it down: pin where it is
 if(!k.pin)k.pin=[nx+ox,nz+oz];
 const ex=k.pin[0]-nx,ez=k.pin[1]-nz,e=Math.hypot(ex,ez)/sc;
 // would the leg over-stretch to reach the pin? Compared with the gait's own spot (whose stride extremes the body dip of
 // deerPose already absorbs), so only the extra stretch the pin adds counts
 const rOf=(x,z)=>Math.hypot((hw[1]-hAt(x,z))/sc,Math.hypot(x-hw[0],z-hw[2])/sc),far=rOf(k.pin[0],k.pin[1])>Math.max(rOf(nx,nz),(DEER.UP+DEER.LO)*DEER.reach)+DRLOCK.over;
 if(far||e>DRLOCK.hard||(e>DRLOCK.maxD&&deerCanStep(d,l,moving))){k.off=[ex,ez];k.ot=0;k.re=1;k.pin=null;d.lkn++;d.lkN=(d.lkN||0)+1;return[nx+ex,nz+ez,lift]}
 return[k.pin[0],k.pin[1],lift]}
// standing still: one hoof, or the diagonal pair (0+3, 1+2), steps at a time
function deerCanStep(d,l,moving){if(moving)return true;for(let j=0;j<4;j++){if(j===l||j===3-l)continue;const k=d.lk[j];if(k.off&&k.re)return false}return true}
