// ===================== Kael's cape: secondary motion on the three cape bones =====================
// The sculpted cape (tools/sculpt/models/hero.mjs) is skinned to CapeA/B/C, but nothing ever rotated those bones,
// so the cloth hung like a board glued to the back. Each bone is now a damped spring (pitch back/forward + a shared
// sideways swing) driven by the body's measured velocity, acceleration, fall speed, side-step and turn rate.
// Collision: no segment may swing forward of where the torso/hips carry it, nor into the thighs, knees, shins or heels.
// Runs after applyPose + footIK (step() in 60-game.js) and in story frames (dt=0: re-applies the last state).
// Ported from the stale routine branch -axnkbd (run "Kahraman: hareketli pelerin") onto the main line.
// CAPE.on=false: old rigid cape.
const CAPE={on:true,init:false,th:[0,0,0],om:[0,0,0],ps:0,pw:0,px:0,pz:0,pyaw:0,vf:0,vs:0,af:0,yr:0,clear:[0,0,0]};
function vlerp(a,b,t){return[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)]}
function capeReset(){CAPE.init=false}
function capeSim(dt){const H=HB;if(!H||H.capeA===undefined||!CAPE.on)return;const B=PLD.bones,ids=[H.capeA,H.capeB,H.capeC];
 const ends=[B[H.capeB].r,B[H.capeC].r,[0,.5,B[H.capeC].r[2]-.03]];   // the hem sits at y≈0.5 under CapeC
 const restDir=ids.map((b,i)=>vnorm(vsub(ends[i],B[b].r))),len=ids.map((b,i)=>Math.hypot(...vsub(ends[i],B[b].r)));
 const h=dt>0?Math.min(dt,1/30):0;
 // body motion in the model frame (measured from position, so lunges, knock-backs and dodges count too)
 if(h>0){let vx=(P.x-CAPE.px)/h,vz=(P.z-CAPE.pz)/h;if(Math.hypot(vx,vz)>14||!CAPE.init){vx=0;vz=0}   // teleport / first frame
  const cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),vf=vx*sy+vz*cy,vs=vx*cy-vz*sy,kk=Math.min(1,h*10);
  CAPE.af=lp(CAPE.af,cl((vf-CAPE.vf)/h,-30,30),kk);CAPE.vf=lp(CAPE.vf,vf,kk);CAPE.vs=lp(CAPE.vs,vs,kk);
  CAPE.yr=lp(CAPE.yr,CAPE.init?cl(angd(P.yaw,CAPE.pyaw)/h,-12,12):0,kk);
  CAPE.px=P.x;CAPE.pz=P.z;CAPE.pyaw=P.yaw}
 const t=GT.time,run=cl(CAPE.vf/6.6,0,1),fall=P.air?cl(-(P.vy||0)*.07,0,.7):0;
 // target pitch (rad, + = hem swings back/up): speed drag, acceleration kick, updraft when falling, slow idle breathing
 const base=.05+Math.atan(.1*Math.max(0,CAPE.vf))+cl(CAPE.af*.012,-.08,.2)+fall+.025*Math.sin(t*1.3);
 const tgt=[base,base*.9+.05*run*Math.sin(t*9.5),base*.8+.09*run*Math.sin(t*9.5+1.4)];   // lower segments ripple when running
 const psiT=cl(-.06*CAPE.vs+.07*CAPE.yr,-.45,.45);                                         // sideways swing
 const kS=[70,50,38],cD=[10,8,6.5];
 if(!CAPE.init){CAPE.th=tgt.slice();CAPE.om=[0,0,0];CAPE.ps=psiT;CAPE.pw=0;CAPE.px=P.x;CAPE.pz=P.z;CAPE.pyaw=P.yaw;CAPE.init=true}
 if(h>0){for(let i=0;i<3;i++){CAPE.om[i]+=(kS[i]*(tgt[i]-CAPE.th[i])-cD[i]*CAPE.om[i])*h;CAPE.th[i]+=CAPE.om[i]*h}
  CAPE.pw+=(40*(psiT-CAPE.ps)-8*CAPE.pw)*h;CAPE.ps+=CAPE.pw*h}
 const thOf=d=>Math.atan2(-d[2],-d[1]);
 // obstacles [point, radius]: thighs, knees, shins and heels, tested against each cape segment in the y/z plane
 const legs=[];for(const S of['left','right']){const u=SK.GP[H[S+'UpperLeg']],k=SK.GP[H[S+'LowerLeg']],f=SK.GP[H[S+'Foot']];
  legs.push([vlerp(u,k,.5),.1],[k,.085],[vlerp(k,f,.5),.07],[f,.07])}
 for(let i=0;i<3;i++){const b=ids[i],Gp=SK.GR[SK.par[b]],O=SK.GP[b];
  // never inside the body: not forward of where the torso (A) or the hips (B, C) carry the cloth
  const carrier=i===0?Gp:SK.GR[H.hips],minBody=thOf(r3v(carrier,restDir[i]))-.03;let need=minBody;
  for(const[p,r]of legs){const dy=p[1]-O[1],dz=p[2]-O[2],dist=Math.hypot(dy,dz);if(dy>-.02||dist>len[i]+r||Math.abs(p[0]-O[0])>.34)continue;
   need=Math.max(need,Math.atan2(-dz,-dy)+Math.asin(Math.min(1,r/Math.max(dist,r))))}
  if(i>0)need=Math.max(need,CAPE.th[i-1]-.35);              // no sharp fold back toward the body
  CAPE.clear[i]=need;if(CAPE.th[i]<need){CAPE.th[i]=need;if(CAPE.om[i]<0)CAPE.om[i]=0}
  if(i>0&&CAPE.th[i]>CAPE.th[i-1]+1.1){CAPE.th[i]=CAPE.th[i-1]+1.1;if(CAPE.om[i]>0)CAPE.om[i]=0}
  CAPE.th[i]=cl(CAPE.th[i],-.3,1.75);
  const th=CAPE.th[i],ps=CAPE.ps*(1+i*.25),d=vnorm([Math.sin(ps),-Math.cos(th)*Math.cos(ps),-Math.sin(th)*Math.cos(ps)]),c=r3v(Gp,restDir[i]);
  SK.R[b]=r3m(r3t(Gp),r3m(fromTo(c,d),Gp));skUpdate()}}
