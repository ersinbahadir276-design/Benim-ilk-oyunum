// ===================== step dodge: side and back evades as a planned leap (run 36) =====================
// Before: the back-step was one static pose that slid 1.9 m over the ground (both feet skating the whole way), and the
// side dodges were a full-body barrel roll about a point 42 cm up (head down to 39 cm, armour upside down).
// Now the back and side dodges keep the same timing, speed curve, distance and i-frames, but the feet do the work:
//  - At the start each foot's world spot is taken where it is drawn, and its end spot is planned from the predicted path
//    (the speed curve of the 'dodge' state, so the plan matches the real root motion) plus a stance offset.
//  - A foot stays planted (pinned in the world) while the hip can still reach it, then swings with a lift arc and
//    lands on its end spot as soon as the hip can reach that. The foot that leaves last pushes off on its toes.
//  - Between the last lift-off and the first touchdown both feet are in the air: the body follows a ballistic hop
//    (height from the flight time, g = 9.8). While feet are planted the pelvis drops just enough for the legs to reach.
//  - An end spot that the body never reaches (a wall stops the dodge) is re-planned from where the body really is.
//  - When the dodge ends the IK fades out over SDG.rel s, so the hand-over to the plant lock / walk doesn't pop.
// The forward dodge keeps its Roll clip. SDG.on=0 restores the old slide / barrel roll.
const SDG={on:1,R:.5,reach:.985,swH:.15,g:9.8,hopMax:.16,minSw:.22,lat:[.09,.19],fa:.16,heel:.55,dk:10,carry:.06,rotIn:.1,splay:.25,air:.07,swP:.6,
 rel:.3,relFast:.12,relLift:.08,learn:1,stance:null,e:null,out:null,last:null};
// rotation blend (axis-angle of the difference), for the hand-over back to the pose
function slerp3(A,B,t){const D=r3m(r3t(A),B),c=cl((D[0]+D[4]+D[8]-1)/2,-1,1),a=Math.acos(c);if(a<1e-4)return t<.5?A:B;const s=2*Math.sin(a),k=[(D[7]-D[5])/s,(D[2]-D[6])/s,(D[3]-D[1])/s];return r3m(A,axisAng(k,a*t))}
const sdgS=u=>(u-.35*u*u)/.65;// share of the dodge distance covered at u (same curve as the velocity in the 'dodge' state)
const sdgActive=()=>!!(SDG.on&&P.st==='dodge'&&P.sdg);
const sdgFrame=()=>{const fw=[Math.sin(P.yaw),Math.cos(P.yaw)];return[fw,[fw[1],-fw[0]]]};// body forward and left (model +z, +x) in world xz
function sdgStart(){P.sdg=null;if(!SDG.on||P.dodgeKind==='fwd'||!PM||!SK.GP)return;const H=HB,T=P.dodgeT,D=P.dodgeSp*T*.65,d=[P.ddx,P.ddz],[fw,lf]=sdgFrame();
 // start spots where the ankles are drawn; a foot that is up in a stride (more than 3 cm) is already swinging
 const F=['left','right'].map(S=>{const f=H[S+'Foot'],w=mpt(PM,SK.GP[f]);return[w[0],w[2],Math.max(0,w[1]-hAt(w[0],w[2])-PLD.bones[f].r[1])]});
 const rel=F.map(f=>[f[0]-P.x,f[1]-P.z]),lat=rel.map(r=>r[0]*lf[0]+r[1]*lf[1]),fa=rel.map(r=>r[0]*fw[0]+r[1]*fw[1]);
 const sg=lat[0]>=lat[1]?1:-1;// left foot normally on the left; a crossed stride keeps its order
 // end stance: the combat stance's own foot spots, learned while Kael stood in it (so the dodge ends where the guard
 // stance wants the feet and nothing has to re-step); before that, the start spots with the lateral half-width kept in
 // [lat0, lat1] and the fore-aft offset within ±fa (a mid-stride start ends square)
 const st=SDG.learn&&SDG.stance;
 const off=[0,1].map(i=>{let l,f;if(st){l=st[i][0];f=st[i][1]}else{const s=i?-sg:sg;l=s*cl(Math.abs(lat[i]),SDG.lat[0],SDG.lat[1]);f=cl(fa[i],-SDG.fa,SDG.fa)}return[lf[0]*l+fw[0]*f,lf[1]*l+fw[1]*f]});
 const root=u=>[P.x+d[0]*D*sdgS(u),P.z+d[1]*D*sdgS(u)],far=(p,u)=>{const r=root(u);return Math.hypot(p[0]-r[0],p[1]-r[1])};
 const E=[0,1].map(i=>[P.x+d[0]*D+off[i][0],P.z+d[1]*D+off[i][1]]);
 // lift: the last moment the hip can still reach the planted foot (at most .45); land: the first moment it reaches the end spot
 const ft=[0,1].map(i=>{let lift=0;if(F[i][2]<SDG.air)for(let u=0;u<=.45;u+=.01){if(far(F[i],u)<=SDG.R)lift=u;else break}
  let land=.97;for(let u=lift+SDG.minSw;u<=.97;u+=.01)if(far(E[i],u)<=SDG.R){land=u;break}
  // (a foot already swinging carries on in the body's old direction of travel for a moment before it turns round:
  // the swing path bends through a control point ahead of it, instead of reversing on the spot)
  const h0=F[i][2]<SDG.air?0:F[i][2],c=h0?[P.vx*SDG.carry,P.vz*SDG.carry]:null;
  return{a:F[i],h0,c,lift,land,off:off[i],E:null}});
 // keep the two lift-offs at least 4 % apart, so one foot clearly pushes off last
 const last=ft[0].lift>=ft[1].lift?0:1;if(ft[last].lift-ft[1-last].lift<.04)ft[1-last].lift=Math.max(0,ft[last].lift-.04);
 const f0=Math.max(ft[0].lift,ft[1].lift),f1=Math.min(ft[0].land,ft[1].land),fl=Math.max(0,(f1-f0)*T);
 P.sdg={ft,D,d,T,push:last,f0,f1,hop:Math.min(SDG.hopMax,SDG.g*fl*fl/8),drop:0};SDG.last=null}
