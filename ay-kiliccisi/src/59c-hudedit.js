// ===================== touch HUD editor (Ayar → DOKUNMATİK DÜZEN) =====================
// Button size (scales the whole cluster from its screen corner, so buttons never overlap), button opacity,
// a left-handed layout (action buttons mirrored to the left edge, the joystick zone moves to the right),
// and a drag editor: each button can be moved; offsets are saved separately for landscape (L) and portrait (P).
// Default settings (size 100 %, opacity 100 %, right-handed, no offsets) leave every button exactly as before.
const HUDB=['bAtk','bHvy','bDod','bJmp','bBlk','bInt','bStance','bBow','bSkill','bFlask','bLock','bSpr','bCrc','bRage'];
const HUD={edit:false,drag:null,wasPaused:false,scales:[.8,.9,1,1.15,1.3],alphas:[1,.75,.5,.3],r0:{}};
function hudOri(){return innerHeight>innerWidth?'P':'L'}
function hudScale(){const i=SYS.hudS==null?2:SYS.hudS|0;return HUD.scales[i]||1}
function hudAlpha(){return HUD.alphas[SYS.hudA|0]||1}
function hudOffs(make){if(!SYS.hudP||typeof SYS.hudP!=='object')SYS.hudP={};const o=hudOri(),v=SYS.hudP[o];if(v&&typeof v==='object')return v;if(!make)return {};return SYS.hudP[o]={}}
// is the left/right joystick half on this side? (the joystick takes the side the action buttons are not on)
function hudJoySide(x){return SYS.hudL?x>innerWidth*.58:x<innerWidth*.42}
function hudApply(){const s=hudScale(),L=!!SYS.hudL,port=hudOri()==='P',offs=hudOffs();
 document.documentElement.style.setProperty('--ha',String(hudAlpha()));document.body.classList.toggle('hudl',L);
 for(const id of HUDB){const el=$(id);if(!el)continue;if(!(id in HUD.r0))HUD.r0[id]=el.style.right;
  // back to the authored layout first, so the computed right/bottom are the stylesheet's (portrait rules included)
  el.style.removeProperty('left');el.style.removeProperty('right');el.style.right=HUD.r0[id];el.style.removeProperty('transform');el.style.removeProperty('transform-origin');el.style.removeProperty('translate');
  const hid=getComputedStyle(el).display==='none';if(hid)el.style.display='flex';
  const cs=getComputedStyle(el),rp=parseFloat(cs.right)||0,bp=parseFloat(cs.bottom)||0,w=el.offsetWidth,h=el.offsetHeight;
  if(L){el.style.setProperty('left',rp+'px','important');el.style.setProperty('right','auto','important')}
  if(s!==1||L){const k=s*(port?.86:1);el.style.transform='scale('+k+')';el.style.transformOrigin=(L?-rp:w+rp)+'px '+(h+bp)+'px'}
  const o=offs[id];if(o)el.style.translate=(L?-o[0]:o[0])+'px '+o[1]+'px';
  hudClamp(el);if(hid)el.style.display=''}}
// keep a button fully on screen (e.g. after an orientation change); the stored offset is not changed
function hudClamp(el){const r=el.getBoundingClientRect();let dx=0,dy=0;if(r.left<0)dx=-r.left;else if(r.right>innerWidth)dx=innerWidth-r.right;if(r.top<0)dy=-r.top;else if(r.bottom>innerHeight)dy=innerHeight-r.bottom;
 if(dx||dy){const t=(el.style.translate||'0px 0px').split(' ').map(parseFloat);el.style.translate=((t[0]||0)+dx)+'px '+((t[1]||0)+dy)+'px'}}
function hudEditStart(){if(HUD.edit)return;if(winOpen)toggleWin(P);HUD.edit=true;HUD.wasPaused=GT.paused;GT.paused=true;document.body.classList.add('hued');
 let bar=$('hudbar');if(!bar){bar=document.createElement('div');bar.id='hudbar';bar.innerHTML='<span>Düğmeleri sürükleyerek taşı</span><button id="hudrs">SIFIRLA</button><button id="hudok">BİTTİ</button>';document.body.appendChild(bar);
  $('hudrs').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();hudReset(false)});$('hudok').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();hudEditEnd()})}
 bar.style.display='flex';hudApply()}
function hudEditEnd(){if(!HUD.edit)return;HUD.edit=false;HUD.drag=null;GT.paused=HUD.wasPaused;document.body.classList.remove('hued');const bar=$('hudbar');if(bar)bar.style.display='none';hudApply();save(P)}
// both=true clears both orientations (Ayar button); the editor's SIFIRLA clears only the current one
function hudReset(both){if(both)SYS.hudP={};else if(SYS.hudP)delete SYS.hudP[hudOri()];hudApply();save(P)}
function hudGrab(el,e){if(!HUDB.includes(el.id))return;const t=(el.style.translate||'0px 0px').split(' ').map(parseFloat);HUD.drag={el,id:e.pointerId,sx:e.clientX,sy:e.clientY,tx:t[0]||0,ty:t[1]||0};el.classList.add('drag')}
function hudMove(e){const d=HUD.drag;if(!d||e.pointerId!==d.id)return;const el=d.el;el.style.translate=(d.tx+e.clientX-d.sx)+'px '+(d.ty+e.clientY-d.sy)+'px';hudClamp(el)}
function hudDrop(e){const d=HUD.drag;if(!d||e.pointerId!==d.id)return;hudMove(e);const t=(d.el.style.translate||'0px 0px').split(' ').map(parseFloat);
 hudOffs(true)[d.el.id]=[Math.round(SYS.hudL?-(t[0]||0):(t[0]||0)),Math.round(t[1]||0)];d.el.classList.remove('drag');HUD.drag=null;save(P)}
addEventListener('pointermove',hudMove);addEventListener('pointerup',hudDrop);addEventListener('pointercancel',hudDrop);
addEventListener('resize',()=>{if(window.__G)hudApply()});
function hudRows(){const pc=v=>Math.round(v*100)+'%';return '<div class="wt2">DOKUNMATİK DÜZEN</div>'+
 '<div class="wr"><span>Düğme boyutu</span><button id="hudS">'+pc(hudScale())+'</button></div>'+
 '<div class="wr"><span>Düğme saydamlığı</span><button id="hudA">'+pc(hudAlpha())+'</button></div>'+
 '<div class="wr"><span>Sol el düzeni (düğmeler solda)</span><button id="hudL">'+(SYS.hudL?'AÇIK':'KAPALI')+'</button></div>'+
 '<div class="wr"><span>Düğmeleri taşı</span><button id="hudE">DÜZENLE</button></div>'+
 '<div class="wr"><span>Düğme yerlerini sıfırla</span><button id="hudR">SIFIRLA</button></div>'+
 '<div class="sk">Düzen yatay ve dikey ekran için ayrı kaydedilir. Sol el düzeninde hareket çubuğu ekranın sağ yarısındadır.</div>'}
function hudBind(){const on=(id,f)=>{const b=$(id);if(b)b.addEventListener('click',f)};
 on('hudS',()=>{SYS.hudS=((SYS.hudS==null?2:SYS.hudS|0)+1)%HUD.scales.length;hudApply();save(P);renderWin(P)});
 on('hudA',()=>{SYS.hudA=((SYS.hudA|0)+1)%HUD.alphas.length;hudApply();save(P);renderWin(P)});
 on('hudL',()=>{SYS.hudL=SYS.hudL?0:1;hudApply();save(P);renderWin(P)});
 on('hudE',()=>hudEditStart());on('hudR',()=>{hudReset(true);renderWin(P)})}
