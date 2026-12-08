// ===================== foxes (your GLB: assets/models/fox.glb, Khronos "Fox") =====================
// Ambient wildlife. The submitted model keeps its own skeleton (24 bones) and its three clips (survey / walk / run),
// sampled by tools/fox/export.mjs into data/fox.js and CPU-skinned here like the dragon.
// Behaviour: IDLE (survey clip: looks around) -> WANDER (walk) around its den -> FLEE (run) when Kael comes close.
// Kael is noticed at 11 m walking, 17 m sprinting, 4.5 m crouched; an attack swing or combat nearby scares it from 15 m.
// Clip playback is matched to ground speed: each locomotion clip's own stride speed is measured once from the planted
// paw (FOXA.nat) and the clip rate is speed / natural speed, so the paws do not skate. Body pitches with the slope.
// The submitted run clip is authored slowly (~1 m/s stride speed), so a fleeing fox plays it at up to 4.5x (a ~0.26 s gallop
// cycle, close to a real fox). Measured per paw over its stance phase (run 63): the walk clip's four paws agree (0.74–0.79 m/s),
// the gallop's do not (0.76–2.7 m/s); the stride lock (FXLOCK) holds the planted paws, and the contact floor (FFIK.floor)
// keeps the gallop's paws out of the ground.
const FOXA={on:1,n:9,sc:.0068,dist:75,nat:{walk:1,run:4},walkV:.95,runV:4.6,rateMax:6.5,fade:.25};const FOXES=[];
function foxDecode(){const D=FOX,nb=D.par.length;if(D.cd)return D;
 D.cd={};for(const c of D.clips){const u=b64u8(c.D);D.cd[c.name]={nf:c.nf,len:c.len,a:new Int16Array(u.buffer)}}
 D.nT=D.tB.filter(x=>x).length;D.tIdx=[];let k=0;for(let i=0;i<nb;i++)D.tIdx.push(D.tB[i]?k++:-1);
 const nv=D.nv,N8=new Int8Array(b64u8(D.N).buffer),W8=b64u8(D.W);D.restP=new Float32Array(b64u8(D.P).buffer);D.restN=new Float32Array(nv*3);D.Jb=b64u8(D.J);D.Wf=new Float32Array(nv*4);
 for(let i=0;i<nv;i++){D.restN[i*3]=N8[i*4]/127;D.restN[i*3+1]=N8[i*4+1]/127;D.restN[i*3+2]=N8[i*4+2]/127}for(let i=0;i<nv*4;i++)D.Wf[i]=W8[i]/255;
 D.U=new Float32Array(b64u8(D.U).buffer);D.I=new Uint16Array(b64u8(D.I).buffer);D.bone=n=>D.names.findIndex(x=>x.indexOf(n)>=0);
 D.feet=['b_LeftFoot02','b_RightFoot02','b_LeftHand','b_RightHand'].map(D.bone);
 // natural stride speed of each locomotion clip (model units -> metres): planted paw sweeps back at body speed
 const L=new Float32Array(nb*7),G=new Float32Array(nb*16);for(const name of['walk','run']){const c=D.cd[name],sp=[];
  for(const f of D.feet){let lo=1e9;const zs=[],ys=[];for(let i=0;i<c.nf;i++){foxLocal(name,i/(c.nf-1)*c.len,L,0);foxGlobals(L,G);zs.push(G[f*16+14]);ys.push(G[f*16+13]);lo=Math.min(lo,G[f*16+13])}
   for(let i=0;i<c.nf-1;i++)if(ys[i]<lo+2&&ys[i+1]<lo+2&&zs[i+1]<zs[i])sp.push((zs[i]-zs[i+1])/(c.len/(c.nf-1)))}
  sp.sort((a,b)=>a-b);if(sp.length)FOXA.nat[name]=sp[sp.length>>1]*FOXA.sc}
 return D}
// local pose (quat xyzw + translation) for clip time t; loop
function foxLocal(name,t,L,loop=1){const D=FOX,c=D.cd[name],nb=D.par.length,per=nb*4+D.nT*3;let u=c.len>0?t/c.len:0;u=loop?u-Math.floor(u):cl(u,0,1);
 const fp=u*(c.nf-1),f0=Math.min(c.nf-2,Math.floor(fp)),w=fp-f0,a=c.a,o0=f0*per,o1=o0+per;
 for(let i=0;i<nb;i++){const q0=o0+i*4,q1=o1+i*4;let s=a[q0]*a[q1]+a[q0+1]*a[q1+1]+a[q0+2]*a[q1+2]+a[q0+3]*a[q1+3]<0?-1:1;let x=a[q0]*(1-w)+a[q1]*w*s,y=a[q0+1]*(1-w)+a[q1+1]*w*s,z=a[q0+2]*(1-w)+a[q1+2]*w*s,ww=a[q0+3]*(1-w)+a[q1+3]*w*s;
  const l=Math.hypot(x,y,z,ww)||1,o=i*7;L[o]=x/l;L[o+1]=y/l;L[o+2]=z/l;L[o+3]=ww/l;const r=D.rest[i],ti=D.tIdx[i];
  if(ti<0){L[o+4]=r[0];L[o+5]=r[1];L[o+6]=r[2]}else{const p0=o0+nb*4+ti*3,p1=p0+per;for(let k=0;k<3;k++)L[o+4+k]=(a[p0+k]*(1-w)+a[p1+k]*w)*D.tS}}}
function foxGlobals(L,G){const D=FOX,nb=D.par.length;for(let i=0;i<nb;i++){const o=i*7,x=L[o],y=L[o+1],z=L[o+2],w=L[o+3];
 const m=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,L[o+4],L[o+5],L[o+6],1];
 const p=D.par[i];if(p<0){G.set(m,i*16);continue}const par=G.subarray(p*16,p*16+16);
 for(let c=0;c<4;c++)for(let r=0;r<4;r++)G[i*16+c*4+r]=par[r]*m[c*4]+par[4+r]*m[c*4+1]+par[8+r]*m[c*4+2]+par[12+r]*m[c*4+3]}}
