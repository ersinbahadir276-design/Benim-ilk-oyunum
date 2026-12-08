// ===================== ravens (run 72, feature 4): the first bird species =====================
// Model: tools/sculpt/models/raven.mjs (7 bones: body, head, tail, left arm/hand, right arm/hand; bind = wings spread).
// RAVEN.H/HD/TL/SH/ARM must match RAVEN_RIG there.
// Flocks of 4-7 ravens live on open ground (fields round the kingdom, forest glades). Per flock:
//   GROUND: every bird pecks, looks round and hops on its own clock, inside a few metres of the flock's spot;
//   ALARM : Kael inside the alert radius (crouched 6 m, walking 15 m, sprinting/attacking 24 m), a wolf inside 7 m,
//           a sword swing within 20 m or an arrow landing within 9 m of them -> the nearest bird caws and the flock takes off one by one
//           (0-0.5 s apart), each away from the threat;
//   FLY   : the flock circles 14-22 m above the ground round a point upwind of the threat, flapping on the climb and
//           gliding with a raised dihedral on the level, banking into the turn;
//   LAND  : after 7-13 s it picks a spot (back home if the threat has gone, otherwise 45-90 m away from it) and comes
//           down in a descending glide, flares (body up, wings forward, quick flaps) and settles.
// Scavengers: a flock goes to a fresh deer carcass inside 260 m of its spot (from the wolves' hunts or Kael's), waits
// 6-9 m off while a wolf is feeding, then pecks at the carcass; it goes home when the carcass is gone.
// Wings: on the ground the arm bone is swept back (yaw), rolled so the feathers hang down along the flank and shortened
// along its axis and chord (bone scale), so the folded wing lies along the body with the primaries over the tail.
// In flight the flap is a rotation about the body axis with the hand lagging the arm and swept back on the upstroke.
// RAVEN.on=0 = no ravens.
const RAVEN={on:1,flocks:7,dist:95,slots:18,H:.165,HD:[0,.06,.15],TL:[0,.01,-.12],SH:[.055,.035,.05],ARM:.24,
 R:{crouch:6,walk:15,run:24,atk:24},wolfR:7,swingR:20,arrowR:9,alt:[14,22],circR:[14,22],circT:[7,13],relocate:[45,90],
 speed:9,turn:2.3,flapHz:4.6,scav:260,waitR:[6,9],homeR:4,last:null};
const RAVENS=[],RFLOCKS=[],rslots=[];
function ravenSpot(R,near){for(let t=0;t<400;t++){let x,z;if(near){const a=R()*6.283,d=near[2]+R()*(near[3]-near[2]);x=near[0]+Math.cos(a)*d;z=near[1]+Math.sin(a)*d}
  else{const a=R()*6.283,d=95+R()*520;x=Math.cos(a)*d;z=Math.sin(a)*d}
  const zn=zoneAt(x,z);if(!(zn==='forest'||zn==='kingdom')||depthAt(x,z)>.01||waterAt(x,z)>hAt(x,z)-.3)continue;
  if(Math.abs(hAt(x+2,z)-hAt(x-2,z))>.9||Math.abs(hAt(x,z+2)-hAt(x,z-2))>.9)continue;
  if(Math.hypot(x,z)<60)continue;// keep clear of the castle courtyard
  let n=0;for(const tr of TREES){if(Math.abs(tr.x-x)<5&&Math.abs(tr.z-z)<5)n++;if(n>0)break}if(!n)return[x,z]}
 return near?[near[0],near[1]]:[200,200]}
