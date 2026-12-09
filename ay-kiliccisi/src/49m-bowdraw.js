// ===================== the bow draw: Kael takes an arrow, nocks it and draws to the face (run 65; feature 2, gear of feature 5) =====================
// Before this the shot was one static pose: the bow arm pointed ~70° off to his left, the draw hand hung out beside the head,
// no arrow was ever in his hands and the string never moved - the flying arrow just appeared 0.5 m in front of the chest.
// Now the shot (P.st 'shoot', release at BOWD.rel = .42 s (was .32), back to 'move' at BOWD.end = .68 s (was .6)) is a real draw cycle:
//   reach   0 → tReach  : the right hand goes to the arrows - into the crafted hip quiver (GEAR, follows its swinging
//                         pendulum) or, without it, over the right shoulder to the back
//   grab    → tGrab     : the fingers close on the nock; an arrow appears in the hand
//   pull    → tPull     : the arrow is drawn out along the quiver's axis (tip still pointing into it)
//   nock    → tNock     : the hand brings it up to the string; the arrow swings round onto the aim line
//   draw    → tDraw     : the hand pulls the string back to the anchor under the right cheek; the string follows the nock
//   release BOWD.rel    : the arrow leaves from where it is drawn (its tip, along the aim line - see updateShoot), the
//                         string snaps back, the hand flies back past the anchor, then everything fades into the pose
// The torso turns side-on (left shoulder to the target), the head turns back to look along the arrow, the bow arm is
// extended by IK so the bow hand sits on the line from the anchor to the target (pitch included), with the fist closed
// round the riser. The bow is drawn from its own geometry (limbs + grip) with a two-segment string whose middle is
// the nock while drawn. Model space of the hero: +x = his left, +y up, +z forward. BOWD.on=0 = the run-64 shot.
const BOWD={on:1,w:0,tOut:.22,turn:-.62,headK:.9,reachL:.535,grip:.065,
 tReach:.115,tGrab:.135,tPull:.205,tNock:.275,tDraw:.39,rel:.42,tFol:.5,end:.68,
 anchor:[-.045,-.1,.085],cant:.12,qGrab:.17,qPull:.5,
 // no quiver: arrows over the right shoulder (model offset from the right shoulder joint, pull direction)
 backGrab:[.04,.16,-.17],backUp:[-.25,.85,-.45],backPull:.16,bkReach:.11,bkGrab:.125,bkPull:.16,
 hideSword:1,t:0,last:null,tip:null,dirW:null,ob:null,arrow:null,s1:null,s2:null,ui:{}};
const bdV=(a,b,t)=>vadd(a,vmul(vsub(b,a),t));
// the target point of the current shot (the same point the released arrow is aimed at)
function heroBowTo(t){const dr=typeof isDeer!=='undefined'&&isDeer(t),fy=dr?deerAim(t)[1]:t?(t===DRAGON?t.y+2:(t.y||hAt(t.x,t.z))+(t.big?1.4:isWolf(t)?.6:.8)):P.y+1.3;
 return dr?deerAim(t):t?[t.x,fy,t.z]:typeof BAIM!=='undefined'&&BAIM.on?bowAimPoint():[P.x+Math.sin(P.yaw)*30,P.y+1.4,P.z+Math.cos(P.yaw)*30]}// run 77: manual aim (59d-bowaim.js)
// a hand's grip point (where a held shaft/riser sits): between the wrist and the middle knuckle, a little into the palm
function bdGripPt(side){const H=HB,hp=SK.GP[H[side+'Hand']],mp=SK.GP[H[side+'MiddleProximal']],G=SK.GR[H[side+'Hand']];
 return vadd(vadd(vmul(hp,.42),vmul(mp,.58)),r3v(G,[0,-.018,0]))}
