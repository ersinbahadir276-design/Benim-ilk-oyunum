// ===================== the dragon (your GLB: Tarisland Dragon) =====================
// Skeleton animation from the embedded clips (cross-faded), CPU skinning like the hero. Learnable pattern:
// GROUND  roar -> walk in -> CLAW (2.4 s raised claw + red circle) -> 1.7 s open -> second claw -> take-off
// AIR     hover -> FIRE BREATH (rears up and inhales 2.7 s, red line on the ground) -> sweep leaves burning ground -> x2
// LAND    down (shockwave circle) -> 3.2 s tired and open -> back to ground pattern
const DS=.2;let DRAGON=null;const BURNS=[],FLAMES=[];
const b64u8=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function dragonInit(TX){const D=DRG,nb=D.par.length,groups=[];
 D.clipData={};for(const c of D.clips){const u=b64u8(c.D);D.clipData[c.name]={nf:c.nf,len:c.len,a:new Int16Array(u.buffer)}}
 D.nT=D.tB.filter(x=>x).length;D.tIdx=[];let k=0;for(let i=0;i<nb;i++)D.tIdx.push(D.tB[i]?k++:-1);
 for(let gi=0;gi<D.groups.length;gi++){const g=D.groups[gi],P0=new Float32Array(b64u8(g.P).buffer),N8=new Int8Array(b64u8(g.N).buffer),U=new Float32Array(b64u8(g.U).buffer),J=b64u8(g.J),W8=b64u8(g.W),I=new Uint16Array(b64u8(g.I).buffer);
  const nv=g.nv,N=new Float32Array(nv*3),W=new Float32Array(nv*4);for(let i=0;i<nv;i++){N[i*3]=N8[i*4]/127;N[i*3+1]=N8[i*4+1]/127;N[i*3+2]=N8[i*4+2]/127}for(let i=0;i<nv*4;i++)W[i]=W8[i]/255;
  const s={restP:P0,restN:N,J,W,nv,P:new Float32Array(nv*3),N:new Float32Array(nv*3)};s.geo=geo({P:P0,N,U,C:new Float32Array(nv*3).fill(1),W:new Float32Array(nv),I},true);
  s.o=obj(s.geo,{tex:TX['d_'+gi],out:.0,shade:.85,pos:[0,0,0],cull:240,ds:1});groups.push(s)}
 const d={x:LAIR[0],z:LAIR[1],y:0,yaw:PI,hp:1400,max:1400,st:'sleep',t:0,clip:'stand',ct:0,prev:null,pt:0,fade:0,fadeT:.3,speed:1,claws:0,breaths:0,aware:0,ls:[0,0],group:'dragon',eye:4,hyaw:0,
  groups,G:new Float32Array(nb*16),S:new Float32Array(nb*12),L:new Float32Array(nb*10),L2:new Float32Array(nb*10),dead:0,flash:0,hitDone:false,breathA:null,breathB:null,emitT:0,dmgT:0,M:MID,spawn:[LAIR[0],LAIR[1]]};
 d.hostile=()=>d.st!=='sleep'&&d.st!=='return'&&!d.dead;d.open=()=>d.st==='tired'||d.st==='stagger'||(d.st==='claw'&&d.ct>3.5&&d.ct<5.2);
 d.alt=()=>{const p=dBone(d,D.pelvis);return p[1]-hAt(d.x,d.z)-2.8};
 d.hurt=(dmg,dx,dz)=>{if(d.dead)return false;d.hp-=dmg;d.flash=1;dReactHit(d,dmg,dx,dz);if(d.st==='sleep'){dWake(d)}if(d.hp<=0){d.hp=0;d.dead=1;d.st='dead';d.t=0;dPlay(d,'die',.4);return true}return false};
 d.onParried=()=>{if(d.st==='claw'){d.st='stagger';d.t=0;dPlay(d,'taitou',.25);d.flash=1}};
 d.hitPts=()=>[[...dBone(d,D.bones.chest),1.7],[...dBone(d,D.pelvis),1.7],[...dBone(d,D.bones.neck),1.1],[...dBone(d,D.headBone),.95],[...dBone(d,D.rHand),.7],[...dBone(d,D.lHand),.7]];
 d.calmDown=()=>{if(!d.dead&&d.hostile()){d.st='return';d.t=0;dPlay(d,'walk',.4)}};
 d.onKilled=()=>{SYS.dragon=1;addXP(1500,P);SYS.pts+=5;note('[Sistem] EJDERHA ALT EDİLDİ! +1500 XP · +5 stat puanı','gold');note('[Sistem] Unvan kazanıldı: «Ejder Avcısı»','gold');SYS.titles.push('Ejder Avcısı');SYS.title='Ejder Avcısı';save(P)};
 D.bones={chest:D.names.findIndex(n=>n.startsWith('Bip001-Spine2')),neck:D.names.findIndex(n=>n.startsWith('Bip001-Neck1'))};
 DRAGON=d;dPlay(d,'stand',0);dSample(d,0);dSkinMats(d);dSkin(d)}