function ravenInit(){if(!RAVEN.on||!MODEL.raven)return;const R=mkRng(7331);RAVEN.geo=sculptGeo('raven');
 const{HD,TL,SH,ARM}=RAVEN;RAVEN.bind=[[0,0,0],HD,TL,SH,[SH[0]+ARM,SH[1],SH[2]-.01],[-SH[0],SH[1],SH[2]],[-SH[0]-ARM,SH[1],SH[2]-.01]];
 for(let f=0;f<RAVEN.flocks;f++){const[hx,hz]=ravenSpot(R),fl={hx,hz,home:[hx,hz],id:f,st:'ground',t:0,cx:hx,cz:hz,cy:0,cr:18,ca:0,dur:0,thr:null,m:[],car:null,carT:0};RFLOCKS.push(fl);
  const n=4+Math.floor(R()*4);for(let i=0;i<n;i++){const a=R()*6.283,r=R()*RAVEN.homeR,x=hx+Math.cos(a)*r,z=hz+Math.sin(a)*r;
   const b={x,z,y:hAt(x,z),yaw:R()*6.283,pitch:0,roll:0,v:0,vy:0,st:'ground',act:'peck',at:R()*2,adur:1+R()*2,fl,id:RAVENS.length,sc:.92+R()*.14,
    wing:0,ph:R()*6.28,flap:0,hp:0,hy:0,tail:0,hop:0,hopT:0,hx:x,hz:z,delay:0,off:[R()*2-1,R()*2-1,R()*2-1],lx:x,lz:z,ly:0};fl.m.push(b);RAVENS.push(b)}}
 const mk=()=>obj(RAVEN.geo,{bones:new Float32Array(MAXB*12),out:.004,outCol:[.03,.03,.05],shade:.9,pbr:1,pos:[0,0,0],cull:RAVEN.dist+10});
 for(let i=0;i<RAVEN.slots;i++){const s={o:mk(),sh:obj(WG.shadow,{unlit:1,blend:1,col:[0,0,.03],noOff:0,shade:0}),b:null};s.sh.alpha=.28;s.o.vis=s.sh.vis=false;rslots.push(s)}}
function ravenAlertR(){if(!P.alive)return 0;const R=RAVEN.R,m=typeof hcWildMul!=='undefined'?hcWildMul():1;if(P.crouch||(P.st==='use'&&P.useK==='kneel'))return R.crouch*m;
 if(P.atk||P.heavy||P.rage>0)return R.atk*m;if((P.spd||0)>4.2)return R.run*m;return R.walk*m}
function ravenCaw(b){if(typeof sfx==='undefined')return;const k=Math.hypot(b.x-P.x,b.z-P.z);if(k>70)return;const v=.14*(1-k/75);
 sfx.tone(.22,420,300,v,'sawtooth');setTimeout(()=>sfx.tone(.2,400,290,v*.8,'sawtooth'),260)}
// the flock takes off away from (tx,tz)
function ravenFlush(fl,tx,tz){if(fl.st!=='ground'&&fl.st!=='land')return false;fl.st='fly';fl.t=0;fl.dur=lp(RAVEN.circT[0],RAVEN.circT[1],Math.random());fl.thr=[tx,tz];
 const ax=fl.cx-tx,az=fl.cz-tz,k=Math.hypot(ax,az)||1;fl.cr=lp(RAVEN.circR[0],RAVEN.circR[1],Math.random());
 fl.ox=fl.cx+ax/k*(fl.cr+10);fl.oz=fl.cz+az/k*(fl.cr+10);fl.cy=hAt(fl.ox,fl.oz)+lp(RAVEN.alt[0],RAVEN.alt[1],Math.random());fl.ca=Math.atan2(fl.cz-fl.oz,fl.cx-fl.ox);
 let first=null,fd=1e9;for(const b of fl.m){const d=Math.hypot(b.x-tx,b.z-tz);if(d<fd){fd=d;first=b}}
 for(const b of fl.m){b.st='takeoff';b.delay=b===first?0:.08+Math.random()*.45;b.t=0;b.yaw=Math.atan2(b.x-tx,b.z-tz)+(Math.random()-.5)*1.1;b.v=0;b.vy=0}
 if(first)ravenCaw(first);fl.flushes=(fl.flushes||0)+1;return true}
// sword swing / arrow impact near ravens
function ravenSwing(r){let n=0;const R=Math.max(r,RAVEN.swingR);for(const fl of RFLOCKS)if(fl.m.some(b=>Math.hypot(b.x-P.x,b.z-P.z)<R)&&ravenFlush(fl,P.x,P.z))n++;return n}
function ravenNoise(x,z){let n=0;for(const fl of RFLOCKS)if(Math.hypot(fl.cx-x,fl.cz-z)<RAVEN.arrowR+RAVEN.homeR&&ravenFlush(fl,x,z))n++;return n}
// a fresh carcass in reach of the flock's home (wolves' kills and Kael's)
function ravenCarcass(fl){if(typeof DEERS==='undefined')return null;let best=null,bd=RAVEN.scav;for(const d of DEERS){if(!d.dead||d.dead<3||d.eaten>=1)continue;
  const k=Math.hypot(d.x-fl.home[0],d.z-fl.home[1]);if(k<bd){bd=k;best=d}}return best}