function foxPlay(f,name,fade=FOXA.fade){if(f.clip===name)return;f.prev=f.clip;f.pt=f.ct;f.clip=name;f.ct=0;f.fade=fade>0?0:1;f.fadeT=fade}
function foxSample(f,dt,fit=0){const D=FOX,nb=D.par.length,L=f.L,L2=f.L2;f.ct+=dt*f.rate;f.pt+=dt*f.prate;if(f.fade<1)f.fade=Math.min(1,f.fade+dt/Math.max(.01,f.fadeT));
 foxLocal(f.clip,f.ct,L);if(f.fade<1&&f.prev){foxLocal(f.prev,f.pt,L2);const u=f.fade;
  for(let i=0;i<nb;i++){const o=i*7,s=L2[o]*L[o]+L2[o+1]*L[o+1]+L2[o+2]*L[o+2]+L2[o+3]*L[o+3]<0?-1:1;for(let k=0;k<4;k++)L[o+k]=L2[o+k]*(1-u)+L[o+k]*s*u;
   const l=Math.hypot(L[o],L[o+1],L[o+2],L[o+3])||1;for(let k=0;k<4;k++)L[o+k]/=l;for(let k=4;k<7;k++)L[o+k]=L2[o+k]*(1-u)+L[o+k]*u}}
 foxGlobals(L,f.G);if(fit){foxFit(f,dt);foxLock(f,dt)}else{f.fitM=null;f.lk=null}const G=f.G,S=f.S;for(let i=0;i<nb;i++){const B=D.ibm,bo=i*16;for(let r=0;r<3;r++)for(let c=0;c<4;c++)S[i*12+r*4+c]=G[i*16+r]*B[bo+c*4]+G[i*16+4+r]*B[bo+c*4+1]+G[i*16+8+r]*B[bo+c*4+2]+G[i*16+12+r]*B[bo+c*4+3]}}
function foxSkin(f){const D=FOX,S=f.S,p=D.restP,q=D.restN,J=D.Jb,W=D.Wf,P2=f.P,N2=f.N,sc=FOXA.sc;
 for(let v=0;v<D.nv;v++){const v3=v*3,v4=v*4,x=p[v3],y=p[v3+1],z=p[v3+2],nx=q[v3],ny=q[v3+1],nz=q[v3+2];let px=0,py=0,pz=0,ax=0,ay=0,az=0;
  for(let k=0;k<4;k++){const w=W[v4+k];if(w===0)continue;const o=J[v4+k]*12;px+=w*(S[o]*x+S[o+1]*y+S[o+2]*z+S[o+3]);py+=w*(S[o+4]*x+S[o+5]*y+S[o+6]*z+S[o+7]);pz+=w*(S[o+8]*x+S[o+9]*y+S[o+10]*z+S[o+11]);
   ax+=w*(S[o]*nx+S[o+1]*ny+S[o+2]*nz);ay+=w*(S[o+4]*nx+S[o+5]*ny+S[o+6]*nz);az+=w*(S[o+8]*nx+S[o+9]*ny+S[o+10]*nz)}
  P2[v3]=px*sc;P2[v3+1]=py*sc;P2[v3+2]=pz*sc;const l=Math.hypot(ax,ay,az)||1;N2[v3]=ax/l;N2[v3+1]=ay/l;N2[v3+2]=az/l}updGeo(f.geo,P2,N2)}
// ---- terrain fit (run 50): the submitted clips are authored on flat ground ----
// After the clip is sampled: the ground under the four paws gives a body pitch (nose up uphill) and roll; the body sinks
// if a paw would still have to reach down; then each leg gets the dragon's analytic two-bone IK (dLimbIK) on the fox's
// own bones (thigh→shank→hock with the metatarsus+paw carried rigidly; upper arm→forearm→paw), so every paw keeps its
// animated height above the ground under it. The head-down dip (eating, growling) now pivots on the hind paws and the
// forelegs fold, instead of the whole fox tipping about its belly with the front paws in the ground.
// Off beyond FFIK.dist (old slope pitch). FFIK.on=0 = old behaviour.
const FFIK={on:1,dist:40,maxP:.5,maxR:.4,maxSink:.12,k:10,floor:1,last:null};
// ---- paw contact floor (run 63) ----
// The submitted gallop clip pushes its paws lower than they ever are when the fox stands or walks: the hind paws to
// 2.4 cm and the right fore paw to 2.4 cm below their resting contact height, so on any ground they sank into it.
// foxFloor(i) = each paw's lowest height in the survey and walk clips (its real contact height: the fore paw's end bone
// sits ~4 cm above the sole); the terrain fit keeps every paw at least that high above its own ground, and only lifts
// paws that would go lower, so the stand and walk poses are unchanged. FFIK.floor=0 = old behaviour.
function foxFloor(i){const g=foxGaitCal();if(!g.floor){const Ls=foxLimbs();g.floor=Ls.map((l,k)=>Math.min(...['survey','walk'].filter(n=>g[n]).map(n=>g[n].minY[k])))}return g.floor[i]}
function foxLimbs(){const D=FOX;if(D.limbs)return D.limbs;const nb=D.par.length,f=n=>D.names.findIndex(x=>x.startsWith(n+'_'));
 const sub=r=>{const o=[];for(let i=0;i<nb;i++){let j=i;while(j>=0&&j!==r)j=D.par[j];if(j===r)o.push(i)}return o};
 const mk=(a,b,c,end,front)=>{const L={h:f(a),k:f(b),e:f(c),end:f(end),front};L.subH=sub(L.h);L.subK=sub(L.k);L.subE=sub(L.e);return L};
 D.limbs=[mk('b_LeftLeg01','b_LeftLeg02','b_LeftFoot01','b_LeftFoot02',0),mk('b_RightLeg01','b_RightLeg02','b_RightFoot01','b_RightFoot02',0),
  mk('b_LeftUpperArm','b_LeftForeArm','b_LeftHand','b_LeftHand',1),mk('b_RightUpperArm','b_RightForeArm','b_RightHand','b_RightHand',1)];return D.limbs}
