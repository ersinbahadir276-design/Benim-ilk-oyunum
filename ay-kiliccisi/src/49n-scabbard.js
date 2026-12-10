// ===================== the back scabbard: the greatsword is stowed on Kael's back while the bow is out (run 66; features 1 + 2) =====================
// Run 65 gave the bow a real draw cycle, but the greatsword (skinned to the drawing hand) simply vanished for the shot and
// popped back afterwards. Now it is carried on his back in a leather scabbard instead:
//   - the scabbard hangs diagonally across the back over the cape: hilt up behind the LEFT shoulder (the right shoulder is
//     where the over-the-shoulder arrows are taken from), blade down towards the right, the tip at calf height and a little
//     out from the legs; its flat lies against the back
//   - its throat rides the upper chest and its tip partly the hips (strapped across the back), so the side-on torso turn of the
//     draw, a forward lean, ragdoll tilt and the foot-IK pelvis drop all carry it; the sword sits in it (transform chain:
//     scabbard frame · inverse of the bind grip frame · inverse of the hand's skin matrix, applied as the sword object's
//     matrix on top of its hand skinning). The cape collides with the sheathed blade (33-cape.js bladePts)
//   - its length and width follow the equipped blade (rebuilt when the weapon look changes)
//   - SCAB.always=1 also shows the empty scabbard while the sword is in the hand (off by default: the look of Kael's
//     armour waits on the user's sign-off, so the scabbard only appears with the sword in it)
// Model space of the hero: +x = his left, +y up, +z forward. SCAB.on=0 = run 65 (sword hidden while the bow is out).
const SCAB={on:1,always:0,
  grip:[.14,1.86,-.385],    // rest model-space grip centre (above/behind the left shoulder)
  dir:[-.33,-.94,0],         // blade direction (down to his right, a little away from the back at the bottom)
 thick:.026,pad:.016,       // scabbard half-thickness, width beyond the blade's half-width
 // the tip follows tipK of the way from the upper chest to tipBone: fully on the hips the leaning back plates and the cape
 // cut into it (s-scabbard: 46-57 vertices), fully rigid on the chest the tip stands ~45 cm off the legs in the draw pose
 tipBone:'hips',tipK:.3,roll:PI,// roll: the sword lies turned 180° about its blade in the scabbard (run 67: so the hand can reach the hilt over the head)
 slit:1,slitClr:.005,  // run 80: open-sided scabbard (slot half-height = blade half-thickness + slitClr); 0 = closed tube
 ob:null,key:'',stowed:false,F:null,last:null};
// the bone it is strapped to: the upper chest (the back plate and the mantle are skinned to it)
const scBone=()=>HB.upperChest!==undefined?HB.upperChest:HB.chest;
// 3x4 row-major affine helpers ([R(9), t(3)])
const scA=(R,t)=>({R,t});
const scMul=(a,b)=>scA(r3m(a.R,b.R),vadd(r3v(a.R,b.t),a.t));
const scInv=a=>{const Rt=r3t(a.R);return scA(Rt,vmul(r3v(Rt,a.t),-1))};
// the frame of columns x,y,z (each a model-space vector) at origin o
const scFrame=(x,y,z,o)=>scA([x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],o);
// a bone's skin affine (what skinAll applies to rest vertices skinned to it)
function scBoneA(b){const A=SK.A,o=b*12;return scA([A[o],A[o+1],A[o+2],A[o+4],A[o+5],A[o+6],A[o+8],A[o+9],A[o+10]],[A[o+3],A[o+7],A[o+11]])}
// affine → column-major 4x4
function scM4(a){const M=new Float32Array(16),R=a.R;M[0]=R[0];M[1]=R[3];M[2]=R[6];M[4]=R[1];M[5]=R[4];M[6]=R[7];M[8]=R[2];M[9]=R[5];M[10]=R[8];M[12]=a.t[0];M[13]=a.t[1];M[14]=a.t[2];M[15]=1;return M}
// the sword's bind grip frame (as built in buildSword: sd, up = blade width, ax = blade) and the back frame it is moved to
function scFrames(){const ax=SK.gripAx,cen=SK.gripRest,up=vnorm(vsub([0,1,0],vmul(ax,ax[1]))),sd=vcross(up,ax);
 const a=vnorm(SCAB.dir),w=vnorm(vcross([0,0,1],a)),n=vcross(w,a);
 return{bind:scFrame(sd,up,ax,cen),back:scFrame(n,w,a,SCAB.grip),a,w,n}}
