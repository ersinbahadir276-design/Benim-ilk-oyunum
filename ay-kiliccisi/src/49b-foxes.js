// ===================== foxes (your GLB: assets/models/fox.glb, Khronos "Fox") =====================
// Ambient wildlife. The submitted model keeps its own skeleton (24 bones) and its three clips (survey / walk / run),
// sampled by tools/fox/export.mjs into data/fox.js and CPU-skinned here like the dragon.
// Behaviour: IDLE (survey clip: looks around) -> WANDER (walk) around its den -> FLEE (run) when Kael comes close.
// Kael is noticed at 11 m walking, 17 m sprinting, 4.5 m crouched; an attack swing or combat nearby scares it from 15 m.
// Clip playback is matched to ground speed: each locomotion clip's own stride speed is measured once from the planted
// paw (FOXA.nat) and the clip rate is speed / natural speed, so the paws do not skate. Body pitches with the slope.
// The submitted run clip is authored slowly (~1 m/s stride speed), so a fleeing fox plays it at up to 4.5x (a ~0.26 s gallop
// cycle, close to a real fox). The walk clip's front and back paws disagree on stride speed (0.5 vs 1.0 m/s), so some walk slide
// (~0.18 m per m) is in the asset itself.
const FOXA={on:1,n:9,sc:.0068,dist:75,nat:{walk:1,run:4},walkV:.95,runV:4.6,rateMax:4.5,fade:.25};const FOXES=[];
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
function foxSample(f,dt){const D=FOX,nb=D.par.length,L=f.L,L2=f.L2;f.ct+=dt*f.rate;f.pt+=dt*f.prate;if(f.fade<1)f.fade=Math.min(1,f.fade+dt/Math.max(.01,f.fadeT));
 foxLocal(f.clip,f.ct,L);if(f.fade<1&&f.prev){foxLocal(f.prev,f.pt,L2);const u=f.fade;
  for(let i=0;i<nb;i++){const o=i*7,s=L2[o]*L[o]+L2[o+1]*L[o+1]+L2[o+2]*L[o+2]+L2[o+3]*L[o+3]<0?-1:1;for(let k=0;k<4;k++)L[o+k]=L2[o+k]*(1-u)+L[o+k]*s*u;
   const l=Math.hypot(L[o],L[o+1],L[o+2],L[o+3])||1;for(let k=0;k<4;k++)L[o+k]/=l;for(let k=4;k<7;k++)L[o+k]=L2[o+k]*(1-u)+L[o+k]*u}}
 foxGlobals(L,f.G);const G=f.G,S=f.S;for(let i=0;i<nb;i++){const B=D.ibm,bo=i*16;for(let r=0;r<3;r++)for(let c=0;c<4;c++)S[i*12+r*4+c]=G[i*16+r]*B[bo+c*4]+G[i*16+4+r]*B[bo+c*4+1]+G[i*16+8+r]*B[bo+c*4+2]+G[i*16+12+r]*B[bo+c*4+3]}}
function foxSkin(f){const D=FOX,S=f.S,p=D.restP,q=D.restN,J=D.Jb,W=D.Wf,P2=f.P,N2=f.N,sc=FOXA.sc;
 for(let v=0;v<D.nv;v++){const v3=v*3,v4=v*4,x=p[v3],y=p[v3+1],z=p[v3+2],nx=q[v3],ny=q[v3+1],nz=q[v3+2];let px=0,py=0,pz=0,ax=0,ay=0,az=0;
  for(let k=0;k<4;k++){const w=W[v4+k];if(w===0)continue;const o=J[v4+k]*12;px+=w*(S[o]*x+S[o+1]*y+S[o+2]*z+S[o+3]);py+=w*(S[o+4]*x+S[o+5]*y+S[o+6]*z+S[o+7]);pz+=w*(S[o+8]*x+S[o+9]*y+S[o+10]*z+S[o+11]);
   ax+=w*(S[o]*nx+S[o+1]*ny+S[o+2]*nz);ay+=w*(S[o+4]*nx+S[o+5]*ny+S[o+6]*nz);az+=w*(S[o+8]*nx+S[o+9]*ny+S[o+10]*nz)}
  P2[v3]=px*sc;P2[v3+1]=py*sc;P2[v3+2]=pz*sc;const l=Math.hypot(ax,ay,az)||1;N2[v3]=ax/l;N2[v3+1]=ay/l;N2[v3+2]=az/l}updGeo(f.geo,P2,N2)}
// world matrix: translate, yaw (model faces +Z), pitch with the slope (nose up uphill)
function foxM(f){const cy=Math.cos(f.yaw),sy=Math.sin(f.yaw),cp=Math.cos(f.pitch),sp=Math.sin(f.pitch),M=new Float32Array(16);
 M[0]=cy;M[1]=0;M[2]=-sy;M[4]=sy*sp;M[5]=cp;M[6]=cy*sp;M[8]=sy*cp;M[9]=-sp;M[10]=cy*cp;M[12]=f.x;M[13]=f.y;M[14]=f.z;M[15]=1;return M}
function foxSpot(R){for(let t=0;t<400;t++){const a=R()*6.283,d=170+R()*480,x=Math.cos(a)*d,z=Math.sin(a)*d;const zn=zoneAt(x,z);
  if((zn==='forest'||zn==='dense')&&depthAt(x,z)<.01&&Math.abs(hAt(x+1,z)-hAt(x-1,z))<.9&&Math.abs(hAt(x,z+1)-hAt(x,z-1))<.9)return[x,z]}return[200,200]}