// 3x3 row-major body rotation Rx(p)·Rz(r) (foxM's convention: +p = nose down, +r = +X side up)
function foxR(p,r){const cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r);return[cr,-sr,0,cp*sr,cp*cr,-sp,sp*sr,sp*cr,cp]}
// world matrix: T(x, y+sink, z)·Ry(yaw)·[rotation R about model point c]
function foxFitM(f,R,c,sink){const cy=Math.cos(f.yaw),sy=Math.sin(f.yaw),M=new Float32Array(16);
 const t=[c[0]-(R[0]*c[0]+R[1]*c[1]+R[2]*c[2]),c[1]-(R[3]*c[0]+R[4]*c[1]+R[5]*c[2]),c[2]-(R[6]*c[0]+R[7]*c[1]+R[8]*c[2])];
 for(let j=0;j<3;j++){const x=R[j],y=R[3+j],z=R[6+j];M[j*4]=cy*x+sy*z;M[j*4+1]=y;M[j*4+2]=-sy*x+cy*z}
 M[12]=f.x+cy*t[0]+sy*t[2];M[13]=f.y+sink+t[1];M[14]=f.z-sy*t[0]+cy*t[2];M[15]=1;return M}
function foxFit(f,dt){const G=f.G,Ls=foxLimbs(),sc=FOXA.sc,k=dt>0?1-Math.exp(-dt*FFIK.k):1;
 const mp=Ls.map(L=>[G[L.end*16+12]*sc,G[L.end*16+13]*sc,G[L.end*16+14]*sc]),cy=Math.cos(f.yaw),sy=Math.sin(f.yaw);
 const gh=mp.map(q=>hAt(f.x+cy*q[0]+sy*q[2],f.z-sy*q[0]+cy*q[2]));
 const zb=(mp[0][2]+mp[1][2])/2,zf=(mp[2][2]+mp[3][2])/2,hb=(gh[0]+gh[1])/2,hf=(gh[2]+gh[3])/2;
 const xl=(mp[0][0]+mp[2][0])/2,xr=(mp[1][0]+mp[3][0])/2,hl=(gh[0]+gh[2])/2,hr=(gh[1]+gh[3])/2;
 let tp=Math.abs(zf-zb)>.08?-Math.atan((hf-hb)/(zf-zb)):0,tr=Math.abs(xl-xr)>.04?Math.atan((hl-hr)/(xl-xr)):0;
 tp=cl(tp,-FFIK.maxP,FFIK.maxP);tr=cl(tr,-FFIK.maxR,FFIK.maxR);
 if(f.gp===undefined){f.gp=tp;f.gr=tr;f.gs=0;f.lk=null}f.gp+=(tp-f.gp)*k;f.gr+=(tr-f.gr)*k;
 // residual: paw height above its own ground minus its animated height above flat ground (+ = paw must come up)
 const res=M=>mp.map((q,i)=>{const L=Ls[i],w=[G[L.end*16+12]*sc,G[L.end*16+13]*sc,G[L.end*16+14]*sc],y=M[1]*w[0]+M[5]*w[1]+M[9]*w[2]+M[13],
  x=M[0]*w[0]+M[4]*w[1]+M[8]*w[2]+M[12],z=M[2]*w[0]+M[6]*w[1]+M[10]*w[2]+M[14];return hAt(x,z)+(FFIK.floor?Math.max(w[1],foxFloor(i)):w[1])-y});
 const c0=[0,0,0],r0=res(foxFitM(f,foxR(f.gp,f.gr),c0,0)),ts=cl(Math.min(0,...r0),-FFIK.maxSink,0);f.gs+=(ts-f.gs)*k;
 // head-down dip pivots on the hind paws (model point under their midpoint): body point q -> R·(piv + Rd·(q-piv))
 const dip=f.dip||0,R=foxR(f.gp,f.gr);let Rb=R,Md=foxFitM(f,R,c0,f.gs);
 if(dip){const Rp=foxR(dip,0),piv=[0,(mp[0][1]+mp[1][1])/2,zb];Rb=[0,1,2].map(i=>[0,1,2].map(j=>R[i*3]*Rp[j]+R[i*3+1]*Rp[3+j]+R[i*3+2]*Rp[6+j])).flat();
  const u=[0,1,2].map(i=>piv[i]-(Rp[i*3]*piv[0]+Rp[i*3+1]*piv[1]+Rp[i*3+2]*piv[2])),ru=[0,1,2].map(i=>R[i*3]*u[0]+R[i*3+1]*u[1]+R[i*3+2]*u[2]);
  Md=foxFitM(f,Rb,c0,f.gs);Md[12]+=cy*ru[0]+sy*ru[2];Md[13]+=ru[1];Md[14]+=-sy*ru[0]+cy*ru[2]}
 const r=res(Md),reach=[];
 // world-vertical offset into model space (yaw keeps vertical vertical): Rb^T·[0,r,0] / sc
 Ls.forEach((L,i)=>{if(Math.abs(r[i])<2e-4){reach.push(0);return}const v=r[i]/sc;reach.push(+dLimbIK(G,L,[Rb[3]*v,Rb[4]*v,Rb[5]*v]).toFixed(3))});
 f.fitM=Md;FFIK.last={p:+f.gp.toFixed(3),r:+f.gr.toFixed(3),sink:+f.gs.toFixed(3),res:r.map(v=>+v.toFixed(3)),reach}}