function dPlay(d,name,fade=.3,speed=1){if(d.clip===name&&fade>0)return;d.prev=d.clip;d.pt=d.ct;d.clip=name;d.ct=0;d.fade=fade>0?0:1;d.fadeT=fade;d.speed=speed}
// local TRS of every bone for clip `name` at time t, into arr (q xyzw, t xyz, s xyz)
function dLocal(name,t,arr,loop){const D=DRG,c=D.clipData[name],nb=D.par.length,fr=D.fps*(loop?(t%c.len):Math.min(t,c.len)),i0=Math.min(c.nf-1,Math.floor(fr)),i1=Math.min(c.nf-1,i0+1),a=fr-i0,stride=nb*4+D.nT*3;
 const A=c.a,o0=i0*stride,o1=i1*stride;
 for(let i=0;i<nb;i++){const q0=o0+i*4,q1=o1+i*4;let x1=A[q1],y1=A[q1+1],z1=A[q1+2],w1=A[q1+3];const x0=A[q0],y0=A[q0+1],z0=A[q0+2],w0=A[q0+3];if(x0*x1+y0*y1+z0*z1+w0*w1<0){x1=-x1;y1=-y1;z1=-z1;w1=-w1}
  let x=x0+(x1-x0)*a,y=y0+(y1-y0)*a,z=z0+(z1-z0)*a,w=w0+(w1-w0)*a;const l=Math.hypot(x,y,z,w)||1,o=i*10;arr[o]=x/l;arr[o+1]=y/l;arr[o+2]=z/l;arr[o+3]=w/l;
  const ti=D.tIdx[i];if(ti>=0){const s=D.tScale[i],p0=o0+nb*4+ti*3,p1=o1+nb*4+ti*3;arr[o+4]=(A[p0]+(A[p1]-A[p0])*a)*s;arr[o+5]=(A[p0+1]+(A[p1+1]-A[p0+1])*a)*s;arr[o+6]=(A[p0+2]+(A[p1+2]-A[p0+2])*a)*s}
  else{const r=D.restT[i];arr[o+4]=r[0];arr[o+5]=r[1];arr[o+6]=r[2]}const sc=D.restS[i];arr[o+7]=sc[0];arr[o+8]=sc[1];arr[o+9]=sc[2]}}
const DLOOP={stand:1,walk:1,skill08:1};
function dSample(d,dt){const D=DRG,nb=D.par.length,L=d.L,L2=d.L2;d.ct+=dt*d.speed;d.pt+=dt;if(d.fade<1)d.fade=Math.min(1,d.fade+dt/Math.max(.01,d.fadeT));
 dLocal(d.clip,d.ct,L,DLOOP[d.clip]);if(d.fade<1&&d.prev){dLocal(d.prev,d.pt,L2,DLOOP[d.prev]);const f=d.fade;
  for(let i=0;i<nb;i++){const o=i*10;let s=L2[o]*L[o]+L2[o+1]*L[o+1]+L2[o+2]*L[o+2]+L2[o+3]*L[o+3]<0?-1:1;for(let k=0;k<4;k++)L[o+k]=L2[o+k]*(1-f)+L[o+k]*s*f;const l=Math.hypot(L[o],L[o+1],L[o+2],L[o+3])||1;for(let k=0;k<4;k++)L[o+k]/=l;for(let k=4;k<10;k++)L[o+k]=L2[o+k]*(1-f)+L[o+k]*f}}
 // globals (column-major 4x4) and skin matrices (3x4 rows) = G * IBM
 const G=d.G;for(let i=0;i<nb;i++){const o=i*10,x=L[o],y=L[o+1],z=L[o+2],w=L[o+3],sx=L[o+7],sy=L[o+8],sz=L[o+9];
  const m=[(1-2*(y*y+z*z))*sx,2*(x*y+z*w)*sx,2*(x*z-y*w)*sx,0,2*(x*y-z*w)*sy,(1-2*(x*x+z*z))*sy,2*(y*z+x*w)*sy,0,2*(x*z+y*w)*sz,2*(y*z-x*w)*sz,(1-2*(x*x+y*y))*sz,0,L[o+4],L[o+5],L[o+6],1];
  const p=D.par[i],par=p<0?D.roots[i]:G.subarray(p*16,p*16+16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)G[i*16+c*4+r]=par[r]*m[c*4]+par[4+r]*m[c*4+1]+par[8+r]*m[c*4+2]+par[12+r]*m[c*4+3]}}
// skin matrices (3x4 rows) = G * IBM, after the terrain fit has moved the leg bones
function dSkinMats(d){const D=DRG,nb=D.par.length,G=d.G,S=d.S;for(let i=0;i<nb;i++){const g=G.subarray(i*16,i*16+16),B=D.ibm[i];for(let r=0;r<3;r++)for(let c=0;c<4;c++)S[i*12+r*4+c]=g[r]*B[c*4]+g[4+r]*B[c*4+1]+g[8+r]*B[c*4+2]+g[12+r]*B[c*4+3]}}
function dSkin(d){const S=d.S;for(const s of d.groups){const p=s.restP,q=s.restN,J=s.J,W=s.W,P2=s.P,N2=s.N;
 for(let v=0;v<s.nv;v++){const v3=v*3,v4=v*4,x=p[v3],y=p[v3+1],z=p[v3+2],nx=q[v3],ny=q[v3+1],nz=q[v3+2];let px=0,py=0,pz=0,ax=0,ay=0,az=0;
  for(let k=0;k<4;k++){const w=W[v4+k];if(w===0)continue;const o=J[v4+k]*12;px+=w*(S[o]*x+S[o+1]*y+S[o+2]*z+S[o+3]);py+=w*(S[o+4]*x+S[o+5]*y+S[o+6]*z+S[o+7]);pz+=w*(S[o+8]*x+S[o+9]*y+S[o+10]*z+S[o+11]);
   ax+=w*(S[o]*nx+S[o+1]*ny+S[o+2]*nz);ay+=w*(S[o+4]*nx+S[o+5]*ny+S[o+6]*nz);az+=w*(S[o+8]*nx+S[o+9]*ny+S[o+10]*nz)}
  P2[v3]=px;P2[v3+1]=py;P2[v3+2]=pz;N2[v3]=ax;N2[v3+1]=ay;N2[v3+2]=az}updGeo(s.geo,P2,N2)}}
