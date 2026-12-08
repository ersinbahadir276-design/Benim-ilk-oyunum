// ===================== Lena's hunting gear on Kael's model (run 64; features 1 + 5) =====================
// Run 62 added three crafted pieces (HCRAFT: bag, cloak, quiver) whose effects were numbers only. This draws two of them
// on the hero so the craft is visible in play:
//   quiver — Geyik Derisi Sadak: a deer-hide hip quiver hung from the belt on Kael's right hip, mouth forward and up, with
//            fletched arrows. It swings as a world-space pendulum (gravity, body acceleration, damping, a strap limit of
//            GEAR.maxA from its rest tilt) and is pushed out of the right thigh (capsule, GEAR.rT), so running, kicking a
//            leg forward or crouching never puts the leg through it. Teleports reset it.
//   bag    — Av Torbası: a rounded hide pouch with a flap and a horn toggle on the left hip, rigid on the hips bone.
// Both follow the hips bone (rest model-space hook points; model space: +x = his left, +y up, +z forward) through PM, so
// ragdoll tilt, dodges and the foot-IK pelvis drop carry them. They show only while the hero mesh (or its LOD) is drawn.
// The cloak (Avcı Pelerini) still has no model of its own (the cape is part of the sculpted mesh).
// GEAR.on=0 hides both (run 63 look).
const GEAR={on:1,L:.46,rQ:.052,rT:.15,maxA:.75,k:48,damp:5.5,hookQ:[-.318,1.005,-.04],restQ:[-.16,-1,-.5],hookB:[.305,.99,.05],
 q:null,b:null,s:null,last:null};
function gearHas(k){return!!(GEAR.on&&typeof hcHas==='function'&&hcHas(k))}
// geometry: quiver (local: hook at the origin, body hanging along -y, +z = the mouth's forward lip side)
function gearQuiverGeo(){const L=GEAR.L,hide=(t,p)=>{const n=.9+.1*Math.sin(p[1]*61+p[0]*37);return[.47*n,.32*n,.19*n]};
 const body=tube([[0,.015,0],[0,-L*.5,0],[0,-L+.03,0]],{r:t=>lp(GEAR.rQ,GEAR.rQ*.82,t),seg:10,n:8,flat:.78,col:hide});
 const rim=tint(tube([[0,.03,0],[0,-.03,0]],{r:()=>GEAR.rQ*1.1,seg:10,n:2,flat:.8}),[.22,.14,.08]);
 const band=tint(tube([[0,-L*.55+.02,0],[0,-L*.55-.02,0]],{r:()=>GEAR.rQ*.97,seg:10,n:2,flat:.8}),[.25,.16,.09]);
 const cap=sphere(10,5,d=>[d[0]*GEAR.rQ*.82,-L+.03+Math.min(0,d[1])*.035,d[2]*GEAR.rQ*.82*.78],{col:()=>[.3,.2,.11],c:[0,-L+.03,0]});
 const g=G(),sh=[.5,.37,.22],fl=[[.86,.83,.76],[.66,.16,.12],[.86,.83,.76]];
 // arrows: shafts from inside the quiver out of its mouth, fletching above it
 [[-.022,.012,.13],[.02,.016,.15],[0,-.02,.12],[-.03,-.014,.155],[.028,-.012,.135],[.004,.024,.165]].forEach(([x,z,h],i)=>{
  box(g,x-.0045,-.12,z-.0045,x+.0045,h,z+.0045,sh);const c=fl[i%3];
  box(g,x-.0012,h-.075,z-.017,x+.0012,h-.01,z+.017,c);box(g,x-.017,h-.075,z-.0012,x+.017,h-.01,z+.0012,c);
  box(g,x-.006,h-.004,z-.006,x+.006,h+.004,z+.006,[.2,.14,.1])});
 // belt strap from the hook up to the belt
 box(g,-.012,.02,-.006,.012,.085,.006,[.2,.13,.08]);
 return geo(merge([body,rim,band,cap,g]))}
// pouch (local: hips-bone aligned; +x outward = his left, the flap on top)
function gearBagGeo(){const hide=d=>{const n=.92+.08*d[1];return[.5*n,.35*n,.21*n]};
 const pouch=sphere(12,8,d=>[d[0]*.032,d[1]*.075-.02,d[2]*.085],{col:hide});
 const flap=sphere(12,5,d=>[d[0]*.037+.002,.03+Math.max(0,d[1])*.025-Math.max(0,-d[1])*.03,d[2]*.09],{col:()=>[.36,.24,.14]});
 const g=G();box(g,.034,-.004,-.006,.05,.03,.006,[.82,.78,.66]);box(g,-.03,.04,-.075,.018,.075,-.055,[.2,.13,.08]);box(g,-.03,.04,.055,.018,.075,.075,[.2,.13,.08]);
 return geo(merge([pouch,flap,g]))}
