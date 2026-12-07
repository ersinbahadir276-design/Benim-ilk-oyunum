// ===================== keyframed hero clips: anticipation → strike → follow-through → recovery =====================
// Before this, every sword swing was a single lerp between two poses (instant start, dead stop). Real swings are
// led by the hips, the shoulders follow, the arm whips last and the blade keeps travelling after contact;
// the weight moves onto the front foot and the head stays on the target. Clips are lists of [u, pose] keys
// (u = 0..1 of the move's own duration); missing joints carry over from the previous key, and keys are joined
// with a non-uniform Catmull-Rom spline so velocity is continuous through each key (no robotic stops).
// The hit frame of the game logic is fixed (light u=.36, heavy u=.5), so every clip puts its contact key there.
const CLIP={};
function defClip(name,keys,opt){const f=new Set();keys.forEach(k=>Object.keys(k[1]).forEach(n=>f.add(n)));
 const ks=[];let prev={};for(const[u,o]of keys){prev=Object.assign({},prev,o);ks.push([u,prev])}
 // a joint first named in a later key holds that value before it
 for(const n of f){const first=ks.find(k=>k[1][n]!==undefined)[1][n];for(const k of ks){if(k[1][n]===undefined)k[1][n]=first;else break}}
 CLIP[name]=Object.assign({keys:ks,f:[...f],hit:.36},opt||{});return CLIP[name]}
// Hermite through key values with Catmull-Rom tangents scaled for uneven key spacing
function sampleClip(name,u,q){const C=CLIP[name];if(!C)return q;const K=C.keys,n=K.length;u=cl(u,0,1);
 let i=0;while(i<n-2&&u>K[i+1][0])i++;const k0=K[Math.max(0,i-1)],k1=K[i],k2=K[Math.min(n-1,i+1)],k3=K[Math.min(n-1,i+2)];
 const u1=k1[0],u2=k2[0],h=Math.max(1e-4,u2-u1),t=cl((u-u1)/h,0,1),t2=t*t,t3=t2*t;
 const h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2;
 for(const j of C.f){const p1=k1[1][j],p2=k2[1][j];
  const m1=k0===k1?(p2-p1):(p2-k0[1][j])/Math.max(1e-4,u2-k0[0])*h,m2=k3===k2?(p2-p1):(k3[1][j]-p1)/Math.max(1e-4,k3[0]-u1)*h;
  q[j]=h00*p1+h10*m1+h01*p2+h11*m2}
 return q}
// the head counter-rotates against the torso twist so the eyes stay on the target
function stabiliseHead(q,k){q.hdY=(q.hdY||0)-((q.pelY||0)+(q.spY||0)+(q.chY||0))*k}

// ---------- light attacks: stone/water — forehand cut, backhand return, two-handed overhead finisher
const LEGS_L=(a)=>({LthX:-.55*a,Lkn:.6*a,RthX:.35*a,Rkn:.28*a}),LEGS_R=(a)=>({RthX:-.55*a,Rkn:.6*a,LthX:.35*a,Lkn:.28*a});
defClip('cutA',[
 [0,{RaZ:.35,RaX:-.15,RaY:-.3,Rel:.6,RwZ:0,chY:-.2,spY:-.1,pelY:-.05,spX:.1,pel:.05,hipY:-.01,LaZ:1.0,LaX:.3,Lel:.8,...LEGS_L(.4)}],
 [.2,{RaY:-1.05,Rel:.55,RwZ:-.25,chY:-.7,spY:-.28,pelY:-.2,spX:.08,pel:.1,hipY:-.04,LaX:.15,...LEGS_L(.75)}],   // coil: hips and chest wound back
 [.3,{RaY:-.2,Rel:.3,chY:-.25,spY:-.05,pelY:.12,hipY:-.06,...LEGS_L(1)}],                                     // hips fire first
 [.36,{RaY:.9,Rel:.1,RwZ:.15,chY:.35,spY:.18,pelY:.22,spX:.2,pel:.16,hipY:-.07,LaX:.55}],                    // contact
 [.5,{RaY:2.25,Rel:.08,RwZ:.3,chY:.72,spY:.3,pelY:.28,spX:.22,hipY:-.06,LaX:.75,Lel:.95}],                     // blade keeps going
 [.72,{RaY:2.05,Rel:.25,chY:.6,spY:.24,pelY:.22,hipY:-.04}],
 [1,{RaY:1.5,Rel:.42,RwZ:.1,chY:.38,spY:.14,pelY:.12,spX:.15,pel:.1,hipY:-.03,LaX:.45,Lel:.85,...LEGS_L(.6)}]]);