function dMatrix(d,p=0,r=0,sink=0){let M=mtrs([d.x,d.y+sink,d.z],[0,d.yaw,0]);if(p||r)M=mmul(M,mtrs([0,0,0],[p,0,r]));for(let k=0;k<12;k++)M[k]*=DS;return M}
// ---- terrain fit (four-legged walk on uneven ground) ----
// The clips are authored on flat ground. Each frame: the ground under the two hind feet and the two front hands
// gives a body pitch (nose up uphill) and roll; the body sinks if a limb would still have to reach down; then each
// limb gets an analytic two-bone IK (thigh→calf+horselink→foot, upper arm→forearm→hand) so its end keeps its
// animated height above the ground under it. Feet/hands keep their animated orientation. Off in the air (take-off,
// hover, breath, landing), when dead and beyond DFIK.dist. DFIK.on=0 = old rigid body on the ground under the centre.
const DFIK={on:1,dist:90,maxP:.4,maxR:.3,maxSink:.7,k:10,last:null};
function dLimbs(){const D=DRG;if(D.limbs)return D.limbs;const f=n=>D.names.findIndex(x=>x.startsWith(n+'_')),nb=D.par.length;
 const sub=r=>{const o=[];for(let i=0;i<nb;i++){let j=i;while(j>=0&&j!==r)j=D.par[j];if(j===r)o.push(i)}return o};
 const mk=(a,b,c,front,side)=>{const L={h:f(a),k:f(b),e:f(c),front,side};L.subH=sub(L.h);L.subK=sub(L.k);L.subE=sub(L.e);return L};
 D.limbs=[mk('Bip001-L-Thigh','Bip001-L-Calf','Bip001-L-Foot',0,1),mk('Bip001-R-Thigh','Bip001-R-Calf','Bip001-R-Foot',0,-1),
  mk('Bip001-L-UpperArm','Bip001-L-Forearm','Bip001-L-Hand',1,1),mk('Bip001-R-UpperArm','Bip001-R-Forearm','Bip001-R-Hand',1,-1)];return D.limbs}
const vlen=a=>Math.hypot(a[0],a[1],a[2]);
const gpos=(G,i)=>[G[i*16+12],G[i*16+13],G[i*16+14]];
// rotate the bones `ids` of G by the 3x3 row-major rotation R about model-space point c
function gRot(G,ids,R,c){for(const i of ids){const o=i*16;for(let col=0;col<3;col++){const x=G[o+col*4],y=G[o+col*4+1],z=G[o+col*4+2];G[o+col*4]=R[0]*x+R[1]*y+R[2]*z;G[o+col*4+1]=R[3]*x+R[4]*y+R[5]*z;G[o+col*4+2]=R[6]*x+R[7]*y+R[8]*z}
 const x=G[o+12]-c[0],y=G[o+13]-c[1],z=G[o+14]-c[2];G[o+12]=c[0]+R[0]*x+R[1]*y+R[2]*z;G[o+13]=c[1]+R[3]*x+R[4]*y+R[5]*z;G[o+14]=c[2]+R[6]*x+R[7]*y+R[8]*z}}
function axisAng(n,a){const c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=n;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
const r3T=R=>[R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]];
// rotation taking unit-ish vector a onto b
function rotTo(a,b){const u=vnorm(a),v=vnorm(b),x=vcross(u,v),s=Math.hypot(...x),c=vdot(u,v);if(s<1e-7)return null;return axisAng(vmul(x,1/s),Math.atan2(s,c))}
// two-bone solve: move the limb end by model-space vector dv
function dLimbIK(G,L,dv){const H=gpos(G,L.h),K=gpos(G,L.k),A=gpos(G,L.e),T=vadd(A,dv),a=vlen(vsub(K,H)),b=vlen(vsub(A,K));
 const c=cl(vlen(vsub(T,H)),Math.abs(a-b)*1.02+1e-4,(a+b)*.995),n0=vcross(vsub(K,H),vsub(A,H)),nl=vlen(n0);if(nl<1e-9||a<1e-6||b<1e-6)return 0;const n=vmul(n0,1/nl);
 const beta=x=>Math.acos(cl((a*a+b*b-x*x)/(2*a*b),-1,1)),dB=beta(c)-beta(vlen(vsub(A,H)));
 // opening the knee by dB: the sign that grows/shrinks |A-H| the right way
 let Rk=axisAng(n,dB);const A1=vadd(K,r3v(Rk,vsub(A,K))),Rk2=axisAng(n,-dB),A2=vadd(K,r3v(Rk2,vsub(A,K)));if(Math.abs(vlen(vsub(A2,H))-c)<Math.abs(vlen(vsub(A1,H))-c))Rk=Rk2;
 gRot(G,L.subK,Rk,K);const An=gpos(G,L.e),Ra=rotTo(vsub(An,H),vsub(T,H));const Rt=Ra?r3m(Ra,Rk):Rk;if(Ra)gRot(G,L.subH,Ra,H);
 gRot(G,L.subE,r3T(Rt),gpos(G,L.e));return vlen(vsub(T,H))/(a+b)}