function ravenWolfAt(x,z,r){if(typeof wolves==='undefined')return null;for(const w of wolves){if(w.dead||w.tame)continue;if(Math.hypot(w.x-x,w.z-z)<r)return w}return null}
function updateRavens(dt){if(!RAVENS.length)return;const aR=ravenAlertR(),RN=Math.random;
 for(const fl of RFLOCKS){fl.t+=dt;
  if(fl.st==='ground'){const dk=Math.hypot(fl.cx-P.x,fl.cz-P.z);let thr=null;
   for(const b of fl.m)if(Math.hypot(b.x-P.x,b.z-P.z)<aR){thr=[P.x,P.z];break}
   if(!thr){const w=ravenWolfAt(fl.cx,fl.cz,RAVEN.wolfR+RAVEN.homeR);if(w&&!(fl.car&&w.st==='feed'&&Math.hypot(w.x-fl.car.x,w.z-fl.car.z)<3&&dk>aR))thr=[w.x,w.z]}
   if(thr){ravenFlush(fl,thr[0],thr[1]);continue}
   // scavenging: check for a carcass now and then; wait off while a wolf feeds; go home when it is gone
   fl.carT-=dt;if(fl.carT<=0){fl.carT=4+RN()*3;const c=ravenCarcass(fl);
    if(c&&c!==fl.car){fl.car=c;ravenGo(fl,c.x,c.z)}else if(!c&&fl.car){fl.car=null;ravenGo(fl,fl.home[0],fl.home[1])}
    else if(c){const w=ravenWolfAt(c.x,c.z,4.5),want=w?lp(RAVEN.waitR[0],RAVEN.waitR[1],.5):1.1,cur=Math.hypot(fl.cx-c.x,fl.cz-c.z);
     if(Math.abs(cur-want)>2.5){const a=w?Math.atan2(fl.cz-c.z,fl.cx-c.x):0;const x=c.x+Math.cos(a)*want,z=c.z+Math.sin(a)*want;if(Math.hypot(x-fl.cx,z-fl.cz)>2){fl.cx=x;fl.cz=z;for(const b of fl.m)ravenHopTo(b)}}}}}
  else if(fl.st==='fly'){fl.ca+=dt*RAVEN.speed/fl.cr*.85;
   if(fl.t>fl.dur){const dk=Math.hypot(fl.home[0]-P.x,fl.home[1]-P.z),w=ravenWolfAt(fl.home[0],fl.home[1],RAVEN.wolfR+6);let tx,tz;
    const c=fl.car&&fl.car.dead?fl.car:null;
    if(c&&Math.hypot(c.x-P.x,c.z-P.z)>aR+8){const a=Math.atan2(c.z-P.z,c.x-P.x);tx=c.x+Math.cos(a)*1.2;tz=c.z+Math.sin(a)*1.2}
    else if(dk>aR+10&&!w){tx=fl.home[0];tz=fl.home[1]}
    else{const th=fl.thr||[P.x,P.z];let s=null;for(let k=0;k<12&&!s;k++){const q=ravenSpot(Math.random,[fl.cx,fl.cz,RAVEN.relocate[0],RAVEN.relocate[1]]);if(Math.hypot(q[0]-th[0],q[1]-th[1])>aR+15&&Math.hypot(q[0]-P.x,q[1]-P.z)>aR+10)s=q}
     if(!s)s=[fl.cx+(fl.cx-th[0]),fl.cz+(fl.cz-th[1])];[tx,tz]=s}
    ravenLand(fl,tx,tz)}}
  else if(fl.st==='land'){if(fl.m.every(b=>b.st==='ground'))fl.st='ground'}
  for(const b of fl.m)ravenBird(b,fl,dt,RN)}}