// the scabbard's current frame (model space): the throat rides the upper chest, the tip partly the hips (SCAB.tipK; it is
// strapped across the back and hangs towards the pelvis), so a forward lean swings the tip out less
function scNow(){const F=scFrames(),b=scBone(),L=SK.bladeLen||1.4,bw=(k,p)=>vadd(SK.GP[k],r3v(SK.GR[k],vsub(p,PLD.bones[k].r)));
 const tr=vadd(SCAB.grip,vmul(F.a,L)),gw=bw(b,SCAB.grip),tw=vadd(vmul(bw(b,tr),1-SCAB.tipK),vmul(bw(HB[SCAB.tipBone],tr),SCAB.tipK)),a=vnorm(vsub(tw,gw));let w=r3v(SK.GR[b],F.w);w=vnorm(vsub(w,vmul(a,vdot(w,a))));
 return{F,now:scFrame(vcross(w,a),w,a,gw),a,gw}}
// sword-local (bind grip frame) coordinates of the blade: guard ≈ +.14, tip = bladeLen; half-width from the equipped look
function scLook(){const it=typeof eqItem==='function'&&eqItem('weapon'),L=(it&&it.look)||BASES.rusty.look;return{len:SK.bladeLen||L.len,wid:L.wid||.068}}
function scGeoClosed(){const{len,wid}=scLook(),F=scFrames(),Q=(x,y,z)=>vadd(SCAB.grip,vadd(vadd(vmul(F.n,x),vmul(F.w,y)),vmul(F.a,z)));
 const W=wid+SCAB.pad,T=SCAB.thick,z0=.15,z1=len+.035,flat=T/W,leather=[.2,.12,.07],dark=[.12,.075,.045],iron=[.33,.32,.33],brass=[.55,.42,.2];
 const hide=(t,p)=>{const k=.9+.1*Math.sin(p[1]*47+p[0]*23);return[leather[0]*k,leather[1]*k,leather[2]*k]};
 // body: flattened tube along the blade, slightly tapering, a rounded end round the tip
 const body=tube([Q(0,0,z0),Q(0,0,z0+(z1-z0)*.5),Q(0,0,z1-.06),Q(0,0,z1)],{r:t=>t<.9?W*(1-t*.22):W*.8*Math.max(.25,(1-t)/.1),flat,seg:10,n:18,wide:F.w,col:hide});
 // throat (locket) and chape: iron caps; two leather-wrapped bands with brass studs between
 const ring=(za,zb,s,c)=>tint(tube([Q(0,0,za),Q(0,0,zb)],{r:()=>W*s,flat:flat*1.12,seg:10,n:2,wide:F.w}),c);
 const lock=ring(z0-.01,z0+.07,1.08,iron),chape=tint(tube([Q(0,0,z1-.15),Q(0,0,z1-.05),Q(0,0,z1+.012)],{r:t=>W*.86*(1-t*.55)+.004,flat:flat*1.2,seg:10,n:6,wide:F.w}),iron);
 const b1=ring(z0+.3,z0+.34,1.06,dark),b2=ring(z0+(z1-z0)*.62,z0+(z1-z0)*.62+.04,1.06,dark);
 const g=G();for(const zz of[z0+.32,z0+(z1-z0)*.62+.02])for(const s of[-1,1]){const p=Q(-T*1.05,s*W*.62,zz);box(g,p[0]-.008,p[1]-.008,p[2]-.008,p[0]+.008,p[1]+.008,p[2]+.008,brass)}
 // the two straps that hold it to the back harness: short leather tongues from the bands into the back
 const strap=(zz)=>tint(tube([Q(T*.9,0,zz),Q(T*2.4,0,zz+.01)],{r:()=>.03,flat:.25,seg:6,n:2,wide:F.w}),dark);
 return geo(merge([body,lock,chape,b1,b2,strap(z0+.32),strap(z0+(z1-z0)*.62+.02),g]))}
