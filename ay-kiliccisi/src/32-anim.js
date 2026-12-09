// ===================== Keyframe animation clips for Kael =====================
// A clip is a set of keyed curves over the pose channels (POSE0 names). Keys are [u, value] with u in 0..1 of the
// clip; curves are cubic Hermite with Catmull-Rom tangents (smooth ease through keys, flat tangents at the ends
// of one-shot clips). Looping clips wrap. Locomotion is a phase-synced blend tree (idle / walk / run / sprint):
// all gait clips share the same foot-contact timing, so blending them never makes the feet disagree, and the
// phase comes from distance travelled (P.ph), so strides match ground speed. Blend weights are damped over time,
// which crossfades between gaits instead of snapping.
const CLIPS={};
function mkClip(name,o){const ch={};for(const n in o.ch){const k=o.ch[n].map(a=>[a[0],a[1]]).sort((a,b)=>a[0]-b[0]);ch[n]=k}
 return CLIPS[name]={name,dur:o.dur||1,loop:!!o.loop,ch}}
// sample one curve at u
function animCurve(k,u,loop){const n=k.length;if(n===1)return k[0][1];
 if(loop){u-=Math.floor(u)}else{if(u<=k[0][0])return k[0][1];if(u>=k[n-1][0])return k[n-1][1]}
 // key i, i+1 around u (with wrap for loops)
 let i=-1;for(let j=0;j<n;j++)if(k[j][0]<=u)i=j;
 const key=j=>{if(!loop)return k[cl(j,0,n-1)];const w=Math.floor(j/n),m=((j%n)+n)%n;return[k[m][0]+w,k[m][1]]};
 if(i<0){if(!loop)return k[0][1];i=-1}
 const a=key(i),b=key(i+1),h=b[0]-a[0];if(h<=1e-6)return b[1];
 const tan=j=>{if(!loop&&(j<=0||j>=n-1))return 0;const p=key(j-1),q=key(j+1);return(q[1]-p[1])/Math.max(1e-6,q[0]-p[0])};
 const t=(u-a[0])/h,t2=t*t,t3=t2*t,ma=tan(i)*h,mb=tan(i+1)*h;
 return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*ma+(-2*t3+3*t2)*b[1]+(t3-t2)*mb}
function animSample(c,u,n){const k=c.ch[n];return k?animCurve(k,u,c.loop):undefined}
// weighted blend of several [clip,u,w] into q (channels a clip does not key keep q's current value for that clip)
function animBlend(q,list){let W=0;for(const l of list)W+=l[2];if(W<=1e-6)return q;const names=new Set();for(const l of list)if(l[2]>0)for(const n in l[0].ch)names.add(n);
 for(const n of names){let v=0;for(const[c,u,w]of list){if(w<=0)continue;const s=animSample(c,u,n);v+=w*(s===undefined?q[n]:s)}q[n]=v/W}return q}
// ---------------------------------------------------------------- locomotion
// Gait legs are authored as a FOOT PATH, not as joint angles: during stance the ankle slides backwards under the
// hip in a straight line at exactly body speed (cycle length C metres per full cycle), during swing it lifts and
// travels forward. A planar two-bone IK turns the path into thigh/knee keys once the skeleton is known (first use),
// so the planted foot does not slide on the ground. Everything else (arms, torso, pelvis, ankle roll) is keyed by hand.
// u=0: left heel strike, right leg is the same half a cycle later. Thigh: negative = forward. Ankle (ft): negative = toes up.
const GAITS={};
function mkGait(name,g,rest){GAITS[name]=g;const c=mkClip(name,{loop:1,ch:rest});c.gait=g;c.cycle=g.C;
 const sh=k=>k.map(([u,v])=>[(u+.5)%1,v]).sort((x,y)=>x[0]-y[0]);c.ch.LftX=g.ft;c.ch.RftX=sh(g.ft);return c}
