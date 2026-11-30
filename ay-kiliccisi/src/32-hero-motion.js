// ===================== Kael: secondary motion on top of the procedural pose =====================
// 1) Terrain foot IK: each foot finds the ground under it, the pelvis drops for the lower foot,
//    the other leg bends (two-bone IK) and both soles tilt to the slope.
// 2) Cape: three cape bones (CapeA/B/C) follow damped springs driven by speed, acceleration, fall speed
//    and turning, and are pushed out of the back, thighs, knees and heels so the cloth never cuts the legs.
// Both run after applyPose() each frame (step() in 60-game.js, story frames in 58-story.js).

// generic two-bone IK (upper -> lower -> end); same solver the arms use
function limbIK(U,Lo,Hd,target,pole,w){const B=PLD.bones;
 const S=SK.GP[U],L1=Math.hypot(...vsub(B[Lo].r,B[U].r)),L2=Math.hypot(...vsub(B[Hd].r,B[Lo].r));
 let T=target;if(w<1){const cur=SK.GP[Hd];T=vadd(cur,vmul(vsub(target,cur),w))}
 const st=vsub(T,S),d=cl(Math.hypot(...st),.05,L1+L2-.002),u=vnorm(st),pv=vsub(pole,vmul(u,vdot(pole,u))),v=vnorm(Math.hypot(...pv)>1e-4?pv:[0,0,1]);
 const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),E=vadd(S,vadd(vmul(u,L1*ca),vmul(v,L1*sa)));
 const PG=SK.GR[SK.par[U]],r1=vnorm(vsub(B[Lo].r,B[U].r)),Gu=fromTo(r1,vnorm(vsub(E,S)));
 const r2=r3v(Gu,vnorm(vsub(B[Hd].r,B[Lo].r))),Gl=r3m(fromTo(r2,vnorm(vsub(vadd(S,vmul(u,d)),E))),Gu);
 SK.R[U]=r3m(r3t(PG),Gu);SK.R[Lo]=r3m(r3t(Gu),Gl);skUpdate();return Gl}
// rotation by angle*w about the same axis (partial fromTo)
function fromToW(a,b,w,maxA){const v=vcross(a,b),s=Math.hypot(v[0],v[1],v[2]);if(s<1e-6)return R3I.slice();const ang=Math.min(Math.atan2(s,cl(vdot(a,b),-1,1)),maxA||9)*w;return axisAng(vmul(v,1/s),ang)}

// ---------- terrain foot IK
const FIK={on:true,w:0,drop:0,d:{left:0,right:0},n:{left:[0,1,0],right:[0,1,0]}};
function groundN(x,z){const e=.18;return vnorm([hAt(x-e,z)-hAt(x+e,z),2*e,hAt(x,z-e)-hAt(x,z+e)])}
function footIK(dt){const H=HB;if(!H)return;
 const onLand=Math.abs(P.y-hAt(P.x,P.z))<.03;
 const ok=FIK.on&&onLand&&!P.air&&!P.pinBy&&P.alive!==false&&P.rag.ang<.02&&!['td','down','dead','getup'].includes(P.st)&&!(P.st==='dodge'&&(P.spin||P.roll));
 const k=dt>0?Math.min(1,dt*8):1;FIK.w=lp(FIK.w,ok?1:0,k);if(!ok&&FIK.w<.02)FIK.w=0;
 if(FIK.w<.01){FIK.drop=lp(FIK.drop,0,k);return}
 const M0=mtrs([P.x,P.y,P.z],[0,P.yaw,0]),cy=Math.cos(P.yaw),sy=Math.sin(P.yaw);
 const toModel=v=>[cy*v[0]-sy*v[2],v[1],sy*v[0]+cy*v[2]];   // inverse of the yaw rotation
 const ks=dt>0?Math.min(1,dt*16):1,rest={};
 for(const S of['left','right']){const f=H[S+'Foot'],a=SK.GP[f],w=mpt(M0,a);
  const raw=cl(hAt(w[0],w[2])-P.y,-.45,.45);FIK.d[S]=lp(FIK.d[S],raw,ks);
  FIK.n[S]=vnorm(vadd(vmul(FIK.n[S],1-ks),vmul(toModel(groundN(w[0],w[2])),ks)));
  rest[S]=PLD.bones[f].r[1]}
 const drop=Math.min(0,FIK.d.left,FIK.d.right)*FIK.w;FIK.drop=lp(FIK.drop,drop,ks);
 if(Math.abs(FIK.drop)<1e-4&&Math.abs(FIK.d.left)<1e-4&&Math.abs(FIK.d.right)<1e-4)return;
 SK.root[1]+=FIK.drop;skUpdate();
 for(const S of['left','right']){const U=H[S+'UpperLeg'],Lo=H[S+'LowerLeg'],F=H[S+'Foot'];
  const before=SK.GR[F].slice(),a=SK.GP[F],lift=FIK.d[S]*FIK.w-FIK.drop;
  // planted feet tilt to the slope; a foot in the air keeps its swing pose
  const planted=1-sst(.03,.14,a[1]-FIK.drop-rest[S]);
  if(Math.abs(lift)>.002){const knee=SK.GP[Lo],hip=SK.GP[U];limbIK(U,Lo,F,vadd(a,[0,lift,0]),vadd(vsub(knee,hip),[0,0,.25]),1)}
  const G=r3m(fromToW([0,1,0],FIK.n[S],FIK.w*planted,.5),before);SK.R[F]=r3m(r3t(SK.GR[Lo]),G)}
 skUpdate()}