defClip('cutB',[
 [0,{RaZ:.45,RaX:0,RaY:1.6,Rel:.4,RwZ:.1,chY:.45,spY:.18,pelY:.12,spX:.15,pel:.08,hipY:-.03,LaZ:1.0,LaX:.4,Lel:.85,...LEGS_R(.4)}],
 [.2,{RaY:2.3,Rel:.35,RwZ:.3,chY:.8,spY:.3,pelY:.26,hipY:-.04,LaX:.7,...LEGS_R(.8)}],
 [.3,{RaY:1.5,Rel:.22,chY:.3,spY:.08,pelY:-.05,hipY:-.06,...LEGS_R(1)}],
 [.36,{RaY:.4,Rel:.1,RwZ:-.05,chY:-.25,spY:-.12,pelY:-.2,spX:.2,pel:.15,hipY:-.07,LaX:.25}],
 [.5,{RaY:-.65,Rel:.1,RwZ:-.2,chY:-.62,spY:-.24,pelY:-.27,hipY:-.06,LaX:.1}],
 [.75,{RaY:-.5,Rel:.25,chY:-.5,spY:-.2,pelY:-.2,hipY:-.04}],
 [1,{RaY:-.2,Rel:.45,RwZ:0,chY:-.3,spY:-.1,pelY:-.1,spX:.14,pel:.08,hipY:-.02,LaX:.4,...LEGS_R(.5)}]]);
defClip('overhead',[
 [0,{two:.4,RaZ:-.6,RaY:.25,RaX:-.4,Rel:.7,RwX:-.2,chX:0,spX:.05,pel:.05,pelY:0,hipY:0,...LEGS_L(.5)}],
 [.24,{two:1,RaZ:-1.45,RaX:-1.05,Rel:.75,RwX:-.6,chX:-.28,spX:-.12,pel:0,hipY:.02,...LEGS_L(.65)}],         // raised, chest open, up on the toes
 [.36,{RaZ:-1.15,RaX:.7,Rel:.2,RwX:.1,chX:.3,spX:.25,pel:.18,hipY:-.08,...LEGS_L(1.25)}],                      // drop the weight into it
 [.5,{RaZ:-1.0,RaX:1.75,Rel:.05,RwX:.4,chX:.5,spX:.36,pel:.28,hipY:-.15}],
 [.78,{RaX:1.7,Rel:.1,chX:.45,spX:.32,pel:.26,hipY:-.14}],                                                         // hold the finish
 [1,{two:.6,RaZ:-.6,RaX:1.1,Rel:.3,RwX:.2,chX:.25,spX:.22,pel:.16,hipY:-.08,...LEGS_L(.9)}]]);
// ---------- wind: rising diagonal, flat return, and a true thrust (saplama) for the lunge
defClip('rise',[
 [0,{RaZ:.9,RaX:.2,RaY:-.4,Rel:.5,RwZ:-.2,chY:-.25,chX:.05,spY:-.1,pelY:-.06,spX:.18,pel:.12,hipY:-.04,LaZ:1.05,LaX:.35,Lel:.8,...LEGS_R(.6)}],
 [.22,{RaZ:1.1,RaX:.45,RaY:-.9,Rel:.4,chY:-.6,spY:-.25,pelY:-.18,spX:.25,pel:.18,hipY:-.08,...LEGS_R(1)}],   // low and coiled
 [.36,{RaZ:.2,RaX:-.6,RaY:.6,Rel:.1,RwZ:.2,chY:.2,chX:-.15,spY:.12,pelY:.15,spX:.1,pel:.1,hipY:-.04}],
 [.52,{RaZ:-.55,RaX:-1.1,RaY:1.7,Rel:.1,RwZ:.35,chY:.55,chX:-.25,spY:.25,pelY:.22,spX:.02,pel:.04,hipY:0}],    // ends high
 [1,{RaZ:.1,RaX:-.6,RaY:1.3,Rel:.4,RwZ:.1,chY:.3,chX:-.05,spY:.12,pelY:.1,spX:.12,pel:.08,hipY:-.02,...LEGS_R(.5)}]]);