// walk/hop the grounded flock to a near spot (carcass ring) or fly there if far
function ravenGo(fl,x,z){if(Math.hypot(x-fl.cx,z-fl.cz)<12){fl.cx=x;fl.cz=z;for(const b of fl.m)ravenHopTo(b);return}
 fl.st='fly';fl.t=0;fl.dur=1.2;fl.thr=null;fl.cr=10;fl.ox=(fl.cx+x)/2;fl.oz=(fl.cz+z)/2;fl.cy=hAt(fl.ox,fl.oz)+10;fl.ca=Math.atan2(fl.cz-fl.oz,fl.cx-fl.ox);
 for(const b of fl.m){b.st='takeoff';b.delay=Math.random()*.6;b.t=0;b.yaw=Math.atan2(x-b.x,z-b.z)+(Math.random()-.5)*.8;b.v=0;b.vy=0}
 fl.goTo=[x,z]}
function ravenHopTo(b){const fl=b.fl,a=Math.random()*6.283,r=(fl.car?.4:0)+Math.random()*(fl.car?1.1:RAVEN.homeR);b.hx=fl.cx+Math.cos(a)*r;b.hz=fl.cz+Math.sin(a)*r}
function ravenLand(fl,x,z){if(fl.goTo){[x,z]=fl.goTo;fl.goTo=null}fl.st='land';fl.t=0;fl.cx=x;fl.cz=z;
 for(const b of fl.m){if(b.st==='ground')continue;const a=Math.random()*6.283,r=(fl.car?.5:0)+Math.random()*(fl.car?1.1:RAVEN.homeR);b.lx=x+Math.cos(a)*r;b.lz=z+Math.sin(a)*r;b.ly=hAt(b.lx,b.lz);b.st='approach';b.t=0;b.hx=b.lx;b.hz=b.lz}}