function dFit(d,dt){const D=DRG,G=d.G,Ls=dLimbs(),pel=G[D.pelvis*16+13]*DS,on=DFIK.on&&!d.dead&&Math.hypot(d.x-P.x,d.z-P.z)<DFIK.dist;
 // ground weight: 1 while standing/walking, fades out as the pelvis rises (take-off, hover) or the body falls (death)
 const gw=on?cl((4.1-pel)/.9,0,1):0;d.gw=gw;let tp=0,tr=0,ts=0;const M0=dMatrix(d),wp=Ls.map(L=>mpt(M0,gpos(G,L.e))),gh=wp.map(p=>hAt(p[0],p[2]));
 if(gw>0){const mz=Ls.map(L=>G[L.e*16+14]*DS),mx=Ls.map(L=>G[L.e*16+12]*DS),hf=(gh[2]+gh[3])/2,hb=(gh[0]+gh[1])/2,zf=(mz[2]+mz[3])/2,zb=(mz[0]+mz[1])/2;
  if(Math.abs(zf-zb)>.3)tp=-Math.atan((hf-hb)/(zf-zb));const hl=(gh[0]+gh[2])/2,hr=(gh[1]+gh[3])/2,xl=(mx[0]+mx[2])/2,xr=(mx[1]+mx[3])/2;if(Math.abs(xl-xr)>.3)tr=Math.atan((hl-hr)/(xl-xr));
  tp=cl(tp,-DFIK.maxP,DFIK.maxP)*gw;tr=cl(tr,-DFIK.maxR,DFIK.maxR)*gw}
 const k=dt>0?1-Math.exp(-dt*DFIK.k):1;if(d.gp===undefined){d.gp=tp;d.gr=tr;d.gs=0}d.gp+=(tp-d.gp)*k;d.gr+=(tr-d.gr)*k;
 // residual per limb after pitch/roll: end height above its own ground vs. the animated height above flat ground
 const res=M=>Ls.map(L=>{const g=gpos(G,L.e),q=mpt(M,g),lw=gw*cl((2.6-g[1]*DS)/1,0,1);return(hAt(q[0],q[2])+g[1]*DS-q[1])*lw});
 let r0=res(dMatrix(d,d.gp,d.gr,0));if(gw>0)ts=cl(Math.min(0,...r0),-DFIK.maxSink,0);d.gs+=(ts-d.gs)*k;
 const M=dMatrix(d,d.gp,d.gr,d.gs);if(gw<=0&&!d.gp&&!d.gr&&!d.gs){DFIK.last={on:0};return M}
 const r=gw>0?res(M):[0,0,0,0],R=r3m(rZ(d.gr),rX(d.gp)),reach=[];
 // world-vertical offset into model space: undo the body roll/pitch and the scale (yaw keeps vertical vertical)
 if(gw>0)Ls.forEach((L,i)=>{if(Math.abs(r[i])<1e-4){reach.push(0);return}const wv=[0,r[i]/DS,0],mv=r3v(r3T(R),wv);reach.push(+dLimbIK(G,L,mv).toFixed(3))});
 if(Math.abs(d.gp)<1e-5&&!tp)d.gp=0;if(Math.abs(d.gr)<1e-5&&!tr)d.gr=0;if(Math.abs(d.gs)<1e-5&&!ts)d.gs=0;
 DFIK.last={on:1,gw:+gw.toFixed(2),p:+d.gp.toFixed(3),r:+d.gr.toFixed(3),sink:+d.gs.toFixed(3),res:r.map(v=>+v.toFixed(3)),reach};return M}
// ---- stride lock (planted feet/hands stay put in the world) ----
// The walk clip is authored in place: a planted limb end sweeps backwards at a fixed rate (≈2.35 m per clip-second).
// 1) Cadence: while the walk clip plays, its speed follows the dragon's real ground speed, so the sweep matches
//    the distance covered (the old fixed 1.1× played 2.6 m/s of sweep under a 3.6 m/s body → feet skated forward).
// 2) Lock: each limb's stance phases come from the clip (end low and moving back). At touchdown the end's world
//    spot is pinned; every frame the two-bone IK (dLimbIK) pulls the end back onto the pin, keeping the height the
//    terrain fit gave it relative to the ground. The pin is let go at lift-off; the leftover offset blends out over
//    the swing. In the stand clip every limb counts as planted, so turning in place keeps the feet still; when a limb
//    gets too twisted/stretched it is released and makes a short lifted re-step. Off in the air, when dead, during
//    attack/roar/landing clips and beyond DFIK.dist. DLOCK.on=0 = old behaviour (fixed cadence, no lock).
const DLOCK={on:1,maxD:.75,maxReach:.985,T:.32,lift:.32,thr:.12,last:null};
function dGaitCal(){const D=DRG;if(D.gait)return D.gait;const c=D.clipData.walk,N=96,Ls=dLimbs(),nb=D.par.length;
 const s={clip:'walk',ct:0,speed:0,fade:1,prev:null,pt:0,fadeT:.3,L:new Float32Array(nb*10),L2:new Float32Array(nb*10),G:new Float32Array(nb*16)};
 const Y=Ls.map(()=>[]),Z=Ls.map(()=>[]);for(let k=0;k<N;k++){s.ct=c.len*k/N;dSample(s,0);Ls.forEach((L,i)=>{Y[i].push(s.G[L.e*16+13]*DS);Z[i].push(s.G[L.e*16+14]*DS)})}
 const dtc=c.len/N,st=[];let sw=0,ns=0;
 Ls.forEach((L,i)=>{const mn=Math.min(...Y[i]),m=[];for(let k=0;k<N;k++){const v=(Z[i][(k+1)%N]-Z[i][(k+N-1)%N])/(2*dtc);const on=Y[i][k]<mn+DLOCK.thr&&v<.3;m.push(on?1:0);if(on&&v<0){sw-=v;ns++}}st.push(m)});
 D.gait={N,st,sweep:sw/Math.max(1,ns),len:c.len};return D.gait}