function foxInit(TX){if(typeof FOX==='undefined'||!FOXA.on)return;const D=foxDecode(),nb=D.par.length,R=mkRng(77);
 for(let i=0;i<FOXA.n;i++){const[hx,hz]=foxSpot(R),f={x:hx,z:hz,y:hAt(hx,hz),yaw:R()*6.283,pitch:0,hx,hz,st:'idle',t:0,dur:2+R()*5,tx:hx,tz:hz,v:0,
   clip:'survey',ct:R()*3,prev:null,pt:0,fade:1,fadeT:.25,rate:1,prate:1,L:new Float32Array(nb*7),L2:new Float32Array(nb*7),G:new Float32Array(nb*16),S:new Float32Array(nb*12),
   P:new Float32Array(D.nv*3),N:new Float32Array(D.nv*3),scared:0,id:i};
  f.geo=geo({P:new Float32Array(D.restP),N:new Float32Array(D.restN),U:D.U,C:new Float32Array(D.nv*3).fill(1),W:new Float32Array(D.nv),I:D.I},true);
  f.o=obj(f.geo,{tex:TX.fox,out:.012,shade:.9,pos:[f.x,f.y,f.z],cull:FOXA.dist+10});foxSample(f,0);foxSkin(f);f.o.M=foxM(f);FOXES.push(f)}}
// how far away a fox notices Kael
function foxAlertR(){if(P.dead)return 0;const atk=P.atk||P.heavy||P.rage>0;return P.crouch?4.5:P.spd>4.2?17:atk?15:11}
function updateFoxes(dt){if(!FOXES.length)return;const R=Math.random,aR=foxAlertR();
 for(const f of FOXES){const dpx=f.x-P.x,dpz=f.z-P.z,dp=Math.hypot(dpx,dpz);if(dp>220&&f.st!=='flee'){f.t+=dt;continue}
  f.t+=dt;let want=0;
  if(dp<aR&&f.st!=='flee'){f.st='flee';f.t=0;f.scared=1}
  if(f.st==='flee'){want=FOXA.runV;const ay=Math.atan2(dpx,dpz);f.tyaw=ay+Math.sin(f.t*1.7+f.id)*.35;if(dp>34&&f.t>2.5){f.st='idle';f.t=0;f.dur=3+R()*4;f.hx=f.x;f.hz=f.z}}
  else if(f.st==='idle'){if(f.t>f.dur){f.st='wander';f.t=0;const a=R()*6.283,d=4+R()*16;f.tx=f.hx+Math.cos(a)*d;f.tz=f.hz+Math.sin(a)*d}}
  else if(f.st==='wander'){const dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz);f.tyaw=Math.atan2(dx,dz);want=FOXA.walkV*cl(d/1.2,.35,1);if(d<.4||f.t>25){f.st='idle';f.t=0;f.dur=3+R()*6}}
  // turn toward target heading, then move; water and steep ground turn it around
  if(f.tyaw!==undefined&&want>0){let da=f.tyaw-f.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));const tr=(f.st==='flee'?5:2.4)*dt;f.yaw+=cl(da,-tr,tr);if(Math.abs(da)>1.4)want*=.4}
  f.v+=(want-f.v)*Math.min(1,dt*(want>f.v?3:5));
  const fx=Math.sin(f.yaw),fz=Math.cos(f.yaw),nx=f.x+fx*f.v*dt,nz=f.z+fz*f.v*dt;
  if(depthAt(nx+fx*.6,nz+fz*.6)>.05||Math.abs(nx)>WS-40||Math.abs(nz)>WS-40){f.yaw+=PI*.6;f.v*=.5;if(f.st==='wander'){f.st='idle';f.t=0;f.dur=1}}else{f.x=nx;f.z=nz}
  f.y=hAt(f.x,f.z);const pf=hAt(f.x+fx*.45,f.z+fz*.45),pb=hAt(f.x-fx*.45,f.z-fz*.45);f.pitch+=(cl(Math.atan2(pb-pf,.9),-.45,.45)-f.pitch)*Math.min(1,dt*8);
  // clip from speed; playback rate = ground speed / clip stride speed
  const clip=f.v>2.2?'run':f.v>.12?'walk':'survey';foxPlay(f,clip);f.prate=f.rate;f.rate=clip==='survey'?1:cl(f.v/FOXA.nat[clip],.3,FOXA.rateMax);f.scared=Math.max(0,f.scared-dt*.2)}}
function drawFoxes(){const dmax=FOXA.dist*([1,1,.8,.6][QUAL.QL]||1),dt=GT.dt||1/60;for(const f of FOXES){const d=Math.hypot(f.x-CAM.tx,f.z-CAM.tz),vis=d<dmax;f.o.vis=vis;if(!vis)continue;
 // far foxes animate at a lower rate
 f.acc=(f.acc||0)+dt;if(d>35&&f.acc<1/20)continue;foxSample(f,f.acc);f.acc=0;foxSkin(f);f.o.M=foxM(f);f.o.pos=[f.x,f.y,f.z]}}
// test/look-dev hook: hide or restore the grass (returns the previous instance count)
function foxGrass(n){if(!grassGeo)return 0;const o=grassGeo.n;if(n>=0)grassGeo.n=n;return o}