// one bird: ground life, take-off, circling, approach, flare and touch-down
function ravenBird(b,fl,dt,RN){b.t+=dt;const gy=hAt(b.x,b.z);
 if(b.st==='ground'){b.wing+=(0-b.wing)*Math.min(1,dt*6);b.flap=0;b.pitch+=(0-b.pitch)*Math.min(1,dt*8);b.roll=0;b.at+=dt;
  // hop towards its own spot when it is off it, otherwise peck / look / short hops
  const dx=b.hx-b.x,dz=b.hz-b.z,d=Math.hypot(dx,dz);
  if(b.hopT>0){b.hopT-=dt;const u=1-b.hopT/.26;b.hop=Math.sin(PI*cl(u,0,1))*.07;b.x+=b.hvx*dt;b.z+=b.hvz*dt;b.wing=Math.max(b.wing,.18*Math.sin(PI*cl(u,0,1)))}
  else{b.hop=0;if(d>.35&&b.at>.15){b.yaw=Math.atan2(dx,dz);const s=Math.min(d,.32);b.hvx=dx/d*s/.26;b.hvz=dz/d*s/.26;b.hopT=.26;b.at=0}
   else if(b.at>b.adur){b.at=0;b.adur=b.act==='peck'?.6+RN()*1.6:1+RN()*2.5;const r=RN();b.act=r<.55?'peck':r<.85?'look':'hop';
    if(b.act==='hop'){const a=b.yaw+(RN()-.5)*2;b.hx=cl(b.x+Math.sin(a)*.5,b.fl.cx-RAVEN.homeR,b.fl.cx+RAVEN.homeR);b.hz=cl(b.z+Math.cos(a)*.5,b.fl.cz-RAVEN.homeR,b.fl.cz+RAVEN.homeR);b.act='look'}
    if(b.fl.car&&b.act==='peck'&&b.fl.car.dead){const c=b.fl.car;b.yaw=Math.atan2(c.x-b.x,c.z-b.z)}}}
  let hpT=0,hyT=0;if(b.act==='peck'){const k=(b.at*3.2)%1;hpT=k<.35?.95*Math.sin(PI*k/.35):0}else{hyT=Math.sin(b.at*2.1+b.id)*.9;hpT=-.1}
  b.hp+=(hpT-b.hp)*Math.min(1,dt*16);b.hy+=(hyT-b.hy)*Math.min(1,dt*8);b.tail=b.hopT>0?.25:b.act==='peck'?-.12*Math.sin(b.at*6.4):0;
  b.y=gy;b.v=0;return}
 if(b.st==='takeoff'){if(b.t<b.delay){b.wing=Math.min(1,b.wing+dt*2);return}const u=b.t-b.delay;
  b.wing=Math.min(1,b.wing+dt*6);b.flap=1;b.ph+=dt*2*PI*RAVEN.flapHz*1.15;b.v=Math.min(RAVEN.speed*.8,b.v+dt*7);b.vy=lp(3.2,2,cl(u/1.2,0,1));
  b.x+=Math.sin(b.yaw)*b.v*dt;b.z+=Math.cos(b.yaw)*b.v*dt;b.y+=b.vy*dt;b.pitch=-.5*cl(1-u/1.2,0,1)-.2;b.hp=-.25;b.hy=0;b.tail=-.2;
  if(u>1.1&&b.y-gy>3){b.st='fly';b.t=0}return}
 // flying: steer to a target (circle slot, or the landing approach)
 let tx,ty,tz,spd=RAVEN.speed*(1+b.off[2]*.06);
 if(b.st==='fly'){const a=fl.ca+b.id*.55,r=fl.cr+b.off[0]*3;tx=fl.ox+Math.cos(a)*r;tz=fl.oz+Math.sin(a)*r;ty=fl.cy+b.off[1]*2.5}
 else{const dx=b.lx-b.x,dz=b.lz-b.z,d=Math.hypot(dx,dz),hgt=b.y-b.ly;
  // descending glide along a ~25 deg path; a flare inside the last 2.5 m
  tx=b.lx;tz=b.lz;ty=b.ly+Math.min(hgt,d*.45);spd=Math.min(RAVEN.speed*.85,Math.sqrt(1.96+5*d));// braking: v^2 = v0^2 + 2ad, a = 2.5 m/s^2
  if(d<.25&&hgt<.4||d<.6&&hgt<.12){b.st='ground';b.t=0;b.x=b.lx;b.z=b.lz;b.y=b.ly;b.v=0;b.vy=0;b.at=0;b.act='look';b.adur=.8+RN();b.pitch=0;return}}
 const dx=tx-b.x,dz=tz-b.z,dh=Math.hypot(dx,dz),want=Math.atan2(dx,dz),turn=cl(angd(want,b.yaw),-RAVEN.turn*dt,RAVEN.turn*dt);b.yaw+=turn;
 const tr=turn/Math.max(dt,1e-4);b.roll+=(cl(-tr*.42*(b.v/RAVEN.speed),-.75,.75)-b.roll)*Math.min(1,dt*4);
 b.v+=(spd-b.v)*Math.min(1,dt*(b.st==='approach'?3.5:1.2));
 const vyT=cl((ty-b.y)*(b.st==='approach'?1.6:.8),-3.2,b.st==='approach'?1.5:3);b.vy+=(vyT-b.vy)*Math.min(1,dt*3);
 // turns are tighter when close (approach), so the bird can't orbit its landing spot
 const fwd=b.st==='approach'&&dh<3?Math.min(b.v,dh*3):b.v;b.x+=Math.sin(b.yaw)*fwd*dt;b.z+=Math.cos(b.yaw)*fwd*dt;b.y+=b.vy*dt;
 if(b.st==='approach'){if(b.y<b.ly)b.y=b.ly;if(dh>3)b.y=Math.max(b.y,gy+.6);if(b.t>14){b.x=b.lx;b.z=b.lz;b.y=b.ly+.1}}if(b.st==='fly'&&b.y<gy+2){b.y=gy+2;b.vy=Math.max(b.vy,0)}
 // flap on the climb, at low speed and in the flare; glide otherwise (with short bursts to hold height)
 const fl2=b.st==='approach'&&dh<2.5,climb=b.vy>.6||b.v<RAVEN.speed*.6||fl2,burst=Math.sin(GT.time*.9+b.id*2.3)>.55;
 b.flap+=((climb||burst?1:0)-b.flap)*Math.min(1,dt*(climb?6:2.5));b.ph+=dt*2*PI*RAVEN.flapHz*(fl2?1.35:1)*(.4+.6*b.flap);
 b.wing=1;b.pitch+=((fl2?-.9:-cl(b.vy/b.v*.9,-.35,.4))-b.pitch)*Math.min(1,dt*5);b.hp+=((fl2?.45:-.15)-b.hp)*Math.min(1,dt*5);b.hy+=(cl(turn/dt*.15,-.4,.4)-b.hy)*Math.min(1,dt*5);b.tail=fl2?-.45:cl(-b.roll*.3,-.3,.3)}