function dStance(d,i){if(d.clip==='stand')return 1;if(d.clip!=='walk')return 0;const g=dGaitCal(),u=((d.ct%g.len)+g.len)%g.len/g.len;return g.st[i][Math.floor(u*g.N)%g.N]}
// move limb i's end by a world-space horizontal offset (dx,dz) plus a lift, keeping its height above the local ground
function dLimbShift(d,i,q,dx,dz,lift){const L=dLimbs()[i],M=d.M,dy=hAt(q[0]+dx,q[2]+dz)-hAt(q[0],q[2])+lift,dv=[dx,dy,dz],s=DS*DS;
 const mv=[0,1,2].map(j=>(M[j*4]*dv[0]+M[j*4+1]*dv[1]+M[j*4+2]*dv[2])/s);return dLimbIK(d.G,L,mv)}
function dLock(d,dt){const g=dGaitCal(),Ls=dLimbs();if(!d.lk)d.lk=Ls.map(()=>({pin:null,off:null,ot:0,re:0}));
 // real ground speed (also drives the walk cadence)
 const mvd=d.lx===undefined?0:Math.hypot(d.x-d.lx,d.z-d.lz),jump=mvd>3;d.lx=d.x;d.lz=d.z;
 if(dt>0&&!jump)d.vs=(d.vs||0)+(mvd/dt-(d.vs||0))*(1-Math.exp(-dt*8));
 if(DLOCK.on&&d.clip==='walk')d.speed=cl((d.vs||0)/g.sweep,.5,1.9);
 const near=Math.hypot(d.x-P.x,d.z-P.z)<DFIK.dist,okClip=(d.clip==='walk'||d.clip==='stand')&&(d.fade>=1||d.prev==='walk'||d.prev==='stand');
 const act=DLOCK.on&&near&&!d.dead&&(d.gw||0)>.5&&okClip;let slip=0;const info=[];
 Ls.forEach((L,i)=>{const k=d.lk[i];if(jump||!near){k.pin=null;k.off=null;info.push('-');return}
  const q=mpt(d.M,gpos(d.G,L.e)),st=act?dStance(d,i):0;
  if(k.pin&&!st){k.off=[k.pin[0]-q[0],k.pin[1]-q[2]];k.ot=0;k.re=0;k.pin=null}
  if(st&&!k.pin&&!(k.off&&k.re)){k.pin=[q[0],q[2]];k.off=null}
  if(k.pin){let dx=k.pin[0]-q[0],dz=k.pin[1]-q[2];const l=Math.hypot(dx,dz);
   if(l>DLOCK.maxD){k.off=[dx,dz];k.ot=0;k.re=1;k.pin=null}
   else{const r=dLimbShift(d,i,q,dx,dz,0);slip+=l;info.push(+r.toFixed(3));if(r>DLOCK.maxReach){k.off=[dx,dz];k.ot=0;k.re=1;k.pin=null}return}}
  if(k.off){k.ot+=dt;const u=Math.min(1,k.ot/DLOCK.T),w=1-u*u*(3-2*u),lift=k.re?Math.sin(Math.PI*u)*DLOCK.lift:0;
   if(u>=1){k.off=null;k.re=0;info.push('·');return}dLimbShift(d,i,q,k.off[0]*w,k.off[1]*w,lift);info.push('r');return}
  info.push('·')});
 DLOCK.last={act:act?1:0,speed:+d.speed.toFixed(3),vs:+(d.vs||0).toFixed(3),info}}
// ---- directional hit reaction (on top of the clip + terrain fit) ----
// A hit pushes along (dx,dz). Two damped springs in the body's horizontal plane: the neck chain (Neck1→Neck2→Head)
// is thrown toward the push (front hit → head up and back, from behind → head dips, side hit → neck swings away from
// the blade), the tail
// (Bone001…008) counter-swings the other way and lifts (less for hits along the body), a little later and slower; both wings flare with the
// neck's swing. Legs, arms (they hang off Neck, not Neck1) and the terrain fit are untouched, so the feet stay put.
// Applied straight to the bone world matrices like dLimbIK. DREACT.on=0 = old behaviour (no movement on a hit).
const DREACT={on:1,nImp:5.3,tImp:2.6,nW:11,nZ:.32,tW:6.5,tZ:.28,maxN:.34,maxT:.42,lift:.25,wing:.07,last:null};
function dReactHit(d,dmg,dx,dz){if(!DREACT.on)return;const l=Math.hypot(dx,dz);if(l<1e-4)return;dx/=l;dz/=l;
 const c=Math.cos(d.yaw),s=Math.sin(d.yaw),mx=c*dx-s*dz,mz=s*dx+c*dz,m=cl(.55+dmg/60,.55,1.3);
 if(!d.hr)d.hr={n:[0,0],nv:[0,0],t:[0,0],tv:[0,0]};const h=d.hr;const a=m*DREACT.nImp,b=m*DREACT.tImp;h.nv[0]+=mx*a;h.nv[1]+=mz*a;h.tv[0]-=mx*b;h.tv[1]-=mz*b;h.dir=[mx,mz]}