// world ankle target of foot i at dodge time u (ground + rest ankle height + swing lift), whether it is planted, and the
// heel-raise angle (the push-off foot pivots up onto its toes before it leaves, and unwinds that early in the swing)
function sdgFoot(e,i,u,ah){const f=e.ft[i],push=e.push===i&&f.lift>.05;
 if(u<=f.lift)return{p:[f.a[0],hAt(f.a[0],f.a[1])+ah,f.a[1]],pl:1,hl:push?SDG.heel*sst(f.lift-.12,f.lift,u):0,v:0};
 const pred=()=>{const r=e.D*(1-sdgS(u));return[P.x+e.d[0]*r+f.off[0],P.z+e.d[1]*r+f.off[1]]};
 if(u>=f.land){if(!f.E)f.E=pred();return{p:[f.E[0],hAt(f.E[0],f.E[1])+ah,f.E[1]],pl:1,hl:0,v:1}}
 // horizontal progress follows the body's progress over the swing, eased at both ends; the foot rises quickly
 // (a foot that skims the ground in its first frames reads as sliding)
 const v=(u-f.lift)/(f.land-f.lift),s0=sdgS(f.lift),pr=cl((sdgS(u)-s0)/Math.max(1e-3,sdgS(f.land)-s0),0,1),E=pred();let x,z;
 if(f.c){const s=lp(pr,pr*pr*(3-2*pr),pr),a=(1-s)*(1-s),b=2*s*(1-s),c=s*s;x=a*f.a[0]+b*(f.a[0]+f.c[0])+c*E[0];z=a*f.a[1]+b*(f.a[1]+f.c[1])+c*E[1]}
 else{const s=pr*pr*(3-2*pr);x=lp(f.a[0],E[0],s);z=lp(f.a[1],E[1],s)}
 return{p:[x,hAt(x,z)+ah+Math.max(SDG.swH*Math.pow(Math.sin(PI*v),SDG.swP),f.h0*(1-sst(0,.6,v))),z],pl:0,hl:push?SDG.heel*(1-sst(0,.35,v)):0,v}}
