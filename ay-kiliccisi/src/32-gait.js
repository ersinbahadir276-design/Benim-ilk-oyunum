// ===================== hero gait: terrain foot IK, turn banking, acceleration lean =====================
// Runs every frame between poseTarget() and applyPose(). The smoothed pose P.ps stays untouched (no feedback
// into the smoothing); a corrected copy is posed instead:
//  - each foot is placed on the terrain under it (two-bone leg IK in the sagittal plane), the pelvis drops to
//    the lower foot so the downhill leg is never left hanging and the uphill foot never sinks into the slope;
//  - feet pitch with the slope under them;
//  - yaw rate and speed change are tracked so poseTarget() can bank into turns and lean on starts/stops.
const GAIT={w:0,yaw:null,yr:0,spd:0,acc:0,g:[0,0],dbg:null};
const GAIT_ST={move:1,land:1,attack:1,charge:1,heavy:1,runatk:1,block:1,parry:1,gbreak:1,exec:1,assn:1,shoot:1,drink:1,skill:1,hurt:1};
const gaitGround=(x,z)=>Math.max(hAt(x,z),waterAt(x,z)-1.25);
// two-bone leg IK, angles measured from straight down (positive = backward, +z is forward)
function legSolve(fz,dy){const L1=SK.L1,L2=SK.L2,d=cl(Math.hypot(fz,dy),.05,L1+L2-1e-4),
 kn=PI-Math.acos(cl((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1)),phi=Math.atan2(-fz,dy),b=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));return[phi-b,kn]}
function legFK(a1,kn){const L1=SK.L1,L2=SK.L2;return[-(L1*Math.sin(a1)+L2*Math.sin(a1+kn)),L1*Math.cos(a1)+L2*Math.cos(a1+kn)]}
function gaitTrack(dt){if(!(dt>0))return;if(GAIT.yaw===null)GAIT.yaw=P.yaw;const yr=angd(P.yaw,GAIT.yaw)/dt;GAIT.yaw=P.yaw;
 GAIT.yr+=(cl(yr,-8,8)-GAIT.yr)*Math.min(1,dt*8);const a=(P.spd-GAIT.spd)/dt;GAIT.spd=P.spd;GAIT.acc+=(cl(a,-25,25)-GAIT.acc)*Math.min(1,dt*6)}
function footIK(q,dt){gaitTrack(dt);
 const on=!P.air&&GAIT_ST[P.st]&&P.rag.ang<.05&&!(QUAL&&QUAL.noFootIK);
 if(dt>0)GAIT.w+=((on?1:0)-GAIT.w)*Math.min(1,dt*10);const w=GAIT.w;if(w<.01)return q;
 const H=HB,B=PLD.bones,L1=SK.L1,L2=SK.L2,M=mtrs([P.x,P.y,P.z],[0,P.yaw,0]),f=mpt(M,[0,0,1]),fx=f[0]-P.x,fz=f[2]-P.z;
 const ext=(th,kn)=>L1*Math.cos(q.pel+th)+L2*Math.cos(q.pel+th+kn),E0=Math.max(ext(q.LthX,q.Lkn),ext(q.RthX,q.Rkn)),root=-(L1+L2-E0)+q.hipY;
 const legs=[['L',H.leftUpperLeg,'Lth','Lkn','LfX'],['R',H.rightUpperLeg,'Rth','Rkn','RfX']],g=[0,0],sl=[0,0],fk=[];
 for(let i=0;i<2;i++){const[,ul,th,kn]=legs[i],hp=B[ul].r,a1=q.pel+q[th+'X'],[ffz,fdy]=legFK(a1,q[kn]);
  const wp=mpt(M,[hp[0]+(q.hipX||0),hp[1]+root-fdy,hp[2]+ffz]),gw=gaitGround(wp[0],wp[2]);
  g[i]=cl(gw-P.y,-.45,.45);sl[i]=(gaitGround(wp[0]+fx*.12,wp[2]+fz*.12)-gaitGround(wp[0]-fx*.12,wp[2]-fz*.12))/.24;fk.push([ffz,fdy])}
 const delta=w*Math.min(g[0],g[1],0),o=Object.assign({},q);
 for(let i=0;i<2;i++){const[,,th,kn,fX]=legs[i],s=w*g[i]-delta,[ffz,fdy]=fk[i],dy=Math.max(fdy-s,.45*(L1+L2)),[a1,k]=legSolve(ffz,dy);
  o[th+'X']=a1-q.pel;o[kn]=k;o[fX]=(q[fX]||0)-w*Math.atan(cl(sl[i],-1.2,1.2))*.85}
 o.rootE=E0;o.hipY=q.hipY+delta;GAIT.g=g;return o}