function gaitBuild(c){if(c.built||!SK.L1)return;const g=c.gait,L1=SK.L1,L2=SK.L2,L=L1+L2,N=24,Z=g.C*g.sf/2;
 const pel=c.ch.pel?animCurve(c.ch.pel,0,true):0;
 // ankle height in stance: heel rocker just after contact, heel rise before toe-off (shortens the reach at both ends)
 const ank=u=>{u-=Math.floor(u);return u<g.sf?.025*(1-sst(0,.12,u/g.sf))+g.rise*sst(.55,1,u/g.sf):0};
 const foot=u=>{u-=Math.floor(u);if(u<g.sf){return[Z-2*Z*u/g.sf,ank(u),1]}const s=(u-g.sf)/(1-g.sf),sp=Math.pow(s,g.pk);
  return[-Z+2*Z*(1-Math.cos(PI*s))/2,g.lift*Math.pow(Math.sin(PI*sp),1.2)+g.rise*(1-sst(0,.3,s)),0]};
 // hip height: the gait's own bob, capped so every planted leg can reach its foot with the knee slightly bent
 const kL=L*g.k,H=u=>{let h=L*g.h-g.bob*Math.cos(4*PI*(u-g.sf/2));for(const v of[u,u+.5]){const f=foot(v);if(f[2])h=Math.min(h,f[1]+Math.sqrt(Math.max(0,kL*kL-f[0]*f[0])))}return h};
 const ik=(z,d)=>{const D=Math.min(Math.hypot(z,d),L-.002),phi=Math.atan2(z,d),al=Math.acos(cl((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),
  kn=PI-Math.acos(cl((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1));return[-(phi+al)-pel,kn]};
 const th=[],kn=[],hy=[];for(let i=0;i<N;i++){const u=i/N,fl=foot(u),fr=foot(u+.5),h=H(u),a=ik(fl[0],h-fl[1]),b=ik(fr[0],h-fr[1]);
  th.push([u,a[0]]);kn.push([u,a[1]]);
  // applyPose stands the straighter leg's ankle on the ground (root = maxe-L); hipY moves the hips to the wanted height H instead
  const e=(t,k)=>L1*Math.cos(pel+t)+L2*Math.cos(pel+t+k);hy.push([u,h-Math.max(e(a[0],a[1]),e(b[0],b[1]))])}
 const sh=k=>k.map(([u,v])=>[(u+.5)%1,v]).sort((x,y)=>x[0]-y[0]);
 c.ch.LthX=th;c.ch.Lkn=kn;c.ch.RthX=sh(th);c.ch.Rkn=sh(kn);c.ch.hipY=hy;c.built=1}
mkGait('walk',{C:1.35,sf:.62,h:.99,k:.985,rise:.06,bob:0,lift:.11,pk:.8,ft:[[0,-.22],[.1,.02],[.3,0],[.5,.1],[.62,.38],[.72,.1],[.85,-.08],[.95,-.18]]},{
  // arms swing against the legs and trail them slightly; the sword arm swings less
  LaX:[[.05,.32],[.55,-.18]],Lel:[[.05,.28],[.55,.5]],RaX:[[.05,-.46],[.55,-.16]],Rel:[[.05,.62],[.55,.5]],
  pelY:[[0,.09],[.5,-.09]],chY:[[0,-.12],[.5,.12]],spY:[[0,-.03],[.5,.03]],
  pelZ:[[.12,-.045],[.62,.045]],spZ:[[.12,.03],[.62,-.03]],
  spX:[[0,.05],[.25,.06],[.5,.05],[.75,.06]],hdX:[[.1,.03],[.35,-.01],[.6,.03],[.85,-.01]],pel:[[0,.03]]});
mkGait('run',{C:2.0,sf:.36,h:.955,k:.975,rise:.07,bob:.03,lift:.3,pk:.7,ft:[[0,-.12],[.15,.05],[.33,.48],[.45,.3],[.62,-.05],[.85,-.2],[.95,-.15]]},{
  LaX:[[.04,.62],[.54,-.5]],Lel:[[.04,.55],[.54,1.25]],RaX:[[.04,-.72],[.54,.02]],Rel:[[.04,.95],[.54,.6]],
  pelY:[[0,.14],[.5,-.14]],chY:[[0,-.2],[.5,.2]],spY:[[0,-.06],[.5,.06]],pelZ:[[.1,-.05],[.6,.05]],
  spX:[[.12,.13],[.37,.08],[.62,.13],[.87,.08]],pel:[[0,.08]],hdX:[[.12,.06],[.37,-.02],[.62,.06],[.87,-.02]]});
// sprint: longer stride, shorter ground contact, deeper lean, pumping arms
mkGait('sprint',{C:2.6,sf:.31,h:.95,k:.975,rise:.08,bob:.035,lift:.42,pk:.65,ft:[[0,-.05],[.12,.08],[.29,.55],[.42,.35],[.6,0],[.85,-.2],[.95,-.1]]},{
  LaX:[[.04,.84],[.54,-.68]],Lel:[[0,1.15]],RaX:[[.04,-.92],[.54,-.03]],Rel:[[0,.95]],
  pelY:[[0,.16],[.5,-.16]],chY:[[0,-.22],[.5,.22]],spY:[[0,-.06],[.5,.06]],pelZ:[[.1,-.05],[.6,.05]],
  spX:[[.12,.27],[.37,.2],[.62,.27],[.87,.2]],pel:[[0,.14]],hdX:[[.12,-.04],[.37,-.12],[.62,-.04],[.87,-.12]]});
// idle: breathing, a slow weight shift from foot to foot, a glance around, the sword hand settling
mkClip('idle',{loop:1,dur:6,ch:{
 chX:[[0,0],[.083,.03],[.25,0],[.333,.03],[.5,0],[.583,.03],[.75,0],[.833,.03]],
 LaZ:[[0,1.22],[.083,1.25],[.25,1.22],[.333,1.25],[.5,1.22],[.583,1.25],[.75,1.22],[.833,1.25]],
 RaZ:[[0,1.12],[.083,1.15],[.25,1.12],[.333,1.15],[.5,1.12],[.583,1.15],[.75,1.12],[.833,1.15]],
 pelZ:[[.1,.035],[.4,.035],[.6,-.03],[.9,-.03]],spZ:[[.1,-.03],[.4,-.03],[.6,.025],[.9,.025]],
 LthZ:[[.1,.01],[.4,.01],[.6,.07],[.9,.07]],RthZ:[[.1,-.075],[.4,-.075],[.6,-.01],[.9,-.01]],
 Lkn:[[.1,.02],[.4,.02],[.6,.14],[.9,.14]],Rkn:[[.1,.14],[.4,.14],[.6,.02],[.9,.02]],
 hdY:[[0,0],[.2,0],[.3,.42],[.42,.38],[.52,-.08],[.7,-.08],[.8,0]],hdX:[[0,0],[.3,-.06],[.45,.04],[.6,0]],
 RaX:[[0,-.3],[.5,-.36]],Rel:[[0,.55],[.5,.6]],hipY:[[0,-.006],[.5,-.01]]}});
// blend tree state: damped weights (crossfade between gaits)
const LOCO={w:{idle:1,walk:0,run:0,sprint:0},cycle:0};
function locoPose(q,mv,sprint,ph,t,dt){const tw={idle:0,walk:0,run:0,sprint:0};
 if(mv<.06)tw.idle=1;else if(sprint)tw.sprint=1;else{const r=sst(.45,.85,mv);tw.walk=1-r;tw.run=r;tw.idle=1-sst(.02,.12,mv)}
 const k=1-Math.exp(-(dt||0)*9);let W=0;for(const n in tw){LOCO.w[n]+=(tw[n]-LOCO.w[n])*k;if(LOCO.w[n]<1e-3)LOCO.w[n]=0;W+=LOCO.w[n]}if(W<1e-6){LOCO.w.idle=1}
 let cyc=0,cw=0;for(const n of['walk','run','sprint']){gaitBuild(CLIPS[n]);if(LOCO.w[n]>0){cyc+=LOCO.w[n]*CLIPS[n].cycle;cw+=LOCO.w[n]}}LOCO.cycle=cw>0?cyc/cw:CLIPS.walk.cycle;
 const u=ph/(2*PI)+.25,list=[];// +.25: keeps the old sine timing (left leg forward at sin(ph)=1)
 for(const n of['walk','run','sprint'])if(LOCO.w[n]>0)list.push([CLIPS[n],u,LOCO.w[n]]);
 if(LOCO.w.idle>0)list.push([CLIPS.idle,t/CLIPS.idle.dur,LOCO.w.idle]);
 return animBlend(q,list)}
// ---------------------------------------------------------------- light combo swings (u = P.t/attack time)
// anticipation (coil) -> strike (same window as before: u .3–.58) -> follow-through overshoot -> recovery into the next swing
const ATK_BASE={spX:[[0,.14]],Lel:[[0,.85]],LaX:[[0,.45]],LaZ:[[0,1.0]]};
mkClip('atk0',{ch:Object.assign({},ATK_BASE,{RaZ:[[0,.2]],RaX:[[0,-.1],[.58,-.04],[1,-.1]],
 RaY:[[0,-.55],[.28,-.82],[.38,-.35],[.5,1.35],[.58,2.15],[.7,2.38],[1,2.15]],Rel:[[0,.45],[.3,.5],[.5,.12],[.58,.08],[1,.2]],
 chY:[[0,-.4],[.3,-.6],[.58,.65],[.72,.78],[1,.6]],spY:[[0,-.15],[.3,-.24],[.58,.25],[.72,.3],[1,.22]],pelY:[[0,-.04],[.3,-.12],[.6,.14],[1,.08]],
 LthX:[[0,-.42],[.3,-.45],[.55,-.58],[1,-.5]],Lkn:[[0,.5],[.55,.68],[1,.55]],RthX:[[0,.3],[.55,.4],[1,.35]],Rkn:[[0,.22],[.55,.3],[1,.25]],
 hipY:[[0,0],[.3,.005],[.6,-.035],[1,-.015]],LftX:[[0,0],[.55,-.08],[1,0]],RftX:[[0,.1],[.55,.25],[1,.12]]})});
mkClip('atk1',{ch:Object.assign({},ATK_BASE,{RaZ:[[0,.45]],RaX:[[0,0]],
 RaY:[[0,2.15],[.28,2.38],[.38,1.9],[.5,.3],[.58,-.55],[.7,-.82],[1,-.55]],Rel:[[0,.25],[.3,.32],[.58,.08],[1,.2]],
 chY:[[0,.5],[.3,.66],[.58,-.55],[.72,-.68],[1,-.5]],spY:[[0,.2],[.3,.28],[.58,-.2],[.72,-.26],[1,-.18]],pelY:[[0,.08],[.3,.14],[.6,-.12],[1,-.06]],
 RthX:[[0,-.42],[.55,-.58],[1,-.5]],Rkn:[[0,.5],[.55,.68],[1,.55]],LthX:[[0,.3],[.55,.4],[1,.35]],Lkn:[[0,.22],[.55,.3],[1,.25]],
 hipY:[[0,0],[.3,.005],[.6,-.035],[1,-.015]],RftX:[[0,0],[.55,-.08],[1,0]],LftX:[[0,.1],[.55,.25],[1,.12]]})});
mkClip('atk2',{ch:Object.assign({},ATK_BASE,{RaZ:[[0,-1.25],[.3,-1.32],[1,-1.3]],RaY:[[0,.25]],
 RaX:[[0,-.55],[.3,-.95],[.4,-.6],[.5,.9],[.58,1.8],[.68,2.0],[1,1.7]],Rel:[[0,.6],[.3,.7],[.58,.05],[1,.15]],RwX:[[0,-.3],[.3,-.45],[.58,.3],[.7,.4],[1,.25]],
 chX:[[0,-.15],[.3,-.28],[.58,.5],[.7,.58],[1,.42]],spX:[[0,-.02],[.3,-.1],[.58,.3],[.7,.36],[1,.26]],
 LthX:[[0,-.55],[.58,-.68],[1,-.62]],Lkn:[[0,.6],[.58,.8],[1,.7]],RthX:[[0,.3]],Rkn:[[0,.3]],pel:[[0,.02],[.6,.12],[1,.08]],
 hipY:[[0,0],[.3,.01],[.6,-.06],[1,-.03]],RftX:[[0,.15],[.6,.3],[1,.2]]})});
// heavy two-handed blow: long coil above the shoulder, a hold at the top, the smash, and the blade dragging the body after it
mkClip('heavy',{ch:{RaY:[[0,.25]],
 RaZ:[[0,-1.3],[.3,-1.65],[.55,-.7],[1,-.75]],RaX:[[0,-.85],[.25,-1.15],[.32,-1.12],[.45,.6],[.55,1.7],[.66,1.9],[1,1.65]],Rel:[[0,.7],[.32,.78],[.55,.05],[1,.1]],
 RwX:[[0,-.45],[.32,-.62],[.55,.4],[.66,.5],[1,.35]],chX:[[0,-.2],[.32,-.34],[.55,.55],[.66,.62],[1,.5]],spX:[[0,-.1],[.32,-.17],[.55,.35],[.66,.4],[1,.32]],
 pel:[[0,.08],[.32,.06],[.55,.25],[1,.22]],LthX:[[0,-.5],[.32,-.58],[.55,-.9],[1,-.85]],Lkn:[[0,.65],[.32,.72],[.55,1.0],[1,.95]],
 RthX:[[0,.35],[.55,.42],[1,.4]],Rkn:[[0,.35],[.55,.4],[1,.4]],hipY:[[0,0],[.32,.01],[.55,-.08],[.66,-.1],[1,-.08]],RftX:[[0,.12],[.55,.35],[1,.3]],
 hdX:[[0,-.08],[.32,-.12],[.55,.1],[1,.05]]}});
// ---------------------------------------------------------------- stride check
// Pose the skeleton through a gait clip and measure how far the planted foot sweeps backwards per unit of phase;
// it must equal the clip's cycle length or the foot would slide (used by test/s-anim.js; restores nothing, the
// next applyPose overwrites the skeleton).
function locoCycle(c){gaitBuild(c);const N=80,F=[];let sweep=0,du=0;
 for(let i=0;i<=N;i++){const q=Object.assign({},POSE0);animBlend(q,[[c,i/N,1]]);applyPose(q);const l=SK.GP[HB.leftFoot],r=SK.GP[HB.rightFoot];F.push([l[1]+SK.root[1],l[2],r[1]+SK.root[1],r[2]])}
 let lo=9;for(const f of F)lo=Math.min(lo,f[0],f[2]);// a foot counts as planted within 6 mm of the lowest point
 for(let i=1;i<=N;i++){const a=F[i-1],b=F[i];if(b[0]<lo+.006&&a[0]<lo+.006){sweep+=a[1]-b[1];du+=1/N}if(b[2]<lo+.006&&a[2]<lo+.006){sweep+=a[3]-b[3];du+=1/N}}
 return du>0?sweep/du:0}// metres of foot sweep per unit phase = cycle length