function dSpring(x,v,w,z,dt){for(let i=0;i<2;i++){v[i]+=(-w*w*x[i]-2*z*w*v[i])*dt;x[i]+=v[i]*dt}}
function dReactBones(){const D=DRG;if(D.react)return D.react;const f=n=>D.names.findIndex(x=>x.startsWith(n+'_')),nb=D.par.length;
 const sub=r=>{const o=[];for(let i=0;i<nb;i++){let j=i;while(j>=0&&j!==r)j=D.par[j];if(j===r)o.push(i)}return o};
 const neck=[f('Bip001-Neck1'),f('Bip001-Neck2')],tail=[1,3,5].map(k=>f('Bone00'+k)),tip=f('Bone008');
 const wings=D.par.map((p,i)=>p===D.bones.chest&&!D.names[i].startsWith('Bip001')&&sub(i).length>15?i:-1).filter(i=>i>=0);
 D.react={neck,neckSub:neck.map(sub),tail,tailSub:tail.map(sub),tip,wings,wingSub:wings.map(sub)};return D.react}
// rotate the subtree of bone b so the direction from b to point `to` turns toward unit vector dir by angle a
function dTurn(G,b,ids,to,dir,a){if(a<1e-4)return;const B=gpos(G,b),v=vsub(to,B),n=vcross(v,dir),nl=vlen(n);if(nl<1e-6)return;gRot(G,ids,axisAng(vmul(n,1/nl),a),B)}
function dReact(d,dt){const h=d.hr;if(!h||!DREACT.on)return;if(d.dead){d.hr=null;return}const st=Math.min(dt,1/30),n=Math.max(1,Math.ceil(dt/st));
 for(let i=0;i<n;i++){dSpring(h.n,h.nv,DREACT.nW,DREACT.nZ,dt/n);dSpring(h.t,h.tv,DREACT.tW,DREACT.tZ,dt/n)}
 const an=Math.min(DREACT.maxN,Math.hypot(...h.n)),at=Math.min(DREACT.maxT,Math.hypot(...h.t));
 if(an+at+Math.hypot(...h.nv)+Math.hypot(...h.tv)<2e-3){d.hr=null;DREACT.last={an:0,at:0};return}
 const G=d.G,R=dReactBones(),D=DRG,up=[0,1,0];
 if(an>1e-4){const fw=h.n[1]/(Math.hypot(...h.n)||1),dir=vnorm([h.n[0],-.8*fw,h.n[1]]),head=()=>gpos(G,D.headBone);[.55,.45].forEach((k,i)=>dTurn(G,R.neck[i],R.neckSub[i],head(),dir,an*k));
  // wings flare up (startle), scaled by the neck swing
  const w=DREACT.wing*Math.min(1,an/.2);R.wings.forEach((b,i)=>{const ids=R.wingSub[i],B=gpos(G,b);let far=b,fd=0;for(const j of ids){const q=vlen(vsub(gpos(G,j),B));if(q>fd){fd=q;far=j}}dTurn(G,b,ids,gpos(G,far),up,w)})}
 if(at>1e-4){const sd=Math.abs(h.t[0])/(Math.hypot(...h.t)||1),dir=vnorm([h.t[0],at*DREACT.lift*2,h.t[1]]),a2=at*(.45+.55*sd);[.4,.3,.3].forEach((k,i)=>dTurn(G,R.tail[i],R.tailSub[i],gpos(G,R.tip),dir,a2*k))}
 DREACT.last={an:+an.toFixed(3),at:+at.toFixed(3)}}
