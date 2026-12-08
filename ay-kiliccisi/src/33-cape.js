// ===================== Kael's cape: secondary motion on the three cape bones =====================
// The sculpted cape (tools/sculpt/models/hero.mjs) is skinned to CapeA/B/C, but nothing ever rotated those bones,
// so the cloth hung like a board glued to the back. Each bone is now a damped spring (pitch back/forward + a shared
// sideways swing) driven by the body's measured velocity, acceleration, fall speed, side-step and turn rate.
// Collision: no segment may swing forward of where the torso/hips carry it, nor into the thighs, knees, shins or heels.
// Runs after applyPose + footIK (step() in 60-game.js) and in story frames (dt=0: re-applies the last state).
// Ported from the stale routine branch -axnkbd (run "Kahraman: hareketli pelerin") onto the main line.
// CAPE.on=false: old rigid cape.
// Run 27: wind and the greatsword.
//  - WIND/windAt: a world wind along the grass sway axis (1, 0.6), gusting with the same wave the grass shader uses at that
//    spot, stronger up on the mountain and in the dragon's lair. The cape reacts to the air relative to the body (wind minus
//    body velocity): head wind lifts it, tail wind lays it against the legs, cross wind swings it sideways, and its lower
//    segments flutter with the relative air speed. WIND.on=0: no wind (exactly the run-19 cape).
//  - Blade collision (CAPE.blade): sample points along the greatsword (hand -> tip) are obstacles for each cape segment.
//    The side the blade is on (in front of / behind the cloth) is remembered from the last frame without contact, so a
//    fast swing pushes the cloth instead of tunnelling through it. A blade in front pushes the segment back; a blade behind
//    holds it forward (the cloth may sink into the back plates, up to CAPE.bBody); a blade beside the back shoves the
//    cloth sideways (shared swing CAPE.ps, up to CAPE.bPs); only if neither works does the cloth go behind the blade.
const CAPE={on:true,init:false,th:[0,0,0],om:[0,0,0],ps:0,pw:0,px:0,pz:0,pyaw:0,vf:0,vs:0,af:0,yr:0,clear:[0,0,0],
 wf:0,ws:0,blade:1,bR:.05,bBody:.25,bPs:.55,sink:0,bPrev:[[],[],[]],bHit:[0,0,0]};
const WIND={on:1,dir:[.857,.514],base:2.2,gust:.45,wob:.2,high:[60,160,.8],zone:{lair:1.5}};
// world wind at (x,z) in m/s: [wx,wz]. Gusts follow the grass sway wave (10-engine.js GVS: ph = 1.7 t + .33 x + .27 z).
function windAt(x,z,t){if(!WIND.on)return[0,0];const ph=t*1.7+x*.33+z*.27,g=(Math.sin(ph)+.5*Math.sin(ph*2.3))/1.5,
 hi=WIND.high,el=cl((hAt(x,z)-hi[0])/(hi[1]-hi[0]),0,1)*hi[2],zm=WIND.zone[zoneAt(x,z)]||1,
 sp=WIND.base*(1+el)*zm*(1+WIND.gust*g),a=WIND.wob*Math.sin(t*.07)+.08*Math.sin(t*.31+1),c=Math.cos(a),s=Math.sin(a);
 return[(WIND.dir[0]*c-WIND.dir[1]*s)*sp,(WIND.dir[0]*s+WIND.dir[1]*c)*sp]}
const CAPE_W=v=>.17+.17*cl(v,0,1);   // cloth half-width along the cape (0 = collar, 1 = hem), from the sculpt's cone shell