// pose -> 7 bone matrices (column-major 4x4). Local frames use rX/rY/rZ (row-major 3x3) and a per-axis scale.
function rvM(p,R,s){const o=new Float32Array(16),sx=s?s[0]:1,sy=s?s[1]:1,sz=s?s[2]:1;
 o[0]=R[0]*sx;o[1]=R[3]*sx;o[2]=R[6]*sx;o[4]=R[1]*sy;o[5]=R[4]*sy;o[6]=R[7]*sy;o[8]=R[2]*sz;o[9]=R[5]*sz;o[10]=R[8]*sz;o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;return o}
function ravenWingAng(b){const u=sst(0,1,b.wing),fl=b.flap,ph=b.ph,s1=Math.sin(ph);
 // spread: flap (arm about the body axis), hand lags and sweeps back on the upstroke; folded: swept back, rolled down, shortened
 const up=Math.max(0,Math.cos(ph-.4));
 return{aZ:lp(-.35,lp(.14,.12+.78*s1,fl),u),aY:lp(1.38,lp(0,.12*up,fl),u),aX:lp(-1.25,lp(.04,.1*Math.cos(ph),fl),u),aS:[lp(.32,1,u),1,lp(.42,1,u)],
  hZ:lp(.25,lp(-.06,.42*Math.sin(ph-.75),fl),u),hY:lp(-.12,lp(.04,.45*up,fl),u),hS:[1,1,lp(.55,lp(1,.82+.18*(1-up),fl),u)]}}
function ravenPose(b){const{H,HD,TL,SH,ARM}=RAVEN,sc=b.sc,W=ravenWingAng(b);
 const base=rvM([b.x,b.y+(H+(b.hop||0))*sc,b.z],r3m(rY(b.yaw),r3m(rX(b.pitch),rZ(b.roll))),[sc,sc,sc]);
 const head=mmul(base,rvM(HD,r3m(rY(b.hy),rX(b.hp)))),tail=mmul(base,rvM(TL,rX(b.tail)));const out=[base,head,tail];
 for(const s of[1,-1]){const arm=mmul(base,rvM([s*SH[0],SH[1],SH[2]],r3m(rY(s*W.aY),r3m(rZ(s*W.aZ),rX(W.aX))),W.aS));
  const hand=mmul(arm,rvM([s*ARM,0,-.01],r3m(rY(s*W.hY),rZ(s*W.hZ)),W.hS));out.push(arm,hand)}
 return out}
// wingtip span (m) for tests: distance between the two hand tips in world space
function ravenSpan(b){const p=ravenPose(b),tip=s=>mpt(p[s>0?4:6],[s*.33,0,-.12]);const a=tip(1),c=tip(-1);return Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])}
function drawRavens(){if(!rslots.length)return;const dmax=RAVEN.dist*GFX.animK;
 const near=RAVENS.map(b=>[Math.hypot(b.x-CAM.tx,b.z-CAM.tz),b]).filter(a=>a[0]<dmax).sort((a,b)=>a[0]-b[0]).slice(0,RAVEN.slots);
 for(let i=0;i<rslots.length;i++){const s=rslots[i],e=near[i];s.b=e?e[1]:null;s.o.vis=s.sh.vis=false;if(!e)continue;const b=e[1],o=s.o;
  const parts=ravenPose(b),Bn=o.bones;parts.forEach((M,j)=>{const q=RAVEN.bind[j],k=j*12;for(let r=0;r<3;r++){Bn[k+r*4]=M[r];Bn[k+r*4+1]=M[4+r];Bn[k+r*4+2]=M[8+r];Bn[k+r*4+3]=M[12+r]-(M[r]*q[0]+M[4+r]*q[1]+M[8+r]*q[2])}});
  o.vis=true;o.pos=[b.x,b.y,b.z];b.parts=parts;
  const gy=hAt(b.x,b.z),hh=b.y-gy;if(hh<6){const ss=(b.wing>.5?.5:.18)*b.sc*(1-hh/8);s.sh.M=mtrs([b.x,gy+.05,b.z],[0,b.yaw,0]);s.sh.M[0]*=ss;s.sh.M[2]*=ss;s.sh.M[8]*=ss*.6;s.sh.M[10]*=ss*.6;s.sh.vis=true}}}