function dBone(d,i){const g=d.G,o=i*16;return mpt(d.M,[g[o+12],g[o+13],g[o+14]])}
function dMouth(d){const h=dBone(d,DRG.headBone),n=dBone(d,DRG.bones.neck),f=vnorm(vsub(h,n));return vadd(h,vmul(f,1.3))}
function dWake(d){d.st='roar';d.t=0;dPlay(d,'taitou',.35,1.4);sfx.roar(1);CAM.shake=Math.max(CAM.shake,.5);note('[!] EJDERHA UYANDI! Saldırı düzenini izle: pençeyi kaldırınca, havada nefes alınca kaç.','red');alertGroup(d,P,0,[])}
function dFace(d,tx,tz,dt,rate){d.yaw+=cl(angd(Math.atan2(tx-d.x,tz-d.z),d.yaw),-rate*dt,rate*dt)}
function updateDragon(d,dt){if(!d)return;d.t+=dt;d.flash=Math.max(0,d.flash-dt*4);const dist=Math.hypot(P.x-d.x,P.z-d.z),fromLair=Math.hypot(P.x-d.spawn[0],P.z-d.spawn[1]);
 if(dist<260){dSample(d,dt);d.M=dFit(d,dt);dLock(d,dt);dReact(d,dt);dSkinMats(d)}
 d.y=hAt(d.x,d.z);if(d.dead){d.st='dead';return}
 const sees=senseTick(d,P,dt,58,1.15);
 if(d.st==='sleep'){if(fillAware(d,P,sees,dt,58)||d.aware>=.8||(P.noise>0&&dist<P.noise*2))dWake(d);if(d.ct>3)dPlay(d,'stand',.3,.6);return}
 if(d.st!=='return'&&(fromLair>140||!P.alive)){d.calmDown();return}
 switch(d.st){
 case'return':{dFace(d,d.spawn[0],d.spawn[1],dt,1.2);const dd=Math.hypot(d.spawn[0]-d.x,d.spawn[1]-d.z);if(dd>2){d.x+=Math.sin(d.yaw)*3*dt;d.z+=Math.cos(d.yaw)*3*dt}else{d.st='sleep';d.t=0;d.hp=Math.min(d.max,d.hp+400);d.aware=0;dPlay(d,'stand',.4,.6)}break}
 case'roar':if(d.t>2.2){d.st='approach';d.t=0;d.claws=0;dPlay(d,'walk',.4,1.1)}break;
 case'approach':{dFace(d,P.x,P.z,dt,1.1);const fa=Math.abs(angd(Math.atan2(P.x-d.x,P.z-d.z),d.yaw)),go=dist>(d.clip==='walk'||!DLOCK.on?7.5:8.3);if(go){const p=collide(d.x+Math.sin(d.yaw)*3.6*dt,d.z+Math.cos(d.yaw)*3.6*dt,2.2);d.x=p[0];d.z=p[1]}
  // close in: stop and stand (planted feet, turning in place) instead of walking on the spot
  if(go||!DLOCK.on){if(d.clip!=='walk')dPlay(d,'walk',.3,1.1)}else if(d.clip==='walk')dPlay(d,'stand',.4,.8);if(dist<4.6&&d.t>.4&&!(d.stompCd>GT.clock)){d.st='stomp';d.t=0;d.hitDone=false;d.stompCd=GT.clock+4;dangerRing(d.x,d.z,6.2,1.15);dPlay(d,'taitou',.25);sfx.roar(.8);break}
  if(dist<9.5&&fa<.45&&d.t>.6){d.st='claw';d.t=0;d.hitDone=false;dPlay(d,'attack01',.25,1);sfx.roar(.7)}
  if(d.t>9&&d.claws<2){d.st='claw';d.t=0;d.hitDone=false;dPlay(d,'attack01',.25,1)}break}
 // standing under the dragon is not safe: it rears and stamps (red ring, jump to avoid)
 case'stomp':{if(!d.hitDone&&d.t>1.15){d.hitDone=true;CAM.shake=Math.max(CAM.shake,.8);sfx.thud();spawnSparks(d.x,d.y+.3,d.z,30,[.6,.55,.45],7);if(dist<6.2&&!P.air){const k=dist||1;hitPlayer({src:d,dmg:26,guard:60,dir:[(P.x-d.x)/k,(P.z-d.z)/k],knock:'down',power:1.5,parryable:false})}}
  if(d.t>2.1){d.st='approach';d.t=0;dPlay(d,'walk',.3,1.1)}break}
 case'claw':{if(d.ct<1.9)dFace(d,P.x,P.z,dt,.9);
  if(!d.hitDone&&d.ct>2.65&&d.ct<3.6){const c=dBone(d,DRG.rHand),hit=Math.hypot(c[0]-P.x,c[2]-P.z)<2.3&&c[1]<P.y+2.2;
   if(hit){d.hitDone=true;const k=Math.hypot(P.x-d.x,P.z-d.z)||1;hitPlayer({src:d,dmg:32,guard:70,dir:[(P.x-d.x)/k,(P.z-d.z)/k],knock:'down',power:1.7})}}
  if(d.ct>2.7&&d.ct<2.75+dt){CAM.shake=Math.max(CAM.shake,dist<14?.45:.15);sfx.thud();if(!d.hitDone&&dist<3.6&&!P.air){d.hitDone=true;hitPlayer({src:d,dmg:16,guard:35,dir:[P.x-d.x,P.z-d.z],knock:'flinch',parryable:false})}}
  if(d.ct>5.2){d.claws++;if(d.claws>=2){d.st='takeoff';d.t=0;dPlay(d,'up',.3,1);sfx.wings()}else{d.st='approach';d.t=0;dPlay(d,'walk',.4,1.1)}}break}
 case'stagger':if(d.t>1.8){d.st='approach';d.t=0;dPlay(d,'walk',.4,1.1)}break;
 case'takeoff':if(d.ct>.7&&d.ct<.75+dt){CAM.shake=Math.max(CAM.shake,.35);sfx.wings()}if(d.ct>=1.45){d.st='hover';d.t=0;d.breaths=0;dPlay(d,'skill08',.3,1)}break;
 case'hover':{const k=dist||1,ax=P.x-(P.x-d.x)/k*13,az=P.z-(P.z-d.z)/k*13;dFace(d,P.x,P.z,dt,1.6);const mx=ax-d.x,mz=az-d.z,ml=Math.hypot(mx,mz);if(ml>.5){const sp=Math.min(6,ml*1.5);const p=collide(d.x+mx/ml*sp*dt,d.z+mz/ml*sp*dt,1.5);d.x=p[0];d.z=p[1]}
  if(Math.floor(d.t/.45)!==Math.floor((d.t-dt)/.45))sfx.wings(.35);
  if(d.t>(d.breaths?1.6:2.4)){if(d.breaths>=2){d.st='land';d.t=0;dPlay(d,'down',.3,1);d.landAt=[d.x,d.z]}else{d.st='breath';d.t=0;d.breathA=null;d.emitT=0;dPlay(d,'skill10',.3,1);sfx.inhale()}}break}
 case'breath':{dFace(d,P.x,P.z,dt,d.ct<2.2?1.4:.35);
  if(d.ct>=2.0&&!d.breathA){const k=dist||1,dx=(P.x-d.x)/k,dz=(P.z-d.z)/k,px=-dz,pz=dx;d.breathA=[P.x-px*7-dx*2,P.z-pz*7-dz*2];d.breathB=[P.x+px*7+dx*2,P.z+pz*7+dz*2];if(Math.random()<.5){const t=d.breathA;d.breathA=d.breathB;d.breathB=t}}
  if(d.ct>2.7&&d.ct<4.4&&d.breathA){const u=(d.ct-2.7)/1.7,T=[lp(d.breathA[0],d.breathB[0],u),lp(d.breathA[1],d.breathB[1],u)],m=dMouth(d);d.breathT=T;
   d.emitT-=dt;if(d.emitT<=0){d.emitT=.04;spawnFlame(m,[T[0]+rr(-.8,.8),hAt(T[0],T[1])+.3,T[1]+rr(-.8,.8)])}
   if((d.burnT=(d.burnT||0)-dt)<=0){d.burnT=.13;BURNS.push({x:T[0]+rr(-.4,.4),z:T[1]+rr(-.4,.4),t:0,life:6})}
   d.dmgT=(d.dmgT||0)-dt;if(d.dmgT<=0&&Math.hypot(P.x-T[0],P.z-T[1])<1.9&&!P.air){d.dmgT=.3;hitPlayer({src:d,dmg:9,guard:24,dir:[P.x-d.x,P.z-d.z],knock:'flinch',parryable:false})}
   if(Math.floor(d.ct/.2)!==Math.floor((d.ct-dt)/.2))sfx.fire()}else d.breathT=null;
  if(d.ct>5.5){d.breaths++;d.st='hover';d.t=0;dPlay(d,'skill08',.3,1)}break}
 case'land':{if(d.ct>.56&&!d.landed){d.landed=true;CAM.shake=Math.max(CAM.shake,dist<20?.7:.25);sfx.thud();spawnSparks(d.x,d.y+.3,d.z,24,[.6,.55,.45],6);if(dist<5.5)hitPlayer({src:d,dmg:18,guard:40,dir:[P.x-d.x,P.z-d.z],knock:'down',power:1.2,parryable:false})}
  if(d.ct>=1.75){d.landed=false;d.st='tired';d.t=0;dPlay(d,'stand',.3,.5);note('[Sistem] Ejderha yoruldu: şimdi saldır!','gold')}break}
 case'tired':if(d.t>3.2){d.st='approach';d.t=0;d.claws=0;dPlay(d,'walk',.4,1.1)}break}
 // burning ground: hurts while standing in it; dodging through it still burns (it is fire, not a blow)
 if(P.alive&&(P.burnT=(P.burnT||0)-dt)<=0)for(const b of BURNS)if(b.t<b.life&&Math.hypot(P.x-b.x,P.z-b.z)<1.3&&!P.air){P.burnT=.5;const inv=P.inv;P.inv=0;hitPlayer({dmg:4,knock:'none',unblockable:true,parryable:false});P.inv=inv;break}}
