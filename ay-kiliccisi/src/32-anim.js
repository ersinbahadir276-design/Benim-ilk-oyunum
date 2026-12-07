// ===================== keyframed animation clips for Kael =====================
// Until now every hero move was a two-point lerp between poses, which reads robotic: no anticipation, the whole
// body turns at once and the sword stops dead at the end. A clip is a list of keys [u, {channel:value}] where u is
// normalized time (0..1 of the move). Each channel is interpolated on its own with a monotone cubic (Fritsch–Carlson),
// so curves are smooth (C1) yet never overshoot between keys: any overshoot is authored on purpose.
// Animation principles used in the clips below:
//  * anticipation: the blade first travels further back than the start pose (wind-up), the wrist cocks
//  * sequencing: hips (spY) lead, chest (chY) follows, arm (RaY/RaX) arrives last, wrist snaps through contact
//  * weight transfer: the front leg bends and the pelvis drops into the strike, then rises on recovery
//  * follow-through + settle: the blade overshoots past the end pose, then eases back into a ready guard
//  * the head counter-rotates so the eyes stay on the target while the torso twists
function mkClip(keys){const ch={};for(const[u,k]of keys)for(const n in k)(ch[n]=ch[n]||[]).push([u,k[n]]);
 for(const n in ch){const K=ch[n],m=K.length,d=[],t=new Float64Array(m);
  for(let i=0;i<m-1;i++)d.push((K[i+1][1]-K[i][1])/Math.max(1e-6,K[i+1][0]-K[i][0]));
  for(let i=0;i<m;i++){if(i===0)t[i]=m>1?d[0]:0;else if(i===m-1)t[i]=d[m-2];else t[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2}
  for(let i=0;i<m-1;i++){if(d[i]===0){t[i]=t[i+1]=0;continue}const a=t[i]/d[i],b=t[i+1]/d[i],s=a*a+b*b;if(s>9){const k=3/Math.sqrt(s);t[i]=k*a*d[i];t[i+1]=k*b*d[i]}}
  ch[n]={K,t}}
 return ch}
function sampleChan(c,u){const K=c.K,m=K.length;if(u<=K[0][0])return K[0][1];if(u>=K[m-1][0])return K[m-1][1];
 let i=0;while(i<m-2&&u>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],s=(u-K[i][0])/h,s2=s*s,s3=s2*s;
 return(2*s3-3*s2+1)*K[i][1]+(s3-2*s2+s)*h*c.t[i]+(-2*s3+3*s2)*K[i+1][1]+(s3-s2)*h*c.t[i+1]}
function sampleClip(clip,u,q){for(const n in clip)q[n]=sampleChan(clip[n],u);return q}
// common lower body for a right-handed strike: left foot forward, pelvis drops into the blow
const LEGS_IN={LthX:-.3,Lkn:.4,RthX:.22,Rkn:.22,pel:.04,hipY:0},LEGS_HIT={LthX:-.6,Lkn:.68,RthX:.42,Rkn:.24,pel:.15,hipY:-.055};
const CLIPS={
 // light 0: forehand cut, right to left
 slashF:mkClip([
  [0,  {RaY:-.55,RaZ:.22,RaX:-.12,Rel:.5, RwZ:.05,chY:-.4, spY:-.15,hdY:.25,spX:.1, LaX:.4,LaZ:1.0,Lel:.85,...LEGS_IN}],
  [.24,{RaY:-1.0,RaZ:.3, RaX:-.18,Rel:.66,RwZ:.28,chY:-.72,spY:-.32,hdY:.45,spX:.08,pel:.08,hipY:-.02}],
  [.31,{RaY:-.82,           Rel:.6,       chY:-.5, spY:-.02,hdY:.3}],
  [.42,{RaY:1.05,RaZ:.2, RaX:-.08,Rel:.12,RwZ:-.12,chY:.38,spY:.26,hdY:-.2,spX:.16,LaX:.55,...LEGS_HIT}],
  [.58,{RaY:2.38,RaZ:.16,RaX:-.02,Rel:.06,RwZ:-.22,chY:.78,spY:.33,hdY:-.42,spX:.18}],
  [.8, {RaY:2.12,RaZ:.2,          Rel:.2, RwZ:-.08,chY:.62,spY:.26,hdY:-.3, LthX:-.5,Lkn:.56,pel:.11,hipY:-.03}],
  [1,  {RaY:2.0, RaZ:.25,RaX:-.06,Rel:.28,RwZ:0,   chY:.55,spY:.22,hdY:-.25,spX:.12,LaX:.45,LthX:-.42,Lkn:.5,RthX:.3,Rkn:.24,pel:.08,hipY:-.015}]]),
 // light 1: backhand cut, left to right (starts where the forehand ended, so the combo flows)
 slashB:mkClip([
  [0,  {RaY:2.05,RaZ:.4, RaX:-.02,Rel:.3, RwZ:-.1,chY:.58,spY:.22,hdY:-.25,spX:.12,LaX:.45,LaZ:1.0,Lel:.85,LthX:.3,Lkn:.24,RthX:-.3,Rkn:.42,pel:.05,hipY:0}],
  [.24,{RaY:2.4, RaZ:.48,         Rel:.42,RwZ:-.3,chY:.82,spY:.34,hdY:-.45,pel:.08,hipY:-.02}],
  [.31,{RaY:2.2,                  Rel:.36,         chY:.6, spY:.05,hdY:-.3}],
  [.42,{RaY:.35, RaZ:.45,RaX:0,   Rel:.1, RwZ:.12,chY:-.3,spY:-.24,hdY:.2, spX:.16,LthX:.42,Lkn:.24,RthX:-.6,Rkn:.68,pel:.15,hipY:-.055}],
  [.58,{RaY:-.72,RaZ:.42,         Rel:.08,RwZ:.24,chY:-.66,spY:-.3,hdY:.42,spX:.18}],
  [.8, {RaY:-.55,                 Rel:.22,RwZ:.1, chY:-.5, spY:-.22,hdY:.32,RthX:-.48,Rkn:.55,pel:.1,hipY:-.03}],
  [1,  {RaY:-.5, RaZ:.35,RaX:-.06,Rel:.36,RwZ:.04,chY:-.42,spY:-.17,hdY:.26,spX:.11,RthX:-.4,Rkn:.48,LthX:.3,Lkn:.24,pel:.07,hipY:-.015}]]),
 // light 2 (finisher): blade rises from the backhand side to overhead (wind-up), vertical chop with a deep lunge, slow heavy recovery
 chop:mkClip([
  [0,  {RaZ:.15,RaY:-.3,RaX:-.25,Rel:.45,RwX:0,  chX:0,  spX:.08, hdX:0,  LaX:.45,LaZ:1.0,Lel:.85,two:0,chY:-.3,spY:-.12,...LEGS_IN}],
  [.15,{RaZ:-.62,RaY:.05,RaX:-.5,Rel:.6, RwX:-.25,chX:-.12,                                       chY:-.1,spY:-.04}],
  [.26,{RaZ:-1.36,RaY:.28,RaX:-.82,Rel:.68,RwX:-.45,chX:-.26,spX:-.1,hdX:-.18,pel:.06,hipY:-.01,LthX:-.42,Lkn:.5,chY:0,spY:0}],
  [.33,{          RaX:-.6,         RwX:-.4, chX:-.12,spX:.04}],
  [.44,{RaZ:-1.25,RaY:.24,RaX:.95,Rel:.12,RwX:.15, chX:.36, spX:.24,hdX:.12,LthX:-.72,Lkn:.85,RthX:.4,Rkn:.3,pel:.22,hipY:-.085}],
  [.6, {RaZ:-1.22,       RaX:1.9, Rel:.04,RwX:.38, chX:.55, spX:.33,hdX:.2, LthX:-.78,Lkn:.92,pel:.26,hipY:-.1}],
  [.82,{          RaX:1.65,Rel:.14,RwX:.25, chX:.42, spX:.27,hdX:.12,pel:.2,hipY:-.07}],
  [1,  {RaZ:-1.1, RaY:.22,RaX:1.3, Rel:.3, RwX:.1,  chX:.28, spX:.2, hdX:.05,LthX:-.6,Lkn:.72,RthX:.32,Rkn:.28,pel:.15,hipY:-.045}]]),
 // charged heavy: lift from the charge pose, big two-handed chop that drags the whole body down, then rises
 heavy:mkClip([
  [0,  {two:1,RaZ:-1.55,RaY:.25,RaX:-1.08,Rel:.75,RwX:-.6,chX:-.28,spX:-.13,pel:.1, hipY:-.04,LthX:-.55,Lkn:.7,RthX:.35,Rkn:.35,hdX:-.1}],
  [.28,{RaZ:-1.7,RaX:-1.3,Rel:.82,RwX:-.78,chX:-.38,spX:-.2,pel:.08,hipY:-.02,hdX:-.2}],
  [.36,{RaX:-.9,RwX:-.55,chX:-.15,spX:-.05}],
  [.5, {RaZ:-1.0,RaX:1.1,Rel:.15,RwX:.15,chX:.45,spX:.3,pel:.24,hipY:-.1,LthX:-.88,Lkn:1.0,RthX:.42,Rkn:.42,hdX:.15}],
  [.64,{RaZ:-.72,RaX:1.85,Rel:.04,RwX:.45,chX:.62,spX:.38,pel:.3,hipY:-.13,LthX:-.95,Lkn:1.1,hdX:.25}],
  [.85,{RaX:1.6,Rel:.12,RwX:.3,chX:.48,spX:.3,pel:.24,hipY:-.09,hdX:.12}],
  [1,  {RaZ:-.8,RaX:1.35,Rel:.25,RwX:.15,chX:.3,spX:.2,pel:.16,hipY:-.05,LthX:-.7,Lkn:.8,RthX:.35,Rkn:.35,hdX:.05}]]),
 // running slash: blade trails low behind, whips across at full speed, body leans and decelerates
 runatk:mkClip([
  [0,  {RaZ:.3,RaX:-.9,RaY:-1.15,Rel:.72,RwZ:.25,chY:-.72,spY:-.25,spX:.38,pel:.22,LthX:-.95,Lkn:.95,RthX:.6,Rkn:.35,LaX:.75,Lel:1.15,LaZ:1.0,hdY:.4}],
  [.2, {RaY:-1.3,RaX:-.95,chY:-.85,spY:-.35,RwZ:.35,hdY:.5}],
  [.27,{RaY:-1.1,chY:-.55,spY:-.05}],
  [.4, {RaY:.9,RaX:-.2,Rel:.12,RwZ:-.1,chY:.4,spY:.28,spX:.4,pel:.25,hipY:-.06,hdY:-.2,LthX:-1.0,Lkn:1.05}],
  [.55,{RaY:2.05,RaX:.22,Rel:.05,RwZ:-.25,chY:.78,spY:.34,hdY:-.4}],
  [.8, {RaY:1.85,RaX:.15,Rel:.2,chY:.62,spY:.25,spX:.28,pel:.16,hipY:-.04}],
  [1,  {RaY:1.75,RaX:.1,Rel:.3,RwZ:-.05,chY:.52,spY:.2,spX:.2,pel:.1,hipY:-.02,LthX:-.6,Lkn:.6,RthX:.4,Rkn:.3,hdY:-.25}]])};
const LIGHT_CLIPS=[CLIPS.slashF,CLIPS.slashB,CLIPS.chop];
// ---------- locomotion: continuous walk→run blend, breathing idle, lean into turns and acceleration
const LOCO={yaw:0,turn:0,acc:0,spd:0,sprint:0};
function locoUpdate(dt){if(dt<=0)return;const dy=angd(P.yaw,LOCO.yaw)/dt;LOCO.yaw=P.yaw;LOCO.turn+=(cl(dy,-6,6)-LOCO.turn)*Math.min(1,dt*6);
 const a=(P.spd-LOCO.spd)/dt;LOCO.spd=P.spd;LOCO.acc+=(cl(a,-25,25)-LOCO.acc)*Math.min(1,dt*5);
 LOCO.sprint+=((P.sprinting&&P.spd>4.6?1:0)-LOCO.sprint)*Math.min(1,dt*5)}
function locoPose(q,mv,t){const s=Math.sin(P.ph),c=Math.cos(P.ph),f=LOCO.sprint,A=lp(.5,.9,f)*mv,B=lp(.95,1.55,f)*mv;
 q.LthX=-s*A;q.RthX=s*A;q.Lkn=.12+Math.max(0,c)*B+.06*mv;q.Rkn=.12+Math.max(0,-c)*B+.06*mv;
 // arms counter-swing the legs; the sword arm swings less (it carries the weight)
 q.LaX=s*A*.75;q.RaX=-.3-s*A*.45;q.Lel=lp(.4,1.15,f);q.Rel=lp(.55,.9,f);
 // forward lean grows with speed and with acceleration, eases back when braking
 const lean=lp(.05,.2,f)*mv+cl(LOCO.acc*.012,-.12,.15);q.spX=lean;q.pel=lp(.02,.1,f)*mv+lean*.25;
 // pelvis twists with the stride, shoulders counter-twist; head stays steady
 q.chY=s*.14*mv;q.spY=-s*.07*mv;q.hdY=-(q.chY+q.spY)*.6;
 // two bobs per stride cycle (each footfall), deeper when sprinting
 q.hipY=-Math.abs(s)*lp(.012,.035,f)*mv;
 // banking into turns (centripetal lean) + a small side-to-side weight shift over the planted foot
 q.spZ=cl(-LOCO.turn*.035*(.4+mv),-.2,.2)+c*.025*mv}
function idlePose(q,t){const br=Math.sin(t*1.7),sw=Math.sin(t*.42);
 q.chX=br*.022-.02;q.spX=.03;q.hdX=-br*.012;q.hdY=Math.sin(t*.5)*.12+Math.sin(t*.23)*.05;
 // breathing lifts the shoulders a touch; the free hand hangs and sways
 q.LaZ=1.22-br*.02;q.RaZ=1.12-br*.015;q.LaX=.05+br*.02+sw*.02;q.Lel=.25+br*.03;
 // slow weight shift between the feet
 q.spZ=sw*.03;q.LthX=-.02+sw*.03;q.RthX=-.02-sw*.03;q.Lkn=.06+Math.max(0,-sw)*.06;q.Rkn=.06+Math.max(0,sw)*.06;q.hipY=-.004-Math.abs(sw)*.006}
