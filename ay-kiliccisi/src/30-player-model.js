// ===================== player model: skeleton, CPU skinning, pose, IK =====================
const SK={},skins=[],pObjs=[],PSC=1.0;let HB;
function skInit(){const B=PLD.bones;SK.n=B.length;SK.par=B.map(b=>b.p);SK.rest=B.map(b=>b.r);SK.loc=B.map(b=>b.p<0?b.r:vsub(b.r,B[b.p].r));SK.R=B.map(()=>R3I);SK.GR=B.map(()=>R3I);SK.GP=B.map(b=>b.r.slice());
 SK.A=new Float32Array(SK.n*12);SK.root=[0,0,0];HB=PLD.hum;SK.L1=Math.hypot(...vsub(B[HB.leftLowerLeg].r,B[HB.leftUpperLeg].r));SK.L2=Math.hypot(...vsub(B[HB.leftFoot].r,B[HB.leftLowerLeg].r))}
function skUpdate(){const{n,par,loc,R,GR,GP,rest,A}=SK;
 for(let i=0;i<n;i++){const p=par[i];if(p<0){GR[i]=R[i];GP[i]=vadd(rest[i],SK.root)}else{GR[i]=r3m(GR[p],R[i]);GP[i]=vadd(GP[p],r3v(GR[p],loc[i]))}
  const g=GR[i],t=vsub(GP[i],r3v(g,rest[i])),o=i*12;A[o]=g[0];A[o+1]=g[1];A[o+2]=g[2];A[o+3]=t[0];A[o+4]=g[3];A[o+5]=g[4];A[o+6]=g[5];A[o+7]=t[1];A[o+8]=g[6];A[o+9]=g[7];A[o+10]=g[8];A[o+11]=t[2]}}
function skinAll(){const A=SK.A;for(const s of skins){if(s.off)continue;const p=s.restP,q=s.restN,J=s.J,W=s.W,P=s.P,N=s.N,nv=s.nv;
 for(let v=0;v<nv;v++){const v3=v*3,v4=v*4,x=p[v3],y=p[v3+1],z=p[v3+2],nx=q[v3],ny=q[v3+1],nz=q[v3+2];let px=0,py=0,pz=0,ax=0,ay=0,az=0;
  for(let k=0;k<4;k++){const w=W[v4+k];if(w===0)continue;const o=J[v4+k]*12,a0=A[o],a1=A[o+1],a2=A[o+2],a4=A[o+4],a5=A[o+5],a6=A[o+6],a8=A[o+8],a9=A[o+9],a10=A[o+10];
   px+=w*(a0*x+a1*y+a2*z+A[o+3]);py+=w*(a4*x+a5*y+a6*z+A[o+7]);pz+=w*(a8*x+a9*y+a10*z+A[o+11]);ax+=w*(a0*nx+a1*ny+a2*nz);ay+=w*(a4*nx+a5*ny+a6*nz);az+=w*(a8*nx+a9*ny+a10*nz)}
  P[v3]=px;P[v3+1]=py;P[v3+2]=pz;N[v3]=ax;N[v3+1]=ay;N[v3+2]=az}
 updGeo(s.geo,P,N)}}
function addSkin(g,J,W,o){const nv=g.P.length/3,s={restP:Float32Array.from(g.P),restN:Float32Array.from(g.N),J,W,nv,P:new Float32Array(nv*3),N:new Float32Array(nv*3)};
 s.geo=geo({P:s.restP,N:s.restN,U:g.U,C:g.C,W:g.W,M:g.M,I:g.I},true);skins.push(s);const ob=obj(s.geo,o);pObjs.push(ob);return ob}
const mix3=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)];
let PLD=null;
// the hero: canonical skeleton from the berserk_armor proportions + our own armour mesh (src/31-hero.js)
function buildPlayer(TX){PLD=heroBuild();skInit();
 // fists: the right hand grips the greatsword, the left hand is half-closed (it joins the grip for two-handed moves)
 for(const f of['Index','Middle','Ring','Little'])for(const[seg,a]of[['Proximal',1.1],['Intermediate',1.2],['Distal',.7]]){SK.R[HB['right'+f+seg]]=rZ(a);SK.R[HB['left'+f+seg]]=rZ(-a*.55)}
 SK.R[HB.rightThumbProximal]=r3m(rY(.2),rZ(.45));SK.R[HB.rightThumbIntermediate]=rZ(.6);SK.R[HB.rightThumbDistal]=rZ(.45);
 SK.R0=SK.R.map(m=>m.slice());
 heroMesh(TX)}
