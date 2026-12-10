// ===================== Kael's keyframed sword clips (animator-style pose lists) =====================
// Before this file every swing was one straight blend from a wind-up pose to an end pose. A clip is a list of keys
// [u, {channel: value}] where u runs 0..1 over the move. A key only names the channels that change; the rest carry
// over from the key before it. Sampling is a time-aware cubic Hermite per channel, so the motion has
// anticipation (wind back further than the start), an accelerating cut, follow-through past the target and a settle.
// The whole body takes part: hips drop on impact, the front knee takes the weight, the head stays on the target
// while the chest coils, the free arm counter-balances. Each clip also says when the blade crosses the front
// (`hit`, the moment damage is dealt), which swing trail to draw (`arc`) and when root motion may push forward.
const HCLIPS={};
function defClip(name,keys,o={}){const ks=[];let cur=Object.assign({},o.base);
 for(const[u,v]of keys){cur=Object.assign({},cur,v);ks.push({u,v:cur})}
 const ch=new Set();for(const k of ks)for(const c in k.v)ch.add(c);
 // a channel that first appears in a later key holds that value from the start
 for(const c of ch){let first;for(const k of ks)if(k.v[c]!==undefined){first=k.v[c];break}for(const k of ks)if(k.v[c]===undefined)k.v[c]=first;else break}
 const C={name,ks,ch:[...ch],hit:o.hit??.38,arc:o.arc===undefined?0:o.arc,push:o.push||[.22,.6],pushSp:o.pushSp||3.4};
 // tangents (finite differences over time); the first and last keys ease in/out with zero velocity
 C.m=ks.map((k,i)=>{const t={};for(const c of C.ch){if(i===0||i===ks.length-1){t[c]=0;continue}const a=ks[i-1],b=ks[i+1];t[c]=(b.v[c]-a.v[c])/(b.u-a.u)*(o.tension??.85)}return t});
 HCLIPS[name]=C;return C}
function clipSample(C,u,q){const ks=C.ks;u=cl(u,0,1);let i=0;while(i<ks.length-2&&u>ks[i+1].u)i++;
 const a=ks[i],b=ks[i+1]||a,dt=Math.max(1e-4,b.u-a.u),t=cl((u-a.u)/dt,0,1),t2=t*t,t3=t2*t,h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2,ma=C.m[i],mb=C.m[i+1]||ma;
 for(const c of C.ch)q[c]=h00*a.v[c]+h10*dt*ma[c]+h01*b.v[c]+h11*dt*mb[c];return q}

// the stance at rest between blows: blade forward, knees soft (shared start of the cuts)
const G0={RaZ:.3,RaX:-.25,RaY:-.3,Rel:.6,chY:-.15,spY:-.05,spX:.12,LaZ:1.0,LaX:.4,Lel:.85,LthX:-.35,Lkn:.4,RthX:.25,Rkn:.3};
// -- 1. forehand cut, right to left
defClip('cutR',[[0,G0],
 [.24,{RaY:-.85,Rel:.5,RaX:-.12,chY:-.6,spY:-.24,hdY:.32,LthX:-.3,Lkn:.4,RthX:.32,Rkn:.38,LaX:.15,LaZ:.95,hipY:-.01}],
 [.38,{RaY:.45,Rel:.2,RaX:-.08,chY:.05,spY:.02,hdY:.05,LthX:-.55,Lkn:.62,RthX:.4,Rkn:.22,hipY:-.055,spX:.2,LaX:.55,LaZ:1.12}],
 [.6,{RaY:1.75,Rel:.08,chY:.55,spY:.2,hdY:-.25,LaX:.75,LaZ:1.2,hipY:-.045}],
 [.75,{RaY:1.6,Rel:.18,chY:.48,spY:.17,hdY:-.15,hipY:-.03}],
 [1,{RaY:1.25,Rel:.38,chY:.3,spY:.1,hdY:0,LthX:-.42,Lkn:.48,RthX:.3,Rkn:.28,hipY:-.015}]],{hit:.38,arc:0});
// -- 2. backhand return, left to right
defClip('cutL',[[0,{...G0,RaZ:.42,RaX:0,RaY:1.25,Rel:.38,chY:.3,spY:.1}],
 [.22,{RaY:1.9,Rel:.3,chY:.62,spY:.24,hdY:-.3,RthX:-.3,Rkn:.42,LthX:.3,Lkn:.35,LaX:.7,hipY:-.01}],
 [.38,{RaY:.55,Rel:.12,chY:.05,spY:.03,hdY:-.05,RthX:-.55,Rkn:.62,LthX:.38,Lkn:.22,hipY:-.055,spX:.2,LaX:.3}],
 [.6,{RaY:-.45,Rel:.1,chY:-.48,spY:-.18,hdY:.25,LaX:.15,LaZ:.9,hipY:-.045}],
 [.78,{RaY:-.32,Rel:.22,chY:-.38,spY:-.13,hdY:.12,hipY:-.03}],
 [1,{RaY:-.25,Rel:.45,chY:-.25,spY:-.08,hdY:0,RthX:-.4,Rkn:.45,LthX:.3,Lkn:.3,hipY:-.015}]],{hit:.38,arc:1});