function spawnFlame(from,to){let o=FLAMES.find(f=>f.life<=0);if(!o){if(FLAMES.length>70)return;o={life:0,ob:obj(FIREGEO(),{unlit:1,col:[1,.55,.15],shade:0,pos:[0,0,0],cull:300})};FLAMES.push(o)}o.life=.42;o.max=.42;o.a=from;o.b=to;o.ob.vis=true}
function updateDragonFx(dt){for(const f of FLAMES){if(f.life<=0){f.ob.vis=false;continue}f.life-=dt;const u=1-f.life/f.max,p=[lp(f.a[0],f.b[0],u),lp(f.a[1],f.b[1],u),lp(f.a[2],f.b[2],u)],s=.6+u*2.4;f.ob.M=mtrs(p,[rnd()*.5,rnd()*6,rnd()*.5]);for(let k=0;k<12;k++)f.ob.M[k]*=s;f.ob.pos=p;f.ob.col=[1,lp(.75,.3,u),lp(.3,.05,u)]}
 for(let i=BURNS.length-1;i>=0;i--){const b=BURNS[i];b.t+=dt;if(b.t>b.life){if(b.ob){b.ob.vis=false;BURNPOOL.push(b.ob)}BURNS.splice(i,1);continue}
  if(!b.ob){b.ob=BURNPOOL.pop()||obj(FIREGEO(),{unlit:1,col:[1,.5,.1],shade:0,pos:[0,0,0],cull:200});b.ob.vis=true}const k=(1-b.t/b.life),s=(.7+.3*Math.sin(GT.time*14+b.x))*Math.min(1,b.t*6)*k*1.4;b.ob.M=mtrs([b.x,hAt(b.x,b.z),b.z],[0,b.x,0]);b.ob.M[0]*=s;b.ob.M[5]*=s*1.3;b.ob.M[10]*=s;b.ob.pos=[b.x,0,b.z]}}
const BURNPOOL=[];
function drawDragon(){const d=DRAGON;if(!d)return;const dist=Math.hypot(P.x-d.x,P.z-d.z),vis=dist<230;for(const s of d.groups){s.o.vis=vis;s.o.M=d.M;s.o.pos=[d.x,d.y,d.z];s.o.flash=d.flash*.4}if(vis)dSkin(d)}