// the arrows to take: model-space grab point + the direction an arrow is pulled out along (nock end first)
function bdSource(PM){const s=GEAR.s;if(typeof gearHas==='function'&&gearHas('quiver')&&s&&s.M){const M=s.M,up=[M[4],M[5],M[6]],k=BOWD.qGrab;
  const g=heroLocal([M[12]+up[0]*k,M[13]+up[1]*k,M[14]+up[2]*k]),Mr=gearPR(PM),Ri=r3t(Mr),u=vnorm(r3v(Ri,up));return{g,u,pull:BOWD.qPull,q:1}}
 const S=SK.GP[HB.rightUpperArm];return{g:vadd(S,BOWD.backGrab),u:vnorm(BOWD.backUp),pull:BOWD.backPull,q:0}}
function bowDraw(PM,dt){const act=!!(BOWD.on&&P.st==='shoot'&&P.alive&&P.t>=(P.shOff||0));
 // after the shot (or when interrupted) the IK blend runs out linearly over tOut, with the last keyed targets held
 if(act){BOWD.t=P.t-(P.shOff||0);BOWD.w=1}else if(BOWD.w>0){BOWD.w=Math.max(0,BOWD.w-dt/BOWD.tOut)}
 if(!BOWD.w){BOWD.last=null;BOWD.tip=null;BOWD.dirW=null;BOWD.st=null;return}
 const H=HB,t=BOWD.t,B=BOWD,fade=sst(0,1,B.w),wb=sst(0,.12,t)*fade;
 // 1) side-on torso, head back to the target
 const a=B.turn*wb;if(Math.abs(a)>1e-4){SK.R[H.spine]=r3m(SK.R[H.spine],rY(a*.45));SK.R[H.chest]=r3m(SK.R[H.chest],rY(a*.55));
  const hk=H.neck!==undefined?H.neck:H.head;SK.R[hk]=r3m(SK.R[hk],rY(-a*B.headK*.5));SK.R[H.head]=r3m(SK.R[H.head],rY(-a*B.headK*.5));skUpdate()}
 // 2) aim line from the anchor (under the right cheek) to the target
 const A=vadd(SK.GP[H.head],B.anchor),to=heroLocal(heroBowTo(P.bowT&&!P.bowT.dead?P.bowT:null));
 let dir=vnorm(vsub(to,A));if(dir[2]<.55){const h=Math.hypot(dir[0],dir[2])||1;dir=vnorm([dir[0]/h*.2,dir[1],Math.max(.55,dir[2])])}
 dir=vnorm([dir[0],cl(dir[1],-.5,.5),dir[2]]);
 // 3) bow arm: the grip on the aim line at the arm's reach (+ the fist) from the left shoulder
 const SL=SK.GP[H.leftUpperArm],m=vsub(A,SL),md=vdot(m,dir),r=B.reachL+B.grip,disc=md*md-vdot(m,m)+r*r,D=disc>0?-md+Math.sqrt(disc):Math.max(.3,-md);
 const gripT=vadd(A,vmul(dir,D)),wristT=vsub(gripT,vmul(vnorm(vsub(gripT,SL)),B.grip)),wl=sst(0,.14,t)*fade;
 const Gl=limbIK(H.leftUpperArm,H.leftLowerArm,wristT,[.35,-.9,.1],wl);skUpdate();
 // fist round the riser: fingers along the forearm, palm facing his right (towards the arrow), index side up
 {const fx=vnorm(vsub(SK.GP[H.leftHand],SK.GP[H.leftLowerArm])),pal=vnorm(vsub([-1,0,0],vmul(fx,vdot([-1,0,0],fx)))),c1=vmul(pal,-1),c2=vcross(fx,c1);
  const Gdes=[fx[0],c1[0],c2[0],fx[1],c1[1],c2[1],fx[2],c1[2],c2[2]],Gcur=r3m(Gl,SK.R[H.leftHand]);SK.R[H.leftHand]=r3m(r3t(Gl),slerp3(Gcur,Gdes,wl));skUpdate()}
 const grip=bdGripPt('left');
 // bow frame: z along the aim, y up (canted a little), origin = the string's rest middle (the riser is .09 in front of it)
 let by=vnorm(vsub([0,1,0],vmul(dir,dir[1])));const bx0=vcross(by,dir);by=vnorm(vadd(vmul(by,Math.cos(B.cant)),vmul(bx0,Math.sin(B.cant))));const bx=vcross(by,dir);
 const O=vsub(grip,vmul(dir,.09));
 // 4) draw hand: keyed wrist targets (model space), each leg eased so the hand settles at every key
 const src=bdSource(PM),pose=SK.GP[H.rightHand],Q=vadd(src.g,vmul(src.u,.05)),P1=vadd(Q,vmul(src.u,src.pull)),
  N=vsub(vadd(O,vmul(bx,-.012)),vmul(dir,.055)),Anc=A,F=vadd(vsub(A,vmul(dir,.1)),[-.035,.01,0]);
 let T,pole,ph;const poleQ=src.q?[-.55,-.15,-.8]:[-.25,.95,-.15],poleD=[-.35,.3,-.9];
 // over the shoulder the arrows are close but the way round to the string is long: shorter reach, longer nock
 const tR=src.q?B.tReach:B.bkReach,tG=src.q?B.tGrab:B.bkGrab,tP=src.q?B.tPull:B.bkPull;
 if(t<tR){ph='reach';T=bdV(pose,Q,sst(0,tR,t));pole=poleQ}
 else if(t<tG){ph='grab';T=Q;pole=poleQ}
 else if(t<tP){ph='pull';T=bdV(Q,P1,sst(tG,tP,t));pole=poleQ}
 else if(t<B.tNock){ph='nock';const k=sst(tP,B.tNock,t);T=bdV(P1,N,k);pole=vnorm(bdV(poleQ,poleD,k))}
 else if(t<B.tDraw){ph='draw';T=bdV(N,Anc,sst(B.tNock,B.tDraw,t));pole=poleD}
 else if(t<B.rel){ph='aim';T=Anc;pole=poleD}
 else if(t<B.tFol){ph='loose';T=bdV(Anc,F,sst(B.rel,B.tFol,t));pole=poleD}
 else{ph='settle';T=bdV(F,vadd(Anc,[-.07,-.28,.04]),sst(B.tFol,B.end,t));pole=poleD}
 const wr=sst(0,.04,t)*fade;limbIK(H.rightUpperArm,H.rightLowerArm,T,pole,wr);skUpdate();
 // 5) the arrow in the hand (grabbed → released) and the string
 const nock=bdGripPt('right'),held=act&&t>=tG&&t<B.rel;let ad=null;
 if(held){if(t<tP)ad=vmul(src.u,-1);
  else if(t<B.tNock){const k=sst(tP,B.tNock,t),d0=vmul(src.u,-1);ad=vnorm(bdV(d0,dir,k));if(Math.hypot(...ad)<.5)ad=dir}
  else{const rest=vadd(grip,vmul(bx,-.012));ad=vnorm(vsub(rest,nock));if(vdot(ad,dir)<.8)ad=vnorm(bdV(ad,dir,.5))}}
 const nocked=act&&t>=B.tNock-.012&&t<B.rel,sm=nocked?nock:O;
 B.st={ph,O,bx,by,dir,sm,nock,ad,grip,held,w:B.w,wb,wl,src:src.q?'quiver':'back'};
 // world copies for the launch (updateShoot reads them next frame at the release)
 const Mr=gearPR(PM);B.dirW=vnorm(r3v(Mr,dir));B.tip=ad?mpt(PM,vadd(nock,vmul(ad,.78))):mpt(PM,vadd(O,vmul(dir,.32)));
 const len=Math.hypot(...vsub(Anc,N));B.last={ph,t:+t.toFixed(3),draw:+Math.hypot(...vsub(sm,O)).toFixed(3),len:+len.toFixed(3)}}
