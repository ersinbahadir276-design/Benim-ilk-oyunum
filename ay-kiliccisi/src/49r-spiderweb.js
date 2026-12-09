// ===================== spider webs (feature 4, run 74): web spit, webbed hero, nest webs + egg sacs =====================
// Web spit: a spider in CHASE between 5.5 and 15 m that can see Kael (and whose spit is ready) stops, raises its front and
// abdomen (SPIT state, the tell, red "!") and spits a sticky glob on a ballistic arc with a little lead. The glob can be
// blocked (caught on the blade, no web), dodged (i-frames) or out-walked. A hit webs Kael: for SPW.webT s he moves at
// SPW.slow of his speed, can't sprint, and DODGE / ZIPLA don't dodge or jump: each press tears SPW.tear s off the web
// (costs stamina). A drink doesn't clear it. A glob that misses sticks to the ground as a web patch for SPW.patchLife s;
// walking into a patch webs Kael too (not while rolling or in the air). Sword swings cut patches.
// Nests: each nest is draped with sheet webs (Kael walks at SPW.nestSlow on them) and has egg sacs; cutting a sac gives XP
// and wakes the nest.
const SPW={on:1,rMin:5.5,rMax:15,windup:.62,v:15,cd:[6,9],dmg:4,guard:10,lead:.6,webT:3.2,slow:.35,tear:1.1,tearSta:10,
 patchLife:14,patchR:.95,nestSlow:.72,sacs:3,sacXP:12,globs:[],patches:[],sheets:[],sacList:[],wrap:null,geo:null,stats:{spits:0,webbed:0,blocked:0,torn:0}};
SP_HOSTILE.spit=1;
function spwGeo(){if(SPW.geo)return SPW.geo;const W=[.93,.93,.96];
 // orb/sheet web disc in the xz plane: radial threads + a sagging spiral (thin flat quads)
 const disc=(r,spokes,turns,w)=>{const g=G(),q=(a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;
   quad(g,[a[0]-nx,a[1],a[2]-nz],[b[0]-nx,b[1],b[2]-nz],[b[0]+nx,b[1],b[2]+nz],[a[0]+nx,a[1],a[2]+nz],W)};
  const ang=[];for(let i=0;i<spokes;i++)ang.push(i/spokes*6.283+Math.sin(i*2.3)*.12);
  for(const a of ang)q([0,.01,0],[Math.cos(a)*r,0,Math.sin(a)*r]);
  const n=spokes*turns;let prev=null;for(let i=0;i<=n;i++){const k=i%spokes,a=ang[k]+(i>=spokes*turns?0:0),rr=r*(.14+.84*i/n),p=[Math.cos(a)*rr,.005,Math.sin(a)*rr];
   if(prev){const m=[(prev[0]+p[0])*.46,.005,(prev[2]+p[2])*.46];q(prev,m);q(m,p)}prev=p}return g};
 const glob=sphere(7,5,d=>[d[0]*.12,d[1]*.1,d[2]*.12]);tint(glob,W);
 const sac=merge([sphere(8,6,d=>[d[0]*.15,d[1]*.19+.17,d[2]*.15]),sphere(6,4,d=>[d[0]*.1+.17,d[1]*.13+.1,d[2]*.1+.05])]);tint(sac,[.9,.88,.8]);
 const strands=[];for(let k=0;k<4;k++){const h=.25+k*.22,t=(k%2?.25:-.2),pts=[];for(let i=0;i<=12;i++){const a=i/12*6.283,r=.27+.04*Math.sin(a*3+k);pts.push([Math.cos(a)*r,h+Math.sin(a)*t*.6,Math.sin(a)*r])}
  strands.push(tube(pts,{r:()=>.011,n:20,seg:3}))}
 for(let k=0;k<6;k++){const a=k*1.05,b=a+2.2;strands.push(tube([[Math.cos(a)*.3,.1,Math.sin(a)*.3],[Math.cos((a+b)/2)*.2,.6,Math.sin((a+b)/2)*.2],[Math.cos(b)*.29,1.05,Math.sin(b)*.29]],{r:()=>.008,n:8,seg:3}))}
 const wrap=merge(strands);tint(wrap,W);
 SPW.geo={disc:geo(disc(1,12,4,.012)),patch:geo(disc(1,9,3,.016)),glob:geo(glob),sac:geo(sac),wrap:geo(wrap)};return SPW.geo}