// pose layer for the 'dodge' state (poseTarget): guard held two-handed, knees bent, lean into the leap
function sdgPose(q){if(!sdgActive())return false;const e=P.sdg,u=Math.min(1,P.t/P.dodgeT),k=P.dodgeKind,s=k==='left'?1:k==='right'?-1:0;
 const air=e.f1>e.f0?sst(e.f0-.06,e.f0+.06,u)*(1-sst(e.f1-.06,e.f1+.08,u)):0;
 Object.assign(q,CBT_GUARD);// the combat stance's two-handed middle guard stays up through the leap
 q.LthX=q.RthX=-.35-.25*air;q.Lkn=q.Rkn=.7+.4*air;q.pel=.12;
 if(k==='back'){q.spX=.22+.1*air;q.chX=.08}// lean forward against the backward leap
 else{q.spZ=-.2*s*(1-.5*sst(.7,1,u));q.spX=.12;q.chY=-.15*s;q.hdY=.12*s}// lean into the leap, keep the eyes on the foe
 q.clipW=0;return true}
// combat stance foot spots (body frame [left, forward] per ankle), learned while Kael stands still in the guard
// (not while the lock-on side-step owns the feet: its closing steps aim at these spots, so learning from them fed back
// into its own homes and the stop after a cross-over took up to 1.8 s of re-steps chasing a drifting home; run 40)
function sdgLearn(){if(!SDG.learn||(typeof SST!=='undefined'&&SST.s)||P.st!=='move'||P.air||P.crouch||(P.spd||0)>.05||(P.cbt||0)<.95||FIK.w<.9)return;const H=HB,[fw,lf]=sdgFrame();
 const o=['left','right'].map(S=>{const w=mpt(PM,SK.GP[H[S+'Foot']]),x=w[0]-P.x,z=w[2]-P.z;return[x*lf[0]+z*lf[1],x*fw[0]+z*fw[1]]});
 if(Math.abs(o[0][0]-o[1][0])>.5||Math.hypot(...o[0])>.5||Math.hypot(...o[1])>.5)return;
 const S=SDG.stance;SDG.stance=S?S.map((a,i)=>[lp(a[0],o[i][0],.1),lp(a[1],o[i][1],.1)]):o}