// ---- stride lock (run 51): planted paws stay put in the world ----
// The submitted walk clip's front and back paws sweep back at different speeds (≈0.5 vs 1.0 m/s at rate 1), so one clip
// rate can never match both: about 0.18 m of paw slide per metre walked was baked into the asset, and turning slid every
// planted paw sideways. Now each clip's stance phases are measured once per paw (paw within FXLOCK.thr of its lowest point
// and not moving forward). At touchdown the paw's world spot is pinned; every frame after the terrain fit the leg's
// two-bone IK (dLimbIK) pulls the paw back onto the pin, keeping the height the fit gave it above the local ground. At
// lift-off the leftover offset blends out over the swing. In the survey clip every paw is planted, so a fox turning on
// the spot keeps its paws still; a paw pulled too far (FXLOCK.maxD) or a leg stretched past FXLOCK.maxReach is released
// and makes a short lifted re-step. Only where the terrain fit runs (≤ FFIK.dist); a teleport or a sudden yaw jump drops
// every pin. FXLOCK.on=0 = old behaviour.
const FXLOCK={on:1,thr:.02,vFwd:.15,maxD:.16,slip:.015,maxReach:.985,T:.16,lift:.045,last:null};
function foxGaitCal(){const D=FOX;if(D.gait)return D.gait;const nb=D.par.length,L=new Float32Array(nb*7),G=new Float32Array(nb*16),Ls=foxLimbs(),N=64,sc=FOXA.sc;D.gait={};
 for(const name of['survey','walk','run']){const c=D.cd[name];if(!c)continue;const Y=Ls.map(()=>[]),Z=Ls.map(()=>[]);
  for(let k=0;k<N;k++){foxLocal(name,c.len*k/N,L);foxGlobals(L,G);Ls.forEach((l,i)=>{Y[i].push(G[l.end*16+13]*sc);Z[i].push(G[l.end*16+14]*sc)})}
  const dtc=c.len/N;D.gait[name]={N,len:c.len,minY:Y.map(y=>Math.min(...y)),st:Ls.map((l,i)=>{const mn=Math.min(...Y[i]);
   return Y[i].map((y,k)=>{const v=(Z[i][(k+1)%N]-Z[i][(k+N-1)%N])/(2*dtc);return y<mn+FXLOCK.thr&&v<FXLOCK.vFwd?1:0})})}}
 return D.gait}
function foxStance(f,i){const g=foxGaitCal()[f.clip];if(!g)return 0;const u=((f.ct%g.len)+g.len)%g.len/g.len;return g.st[i][Math.floor(u*g.N)%g.N]}
function foxLock(f,dt){const Ls=foxLimbs(),G=f.G,M=f.fitM,sc=FOXA.sc;if(!f.lk)f.lk=Ls.map(()=>({pin:null,off:null,ot:0,re:0}));
 const mv=f.lx===undefined?0:Math.hypot(f.x-f.lx,f.z-f.lz),dyw=f.lyaw===undefined?0:Math.abs(angd(f.yaw,f.lyaw)),jump=mv>1||dyw>.8;f.lx=f.x;f.lz=f.z;f.lyaw=f.yaw;
 const wp=l=>{const p=[G[l.end*16+12]*sc,G[l.end*16+13]*sc,G[l.end*16+14]*sc];return[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]]};
 // world-space shift (dx, dz) + lift, following the ground, turned into a model-space move of the limb end
 // The horizontal part is scaled down (bisection) until the leg reaches at most FXLOCK.maxReach (or the clip's own
 // extension, where the submitted clip already straightens the leg), so a pin never stretches a leg further; returns the scale used (1 = full shift) and the reach.
 const mvOf=(q,dx,dz,lift)=>{const dv=[dx,hAt(q[0]+dx,q[2]+dz)-hAt(q[0],q[2])+lift,dz];return[0,1,2].map(j=>(M[j*4]*dv[0]+M[j*4+1]*dv[1]+M[j*4+2]*dv[2])/sc)};
 const reachOf=(l,mv)=>{const H=gpos(G,l.h),K=gpos(G,l.k),A=gpos(G,l.e);return vlen(vsub(vadd(A,mv),H))/(vlen(vsub(K,H))+vlen(vsub(A,K)))};
 const shift=(l,q,dx,dz,lift)=>{const lim=Math.max(FXLOCK.maxReach,reachOf(l,[0,0,0])+.002);let s=1,mv=mvOf(q,dx,dz,lift);if(reachOf(l,mv)>lim){let a=0,b=1;for(let it=0;it<7;it++){const m=(a+b)/2;if(reachOf(l,mvOf(q,dx*m,dz*m,lift))>lim)b=m;else a=m}s=a;mv=mvOf(q,dx*s,dz*s,lift)}
  return[s,dLimbIK(G,l,mv)]};
 const info=[];let slip=0;
 Ls.forEach((l,i)=>{const k=f.lk[i];if(jump||!FXLOCK.on){k.pin=null;k.off=null;info.push('-');return}
  const q=wp(l),st=foxStance(f,i);
  if(k.pin&&!st){k.off=[k.pin[0]-q[0],k.pin[1]-q[2]];k.ot=0;k.re=0;k.pin=null}
  if(st&&!k.pin&&!(k.off&&k.re)){k.pin=[q[0],q[2]];k.off=null;k.sl=0}
  if(k.pin){const dx=k.pin[0]-q[0],dz=k.pin[1]-q[2],d=Math.hypot(dx,dz);
   if(d>FXLOCK.maxD){k.off=[dx,dz];k.ot=0;k.re=1;k.pin=null}
   else{const[sh,r]=d>1e-5?shift(l,q,dx,dz,0):[1,0];slip+=d;info.push(+r.toFixed(3));
    // leg would over-stretch: a few mm short (a straight leg in the clip) just slips that much; more than
    // FXLOCK.slip in total over the pin lets go where the paw is drawn now and re-steps from there
    if(sh<1){const e=(1-sh)*d;k.sl+=e;if(k.sl>FXLOCK.slip){k.off=[dx*sh,dz*sh];k.ot=0;k.re=1;k.pin=null}else{k.pin[0]-=dx*(1-sh);k.pin[1]-=dz*(1-sh)}}return}}
  if(k.off){k.ot+=dt;const u=Math.min(1,k.ot/FXLOCK.T),w=1-u*u*(3-2*u),lift=k.re?Math.sin(Math.PI*u)*FXLOCK.lift:0;
   if(u>=1){k.off=null;k.re=0;info.push('·');return}const[sh]=shift(l,q,k.off[0]*w,k.off[1]*w,lift);if(sh<1){k.off[0]*=sh;k.off[1]*=sh}info.push(k.re?'R':'r');return}
  info.push('·')});
 FXLOCK.last={clip:f.clip,slip:+slip.toFixed(3),info}}
