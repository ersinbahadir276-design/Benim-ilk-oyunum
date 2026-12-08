// ===================== Lena's hide craft: deer hides become hunting gear (run 62) =====================
// Until run 61 deer hides could only be sold (8 gold each). Now Avcı Lena sews three pieces of hunting gear from them,
// one per visit, in a fixed order (cheapest first). Each is a permanent upgrade kept in SYS.craft (saved):
//   bag    — Av Torbası (2 hides): +1 raw meat from every carcass Kael butchers, berry pouch 20 → 30.
//   cloak  — Avcı Pelerini (3 hides): deer and foxes notice Kael from 30 % less far; while crouched, foes see 15 % less far.
//   quiver — Geyik Derisi Sadak (4 hides): bow draw 0.75 → 0.5 s between shots, stamina per shot 12 → 7.
// Talking to Lena with enough hides crafts the next piece; without enough she says what the next piece needs.
// The merchant keeps back the hides Lena's next piece needs once Lena has told Kael about it (SYS.craftMet).
// HCRAFT.on=0 turns every effect off (run 61 behaviour) for comparison.
const HCRAFT={on:1,order:['bag','cloak','quiver'],
 R:{bag:{n:'Av Torbası',hides:2,d:'leşten +1 et, kese 30 böğürtlen'},
    cloak:{n:'Avcı Pelerini',hides:3,d:'geyik ve tilkiler seni %30 daha yakından fark eder, çömelirken düşmanlar %15 daha az uzağı görür'},
    quiver:{n:'Geyik Derisi Sadak',hides:4,d:'yay 0,5 sn\'de bir atar, atış 7 dayanıklılık'}},
 meat:1,carry:30,wild:.7,crouchSee:.85,bowCd:.5,bowSta:7};
function hcHas(k){return!!(HCRAFT.on&&SYS.craft&&SYS.craft[k])}
function hcNext(){for(const k of HCRAFT.order)if(!(SYS.craft&&SYS.craft[k]))return k;return null}
// hides the merchant must leave alone (Lena's next piece), once Lena has offered the craft
function hcReserve(){if(!HCRAFT.on||!SYS.craftMet)return 0;const k=hcNext();return k?HCRAFT.R[k].hides:0}
function hcReady(){const k=hcNext();return!!(HCRAFT.on&&k&&(SYS.hides||0)>=HCRAFT.R[k].hides)}
// effects, read by the systems they change
function berryCarry(){return hcHas('bag')?HCRAFT.carry:DTAME.carry}
function hcWildMul(){return hcHas('cloak')?HCRAFT.wild:1}
function hcSeeMul(){return hcHas('cloak')&&P.crouch?HCRAFT.crouchSee:1}
function hcBowCd(){return hcHas('quiver')?HCRAFT.bowCd:.75}
function hcBowSta(){return hcHas('quiver')?HCRAFT.bowSta:12}
// Lena: returns true when the talk was about the hide craft
function hcTalk(n){if(!HCRAFT.on)return false;const k=hcNext();
 if(!k)return false;
 const R=HCRAFT.R[k],h=SYS.hides||0;
 if(h>=R.hides){SYS.hides=h-R.hides;SYS.craft=SYS.craft||{};SYS.craft[k]=1;SYS.craftMet=1;addXP(60,P);
  say(n.name,R.n+' hazır. ('+R.d+')');note('[Zanaat] '+R.n+' — '+R.d,'gold');if(typeof sfx!=='undefined'&&sfx.rare)sfx.rare();save(P);return true}
 if(!SYS.craftMet&&!(SYS.dkills>0)&&!h)return false; // nothing to say about deer yet
 SYS.craftMet=1;say(n.name,(h?'Geyik postun var. ':'Geyik avlarsan postunu bana getir. ')+R.n+' için '+R.hides+' post gerek ('+h+'/'+R.hides+'): '+R.d+'.');return true}
// quest tab line (Görev sekmesi): next piece and hide count, or every piece done
function hcQuestLine(){if(!HCRAFT.on||!(SYS.craftMet||SYS.craft))return'';const k=hcNext(),got=HCRAFT.order.filter(q=>SYS.craft&&SYS.craft[q]).map(q=>HCRAFT.R[q].n);
 if(!k)return'<div class="qs dn">✔ Avcı Lena: geyik postu zanaatı ('+got.join(', ')+')</div>';
 return'<div class="qs">◆ Avcı Lena: '+HCRAFT.R[k].n+' — geyik postu '+Math.min(SYS.hides||0,HCRAFT.R[k].hides)+'/'+HCRAFT.R[k].hides+(got.length?' (yapıldı: '+got.join(', ')+')':'')+'</div>'}