defClip('thrust',[
 [0,{RaZ:1.2,RaX:-.4,RaY:.1,Rel:.9,RwX:-.1,RwY:-.9,RwZ:.2,chY:-.2,spY:-.08,pelY:-.1,spX:.15,pel:.1,hipY:-.03,LaZ:.9,LaX:.2,Lel:.9,...LEGS_L(.5)}],
 [.22,{RaZ:1.32,RaX:-.07,RaY:-.14,Rel:1.22,RwX:.31,RwY:-.97,RwZ:.48,chY:-.55,spY:-.22,pelY:-.28,spX:.2,pel:.16,hipY:-.08,LaX:-.4,Lel:1.2,...LEGS_L(.9)}], // cocked at the hip
 [.36,{RaZ:.96,RaX:-1.4,RaY:.28,Rel:.3,RwX:-.68,RwY:-1.42,RwZ:.61,chX:-.1,chY:.12,spY:.08,pelY:.12,spX:.25,pel:.2,hipY:-.14,LaX:.9,Lel:.3,LthX:-1.0,Lkn:1.0,RthX:.6,Rkn:.12}], // full extension at chest height, long front leg
 [.55,{RaX:-1.45,Rel:.22,chY:.16,spX:.28,pel:.22,hipY:-.16}],
 [.8,{RaX:-1.3,Rel:.4,spX:.24,pel:.18,hipY:-.11}],
 [1,{RaZ:1.15,RaX:-.6,RaY:.2,Rel:.6,RwX:-.2,RwY:-.6,RwZ:0,chY:0,spY:0,pelY:0,spX:.18,pel:.12,hipY:-.05,LaX:.3,Lel:.8,...LEGS_L(.6)}]]);
// ---------- moon: big two-handed sweep and a falling cleave (slow, heavy, the whole body turns)
defClip('sweep',[
 [0,{two:.6,RaZ:.3,RaX:-.1,RaY:-.5,Rel:.5,chY:-.35,spY:-.15,pelY:-.12,spX:.1,pel:.08,hipY:-.03,...LEGS_L(.5)}],
 [.26,{two:1,RaY:-1.25,Rel:.45,chY:-.85,spY:-.35,pelY:-.3,spX:.15,pel:.14,hipY:-.08,...LEGS_L(.9)}],
 [.36,{RaY:.5,Rel:.12,chY:.15,spY:.1,pelY:.15,spX:.25,pel:.2,hipY:-.12,...LEGS_L(1.15)}],
 [.55,{RaY:2.2,Rel:.06,chY:.85,spY:.35,pelY:.35,spX:.25,pel:.2,hipY:-.12}],
 [.8,{RaY:2.0,Rel:.2,chY:.7,spY:.3,pelY:.3,hipY:-.08}],
 [1,{two:.7,RaY:1.3,Rel:.4,chY:.35,spY:.15,pelY:.15,spX:.15,pel:.1,hipY:-.04,...LEGS_L(.6)}]]);
defClip('cleave',[
 [0,{two:.7,RaZ:-.7,RaY:.25,RaX:-.5,Rel:.7,RwX:-.3,chX:0,spX:.05,pel:.05,hipY:0,...LEGS_R(.5)}],
 [.26,{two:1,RaZ:-1.6,RaX:-1.2,Rel:.75,RwX:-.7,chX:-.35,spX:-.18,pel:-.02,hipY:.03,...LEGS_R(.6)}],
 [.36,{RaZ:-1.2,RaX:.6,Rel:.2,RwX:.1,chX:.35,spX:.3,pel:.22,hipY:-.1,...LEGS_R(1.3)}],
 [.52,{RaZ:-1.0,RaX:1.8,Rel:.05,RwX:.45,chX:.55,spX:.42,pel:.32,hipY:-.2}],
 [.85,{RaX:1.75,Rel:.08,chX:.5,spX:.4,pel:.3,hipY:-.19}],
 [1,{two:.6,RaZ:-.6,RaX:1.0,Rel:.3,RwX:.2,chX:.25,spX:.22,pel:.16,hipY:-.08,...LEGS_R(.9)}]]);