// world matrix: translate, yaw (model faces +Z), pitch with the slope (nose up uphill)
function foxM(f){if(f.fitM)return f.fitM;const pt=f.pitch+(f.dip||0),cy=Math.cos(f.yaw),sy=Math.sin(f.yaw),cp=Math.cos(pt),sp=Math.sin(pt),M=new Float32Array(16);
 M[0]=cy;M[1]=0;M[2]=-sy;M[4]=sy*sp;M[5]=cp;M[6]=cy*sp;M[8]=sy*cp;M[9]=-sp;M[10]=cy*cp;M[12]=f.x;M[13]=f.y;M[14]=f.z;M[15]=1;return M}
function foxSpot(R){for(let t=0;t<400;t++){const a=R()*6.283,d=170+R()*480,x=Math.cos(a)*d,z=Math.sin(a)*d;const zn=zoneAt(x,z);
  if((zn==='forest'||zn==='dense')&&depthAt(x,z)<.01&&Math.abs(hAt(x+1,z)-hAt(x-1,z))<.9&&Math.abs(hAt(x,z+1)-hAt(x,z-1))<.9)return[x,z]}return[200,200]}
function foxInit(TX){if(typeof FOX==='undefined'||!FOXA.on)return;const D=foxDecode(),nb=D.par.length,R=mkRng(77);
 for(let i=0;i<FOXA.n;i++){const[hx,hz]=foxSpot(R),f={x:hx,z:hz,y:hAt(hx,hz),yaw:R()*6.283,pitch:0,hx,hz,st:'idle',t:0,dur:2+R()*5,tx:hx,tz:hz,v:0,
   clip:'survey',ct:R()*3,prev:null,pt:0,fade:1,fadeT:.25,rate:1,prate:1,L:new Float32Array(nb*7),L2:new Float32Array(nb*7),G:new Float32Array(nb*16),S:new Float32Array(nb*12),
   P:new Float32Array(D.nv*3),N:new Float32Array(D.nv*3),scared:0,id:i,trust:0,tame:0,dip:0,dipT:0,bait:null};
  f.geo=geo({P:new Float32Array(D.restP),N:new Float32Array(D.restN),U:D.U,C:new Float32Array(D.nv*3).fill(1),W:new Float32Array(D.nv),I:D.I},true);
  f.o=obj(f.geo,{tex:TX.fox,out:.012,shade:.9,pos:[f.x,f.y,f.z],cull:FOXA.dist+10});foxSample(f,0);foxSkin(f);f.o.M=foxM(f);FOXES.push(f)}}
// how far away a fox notices Kael
function foxAlertR(){if(P.dead)return 0;const atk=P.atk||P.heavy||P.rage>0;return(P.crouch||(P.st==='use'&&P.useK==='kneel')?4.5:P.spd>4.2?17:atk?15:11)*(typeof hcWildMul!=='undefined'?hcWildMul():1)}
function updateFoxes(dt){if(!FOXES.length)return;const R=Math.random,aR0=foxAlertR();foxRestore();updateBaits(dt);if(FWARN.on&&FOXES.some(f=>f.tame))foxMarks(dt);
 for(const f of FOXES){const dpx=f.x-P.x,dpz=f.z-P.z,dp=Math.hypot(dpx,dpz);if(dp>220&&f.st!=='flee'&&!f.tame){f.t+=dt;continue}
  f.t+=dt;let want=0;f.dipT=0;const aR=aR0*(1-.45*f.trust/100);
  if(f.tame)want=foxPet(f,dt,dp);
  else{
  if(dp<aR&&f.st!=='flee'){if(f.st==='approach'||f.st==='eat')note('Tilki ürktü ve kaçtı: yemden uzak dur, EĞİL');f.st='flee';f.t=0;f.scared=1}
  if((f.st==='idle'||f.st==='wander')&&f.scared<.3){const b=foxBaitFor(f);if(b){f.st='approach';f.t=0;f.bait=b;b.fox=f}}
  if(f.st==='approach'){const b=f.bait;if(!b||b.gone){f.st='idle';f.t=0;f.dur=1}else{const dx=b.x-f.x,dz=b.z-f.z,d=Math.hypot(dx,dz),kb=Math.hypot(P.x-b.x,P.z-b.z);f.tyaw=Math.atan2(dx,dz);
   // cautious: stops and watches while Kael is too close to the bait, gives up after a while
   if(kb<FTAME.back){want=0;f.dipT=0;if(f.t>FTAME.wait){f.st='idle';f.t=0;f.dur=4;b.fox=null;f.bait=null}}else want=FTAME.creep*cl(d/1.5,.35,1);
   if(d<FTAME.eatR){f.st='eat';f.t=0;f.v=0;want=0}}}
  if(f.st==='eat'){const b=f.bait;want=0;f.dipT=FTAME.dip;if(!b||b.gone){f.st='idle';f.t=0;f.dur=2}else{const dx=b.x-f.x,dz=b.z-f.z;f.tyaw=Math.atan2(dx,dz);
   if(f.t>FTAME.eatT)foxAte(f,b)}}
  }
  if(f.st==='flee'){want=FOXA.runV;const ay=Math.atan2(dpx,dpz);f.tyaw=ay+Math.sin(f.t*1.7+f.id)*.35;if(dp>34&&f.t>2.5){f.st='idle';f.t=0;f.dur=3+R()*4;f.hx=f.x;f.hz=f.z}}
  else if(f.st==='idle'){if(f.t>f.dur){f.st='wander';f.t=0;const a=R()*6.283,d=4+R()*16;f.tx=f.hx+Math.cos(a)*d;f.tz=f.hz+Math.sin(a)*d}}
  else if(f.st==='wander'){const dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz);f.tyaw=Math.atan2(dx,dz);want=FOXA.walkV*cl(d/1.2,.35,1);if(d<.4||f.t>25){f.st='idle';f.t=0;f.dur=3+R()*6}}
  // turn toward target heading, then move; water and steep ground turn it around
  if(f.tyaw!==undefined&&(want>0||f.st==='eat'||f.st==='approach'||f.tame)){let da=f.tyaw-f.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));const tr=(f.st==='flee'||f.tame?5:2.4)*dt;f.yaw+=cl(da,-tr,tr);if(Math.abs(da)>1.4&&!f.tame)want*=.4}
  f.v+=(want-f.v)*Math.min(1,dt*(want>f.v?3:5));
  const fx=Math.sin(f.yaw),fz=Math.cos(f.yaw),nx=f.x+fx*f.v*dt,nz=f.z+fz*f.v*dt;
  if(depthAt(nx+fx*.6,nz+fz*.6)>.05||Math.abs(nx)>WS-40||Math.abs(nz)>WS-40){f.yaw+=PI*.6;f.v*=.5;if(f.st==='wander'){f.st='idle';f.t=0;f.dur=1}}else{f.x=nx;f.z=nz}
  f.y=hAt(f.x,f.z);const pf=hAt(f.x+fx*.45,f.z+fz*.45),pb=hAt(f.x-fx*.45,f.z-fz*.45);f.pitch+=(cl(Math.atan2(pb-pf,.9),-.45,.45)-f.pitch)*Math.min(1,dt*8);f.dip+=(f.dipT+(f.dipT?Math.sin(f.t*9)*.04:0)-f.dip)*Math.min(1,dt*6);
  // clip from speed; playback rate = ground speed / clip stride speed
  const clip=f.v>2.2?'run':f.v>.12?'walk':'survey';foxPlay(f,clip);f.prate=f.rate;f.rate=clip==='survey'?1:cl(f.v/FOXA.nat[clip],.3,FOXA.rateMax);f.scared=Math.max(0,f.scared-dt*.2)}}