// tilt a flat object to the terrain normal at (x,z)
function spwTilt(x,z,y0,yaw,lift){const e=.6,gx=(hAt(x+e,z)-hAt(x-e,z))/(2*e),gz=(hAt(x,z+e)-hAt(x,z-e))/(2*e);return mtrs([x,y0+lift,z],[Math.atan(gz),yaw,-Math.atan(gx)])}
function spwNests(){const c={};for(const s of SPIDERS){const k=s.group;(c[k]=c[k]||{x:0,z:0,n:0});c[k].x+=s.hx;c[k].z+=s.hz;c[k].n++}return Object.keys(c).map(k=>({g:k,x:c[k].x/c[k].n,z:c[k].z/c[k].n}))}
function spWebInit(){if(!SPW.on||!SPIDERS.length)return;const Gm=spwGeo(),R=mkRng(4711);SPW.nests=spwNests();
 for(const n of SPW.nests){for(let i=0;i<4;i++){const a=R()*6.283,d=i?2+R()*4:0,x=n.x+Math.cos(a)*d,z=n.z+Math.sin(a)*d,r=1.3+R()*1.2,yaw=R()*6.283;
   const ob=obj(Gm.disc,{unlit:1,blend:1,noOff:0,order:2,col:[.95,.95,1],shade:1,pos:[x,0,z],cull:70});ob.alpha=.5;const M=spwTilt(x,z,hAt(x,z),yaw,.07);for(let k=0;k<3;k++)for(let j=0;j<3;j++)M[k*4+j]*=r;ob.M=M;
   SPW.sheets.push({x,z,r,g:n.g,ob})}
  for(let i=0;i<SPW.sacs;i++){const a=R()*6.283,d=1+R()*3,x=n.x+Math.cos(a)*d,z=n.z+Math.sin(a)*d,ob=obj(Gm.sac,{shade:.95,pos:[x,0,z],cull:70,out:.006,outCol:[.2,.18,.14]});
   ob.M=spwTilt(x,z,hAt(x,z),R()*6.283,-.02);SPW.sacList.push({x,z,g:n.g,ob,dead:0,deadT:0})}}
 SPW.wrap=obj(Gm.wrap,{unlit:1,blend:1,noOff:1,order:3,col:[.95,.95,1],pos:[0,0,0]});SPW.wrap.vis=false}
// the spit tell + launch; called from updateSpider's switch (state 'spit')
function spSpitStart(s){s.st='spit';s.t=0;s.spat=0;spChitter(s,.9)}
function spSpitWants(s,d,sees){return SPW.on&&sees&&s.unseen<1&&d>SPW.rMin&&d<SPW.rMax&&(s.spitCd||0)<=0&&!(P.webT>0)&&P.alive&&P.st!=='down'&&P.st!=='dead'}
function spSpitUpdate(s,dt){agentFace(s,P.x,P.z,dt,7);if(s.t>=SPW.windup*.55&&s.openAt<GT.clock-1)s.openAt=GT.clock;
 if(!s.spat&&s.t>=SPW.windup){s.spat=1;spSpit(s)}if(s.t>=SPW.windup+.35){s.st='chase';s.t=0;s.cd=Math.max(s.cd,.8);s.spitCd=rr(SPW.cd[0],SPW.cd[1])}}
function spMouth(s){const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),by=s.by===null?s.y:s.by;return[s.x+fx*.32*s.sc,by+(SPID.H+.34)*s.sc,s.z+fz*.32*s.sc]}
function spSpit(s){const m=spMouth(s),Gm=spwGeo(),ld=SPW.lead*Math.random();const tx=P.x+P.vx*ld*Math.hypot(P.x-s.x,P.z-s.z)/SPW.v,tz=P.z+P.vz*ld*Math.hypot(P.x-s.x,P.z-s.z)/SPW.v,ty=P.y+.9;
 const dx=tx-m[0],dz=tz-m[2],dh=Math.hypot(dx,dz)||1,t=dh/SPW.v,vy=(ty-m[1])/t+4.9*t;
 let g=SPW.globs.find(o=>!o.on);if(!g){g={ob:obj(Gm.glob,{shade:.8,pos:[0,0,0],cull:90,col:[1,1,1.02]})};SPW.globs.push(g)}
 Object.assign(g,{on:1,x:m[0],y:m[1],z:m[2],vx:dx/dh*SPW.v,vy,vz:dz/dh*SPW.v,life:3,src:s,lv:s.lv||1});g.ob.vis=true;SPW.stats.spits++;
 if(typeof sfx!=='undefined'&&sfx.noise)sfx.noise(.16,1800,500,.08)}
function webPlayer(sec,why){const was=P.webT>0;P.webT=Math.max(P.webT||0,sec);P.sprinting=false;if(!was){SPW.stats.webbed++;note('[!] Ağa yakalandın! Yavaşsın. KAÇIN / ZIPLA ile ağı yırt.','red');if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}}
 if(why)floatText(P.x,P.y+1.8,P.z,'AĞ','red')}
// DODGE / JUMP while webbed: tear instead (returns true when the press was used up)
function webTear(){if(!(P.webT>0))return false;if(P.sta<4){note('Dayanıklılık yetersiz');return true}P.sta=Math.max(0,P.sta-SPW.tearSta);P.staT=.6;P.webT=Math.max(0,P.webT-SPW.tear);P.jig=1;SPW.stats.torn++;
 for(let i=0;i<5;i++)spawnSparks(P.x+rr(-.3,.3),P.y+rr(.2,1),P.z+rr(-.3,.3),1,[.95,.95,1],2);if(typeof sfx!=='undefined'&&sfx.noise)sfx.noise(.12,900,300,.07);
 if(P.webT<=0)note('[Sistem] Ağı yırttın.');return true}