function vlerp(a,b,t){return[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)]}
function capeReset(){CAPE.init=false;CAPE.bPrev=[[],[],[]]}
function capeSim(dt){const H=HB;if(!H||H.capeA===undefined||!CAPE.on)return;const B=PLD.bones,ids=[H.capeA,H.capeB,H.capeC];
 const ends=[B[H.capeB].r,B[H.capeC].r,[0,.5,B[H.capeC].r[2]-.03]];   // the hem sits at y≈0.5 under CapeC
 const restDir=ids.map((b,i)=>vnorm(vsub(ends[i],B[b].r))),len=ids.map((b,i)=>Math.hypot(...vsub(ends[i],B[b].r)));
 const h=dt>0?Math.min(dt,1/30):0;
 // body motion in the model frame (measured from position, so lunges, knock-backs and dodges count too)
 if(h>0){let vx=(P.x-CAPE.px)/h,vz=(P.z-CAPE.pz)/h;if(Math.hypot(vx,vz)>14||!CAPE.init){vx=0;vz=0}   // teleport / first frame
  const cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),vf=vx*sy+vz*cy,vs=vx*cy-vz*sy,kk=Math.min(1,h*10);
  CAPE.af=lp(CAPE.af,cl((vf-CAPE.vf)/h,-30,30),kk);CAPE.vf=lp(CAPE.vf,vf,kk);CAPE.vs=lp(CAPE.vs,vs,kk);
  CAPE.yr=lp(CAPE.yr,CAPE.init?cl(angd(P.yaw,CAPE.pyaw)/h,-12,12):0,kk);
  CAPE.px=P.x;CAPE.pz=P.z;CAPE.pyaw=P.yaw;
  if(WIND.on){const w=windAt(P.x,P.z,GT.time);CAPE.wf=lp(CAPE.wf,w[0]*sy+w[1]*cy,kk);CAPE.ws=lp(CAPE.ws,w[0]*cy-w[1]*sy,kk)}else CAPE.wf=CAPE.ws=0}
 const t=GT.time,run=cl(CAPE.vf/6.6,0,1),fall=P.air?cl(-(P.vy||0)*.07,0,.7):0;
 // air relative to the body in the model frame (+ = flowing forward / to the right). Without wind: -vf, -vs.
 const aF=CAPE.wf-CAPE.vf,aS=CAPE.ws-CAPE.vs,wind=WIND.on?Math.hypot(CAPE.wf,CAPE.ws):0;
 // target pitch (rad, + = hem swings back/up): head-wind drag, tail wind lays it forward (the body stops it), acceleration
 // kick, updraft when falling, slow idle breathing
 const base=.05+Math.atan(.1*Math.max(0,-aF))-Math.atan(.06*Math.max(0,aF))+cl(CAPE.af*.012,-.08,.2)+fall+.025*Math.sin(t*1.3);
 // flutter: lower segments ripple when running, and with the wind (scaled by the relative air speed, two incommensurate waves)
 const fl=WIND.on?cl((Math.hypot(aF,aS)-.5)/4,0,1)*Math.min(1,wind/1.5)*.16:0,f1=Math.sin(t*7.3)+.6*Math.sin(t*11.9+.7),f2=Math.sin(t*7.3+1.9)+.6*Math.sin(t*13.1+2.2);
 const tgt=[base+.25*fl*f1,base*.9+.05*run*Math.sin(t*9.5)+.6*fl*f1,base*.8+.09*run*Math.sin(t*9.5+1.4)+fl*f2];
 const psiT=cl(.06*aS+.07*CAPE.yr+.5*fl*f2,-.45,.45);                                     // sideways swing
 const kS=[70,50,38],cD=[10,8,6.5];
 if(!CAPE.init){CAPE.th=tgt.slice();CAPE.om=[0,0,0];CAPE.ps=psiT;CAPE.pw=0;CAPE.px=P.x;CAPE.pz=P.z;CAPE.pyaw=P.yaw;CAPE.init=true}
 if(h>0){for(let i=0;i<3;i++){CAPE.om[i]+=(kS[i]*(tgt[i]-CAPE.th[i])-cD[i]*CAPE.om[i])*h;CAPE.th[i]+=CAPE.om[i]*h}
  CAPE.pw+=(40*(psiT-CAPE.ps)-8*CAPE.pw)*h;CAPE.ps+=CAPE.pw*h}
 const thOf=d=>Math.atan2(-d[2],-d[1]);
 // obstacles [point, radius]: thighs, knees, shins and heels, tested against each cape segment in the y/z plane
 const legs=[];for(const S of['left','right']){const u=SK.GP[H[S+'UpperLeg']],k=SK.GP[H[S+'LowerLeg']],f=SK.GP[H[S+'Foot']];
  legs.push([vlerp(u,k,.5),.1],[k,.085],[vlerp(k,f,.5),.07],[f,.07])}
 bladePts();
 for(let i=0;i<3;i++){const b=ids[i],Gp=SK.GR[SK.par[b]],O=SK.GP[b];
  // never inside the body: not forward of where the torso (A) or the hips (B, C) carry the cloth
  const carrier=i===0?Gp:SK.GR[H.hips],minBody=thOf(r3v(carrier,restDir[i]))-.03;let need=minBody,legN=-9;   // legN: legs + fold only
  for(const[p,r]of legs){const dy=p[1]-O[1],dz=p[2]-O[2],dist=Math.hypot(dy,dz);if(dy>-.02||dist>len[i]+r||Math.abs(p[0]-O[0])>.34)continue;
   legN=Math.max(legN,Math.atan2(-dz,-dy)+Math.asin(Math.min(1,r/Math.max(dist,r))))}
  if(i>0)legN=Math.max(legN,CAPE.th[i-1]-.35);              // no sharp fold back toward the body
  need=Math.max(need,legN);
  CAPE.clear[i]=need;if(CAPE.th[i]<need){CAPE.th[i]=need;if(CAPE.om[i]<0)CAPE.om[i]=0}
  if(CAPE.blade&&BLADE.ok)capeBlade(i,O,len[i],need,legN);
  if(i>0&&CAPE.th[i]>CAPE.th[i-1]+1.1){CAPE.th[i]=CAPE.th[i-1]+1.1;if(CAPE.om[i]>0)CAPE.om[i]=0}
  CAPE.th[i]=cl(CAPE.th[i],-.3,1.75);
  const th=CAPE.th[i],ps=CAPE.ps*(1+i*.25),d=vnorm([Math.sin(ps),-Math.cos(th)*Math.cos(ps),-Math.sin(th)*Math.cos(ps)]),c=r3v(Gp,restDir[i]);
  SK.R[b]=r3m(r3t(Gp),r3m(fromTo(c,d),Gp));skUpdate()}}