function drawFoxes(){const dmax=FOXA.dist*GFX.animK,dt=GT.dt||1/60;for(const f of FOXES){const d=Math.hypot(f.x-CAM.tx,f.z-CAM.tz),vis=d<dmax;f.o.vis=vis;if(!vis)continue;
 // far foxes animate at a lower rate
 f.acc=(f.acc||0)+dt;if(d>35&&f.acc<1/20)continue;foxSample(f,f.acc,FFIK.on&&d<FFIK.dist);f.acc=0;foxSkin(f);f.o.M=foxM(f);f.o.pos=[f.x,f.y,f.z]}}
// test/look-dev hook: hide or restore the grass (returns the previous instance count)
function foxGrass(n){if(!grassGeo)return 0;const o=grassGeo.n;if(n>=0)grassGeo.n=n;return o}

// ===================== fox taming + fox companion (features 4 + 5) =====================
// Taming (the old game's fox method, yaban.html): crouch, drop raw meat on the ground with ETKİLEŞ while a wild fox is within
// 20 m, then back off at least 7 m. A calm fox creeps to the bait, eats it (head down), and gains 50 trust; a fox that has
// eaten once lets Kael come closer before it bolts. Two baits -> tamed. Standing up close or swinging the sword scares it off;
// hitting a wild fox makes it yelp, flee and forget all trust (no damage, no loot).
// Companion: a tamed fox trots after Kael (runs to catch up, sits and looks around when he stops) and, when he stands still,
// sniffs out the nearest unopened chest within 45 m: it runs there, yips and waits by it until the chest is opened or Kael
// walks away. Tamed foxes are saved (SYS.foxes = fox ids) and rejoin Kael on load.
const FTAME={baitR:20,back:7,creep:.75,eatR:.55,eatT:3.2,dip:.32,wait:40,gain:50,max:2,sniffR:45,sniffIdle:2.5,follow:2.3};const BAITS=[];let baitGeo=null;
function foxRestore(){if(FTAME.restored)return;FTAME.restored=1;const ids=SYS.foxes||[];for(const id of ids){const f=FOXES[id];if(!f)continue;f.tame=1;f.trust=100;foxNear(f)}}
function foxNear(f){const a=P.yaw+PI+1.1;f.x=P.x+Math.sin(a)*FTAME.follow;f.z=P.z+Math.cos(a)*FTAME.follow;f.y=hAt(f.x,f.z);f.st='pet';f.t=0;f.v=0}
const foxTameN=()=>FOXES.filter(f=>f.tame).length;
// ETKİLEŞ fallback: drop bait for a wild fox nearby. Returns true when it handled the button.
function foxInteract(){let n=null,nd=FTAME.baitR;for(const f of FOXES){if(f.tame)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<nd){nd=d;n=f}}if(!n)return false;
 if(foxTameN()>=FTAME.max){note('En fazla '+FTAME.max+' tilki yoldaşın olabilir');return true}
 if(!P.crouch){note('Tilki ürkek: EĞİL, sonra yere et bırak');return true}if(SYS.meat<1){note('Çiğ et yok (kurtlardan düşer, tüccardan alınır)');return true}
 if(BAITS.some(b=>!b.gone&&Math.hypot(b.x-P.x,b.z-P.z)<4)){note('Burada zaten yem var. 7 m geri çekil ve bekle.');return true}
 const x=P.x+Math.sin(P.yaw)*.7,z=P.z+Math.cos(P.yaw)*.7;startUse('kneel',[x,z],.75,()=>{dropBait(x,z);P.crouch=true});return true}
function dropBait(x,z){if(SYS.meat<1)return null;SYS.meat--;if(!baitGeo){const g=G();box(g,-.11,0,-.07,.11,.07,.07,[.55,.13,.12],[.72,.26,.22]);box(g,-.04,.02,-.1,.05,.09,.1,[.86,.8,.7]);baitGeo=geo(g)}
 const b={x,z,t:0,gone:0,fox:null,ob:obj(baitGeo,{shade:1,pos:[x,0,z],cull:120})};b.ob.M=mtrs([x,hAt(x,z),z],[0,Math.random()*6,0]);BAITS.push(b);
 note('Yem bırakıldı. En az '+FTAME.back+' m geri çekil ve eğilip bekle.');save(P);return b}