// rotation part of the player matrix (row-major 3x3; PSC=1)
const gearPR=M=>[M[0],M[4],M[8],M[1],M[5],M[9],M[2],M[6],M[10]];
function gearBoneW(b,rest){const H=SK.GP[b],R=SK.GR[b],r=PLD.bones[b].r;return vadd(H,r3v(R,vsub(rest,r)))}
// 4x4 column-major from three world axes + origin
function gearM(x,y,z,o){const M=new Float32Array(16);M[0]=x[0];M[1]=x[1];M[2]=x[2];M[4]=y[0];M[5]=y[1];M[6]=y[2];M[8]=z[0];M[9]=z[1];M[10]=z[2];M[12]=o[0];M[13]=o[1];M[14]=o[2];M[15]=1;return M}
function gearReset(){GEAR.s=null}
// the right thigh as a world-space segment (hip joint -> knee)
function gearThigh(PM){return[mpt(PM,SK.GP[HB.rightUpperLeg]),mpt(PM,SK.GP[HB.rightLowerLeg])]}
function gearSegD(p,a,b){const ab=vsub(b,a),t=cl(vdot(vsub(p,a),ab)/Math.max(1e-6,vdot(ab,ab)),0,1),c=vadd(a,vmul(ab,t));return[Math.hypot(...vsub(p,c)),c]}
// quiver pendulum step (after capeSim, every frame; dt=0 = story frame: matrices only)
function gearSim(PM,dt){if(!gearHas('quiver')){GEAR.s=null;return}
 const h=HB.hips,R=SK.GR[h],Mrot=r3m(gearPR(PM),R),hook=mpt(PM,gearBoneW(h,GEAR.hookQ)),rest=vnorm(r3v(Mrot,GEAR.restQ)),L=GEAR.L;
 let s=GEAR.s;if(!s||Math.hypot(...vsub(hook,s.h))>1.5){s=GEAR.s={h:hook,b:vadd(hook,vmul(rest,L)),bp:null,v:[0,0,0]};s.bp=s.b}
 if(dt<=0){// story frame: carry the current hang direction to the new hook, no physics (no drift on repeated dt=0 frames)
  const u=vnorm(vsub(s.b,s.h));s.b=vadd(hook,vmul(u,L))}
 else{const d=Math.min(dt,1/30);
  // semi-implicit Euler on the bottom point: gravity, a spring towards the strap's rest direction, damping relative to the hook
  const hv=vmul(vsub(hook,s.h),1/d),want=vadd(hook,vmul(rest,L));
  let a=vadd([0,-9.8,0],vmul(vsub(want,s.b),GEAR.k));a=vadd(a,vmul(vsub(s.v,hv),-GEAR.damp));
  s.v=vadd(s.v,vmul(a,d));s.b=vadd(s.b,vmul(s.v,d))}
 // rigid length, strap angle limit, then out of the thigh (two passes)
 const fix=()=>{let u=vsub(s.b,hook);const n=Math.hypot(...u)||1;u=vmul(u,1/n);const c=cl(vdot(u,rest),-1,1),ang=Math.acos(c);
  if(ang>GEAR.maxA){const perp=vnorm(vsub(u,vmul(rest,c)));u=vadd(vmul(rest,Math.cos(GEAR.maxA)),vmul(perp,Math.sin(GEAR.maxA)))}s.b=vadd(hook,vmul(u,L))};
 const[t0,t1]=gearThigh(PM),need=GEAR.rT+GEAR.rQ;let push=0;if(dt>0)fix();
 for(let it=0;dt>0&&it<3;it++){let worst=0,dir=null;for(const f of[.45,.75,1]){const p=vadd(hook,vmul(vsub(s.b,hook),f)),[dd,c]=gearSegD(p,t0,t1);if(need-dd>worst){worst=need-dd;dir=vnorm(vsub(p,c))}}
  if(worst<=1e-4)break;push+=worst;s.b=vadd(s.b,vmul(dir,worst*1.15));const u=vnorm(vsub(s.b,hook));s.b=vadd(hook,vmul(u,L))}
 if(dt>0&&push>0){// the leg took the quiver's velocity along the push
  const u=vnorm(vsub(s.b,hook));s.v=vsub(s.v,vmul(u,vdot(s.v,u)))}
 s.h=hook;
 // frame: y = up along the quiver, x = the hips' side axis made orthogonal, z = forward
 const y=vnorm(vsub(hook,s.b)),sx=r3v(Mrot,[1,0,0]),x=vnorm(vsub(sx,vmul(y,vdot(sx,y)))),z=vcross(x,y);
 s.M=gearM(x,y,z,hook);s.ang=Math.acos(cl(vdot(vnorm(vsub(s.b,hook)),rest),-1,1));
 const[dmin]=[.45,.75,1].map(f=>gearSegD(vadd(hook,vmul(vsub(s.b,hook),f)),t0,t1)[0]).sort((a,b)=>a-b);
 GEAR.last={ang:+s.ang.toFixed(3),clear:+(dmin-need).toFixed(3),push:+push.toFixed(3)}}
function drawGear(){const heroVis=!HERO.armor||HERO.armor.vis||!!(HERO.lod&&HERO.lod.vis);
 const wantQ=gearHas('quiver')&&heroVis&&GEAR.s&&GEAR.s.M,wantB=gearHas('bag')&&heroVis;
 if(wantQ&&!GEAR.q)GEAR.q=obj(gearQuiverGeo(),{shade:.92,pos:[0,0,0],cull:45,out:.003,outCol:[.08,.05,.03]});
 if(wantB&&!GEAR.b)GEAR.b=obj(gearBagGeo(),{shade:.92,pos:[0,0,0],cull:45,out:.003,outCol:[.08,.05,.03]});
 if(GEAR.q){GEAR.q.vis=!!wantQ;if(wantQ){GEAR.q.M=GEAR.s.M;GEAR.q.pos=[P.x,P.y,P.z]}}
 if(GEAR.b){GEAR.b.vis=!!wantB;if(wantB){const h=HB.hips,Mr=r3m(gearPR(PM),SK.GR[h]),o=mpt(PM,gearBoneW(h,GEAR.hookB)),tl=r3m(Mr,rZ(-.1));
  GEAR.b.M=gearM(r3v(tl,[1,0,0]),r3v(tl,[0,1,0]),r3v(tl,[0,0,1]),o);GEAR.b.pos=[P.x,P.y,P.z]}}}