// greatsword sample points in the model frame (hand -> tip), refreshed once per cape step
const BLADE={ok:false,p:[],stow:false};
function bladePts(){const H=HB,B=PLD.bones;BLADE.ok=false;if(H.rightHand===undefined||!SK.midRest||P.st==='dead'||P.st==='down')return;
 // run 66: while the bow is out the sword is in the back scabbard (49n-scabbard.js): the cloth collides with the sheathed
 // blade there (throat → tip) and, on the frame it is stowed or drawn, forgets the old side so it stays under the scabbard
 const st=typeof scStowed==='function'&&scStowed();if(st!==BLADE.stow){BLADE.stow=st;CAPE.bPrev=[[],[],[]]}
 if(st){scBladePts(BLADE.p);BLADE.ok=true;return}
 const h=SK.GP[H.rightHand],R=SK.GR[H.rightHand],r=B[H.rightHand].r,t=vadd(h,r3v(R,vsub(SK.midRest,r)));BLADE.p.length=0;
 for(let u=.2;u<=1.001;u+=.1)BLADE.p.push([h[0]+(t[0]-h[0])*u,h[1]+(t[1]-h[1])*u,h[2]+(t[2]-h[2])*u]);BLADE.ok=true}
// one cape segment against the blade, in 3D on the cloth sheet: the segment axis a (from its pitch th and the shared swing),
// across e (model x made orthogonal to a) and through n = a x e. A blade sample touches the cloth when it lies along the
// segment (0..len), within the half-width (+bR) and within bR of the sheet, or when it crossed the sheet since last frame.
// The side it belongs on is the side it was on last frame (n·v > 0 = between the cloth and the body, i.e. in front).
// Fixes, cheapest first: (1) swing the cloth sideways until its edge clears the blade (|ps| <= bPs);
// (2) pitch the cloth to the blade's side (back: up to 1.75; forward: not past the legs/fold, and at most bBody into the
// back plates); (3) otherwise the cloth goes behind the blade. Up to four passes per segment.
function capeSheet(i,th){const ps=CAPE.ps*(1+i*.25),a=[Math.sin(ps),-Math.cos(th)*Math.cos(ps),-Math.sin(th)*Math.cos(ps)];
 const e=vnorm([1-a[0]*a[0],-a[0]*a[1],-a[0]*a[2]]);return[a,e,[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]]]}