// ---- run 80: an open-sided (slotted) scabbard. Sheathing and drawing swing the 1.4 m blade into / out of line with the
// scabbard about its back normal (49o-sheathe.js); with a closed leather tube the blade passed through the scabbard's side
// for ~0.1 s on every sheathe and draw. Real back scabbards for greatswords are open along one edge (a slotted or clip
// scabbard) for exactly this reason, so this one is a C-shaped channel: a slot runs along the edge the blade swings out
// through, from the throat to the chape, as wide as the blade is thick there plus SCAB.slitClr; the throat ring, the bands
// and the chape are C-shaped clips round it. SCAB.slit=0 = run 66's closed tube.
// the edge the blade leaves through: +1 = +w (scabbard width axis), -1 = -w. The same rule as sheaFrames' turn direction
// (the tip sweeps out through Kael's LEFT side), evaluated on the rest frame.
function scOpenSide(){const F=scFrames(),sw=s=>r3v(axisAng(F.n,s*PI*.5),F.a)[0],sg=sw(1)>sw(-1)?1:-1,d=vsub(r3v(axisAng(F.n,sg*.1),F.a),F.a);return vdot(d,F.w)>=0?1:-1}
// the scabbard's cross-section at scabbard-local z (metres from the sheathed grip along the blade): outer half-width r, half-
// thickness hf, slot half-height h (blade half-thickness there + clearance) and the slot's half-angle a0 on the outer ellipse
function scWall(z,D){D=D||scDims();const u=cl((z-D.z0)/(D.z1-D.z0),0,1),r=u<.94?D.W*(1-.15*u):D.W*.86*Math.max(.3,Math.sqrt(Math.max(0,(1-u)/.06))),hf=D.T*r/D.W,
 tb=cl((z-.15)/Math.max(.2,D.len-.15),0,1),th=.016*Math.max(1,D.wid/.068)*(1-tb*.4),h=SCAB.slit?Math.min(th+SCAB.slitClr,Math.max(.002,(hf-.005)*.99)):0;
 return{r,hf,h,a0:h>0?Math.asin(Math.min(.92,h/hf)):0}}