// -- 3. overhead cleave: rise onto the back foot, come down through the hips
defClip('overhead',[[0,{...G0,RaZ:-.6,RaX:-.3,RaY:.25,Rel:.6}],
 [.26,{RaZ:-1.32,RaX:-.85,Rel:.65,chX:-.3,spX:-.12,pel:-.05,hdX:-.1,LthX:-.25,Lkn:.3,RthX:.15,Rkn:.2,hipY:.015,LaX:-.2,LaZ:.8,Lel:1.1,RwX:-.45}],
 [.4,{RaZ:-1.3,RaX:.95,Rel:.15,chX:.25,spX:.2,pel:.1,hdX:.05,LthX:-.6,Lkn:.75,RthX:.32,Rkn:.3,hipY:-.06,LaX:.5,LaZ:1.0,Lel:.9,RwX:.1}],
 [.6,{RaX:1.55,Rel:.05,chX:.52,spX:.32,pel:.2,hdX:.18,LthX:-.72,Lkn:.92,hipY:-.1,RwX:.32}],
 [.8,{RaX:1.45,Rel:.1,chX:.42,spX:.28,pel:.16,hipY:-.085}],
 [1,{RaX:1.1,Rel:.3,chX:.22,spX:.2,pel:.08,hdX:0,LthX:-.5,Lkn:.6,hipY:-.04}]],{hit:.4,arc:2});
// -- 4. thrust (saplama): coil the blade back at the hip, then drive the point straight out in a long lunge
defClip('thrust',[[0,G0],
 [.26,{RaZ:1.1,RaX:.18,RaY:.39,Rel:.62,RwX:0,RwY:-.04,RwZ:.41,chY:-.55,spY:-.22,spX:.05,hdY:.35,LthX:-.2,Lkn:.35,RthX:.45,Rkn:.45,hipY:-.04,LaX:-.6,LaZ:.75,Lel:1.0}],
 [.4,{RaZ:1.95,RaX:-1.67,RaY:-.48,Rel:.11,RwX:-1.24,RwY:-1.18,RwZ:-.03,chY:.2,spY:.08,spX:.24,pel:.12,hdY:.05,LthX:-.9,Lkn:.95,RthX:.55,Rkn:.12,hipY:-.11,LaX:.55,LaZ:1.25,Lel:.5}],
 [.6,{RaZ:1.91,RaX:-1.91,RaY:-.49,Rel:0,RwX:-1.28,RwY:-1.17,RwZ:-.42,chY:.25,spX:.27,pel:.15,LthX:-.98,Lkn:1.05,hipY:-.13}],
 [.82,{RaZ:1.8,RaX:-.75,RaY:-.35,Rel:.81,RwX:.31,RwY:-.81,RwZ:0,chY:.05,spX:.2,pel:.08,LthX:-.65,Lkn:.75,hipY:-.07}],
 [1,{...G0,RwX:0,RwY:0,RwZ:0,pel:0,hipY:-.02,hdY:0}]],{hit:.4,arc:null,push:[.28,.55],pushSp:8.5});
// -- water: short, tight flicks from the wrist (less wind-up, quick recovery)
defClip('flickR',[[0,G0],
 [.2,{RaY:-.7,Rel:.55,chY:-.45,spY:-.15,hdY:.2,RwZ:-.2}],
 [.36,{RaY:.9,Rel:.2,chY:.15,spY:.05,hdY:0,RwZ:.15,LthX:-.48,Lkn:.55,hipY:-.04}],
 [.55,{RaY:1.45,Rel:.15,chY:.45,spY:.15,hdY:-.12,RwZ:.25}],
 [1,{RaY:.6,Rel:.45,chY:.05,spY:0,hdY:0,RwZ:0,LthX:-.38,Lkn:.42,hipY:-.015}]],{hit:.36,arc:0});
defClip('flickL',[[0,{...G0,RaY:.6,Rel:.45,chY:.05}],
 [.2,{RaZ:.42,RaY:1.5,Rel:.35,chY:.5,spY:.18,hdY:-.2,RwZ:.2}],
 [.36,{RaY:.35,Rel:.15,chY:-.1,spY:-.02,hdY:0,RwZ:-.1,RthX:-.45,Rkn:.5,hipY:-.04}],
 [.55,{RaY:-.4,Rel:.15,chY:-.45,spY:-.15,hdY:.12,RwZ:-.2}],
 [1,{RaZ:.3,RaY:-.2,Rel:.5,chY:-.15,spY:-.05,hdY:0,RwZ:0,RthX:.25,Rkn:.3,hipY:-.015}]],{hit:.36,arc:1});