function capeBlade(i,O,len,need,legN){const R=CAPE.bR,prev=CAPE.bPrev[i]||[],now=[];let touched=0;
 for(let pass=0;pass<4;pass++){const th=CAPE.th[i],[a,e,n]=capeSheet(i,th);let hit=null;
  for(let k=0;k<BLADE.p.length;k++){const p=BLADE.p[k],v=[p[0]-O[0],p[1]-O[1],p[2]-O[2]],sa=vdot(v,a),l=vdot(v,e),dn=vdot(v,n),W=CAPE_W((i+cl(sa/len,0,1))/3);
   now[k]=sa>-.05&&sa<len+.05&&Math.abs(l)<W+R+.05?dn:null;
   if(sa<0||sa>len+(i<2?.1:0)||Math.abs(l)>W+R)continue;const pd=prev[k];   // the hinge zone below a segment counts for it too
   if(Math.abs(dn)<R||(pd!=null&&pd*dn<0)){const side=pd!=null&&pd!==0?Math.sign(pd):Math.sign(dn)||1;if(!hit||Math.abs(dn)<Math.abs(hit.dn))hit={v,sa,l,dn,side,W}}}
  if(!hit)break;touched=1;const{v,sa,l,side,W}=hit,kk=1+i*.25;
  // (1) sideways: move the cloth centre away from the blade so |l| >= W + R
  const sg=l>0?-1:1,dps=(l+sg*(W+R+.005))/(Math.max(sa,.05)*kk),nps=CAPE.ps+dps;
  if(sa>.12&&Math.abs(nps)<=CAPE.bPs&&Math.abs(dps)<.35){CAPE.ps=nps;if(CAPE.pw*dps<0)CAPE.pw=0;continue}
  // (2) pitch: the blade at angle phi (y/z plane about O) at radius r; the cloth keeps to the blade's side
  const r=Math.hypot(v[1],v[2]),phi=Math.atan2(-v[2],-v[1]),as=Math.asin(Math.min(1,R/Math.max(r,R)));
  if(side<0){const t=phi-as;if(t>=legN&&t>=need-CAPE.bBody){if(t<CAPE.th[i]){CAPE.sink=Math.max(CAPE.sink,(need-t)*len);CAPE.th[i]=t;if(CAPE.om[i]>0)CAPE.om[i]=0}continue}}
  const t=Math.min(1.75,phi+as);if(t>CAPE.th[i]){CAPE.th[i]=t;if(CAPE.om[i]<0)CAPE.om[i]=0}}   // (3) blade in front, or no room in front of it
 // remember the sheet distances for next frame (after the fixes)
 const th=CAPE.th[i],[a,e,n]=capeSheet(i,th);for(let k=0;k<BLADE.p.length;k++){const p=BLADE.p[k],v=[p[0]-O[0],p[1]-O[1],p[2]-O[2]],sa=vdot(v,a),l=vdot(v,e);
  now[k]=sa>-.05&&sa<len+.05&&Math.abs(l)<CAPE_W((i+cl(sa/len,0,1))/3)+R+.05?vdot(v,n):null}
 CAPE.bPrev[i]=now;CAPE.bHit[i]=touched}