function updateBaits(dt){for(let i=BAITS.length-1;i>=0;i--){const b=BAITS[i];b.t+=dt;if(b.gone||b.t>300){if(b.fox){b.fox.bait=null;b.fox=null}unobj(b.ob);BAITS.splice(i,1)}}}
// the nearest free bait this fox can smell, only once Kael has backed off
function foxBaitFor(f){let best=null,bd=FTAME.baitR+4;for(const b of BAITS){if(b.gone||b.fox)continue;const d=Math.hypot(b.x-f.x,b.z-f.z);if(d<bd&&Math.hypot(P.x-b.x,P.z-b.z)>=FTAME.back){bd=d;best=b}}return best}
function foxAte(f,b){b.gone=1;const bi=BAITS.indexOf(b);if(bi>=0){unobj(b.ob);BAITS.splice(bi,1)}b.fox=null;f.bait=null;f.trust=Math.min(100,f.trust+FTAME.gain);f.st='idle';f.t=0;f.dur=2+Math.random()*2;foxYip(f);
 if(f.trust>=100&&foxTameN()<FTAME.max){f.tame=1;f.st='pet';f.t=0;SYS.foxes=(SYS.foxes||[]).filter(i=>i!==f.id).concat([f.id]);SYS.tamed++;addXP(40,P);
  note('[Sistem] Tilki evcilleşti! Peşinden gelir ve yakındaki açılmamış sandıkları koklayıp bulur.','gold');questEvent('tame',f)}
 else note('Tilki yemi yedi. Güven %'+f.trust+(f.trust<100?' — bir yem daha':''));save(P)}
function foxYip(f){if(typeof sfx==='undefined')return;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>40)return;const v=.16*(1-d/45);sfx.tone(.09,900,1400,v,'triangle');setTimeout(()=>sfx.tone(.11,1000,1500,v,'triangle'),130)}
function foxYelp(f){if(typeof sfx==='undefined')return;sfx.tone(.28,1500,600,.2,'sawtooth')}
// Kael's swing reached a wild fox: it yelps, bolts and forgets its trust (foxes take no damage)
function foxHit(f){if(f.tame)return;foxYelp(f);if(f.bait){f.bait.fox=null;f.bait=null}f.trust=0;f.st='flee';f.t=0;f.scared=1;f.v=FOXA.runV;floatText(f.x,f.y+.7,f.z,'!','red')}
function foxSwing(r,arc){const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);let n=0;for(const f of FOXES){if(f.tame)continue;const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d>r+.4)continue;
  if(d>.8&&Math.abs(angd(Math.atan2(dx,dz),P.yaw))>arc)continue;foxHit(f);n++}return n}
// nearest unopened chest within reach of the fox's nose
function foxChest(f){let best=-1,bd=FTAME.sniffR;if(typeof CHESTS==='undefined')return-1;for(const[i,c]of CHESTS.entries()){if(SYS.chests&&SYS.chests[i])continue;const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<bd){bd=d;best=i}}return best}
// companion step: returns the wanted speed and sets f.tyaw
function foxPet(f,dt,dp){if(!P.alive){f.tyaw=f.yaw;return 0}if(dp>70){foxNear(f);return 0}
 // scout: hide while a fight is on, growl at an unaware foe nearby (FWARN)
 const sc=foxScout(f,dt);if(sc!==null)return sc;
 const still=(P.spd||0)<.3&&P.st==='move';f.stillT=still?(f.stillT||0)+dt:0;
 if(f.st==='sniff'){const c=CHESTS[f.chest];if(!c||(SYS.chests&&SYS.chests[f.chest])||dp>FTAME.sniffR+12){f.st='pet';f.t=0}else{const dx=c.x-f.x,dz=c.z-f.z,d=Math.hypot(dx,dz);
   if(d>1.3){f.tyaw=Math.atan2(dx,dz);return d>6?FOXA.runV*.8:FOXA.walkV*1.4}const kx=P.x-f.x,kz=P.z-f.z;f.tyaw=Math.atan2(kx,kz);if(!f.yipped||f.t-f.yipped>4){f.yipped=f.t;foxYip(f)}return 0}}
 if(f.stillT>FTAME.sniffIdle&&f.st==='pet'&&f.t>3){const ci=foxChest(f);if(ci>=0&&ci!==f.lastChest){f.st='sniff';f.chest=ci;f.lastChest=ci;f.t=0;f.yipped=0;note('[Tilki] Bir şey kokladı… peşinden git.','gold');return 0}}
 // follow slot: behind Kael, one side per fox
 const i=FOXES.filter(o=>o.tame).indexOf(f),a=P.yaw+PI+(i?-1.1:1.1),gx=P.x+Math.sin(a)*FTAME.follow,gz=P.z+Math.cos(a)*FTAME.follow,dx=gx-f.x,dz=gz-f.z,d=Math.hypot(dx,dz);
 if(d<.5){f.tyaw=Math.atan2(P.x-f.x,P.z-f.z);return 0}f.tyaw=Math.atan2(dx,dz);const pv=Math.max(P.spd||0,0);return d>5?Math.min(FOXA.runV*1.5,pv+3):cl(d*1.2,.3,Math.max(d>1.5?2:FOXA.walkV,pv*1.05))}