// ---------- cape springs
const CAPE={on:true,init:false,th:[0,0,0],om:[0,0,0],ps:0,pw:0,px:0,pz:0,pyaw:0,vf:0,vs:0,af:0,yr:0,clear:[0,0,0]};
function capeSim(dt){const H=HB;if(!H||H.capeA===undefined||!CAPE.on)return;const B=PLD.bones,ids=[H.capeA,H.capeB,H.capeC];
 const ends=[B[H.capeB].r,B[H.capeC].r,[0,.5,B[H.capeC].r[2]-.03]];   // the hem sits at y≈0.5 under CapeC
 const restDir=ids.map((b,i)=>vnorm(vsub(ends[i],B[b].r))),len=ids.map((b,i)=>Math.hypot(...vsub(ends[i],B[b].r)));
 const h=dt>0?Math.min(dt,1/30):0;
 // body motion in the model frame (measured, so lunges, knock-backs and dodges count too)
 if(h>0){let vx=(P.x-CAPE.px)/h,vz=(P.z-CAPE.pz)/h;if(Math.hypot(vx,vz)>14||!CAPE.init){vx=0;vz=0}
  const cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),vf=vx*sy+vz*cy,vs=vx*cy-vz*sy,kk=Math.min(1,h*10);
  CAPE.af=lp(CAPE.af,cl((vf-CAPE.vf)/h,-30,30),kk);CAPE.vf=lp(CAPE.vf,vf,kk);CAPE.vs=lp(CAPE.vs,vs,kk);CAPE.yr=lp(CAPE.yr,cl(angd(P.yaw,CAPE.pyaw)/h,-12,12),kk)}
 CAPE.px=P.x;CAPE.pz=P.z;CAPE.pyaw=P.yaw;
 const t=GT.time,run=cl(CAPE.vf/6.6,0,1),fall=P.air?cl(-P.vy*.07,0,.7):0;
 const base=.05+Math.atan(.1*Math.max(0,CAPE.vf))+cl(CAPE.af*.012,-.08,.2)+fall+.025*Math.sin(t*1.3);
 const tgt=[base,base*.9+.05*run*Math.sin(t*9.5),base*.8+.09*run*Math.sin(t*9.5+1.4)];
 const psiT=cl(-.06*CAPE.vs+.07*CAPE.yr,-.45,.45);
 const kS=[70,50,38],cD=[10,8,6.5];
 if(!CAPE.init){CAPE.th=tgt.slice();CAPE.om=[0,0,0];CAPE.ps=psiT;CAPE.pw=0;CAPE.init=true}
 if(h>0){for(let i=0;i<3;i++){CAPE.om[i]+=(kS[i]*(tgt[i]-CAPE.th[i])-cD[i]*CAPE.om[i])*h;CAPE.th[i]+=CAPE.om[i]*h}
  CAPE.pw+=(40*(psiT-CAPE.ps)-8*CAPE.pw)*h;CAPE.ps+=CAPE.pw*h}
 const thOf=d=>Math.atan2(-d[2],-d[1]);
 // obstacles: [bone, radius] — thighs, knees, shins and heels, tested against each cape segment
 const legs=[];for(const S of['left','right']){const u=SK.GP[H[S+'UpperLeg']],k=SK.GP[H[S+'LowerLeg']],f=SK.GP[H[S+'Foot']];
  legs.push([vlerp(u,k,.5),.1],[k,.085],[vlerp(k,f,.5),.07],[f,.07])}
 for(let i=0;i<3;i++){const b=ids[i],Gp=SK.GR[SK.par[b]],O=SK.GP[b];
  // never inside the body: the cape may not swing forward of where the torso (A) or hips (B, C) carry it
  const carrier=i===0?Gp:SK.GR[H.hips],minBody=thOf(r3v(carrier,restDir[i]))-.03;let need=minBody;
  for(const[p,r]of legs){const dy=p[1]-O[1],dz=p[2]-O[2],dist=Math.hypot(dy,dz);if(dy>-.02||dist>len[i]+r||Math.abs(p[0]-O[0])>.34)continue;
   need=Math.max(need,Math.atan2(-dz,-dy)+Math.asin(Math.min(1,r/Math.max(dist,r))))}
  if(i>0)need=Math.max(need,CAPE.th[i-1]-.35);
  CAPE.clear[i]=need;if(CAPE.th[i]<need){CAPE.th[i]=need;if(CAPE.om[i]<0)CAPE.om[i]=0}
  if(i>0&&CAPE.th[i]>CAPE.th[i-1]+1.1){CAPE.th[i]=CAPE.th[i-1]+1.1;if(CAPE.om[i]>0)CAPE.om[i]=0}
  CAPE.th[i]=cl(CAPE.th[i],-.3,1.75);
  const th=CAPE.th[i],ps=CAPE.ps*(1+i*.25),d=vnorm([Math.sin(ps),-Math.cos(th)*Math.cos(ps),-Math.sin(th)*Math.cos(ps)]),c=r3v(Gp,restDir[i]);
  SK.R[b]=r3m(r3t(Gp),r3m(fromTo(c,d),Gp));skUpdate()}}
function vlerp(a,b,t){return[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)]}
// the pose for one frame: procedural joints, then foot IK, then the cape that reacts to the legs
function heroSecondary(dt){footIK(dt);capeSim(dt)}