function scDims(){const{len,wid}=scLook();return{len,wid,W:wid+SCAB.pad,T:SCAB.thick,z0:.15,z1:len+.035}}
// a C-profile solid along the scabbard axis: rings at the given z, each ring's outer ellipse (rO, hO) minus the slot, a lip
// down to the inner ellipse (rO-wall, hO-wall) and back round inside; both ends capped. Corner vertices are duplicated so the
// lips are shaded as flat faces. col(z,inner) gives the colour.
function scCTube(zs,f,o){const F=scFrames(),sd=o.side,g=G(),cols=[],Q=(x,y,z)=>vadd(SCAB.grip,vadd(vadd(vmul(F.n,x),vmul(F.w,y)),vmul(F.a,z)));
 const nA=o.nA||14,nI=o.nI||10;let prof=0;
 for(const z of zs){const q=f(z),wall=typeof o.wall==='function'?o.wall(z):o.wall,ri=Math.max(.0015,q.r-wall),hi=Math.max(.0012,q.hf-wall),h=Math.min(q.h,hi*.99),a0=h>0?Math.asin(Math.min(.99,h/q.hf)):0,ai=h>0?Math.asin(Math.min(.99,h/hi)):0;
  const P=(r,hh,a)=>Q(hh*Math.sin(a),sd*r*Math.cos(a),z),pts=[],inn=[];
  const A=[];for(let k=0;k<=nA;k++)A.push(P(q.r,q.hf,a0+(2*PI-2*a0)*k/nA));
  const C=[];for(let k=0;k<=nI;k++)C.push(P(ri,hi,2*PI-ai-(2*PI-2*ai)*k/nI));
  if(a0>0){for(const p of A){pts.push(p);inn.push(0)}pts.push(A[nA]);inn.push(1);pts.push(C[0]);inn.push(1);for(const p of C){pts.push(p);inn.push(1)}pts.push(C[nI]);inn.push(1);pts.push(A[0]);inn.push(1);pts.push(A[0]);inn.push(0)}
  else{for(const p of A){pts.push(p);inn.push(0)}}// no slot (slit off): a closed outer shell as before
  prof=pts.length;for(let k=0;k<pts.length;k++){const p=pts[k];g.P.push(p[0],p[1],p[2]);g.U.push(k/(pts.length-1),z);const c=o.col(z,inn[k],p);g.C.push(c[0],c[1],c[2]);g.W.push(0)}
  cols.push(pts)}
 grid(g,zs.length,prof-1);normals(g);
 // outward check on the ring in the middle (the outer point opposite the slot must face away from the axis)
 {const j=zs.length>>1,k=Math.round(nA/2),m=(j*prof+k)*3,c=Q(0,0,zs[j]);if(vdot([g.N[m],g.N[m+1],g.N[m+2]],vsub([g.P[m],g.P[m+1],g.P[m+2]],c))<0)flip(g)}
 // end caps: quads between the outer and inner arcs (only with a slot; the closed shell's ends are covered by the caps)
 const cap=(pts,out,col)=>{if(pts.length<2*nA)return;const A=pts.slice(0,nA+1),C=pts.slice(nA+3,nA+3+nI+1).reverse(),cc=vmul(col,.8);
  for(let k=0;k<nA;k++){const i0=k/nA*nI,i1=(k+1)/nA*nI,ci=t=>{const a=Math.floor(t),b=Math.min(nI,a+1),f=t-a;return vadd(vmul(C[a],1-f),vmul(C[b],f))};
   const a=A[k],b=A[k+1],c2=ci(i1),d=ci(i0),n=vcross(vsub(b,a),vsub(d,a));if(vdot(n,out)>=0)quad(g,a,b,c2,d,cc);else quad(g,d,c2,b,a,cc)}};
 if(o.caps){cap(cols[0],vmul(F.a,-1),o.col(zs[0],1,cols[0][0]));cap(cols[cols.length-1],F.a,o.col(zs[zs.length-1],1,cols[cols.length-1][0]))}
 return g}
function scGeo(){return SCAB.slit?geo(scRaw()):scGeoClosed()}
// the slotted scabbard's raw geometry (scabbard rest frame in hero model space; read by s-scabslit)
function scRaw(){
 const D=scDims(),{W,T,z0,z1}=D,sd=scOpenSide(),F=scFrames(),Q=(x,y,z)=>vadd(SCAB.grip,vadd(vadd(vmul(F.n,x),vmul(F.w,y)),vmul(F.a,z)));
 const leather=[.2,.12,.07],dark=[.12,.075,.045],iron=[.33,.32,.33],brass=[.55,.42,.2],inner=.5;
 const hide=(z,inn,p)=>{const k=(.9+.1*Math.sin(p[1]*47+p[0]*23))*(inn?inner:1);return[leather[0]*k,leather[1]*k,leather[2]*k]};
 const lin=(a,b,n)=>{const o=[];for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o};
 const wf=z=>scWall(z,D);
 // body: the leather channel (5 mm wall), slightly tapering, rounded at the tip end
 const body=scCTube([...lin(z0,z1-.08,20),...lin(z1-.06,z1,3)],wf,{side:sd,wall:.005,col:hide,caps:1});
 // throat (locket), bands and chape: C-clips over the leather, the slot through them as well
 const clip=(za,zb,s,c,n)=>scCTube(lin(za,zb,n||2),z=>{const q=wf(z),r=Math.max(q.r,W*s);return{r,hf:Math.max(q.hf,T*s*1.12*r/(W*s)),h:q.h}},{side:sd,wall:z=>Math.max(.004,W*s-wf(z).r+.002),nA:12,nI:8,caps:1,col:(z,inn)=>inn?vmul(c,.7):c});
 const lock=clip(z0-.01,z0+.07,1.08,iron),b1=clip(z0+.3,z0+.34,1.06,dark),b2=clip(z0+(z1-z0)*.62,z0+(z1-z0)*.62+.04,1.06,dark);
 const chape=scCTube(lin(z1-.15,z1+.012,6),z=>{const u=(z-(z1-.15))/.162,r=W*.86*(1-u*.55)+.004,q=wf(Math.min(z,z1-.001));return{r,hf:Math.max(T*1.2*r/W,q.h/.99+.007),h:q.h}},{side:sd,wall:.006,nA:12,nI:8,caps:1,col:(z,inn)=>inn?vmul(iron,.7):iron});
 const g=G();for(const zz of[z0+.32,z0+(z1-z0)*.62+.02])for(const s of[-1,1]){const p=Q(-T*1.05,s*W*.62,zz);box(g,p[0]-.008,p[1]-.008,p[2]-.008,p[0]+.008,p[1]+.008,p[2]+.008,brass)}
 const strap=(zz)=>tint(tube([Q(T*.9,0,zz),Q(T*2.4,0,zz+.01)],{r:()=>.03,flat:.25,seg:6,n:2,wide:F.w}),dark);
 return merge([body,lock,chape,b1,b2,strap(z0+.32),strap(z0+(z1-z0)*.62+.02),g])}