// leg pass, after footIK (step() in 60-game.js): pins/swings the ankles to the planned world spots
function stepDodge(M,dt){const H=HB,B=PLD.bones,act=sdgActive();let e=P.sdg,L=SDG.last;
 if(!act){if(!L||!SDG.on){SDG.last=null;SDG.out=null;sdgLearn();return}
  if(P.st==='dodge'||P.air||P.st==='down'||P.st==='dead'||P.td){SDG.last=null;SDG.out=null;return}
  e=L.e;L.r+=dt||0;
  // walking/attacking straight out of the dodge: a quick blend; standing: each foot re-steps onto the stance's own
  // spot (lift, cross, set down; the farther foot first) instead of sliding there
  if(!L.fast&&(P.st!=='move'||(P.spd||0)>.3))L.fast=1;
  if(L.r>=(L.fast?SDG.relFast:SDG.rel)){SDG.last=null;SDG.out=null;return}}
 const u=act?Math.min(1,P.t/P.dodgeT):1,toM=p=>fikToModel(M,[p[0]-M[12],p[1]-M[13],p[2]-M[14]]),T=[],O=[];
 for(let i=0;i<2;i++){const f=H[(i?'right':'left')+'Foot'];let o;if(act)o=sdgFoot(e,i,u,B[f].r[1]);else{const p=L.T[i];o={p:[p[0],hAt(p[0],p[2])+B[f].r[1],p[2]],pl:1,hl:0,v:1}}O.push(o);T.push(toM(o.p))}
 // release weights: wr[i] = how much foot i still follows the dodge (1 = on its landing spot), lift for its re-step
 const wr=[1,1],lift=[0,0];let wb=1;
 if(!act){const R=L.fast?SDG.relFast:SDG.rel,r=L.r/R;wb=1-sst(0,1,r);
  if(L.fast)wr[0]=wr[1]=wb;
  else{if(!L.d){L.d=[0,1].map(i=>{const g=SK.GP[H[(i?'right':'left')+'Foot']];return Math.hypot(T[i][0]-g[0],T[i][2]-g[2])});L.ord=L.d[0]>=L.d[1]?[0,1]:[1,0]}
   L.ord.forEach((i,n)=>{const p=cl((r-n*.45)/.55,0,1);wr[i]=1-sst(0,1,p);lift[i]=L.d[i]>.03?Math.min(SDG.relLift,.02+.5*L.d[i])*Math.sin(PI*p):0})}}
 // hop (both feet off the ground) and the pelvis drop that lets the planted legs reach
 const v=e.f1>e.f0?cl((u-e.f0)/(e.f1-e.f0),0,1):0,hop=act&&e.f1>e.f0&&u>e.f0&&u<e.f1?4*e.hop*v*(1-v):0;
 let need=0;for(let i=0;i<2;i++){if(!O[i].pl)continue;const S=i?'right':'left',U=H[S+'UpperLeg'],Lo=H[S+'LowerLeg'],hp=SK.GP[U],len=vlen(vsub(SK.GP[Lo],hp))+vlen(vsub(SK.GP[H[S+'Foot']],SK.GP[Lo]));
  const r=len*SDG.reach,hx=Math.hypot(T[i][0]-hp[0],T[i][2]-hp[2]),dy=hp[1]+hop-T[i][1];need=Math.max(need,(hx<r?dy-Math.sqrt(r*r-hx*hx):dy)*wr[i])}
 e.drop=need>e.drop?need:e.drop+(need-e.drop)*(dt?Math.min(1,dt*SDG.dk):1);// (drops at once so the leg reaches, rises smoothly)
 SK.root=vadd(SK.root,[0,hop-Math.max(0,e.drop),0]);skUpdate();
 const out=[];
 for(let i=0;i<2;i++){const S=i?'right':'left',U=H[S+'UpperLeg'],Lo=H[S+'LowerLeg'],f=H[S+'Foot'],tt=H[S+'Toes'],Gf0=SK.GR[f].slice(),hip=SK.GP[U],kn=SK.GP[Lo],w=wr[i];
  if(w<=0&&!lift[i]){out.push({p:O[i].p,pl:O[i].pl});continue}
  // sole: level on the ground under it (tilted with the slope), toes pointed a little in the swing, heel raised on the push-off
  const n=fikToModel(M,fikNormal(O[i].p[0],O[i].p[2])),Rl=fromTo([0,1,0],n),hl=O[i].hl||0,G=r3m(Rl,rX(hl+(O[i].pl?0:.3*Math.sin(PI*O[i].v))));
  // (the sole turns to its planned orientation over the first SDG.rotIn s: a striding foot's pitch snapped the toes)
  const wf=act?w*sst(0,SDG.rotIn,P.t):w,Gb=wf<1?slerp3(Gf0,G,wf):G;let t=T[i];
  // a planted foot with its toes down (heel raise, or a stride's pitch still blending out) pivots about the toe joint:
  // the ankle moves so the toe stays where the level foot puts it, on the ground
  if(O[i].pl||hl>0){const tv=vsub(B[tt].r,B[f].r),d=vsub(r3v(Rl,tv),r3v(Gb,tv));if(d[1]>0||hl>0)t=vadd(t,d)}
  // a swinging foot the hip has outrun folds up behind it: raised until the leg reaches, pulled in only if raising isn't enough
  if(!O[i].pl){const len=vlen(vsub(kn,hip))+vlen(vsub(SK.GP[f],kn)),r=len*SDG.reach,hx=Math.hypot(t[0]-hip[0],t[2]-hip[2]);
   if(vlen(vsub(t,hip))>r){t=t.slice();if(hx<r*.97)t[1]=hip[1]-Math.sqrt(r*r-hx*hx);else{const k=r*.97/hx;t[0]=hip[0]+(t[0]-hip[0])*k;t[2]=hip[2]+(t[2]-hip[2])*k;t[1]=hip[1]-r*Math.sqrt(1-.97*.97)}}}
  if(w<1)t=vadd(vadd(SK.GP[f],vmul(vsub(t,SK.GP[f]),w)),[0,lift[i],0]);
  // knee pole: straight ahead of the body, splayed a little outwards (the FK knee of the blending pose made it jump at lift-off)
  // (eased in from footIK's pole, which follows the pose's knee, over the same SDG.rotIn s)
  const pf=[i?-SDG.splay:SDG.splay,0,1],pk=vnorm(vadd([0,0,.3],vmul(vsub(kn,vmul(vadd(hip,t),.5)),4))),pole=wf<1?vadd(vmul(pk,1-wf),vmul(pf,wf)):pf;
  limbIK(U,Lo,t,pole,1);skUpdate();
  SK.R[f]=r3m(r3t(SK.GR[Lo]),Gb);skUpdate();
  out.push({p:O[i].p,pl:O[i].pl})}
 SDG.out=out;if(act)SDG.last={e,r:0,T:O.map(o=>o.p)}}