// ---------- pose application (procedural joint angles) + optional arm IK targets
const POSE0={hipY:0,pel:0,pelZ:0,fX:0,fY:0,fZ:0,spX:0,spY:0,spZ:0,chX:0,chY:0,hdX:0,hdY:0,LthX:0,RthX:0,LthZ:.04,RthZ:-.04,Lkn:0,Rkn:0,LaZ:1.22,LaX:.05,LaY:0,Lel:.25,RaZ:1.12,RaX:-.3,RaY:0,Rel:.55,RwX:0,RwY:0,RwZ:0,LwX:0,LwY:0,two:0,rev:0,choke:0,Lhl:0,Rhl:0,clipW:0,sfY:0,sfL:0,sfW:0,wkW:0};
// heel-off: the foot pivots on the toe joint by `a` rad, which lifts the ankle by this much (bones: ankle .06 above the toe joint, .157 behind it)
const heelB=a=>a>0?.06*Math.cos(a)+.157*Math.sin(a)-.06:0;
// Pose base (run 70): the right collarbone is driven only by the sword clips (ARM_CLIPS: combo, sprint attack, kneel, death)
// and never set by the procedural pose below, so it carried the last frame's value forward: after a light combo or a running
// attack it stayed 20-28° off for good (until the next sword clip), and the sheathe shrug had to undo itself every frame.
// Now it starts every frame from its skInit value, so applyPose fully owns it (the shrug's undo is skipped: skbOwns).
// Not in the list: the left collarbone, upper chest and toes. The idle/locomotion clips rewrite them every frame, so they
// don't stick at rest (s-boneleak), and resetting them changed tuned poses: the bow-hip drop (BOWH) then acted for real and
// put the forearm 2.5 cm into the thigh, and the clip-free bow shot (cw=0) was tuned with the last clip frame's upper chest.
// SKB.on=0 = old behaviour. Test: s-boneleak audits every bone after 15 kinds of action.
const SKB={on:1,bones:['rightShoulder'],list:null,R0:null};
const skbOwns=b=>!!(SKB.on&&SKB.list&&SKB.list.includes(b));
function poseBase(){if(!SKB.list){SKB.list=SKB.bones.map(k=>HB[k]).filter(b=>b!==undefined);SKB.R0=SKB.list.map(b=>(SK.R0||SK.R)[b].slice())}
 for(let i=0;i<SKB.list.length;i++)SK.R[SKB.list[i]]=SKB.R0[i]}
function applyPose(q){const R=SK.R,H=HB;if(SKB.on)poseBase();
 R[H.hips]=q.pelZ?r3m(rX(q.pel),rZ(q.pelZ)):rX(q.pel);R[H.spine]=r3m(rX(q.spX),r3m(rY(q.spY),rZ(q.spZ)));R[H.chest]=r3m(rX(q.chX),rY(q.chY));R[H.neck]=rX(q.hdX*.4);R[H.head]=r3m(rX(q.hdX*.6),rY(q.hdY));
 R[H.leftUpperLeg]=r3m(rX(q.LthX),rZ(q.LthZ));R[H.rightUpperLeg]=r3m(rX(q.RthX),rZ(q.RthZ));R[H.leftLowerLeg]=rX(q.Lkn);R[H.rightLowerLeg]=rX(q.Rkn);
 R[H.leftFoot]=rX(cl(-(q.pel+q.LthX+q.Lkn),-.9,.9)+(q.Lhl||0));R[H.rightFoot]=rX(cl(-(q.pel+q.RthX+q.Rkn),-.9,.9)+(q.Rhl||0));
 R[H.leftUpperArm]=r3m(rY(q.LaY),r3m(rX(q.LaX),rZ(-q.LaZ)));R[H.leftLowerArm]=rY(-q.Lel);R[H.leftHand]=r3m(rX(q.LwX),rY(q.LwY));
 R[H.rightUpperArm]=r3m(rY(q.RaY),r3m(rX(q.RaX),rZ(q.RaZ)));R[H.rightLowerArm]=rY(q.Rel);R[H.rightHand]=r3m(rX(q.RwX),r3m(rY(q.RwY),rZ(q.RwZ)));
 const e=(th,kn)=>SK.L1*Math.cos(q.pel+th)+SK.L2*Math.cos(q.pel+th+kn);
 const cw=q.clipW||0,chy=cw>.01?applyClips(cw):null;
 // additive flinch on top of whatever drives the torso (procedural pose or clip): fX bends forward(+)/back(-), fZ sideways, fY turns the head
 if(q.fX||q.fZ||q.fY){R[H.spine]=r3m(R[H.spine],r3m(rX(q.fX),rZ(q.fZ)));R[H.chest]=r3m(R[H.chest],r3m(rX(q.fX*.7),rZ(q.fZ*.5)));R[H.head]=r3m(R[H.head],r3m(rX(q.fX*1.2),rY(q.fY)))}
 if(q.sfY&&Math.abs(q.sfY)>1e-3)strafeTwist(q.sfY);
 SK.root=[0,-(SK.L1+SK.L2-Math.max(e(q.LthX,q.Lkn)+heelB(q.Lhl||0),e(q.RthX,q.Rkn)+heelB(q.Rhl||0)))+q.hipY,0];if(chy!==null)SK.root[1]=lp(SK.root[1],chy,cw);skUpdate();if(chy!==null)clipGround(cw);
 if(q.sfW>.01)strafeWeight(q.sfW);
 if(q.wkW>.01)walkWeight(q.wkW);
 if(q.sfL&&Math.abs(q.sfL)>1e-4)strafeLean(q.sfL);
 // reverse grip (blade tip down, both hands): right hand to a point in front of the chest, blade axis turned straight down
 if(q.rev>.02){const h=lp(1.02,.82,cl(q.revDn||0,0,1));armIK('right',[-.02,h,.27],[-.6,.2,-.5],[0,-1,0],q.rev)}
 // left hand joins the grip (two-handed swings, charged heavy attack, guard, reverse grip)
 if(q.two>.02||q.rev>.02){const rh=HB.rightHand,g=SK.GR[rh],gp=vadd(SK.GP[rh],r3v(g,vsub(SK.gripRest,PLD.bones[rh].r))),ax=r3v(g,SK.gripAx),t=vsub(gp,vmul(ax,.085));armIK('left',t,[.6,.1,-.5],null,Math.max(q.two,q.rev))}
 // choke hold: both forearms around a neck in front of the chest
 if(q.choke>.02){const h=q.chokeH||.84;armIK('right',[.04,h,.3],[-.7,-.1,-.4],null,q.choke);armIK('left',[-.03,h+.04,.33],[.7,-.1,-.4],null,q.choke)}}