function webSpeedK(){let k=P.webT>0?SPW.slow:1;if(SPW.on&&!(P.webT>0)&&!P.air)for(const w of SPW.sheets)if(Math.abs(w.x-P.x)<w.r&&Math.abs(w.z-P.z)<w.r&&Math.hypot(w.x-P.x,w.z-P.z)<w.r*.9){k=SPW.nestSlow;break}return k}
function webPatch(x,z){const Gm=spwGeo();let p=SPW.patches.find(o=>!o.on);if(!p){if(SPW.patches.length>=8)p=SPW.patches.reduce((a,b)=>a.life<b.life?a:b);else{p={ob:obj(Gm.patch,{unlit:1,blend:1,noOff:0,order:2,col:[.95,.95,1],pos:[0,0,0],cull:70})};SPW.patches.push(p)}}
 Object.assign(p,{on:1,x,z,life:SPW.patchLife});const M=spwTilt(x,z,hAt(x,z),rnd()*6.283,.06);for(let k=0;k<3;k++)for(let j=0;j<3;j++)M[k*4+j]*=SPW.patchR;p.ob.M=M;p.ob.pos=[x,0,z];p.ob.vis=true;p.ob.alpha=.6}
// sword swings cut patches and egg sacs (hooked in doHit next to ravenSwing)
function webSwing(r,arc){const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),inArc=(x,z,rr)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);return d<rr&&(d<.6||(dx*fx+dz*fz)/d>Math.cos(Math.min(PI,(arc||1.6)/1.2+.3)))};
 for(const p of SPW.patches)if(p.on&&inArc(p.x,p.z,r+.8)){p.on=0;p.ob.vis=false;spawnSparks(p.x,hAt(p.x,p.z)+.15,p.z,5,[.95,.95,1],2)}
 for(const s of SPW.sacList)if(!s.dead&&inArc(s.x,s.z,r+.4)){s.dead=1;s.deadT=0;s.ob.vis=false;spawnSparks(s.x,hAt(s.x,s.z)+.25,s.z,12,[.85,.9,.6],3);addXP(SPW.sacXP,P);floatText(s.x,hAt(s.x,s.z)+.8,s.z,'+'+SPW.sacXP+' XP','');
  SYS.spSacs=(SYS.spSacs||0)+1;let w=0;for(const q of SPIDERS)if(q.group===s.g&&!q.dead){q.aware=1;q.ls=[P.x,P.z];q.unseen=0;if(!q.hostile()){q.st='chase';q.t=0}w++}if(w)note('[!] Yuvanın örümcekleri uyandı!','red')}}
function updateWebs(dt){if(!SPW.on)return;
 for(const g of SPW.globs){if(!g.on){g.ob.vis=false;continue}g.life-=dt;if(g.life<=0){g.on=0;continue}
  g.vy-=9.8*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;
  if(g.y<hAt(g.x,g.z)+.05){g.on=0;webPatch(g.x,g.z)}
  else if(P.alive&&Math.hypot(P.x-g.x,P.z-g.z)<.55&&g.y>P.y+.05&&g.y<P.y+1.85){const r=hitPlayer({src:{x:g.x-g.vx*.05,z:g.z-g.vz*.05,lv:g.lv},dmg:SPW.dmg,guard:SPW.guard,dir:[g.vx/30,g.vz/30],knock:'none',noPush:1,parryable:false,name:'Örümcek ağı'});
   if(r!=='iframe'){g.on=0;if(r==='hit'){if(P.alive)webPlayer(SPW.webT,1)}else{SPW.stats.blocked++;spawnSparks(g.x,g.y,g.z,8,[.95,.95,1],3)}}}
  if(g.on){g.ob.M=mtrs([g.x,g.y,g.z],[0,Math.atan2(g.vx,g.vz),0]);g.ob.pos=[g.x,0,g.z]}else g.ob.vis=false}
 for(const p of SPW.patches){if(!p.on)continue;p.life-=dt;p.ob.alpha=.6*Math.min(1,p.life/2);if(p.life<=0){p.on=0;p.ob.vis=false;continue}
  if(P.alive&&!P.air&&!(P.inv>0)&&!(P.webT>0)&&Math.hypot(P.x-p.x,P.z-p.z)<SPW.patchR*.8){webPlayer(SPW.webT*.7,1);p.on=0;p.ob.vis=false}}
 for(const s of SPW.sacList)if(s.dead){s.deadT+=dt;if(s.deadT>SPID.respawn&&Math.hypot(s.x-P.x,s.z-P.z)>80){s.dead=0;s.ob.vis=true}}
 if(P.webT>0){if(!P.alive||P.st==='dead')P.webT=0;else{P.webT=Math.max(0,P.webT-dt);P.sprinting=false}}
 const w=SPW.wrap;if(w){const k=P.webT>0?Math.min(1,P.webT/.6):0;w.vis=k>0;if(k>0){w.M=mtrs([P.x,P.y,P.z],[0,P.yaw,0]);w.pos=[P.x,0,P.z];w.alpha=.7*k}}}
// rest at an altar clears the web too
function webReset(){P.webT=0;for(const p of SPW.patches){p.on=0;p.ob.vis=false}for(const g of SPW.globs){g.on=0;g.ob.vis=false}}