// ===================== fox companion scouting (FWARN) =====================
// A tamed fox keeps out of fights and warns Kael about foes that haven't noticed him yet.
// - hide: an awake foe (not idle/wandering/patrolling/asleep) within FWARN.fight m of Kael, or within FWARN.near m of the fox.
//   The fox runs to a spot FWARN.hideD m from Kael on the side away from that foe, bolts straight away from any awake foe
//   closer than FWARN.near m, and comes back to heel FWARN.calm s after the last awake foe is gone. Foes never target it.
// - warn: while calm, every FWARN.scan s the fox looks for the nearest unaware foe (calm state, awareness < .5) within
//   FWARN.r m of Kael (FWARN.rCrouch while Kael sneaks). It stops, points at it nose-low for FWARN.hold s with a low growl,
//   says which kind and which side, and the foe gets a gold "!" mark until it notices Kael or FWARN.mark s pass.
//   Each foe is pointed out once per FWARN.again s. The growl is quiet: it doesn't raise the foe's awareness.
// FWARN.on=0 turns both off (the fox just follows, as in run 42).
const FWARN={on:1,fight:16,near:7,hideD:8,calm:3,scan:.5,r:32,rCrouch:40,hold:2.6,mark:9,again:90,dip:.12};
const fwCalm=(o)=>!!CBT_CALM[o.st]||(o.st==='alert'&&(o.aware||0)<.5);
function foxFoeName(o){if(typeof wolves!=='undefined'&&wolves.includes(o))return'kurt';if(o.skel)return skelName(o).toLowerCase();
 if(typeof CROCS!=='undefined'&&CROCS.includes(o))return'timsah';if(typeof SPIDERS!=='undefined'&&SPIDERS.includes(o))return'dev örümcek';if(typeof DRAGON!=='undefined'&&o===DRAGON)return'ejderha';return o.big?'büyük goblin':o.archer?'goblin okçu':'goblin'}
function foxSide(o){const a=angd(Math.atan2(o.x-P.x,o.z-P.z),P.yaw);return Math.abs(a)<.7?'önünde':Math.abs(a)>2.3?'arkanda':a>0?'solunda':'sağında'}
// nearest awake foe that makes this a fight (or null)
function foxThreat(f){let best=null,bd=1e9;for(const o of foes()){if(o.buried||fwCalm(o))continue;const dk=Math.hypot(o.x-P.x,o.z-P.z),df=Math.hypot(o.x-f.x,o.z-f.z);
  if(dk>FWARN.fight&&df>FWARN.near)continue;const d=Math.min(dk,df);if(d<bd){bd=d;best=o}}return best}
function foxScout(f,dt){if(!FWARN.on)return null;f.thrT=(f.thrT||0)-dt;if(f.thrT<=0){f.thrT=.25;f.thr=foxThreat(f)}const th=f.thr&&!f.thr.dead?f.thr:null;
 if(th){if(f.st!=='hide'){f.st='hide';f.t=0;f.warnFoe=null;if(!f.hidNote||GT.clock-f.hidNote>20){f.hidNote=GT.clock;note('[Tilki] Kavgadan uzak duruyor.','gold')}}f.calmT=0}
 if(f.st==='hide'){if(!th){f.calmT=(f.calmT||0)+dt;if(f.calmT>FWARN.calm){f.st='pet';f.t=0;return null}}
  // bolt from an awake foe that is too close, otherwise go to the far side of Kael
  let fx=0,fz=0;for(const o of foes()){if(o.buried||fwCalm(o))continue;const dx=f.x-o.x,dz=f.z-o.z,d=Math.hypot(dx,dz);if(d<FWARN.near&&d>1e-3){const w=(FWARN.near-d)/d;fx+=dx*w;fz+=dz*w}}
  if(fx||fz){f.tyaw=Math.atan2(fx,fz);return FOXA.runV}
  const src=th||f.lastThr;if(th)f.lastThr=th;let ax=0,az=-1;if(src){ax=P.x-src.x;az=P.z-src.z;const l=Math.hypot(ax,az)||1;ax/=l;az/=l}
  const gx=P.x+ax*FWARN.hideD,gz=P.z+az*FWARN.hideD,dx=gx-f.x,dz=gz-f.z,d=Math.hypot(dx,dz);
  if(d<.8){if(src)f.tyaw=Math.atan2(src.x-f.x,src.z-f.z);return 0}f.tyaw=Math.atan2(dx,dz);return d>3?FOXA.runV:cl(d*1.2,.4,2)}
 if(f.st==='warn'){const o=f.warnFoe;if(!o||o.dead||!fwCalm(o)||(o.aware||0)>=.5||f.t>FWARN.hold){f.st='pet';f.t=0;f.warnFoe=null;return null}
  f.tyaw=Math.atan2(o.x-f.x,o.z-f.z);f.dipT=FWARN.dip;return 0}
 if(f.st!=='pet')return null;
 f.scanT=(f.scanT||Math.random()*FWARN.scan)-dt;if(f.scanT>0)return null;f.scanT=FWARN.scan;
 const r=P.crouch?FWARN.rCrouch:FWARN.r;let best=null,bd=r;for(const o of foes()){if(o.buried||o===DRAGON||!fwCalm(o)||(o.aware||0)>=.5)continue;
  if(o.foxSeen&&GT.clock-o.foxSeen<FWARN.again)continue;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;best=o}}
 if(!best)return null;
 // only one fox points at a given foe
 for(const g of FOXES)if(g!==f&&g.warnFoe===best)return null;
 best.foxSeen=GT.clock;best.foxMark=GT.clock+FWARN.mark;f.st='warn';f.t=0;f.warnFoe=best;foxGrowl(f);
 note('[Tilki] Hırlıyor: '+foxSide(best)+' bir '+foxFoeName(best)+' var ('+Math.round(bd)+' m).','gold');f.tyaw=Math.atan2(best.x-f.x,best.z-f.z);return 0}
function foxGrowl(f){if(typeof sfx==='undefined')return;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>40)return;sfx.tone(.55,150,110,.12*(1-d/45),'sawtooth')}
// gold "!" over foes the fox pointed out, until they notice Kael or the mark runs out
function foxMarks(dt){FWARN.mT=(FWARN.mT||0)-dt;if(FWARN.mT>0)return;FWARN.mT=1.2;for(const o of foes()){if(!o.foxMark)continue;
  if(GT.clock>o.foxMark||o.dead||!fwCalm(o)||(o.aware||0)>=.5){o.foxMark=0;continue}if(Math.hypot(o.x-P.x,o.z-P.z)<60)floatText(o.x,(o.y||hAt(o.x,o.z))+(o.big?3:o===DRAGON?5:1.9),o.z,'!','gold')}}
