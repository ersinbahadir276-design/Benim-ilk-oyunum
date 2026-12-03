// ---------- directional hit reactions (additive spring layer on top of any pose)
// A hit kicks a small spring in the victim's own frame: the upper body snaps along the push direction (struck from the
// front → leans back, from behind → pitches forward, from a side → bends away and twists toward the blow), the head whips
// a beat later on a slower spring, the arms fly out and the knees give a little. The spring rings once and settles in
// ~0.4 s, so a flurry of hits from different sides stacks naturally and big foes can flinch without leaving their attack.
// HITR.on=0 turns the layer off (the old fixed lean-back flinch stays as the base pose).
const HITR={on:1,k:170,c:13,hk:80,hc:8,v:7.5,sr:-1};
// o: actor (gets o.hr), dx,dz: world push direction (from the attacker toward the victim), mag: ~0.3 block … 1.6 heavy
function hitKick(o,dx,dz,mag,yaw){if(!HITR.on||!o||!(mag>0))return;const L=Math.hypot(dx,dz);if(L<1e-6)return;dx/=L;dz/=L;
 if(yaw===undefined)yaw=o.yaw||0;const sy=Math.sin(yaw),cy=Math.cos(yaw);
 const f=dx*sy+dz*cy,s=dx*cy-dz*sy,h=o.hr||(o.hr={f:0,s:0,w:0,vf:0,vs:0,vw:0,hf:0,hs:0,vhf:0,vhs:0,t:9});
 const v=HITR.v*Math.min(mag,2);h.vf+=f*v;h.vs+=s*v;h.vw+=-s*v*.45*(1-Math.abs(f)*.5);h.vhf+=f*v*.8;h.vhs+=s*v*.8;h.t=0}
function hitStep(o,dt){const h=o&&o.hr;if(!h||h.t>2)return;h.t+=dt;const n=Math.max(1,Math.ceil(dt/.008)),e=Math.min(dt,.1)/n,K=HITR.k,C=HITR.c,HK=HITR.hk,HC=HITR.hc;
 for(let i=0;i<n;i++){h.vf+=(-K*h.f-C*h.vf)*e;h.vs+=(-K*h.s-C*h.vs)*e;h.vw+=(-K*h.w-C*h.vw)*e;h.vhf+=(-HK*h.hf-HC*h.vhf)*e;h.vhs+=(-HK*h.hs-HC*h.vhs)*e;
  h.f+=h.vf*e;h.s+=h.vs*e;h.w+=h.vw*e;h.hf+=h.vhf*e;h.hs+=h.vhs*e}
 const cap=.7;h.f=cl(h.f,-cap,cap);h.s=cl(h.s,-cap,cap);h.w=cl(h.w,-cap,cap);h.hf=cl(h.hf,-.8,.8);h.hs=cl(h.hs,-.8,.8);
 if(h.t>2){h.f=h.s=h.w=h.hf=h.hs=h.vf=h.vs=h.vw=h.vhf=h.vhs=0}}
const hitAmt=h=>h?Math.hypot(h.f,h.s):0;
// humanoid rigs (humanPose keys): goblins, skeletons, Veyra
function hitApplyRig(o,q){const h=o&&o.hr;if(!HITR.on||!h||h.t>2)return q;const a=hitAmt(h),sr=HITR.sr;
 q.spP=(q.spP||0)+h.f*.85;q.spR=(q.spR||0)+h.s*.8*sr;q.spY=(q.spY||0)+h.w;q.hipP=(q.hipP||0)+h.f*.18;q.roll=(q.roll||0)+h.s*.12*sr;
 q.hdP=(q.hdP||0)+(h.hf-h.f)*.9;q.hdR=(q.hdR||0)+(h.hs-h.s)*.9*sr;
 q.LsZ=(q.LsZ||0)+a*.9;q.RsZ=(q.RsZ||0)+a*.9;q.LsX=(q.LsX||0)-a*.5;q.RsX=(q.RsX||0)-a*.4;q.LeX=(q.LeX||0)-a*.6;q.ReX=(q.ReX||0)-a*.6;
 q.LkX=(q.LkX||0)+a*.35;q.RkX=(q.RkX||0)+a*.35;q.LhX=(q.LhX||0)-a*.2;q.RhX=(q.RhX||0)-a*.2;return q}
// the hero (applyPose keys); returns a copy so the filtered pose P.ps is not disturbed
function hitApplyHero(o,p){const h=o&&o.hr;if(!HITR.on||!h||h.t>2)return p;const q=Object.assign({},p),a=hitAmt(h),sr=HITR.sr;
 q.spX+=h.f*.55;q.chX+=h.f*.35;q.spZ+=h.s*.7*sr;q.spY+=h.w*.6;q.chY+=h.w*.5;q.pel+=h.f*.1;
 q.hdX+=(h.hf-h.f)*.9;q.hdY+=(h.hs-h.s)*.6*sr;
 q.LaZ-=a*.7;q.LaX-=a*.4;q.Lel+=a*.5;q.Lkn+=a*.3;q.Rkn+=a*.3;q.LthX-=a*.15;q.RthX-=a*.15;return q}