// ---------- drawing (replaces the static bow while BOWD.on)
function bdBowGeo(){const b=tube([[0,.42,0],[0,.22,.07],[0,0,.09],[0,-.22,.07],[0,-.42,0]],{r:p=>.011+.004*(1-Math.abs(p*2-1)),seg:6,n:12});tint(b,[.36,.24,.13]);
 const gr=tint(tube([[0,.07,.09],[0,-.07,.09]],{r:()=>.019,seg:7,n:2}),[.17,.11,.07]);const g=G();
 box(g,-.004,.405,-.006,.004,.435,.006,[.82,.78,.66]);box(g,-.004,-.435,-.006,.004,-.405,.006,[.82,.78,.66]);return geo(merge([b,gr,g]))}
function bdStrGeo(){const g=G();box(g,-.0022,0,-.0022,.0022,1,.0022,[.9,.88,.8]);return geo(g)}
// 4x4 from model-space frame (x,y,z axes, origin) through the player matrix
function bdM(PM,x,y,z,o){const R=gearPR(PM);return gearM(r3v(R,x),r3v(R,y),r3v(R,z),mpt(PM,o))}
function bdSeg(ob,PM,a,b){const d=vsub(b,a),L=Math.hypot(...d)||1e-4,y=vmul(d,1/L),h=Math.abs(y[1])<.9?[0,1,0]:[1,0,0],x=vnorm(vcross(h,y)),z=vcross(x,y);
 ob.M=bdM(PM,x,vmul(y,L),z,a);ob.pos=[P.x,P.y,P.z];ob.vis=true}