// is the sword on the back this frame? (the same condition drawBowDraw uses to show the bow)
function scStowed(){if(!SCAB.on||typeof swordSkin==='undefined'||!swordSkin)return false;if(typeof sheaOn==='function'&&sheaOn())return sheaInSheath();return!!(BOWD.on&&BOWD.hideSword&&BOWD.st&&BOWD.w>.02)}
// sample points along the sheathed blade (model space, current pose) for the cape's blade collision (33-cape.js)
function scBladePts(out){const{a,gw}=scNow(),L=SK.bladeLen||1.4;out.length=0;
 for(let u=0;u<=1.001;u+=.1)out.push(vadd(gw,vmul(a,.16+(L-.16)*u)));return out}
// called from drawBowDraw while the bow is out (after skinAll): put the sword on the back, show the scabbard
function scabStow(){if(typeof swordSkin==='undefined'||!swordSkin)return false;
 if(!SCAB.on){swordSkin.o.vis=false;if(swordSkin.og)swordSkin.og.vis=false;return false}
 const{F,now}=scNow(),hand=scBoneA(HB.rightHand);
 // rest sword vertex v → hand-skinned h = A_hand·v; we want now · bind⁻¹ · v = X · h, X = now·bind⁻¹·A_hand⁻¹
 const X=scMul(scMul(scMul(now,scA(rZ(SCAB.roll),[0,0,0])),scInv(F.bind)),scInv(hand)),M=mmul(PM,scM4(X));
 swordSkin.o.M=M;if(swordSkin.og)swordSkin.og.M=M;SCAB.stowed=true;
 // where the grip and the tip end up (model space) — read by the tests
 SCAB.last={grip:now.t.slice(),tip:vadd(now.t,r3v(now.R,[0,0,SK.bladeLen||1.4])),dir:r3v(now.R,[0,0,1])};return true}
function drawScabbard(){const heroVis=!HERO.armor||HERO.armor.vis||!!(HERO.lod&&HERO.lod.vis),want=!!(SCAB.on&&heroVis&&(SCAB.stowed||SCAB.always)&&SK.bladeLen);
 SCAB.stowed=false;
 if(want){const{len,wid}=scLook(),key=len.toFixed(3)+'/'+wid.toFixed(3)+'/'+SCAB.slit;
  if(SCAB.key!==key&&SCAB.ob){unobj(SCAB.ob);freeGeo(SCAB.geo);SCAB.ob=null}
  if(!SCAB.ob){SCAB.geo=scGeo();SCAB.ob=obj(SCAB.geo,{shade:.9,pos:[0,0,0],cull:50,out:.003,outCol:[.05,.035,.025]});SCAB.key=key}}
 if(!SCAB.ob)return;SCAB.ob.vis=want;if(want){const{F,now}=scNow();SCAB.ob.M=mmul(PM,scM4(scMul(now,scInv(F.back))));SCAB.ob.pos=[P.x,P.y,P.z]}}