// rotation taking unit vector a onto unit vector b (Rodrigues), row-major 3x3
function fromTo(a,b){const v=vcross(a,b),c=cl(vdot(a,b),-1,1),s=Math.hypot(v[0],v[1],v[2]);if(s<1e-6){if(c>0)return R3I.slice();const p=Math.abs(a[0])<.9?[1,0,0]:[0,1,0],ax=vnorm(vcross(a,p));return axisAng(ax,PI)}return axisAng(vmul(v,1/s),Math.atan2(s,c))}
function axisAng(k,t){const c=Math.cos(t),s=Math.sin(t),C=1-c,[x,y,z]=k;return[c+x*x*C,x*y*C-z*s,x*z*C+y*s,y*x*C+z*s,c+y*y*C,y*z*C-x*s,z*x*C-y*s,z*y*C+x*s,c+z*z*C]}
const r3t=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
// two-bone arm IK in model space: shoulder->elbow->hand reaches `target`, elbow bends towards `pole`;
// `axisDown` (optional) turns the hand so the sword grip axis points that way. w = blend weight.
function armIK(side,target,pole,axisDown,w){const H=HB,Gl=limbIK(H[side+'UpperArm'],H[side+'LowerArm'],target,pole,w),Hd=H[side+'Hand'];
 if(axisDown&&side==='right'){skUpdate();const g=SK.GR[Hd],cur=r3v(g,SK.gripAx),Gh=r3m(fromTo(vnorm(cur),axisDown),g);SK.R[Hd]=r3m(r3t(Gl),Gh)}
 skUpdate()}
// generic two-bone chain U->Lo->(end of Lo): the end reaches `target`, the middle joint bends towards `pole`. Returns Lo's new global rotation.
// The end bone is the first child of Lo (hand for arms, foot for legs). Caller runs skUpdate().
function limbIK(U,Lo,target,pole,w){const B=PLD.bones,Hd=SK.par.indexOf(Lo);
 const S=SK.GP[U],L1=Math.hypot(...vsub(B[Lo].r,B[U].r)),L2=Math.hypot(...vsub(B[Hd].r,B[Lo].r));
 let T=target;if(w<1){const cur=SK.GP[Hd];T=vadd(cur,vmul(vsub(target,cur),w))}
 const st=vsub(T,S),d=cl(Math.hypot(...st),.05,L1+L2-.002),u=vnorm(st),pv=vsub(pole,vmul(u,vdot(pole,u))),v=vnorm(Math.hypot(...pv)>1e-4?pv:[0,-1,0]);
 const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),E=vadd(S,vadd(vmul(u,L1*ca),vmul(v,L1*sa)));
 const PG=SK.GR[SK.par[U]],r1=vnorm(vsub(B[Lo].r,B[U].r)),Gu=fromTo(r1,vnorm(vsub(E,S)));
 const r2=r3v(Gu,vnorm(vsub(B[Hd].r,B[Lo].r))),Gl=r3m(fromTo(r2,vnorm(vsub(vadd(S,vmul(u,d)),E))),Gu);
 SK.R[U]=r3m(r3t(PG),Gu);SK.R[Lo]=r3m(r3t(Gu),Gl);return Gl}