function drawBowDraw(){const B=BOWD,S=B.st,heroVis=!HERO.armor||HERO.armor.vis||!!(HERO.lod&&HERO.lod.vis),shot=!!(S&&B.w>.02&&heroVis),
  bh=heroVis&&typeof bowhOn==='function'&&bowhOn(),show=shot||bh;// run 68: with BOWH the bow is always carried (hip or fist)
 if(show&&!B.ob){arrowGeom();B.ob=obj(bdBowGeo(),{shade:.9,pos:[0,0,0],cull:60,out:.004,outCol:[.05,.04,.03]});const sg=bdStrGeo();
  B.s1=obj(sg,{shade:1,pos:[0,0,0],cull:40});B.s2=obj(sg,{shade:1,pos:[0,0,0],cull:40});B.arrow=obj(arrowGeo,{shade:.9,pos:[0,0,0],cull:50,out:.003,outCol:[.05,.04,.03]})}
 if(!B.ob)return;if(!show){B.ob.vis=B.s1.vis=B.s2.vis=B.arrow.vis=false;B.F=null;return}
 // the greatsword is skinned to the drawing hand: while the bow is out it is stowed in the back scabbard (49n-scabbard.js, run 66)
 if(shot&&B.hideSword&&!(typeof sheaOn==='function'&&sheaOn()))scabStow();// with SHEA on (run 67) drawSheath places it
 // the frame: the shot's aim frame, blended in from (and back out to) the bow as held in the fist (49p-bowhip.js, run 68)
 let F;if(shot){F={bx:S.bx,by:S.by,dir:S.dir,O:S.O};
  // the carried wrist (bowhArm, after bowDraw) turns the fist while the aim frame fades: keep the riser on the grip as it is now
  if(bh){F.O=vsub(bdGripPt('left'),vmul(F.dir,.09));const k=bhShotK();if(k<.999)F=bhMix(bhFrame(),F,k)}}else F=bhFrame();
 B.F=F;B.ob.M=bdM(PM,F.bx,F.by,F.dir,F.O);B.ob.pos=[P.x,P.y,P.z];B.ob.vis=true;
 const sm=shot&&S.sm!==S.O?S.sm:F.O,top=vadd(F.O,vmul(F.by,.42)),bot=vadd(F.O,vmul(F.by,-.42));bdSeg(B.s1,PM,top,sm);bdSeg(B.s2,PM,sm,bot);
 if(shot&&S.held&&S.ad){const ad=S.ad,h=Math.abs(ad[1])<.9?[0,1,0]:[1,0,0],x=vnorm(vcross(h,ad)),y=vcross(ad,x);B.arrow.M=bdM(PM,x,y,ad,vadd(S.nock,vmul(ad,.38)));B.arrow.pos=[P.x,P.y,P.z];B.arrow.vis=true}
 else B.arrow.vis=false}