// ---------- heavy (after the charge): contact at u=.5
defClip('heavy',[
 [0,{two:1,RaZ:-1.6,RaY:.25,RaX:-1.15,Rel:.75,RwX:-.6,chX:-.3,spX:-.15,pel:.1,hipY:-.02,LthX:-.55,Lkn:.7,RthX:.35,Rkn:.35}],
 [.3,{RaZ:-1.7,RaX:-1.3,Rel:.8,RwX:-.75,chX:-.38,spX:-.2,pel:.06,hipY:.02}],                          // last lift before the drop
 [.5,{RaZ:-1.0,RaX:.9,Rel:.15,RwX:.15,chX:.4,spX:.3,pel:.24,hipY:-.12,LthX:-1.0,Lkn:1.05,RthX:.45,Rkn:.3}],
 [.62,{RaZ:-.8,RaX:1.75,Rel:.05,RwX:.42,chX:.58,spX:.4,pel:.3,hipY:-.18}],
 [.85,{RaX:1.7,Rel:.08,chX:.52,spX:.38,pel:.28,hipY:-.17}],
 [1,{RaZ:-.6,RaX:1.2,Rel:.3,RwX:.2,chX:.3,spX:.25,pel:.18,hipY:-.1,LthX:-.8,Lkn:.85}]],{hit:.5});
// stance pose index -> clip (pose ids stay as in STANCES so the move list is unchanged)
const STANCE_CLIPS={stone:['cutA','cutB','overhead'],wind:['rise','cutA','thrust'],moon:['sweep','cleave'],water:['cutA','cutB','cutA','overhead']};
function attackClip(){const k=SYS.stance&&STANCE_CLIPS[SYS.stance]?SYS.stance:'stone',L=STANCE_CLIPS[k];return L[Math.min(P.combo||0,L.length-1)]}

// ---------- locomotion layer: lean into turns and acceleration, idle breathing, guard stance when locked on
const LOCO={yaw:0,spd:0,turn:0,acc:0};
function locoLayer(q,mv){const dt=Math.max(1e-3,GT.dt||1/60),dy=angd(P.yaw,LOCO.yaw)/dt,da=(P.spd-LOCO.spd)/dt;LOCO.yaw=P.yaw;LOCO.spd=P.spd;
 LOCO.turn=lp(LOCO.turn,cl(dy,-6,6),Math.min(1,dt*6));LOCO.acc=lp(LOCO.acc,cl(da,-20,20),Math.min(1,dt*5));
 q.spZ=(q.spZ||0)-LOCO.turn*.035*mv;q.pelZ=(q.pelZ||0)-LOCO.turn*.02*mv; // bank into the curve
 q.spX+=cl(LOCO.acc*.012,-.12,.15);q.hdX-=cl(LOCO.acc*.006,-.06,.08)}  // lean forward to speed up, back to brake
function strideLayer(q,s,c,mv,sprint){const a=sprint?1:.6;q.pelY=(q.pelY||0)+s*.14*a*mv;q.pelZ=(q.pelZ||0)+c*.05*a*mv;q.chY-=s*.1*a*mv;q.hdY-=s*.06*a*mv}
function idleLayer(q,t){const b=Math.sin(t*1.7);q.chX+=b*.018;q.spX+=b*.008;q.hipY+=b*.004;q.LaZ-=b*.02;q.RaZ-=b*.015;q.pelZ=(q.pelZ||0)+Math.sin(t*.37)*.025;q.LthZ+=Math.sin(t*.37)*.02;q.RthZ+=Math.sin(t*.37)*.02}
function guardLayer(q){q.two=.85;q.RaZ=.75;q.RaX=-.75;q.RaY=-.25;q.Rel=1.25;q.RwX=-.2;q.RwZ=.25;q.spX+=.1;q.pel+=.08;q.hipY-=.04;q.LthX+=-.25;q.Lkn+=.35;q.RthX+=.18;q.Rkn+=.25;q.pelY=(q.pelY||0)-.12;q.chY+=.12}