defClip('snapCut',[[0,{...G0,RaZ:-.4,RaX:-.2,RaY:.2,Rel:.5}],
 [.22,{RaZ:-1.2,RaX:-.55,Rel:.55,chX:-.18,spX:-.05,hdX:-.06,LthX:-.3,Lkn:.35,hipY:0,RwX:-.3}],
 [.38,{RaZ:-1.15,RaX:.7,Rel:.15,chX:.25,spX:.2,pel:.08,hdX:.05,LthX:-.58,Lkn:.72,hipY:-.06,RwX:.1}],
 [.58,{RaX:1.3,Rel:.08,chX:.42,spX:.28,pel:.15,hdX:.15,LthX:-.68,Lkn:.85,hipY:-.085,RwX:.25}],
 [1,{RaZ:-.6,RaX:.8,Rel:.35,chX:.15,spX:.18,pel:.05,hdX:0,LthX:-.45,Lkn:.55,hipY:-.03,RwX:0}]],{hit:.38,arc:2});
// -- moon: slow, wide two-handed sweeps that turn the whole body
defClip('sweep2h',[[0,{...G0,two:1,RaZ:.55,RaX:-.6,RaY:.2,Rel:1.1}],
 [.3,{RaZ:.25,RaX:-.15,RaY:2.0,Rel:.45,chY:.85,spY:.35,hdY:-.35,LthX:.25,Lkn:.4,RthX:-.4,Rkn:.5,hipY:-.02}],
 [.44,{RaY:.6,Rel:.2,chY:.1,spY:.05,hdY:-.05,LthX:.35,Lkn:.25,RthX:-.62,Rkn:.75,hipY:-.08,spX:.22}],
 [.62,{RaY:-.7,Rel:.15,chY:-.7,spY:-.3,hdY:.3,hipY:-.07}],
 [.82,{RaY:-.55,Rel:.3,chY:-.55,spY:-.22,hdY:.18,hipY:-.05}],
 [1,{RaZ:.45,RaX:-.4,RaY:-.2,Rel:.7,chY:-.25,spY:-.1,hdY:0,LthX:.2,Lkn:.3,RthX:-.35,Rkn:.45,hipY:-.02}]],{hit:.44,arc:1,base:{two:1}});
defClip('cleave2h',[[0,{...G0,two:1,RaZ:-.4,RaX:-.6,RaY:.2,Rel:.9}],
 [.32,{RaZ:-1.55,RaX:-1.15,Rel:.75,chX:-.35,spX:-.15,pel:-.05,hdX:-.12,LthX:-.2,Lkn:.25,RthX:.2,Rkn:.2,hipY:.02,RwX:-.6}],
 [.46,{RaZ:-1.1,RaX:1.0,Rel:.15,chX:.35,spX:.25,pel:.16,hdX:.08,LthX:-.75,Lkn:.95,RthX:.4,Rkn:.35,hipY:-.1,RwX:.15}],
 [.62,{RaZ:-.85,RaX:1.55,Rel:.05,chX:.6,spX:.36,pel:.25,hdX:.2,LthX:-.9,Lkn:1.05,hipY:-.14,RwX:.4}],
 [.85,{RaX:1.45,Rel:.1,chX:.5,spX:.32,pel:.22,hipY:-.12}],
 [1,{RaZ:-.9,RaX:1.2,Rel:.3,chX:.3,spX:.22,pel:.12,hdX:0,LthX:-.6,Lkn:.7,hipY:-.06}]],{hit:.46,arc:2,base:{two:1}});
// -- charged heavy release: rise, then bring the greatsword down through the hips with both hands
defClip('heavy',[[0,{two:1,RaZ:-1.6,RaY:.25,RaX:-1.1,Rel:.75,chX:-.3,spX:-.15,pel:.1,LthX:-.55,Lkn:.7,RthX:.35,Rkn:.35,hipY:-.04,RwX:-.6}],
 [.3,{RaX:-1.3,chX:-.4,spX:-.2,pel:.04,hipY:.01,Lkn:.55,hdX:-.12}],
 [.48,{RaZ:-1.0,RaX:1.15,Rel:.12,chX:.45,spX:.3,pel:.2,LthX:-.85,Lkn:.95,RthX:.42,Rkn:.38,hipY:-.08,RwX:.25,hdX:.08}],
 [.6,{RaZ:-.7,RaX:1.75,Rel:.05,chX:.58,spX:.36,pel:.27,LthX:-.95,Lkn:1.05,hipY:-.12,RwX:.42,hdX:.18}],
 [.85,{RaX:1.65,chX:.5,spX:.32,pel:.22,hipY:-.1}],
 [1,{RaZ:-.8,RaX:1.3,Rel:.25,chX:.3,spX:.2,pel:.12,LthX:-.65,Lkn:.75,hipY:-.05,hdX:0}]],{hit:.5,arc:2});
// the clips each stance strings together (index = combo step)
const STANCE_CLIPS={stone:['cutR','cutL','overhead'],wind:['cutL','cutR','thrust'],moon:['sweep2h','cleave2h'],water:['flickR','flickL','flickR','snapCut']};
function stanceClip(i){const k=SYS.stance&&STANCE_CLIPS[SYS.stance]?SYS.stance:'stone',L=STANCE_CLIPS[k];return HCLIPS[L[Math.min(i,L.length-1)]]}
