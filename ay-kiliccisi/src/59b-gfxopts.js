// ===================== per-option graphics settings (Ayar tab → AYRINTILI GRAFİK) =====================
// Each option is 0 = OTO (follows the quality tier QUAL.QL, which the frame-time watchdog may step down) or a pinned value.
// gfxApply() turns SYS + tier into the GFX knobs the engine reads (10-engine.js): grass density, pixel-ratio cap,
// fog/draw distance (+ object cull scale), wildlife draw distance, outline range and blob shadows.
const GFXOPT=[
 {k:'gGrass',name:'Çimen',vals:['Tam','Yarım','Az','Kapalı'],grass:[1,.5,.25,0]},
 {k:'gRes',name:'Çözünürlük',vals:['Yüksek','Orta','Düşük','Çok düşük'],res:[1.75,1.3,1,.8]},
 {k:'gDist',name:'Görüş mesafesi',vals:['Uzak','Orta','Yakın','Çok yakın'],dist:[1,.85,.7,.55]},
 {k:'gOut',name:'Dış çizgi',vals:['30 m','15 m','Kapalı'],out:[900,225,-1]},
 {k:'gShadow',name:'Gölgeler',vals:['Açık','Kapalı'],sh:[1,0]}];
// tier defaults (index = QUAL.QL): the values the game used before per-option settings existed
const GFXAUTO={grass:[1,1,.5,.25],res:[1.75,1.3,1,.8],dist:[1,1,.85,.7],anim:[1,1,.8,.6]};
function gfxVal(k){const v=SYS[k]|0,o=GFXOPT.find(x=>x.k===k);return v>0&&v<=o.vals.length?v:0}
function gfxApply(){const q=QUAL.QL|0,g=gfxVal('gGrass'),r=gfxVal('gRes'),d=gfxVal('gDist'),o=gfxVal('gOut'),s=gfxVal('gShadow');
 GFX.grassK=g?GFXOPT[0].grass[g-1]:GFXAUTO.grass[q];
 GFX.resK=r?GFXOPT[1].res[r-1]:GFXAUTO.res[q];
 GFX.distK=d?GFXOPT[2].dist[d-1]:GFXAUTO.dist[q];
 GFX.animK=d?[1,.8,.65,.5][d-1]:GFXAUTO.anim[q];
 GFX.cullK=d?Math.min(1,GFX.distK):1; // a pinned short view distance also skips objects past the fog; OTO keeps every object's own cull
 GFX.outD2=o?GFXOPT[3].out[o-1]:900;
 GFX.shadows=s?GFXOPT[4].sh[s-1]:1;return GFX}
function gfxLabel(o){const v=gfxVal(o.k);if(v)return o.vals[v-1].toUpperCase();
 const q=QUAL.QL|0,a=o.k==='gGrass'?Math.max(0,[1,.5,.25,0].indexOf(GFXAUTO.grass[q])):o.k==='gRes'?q:o.k==='gDist'?[0,0,1,2][q]:0;return 'OTO · '+o.vals[a]}
function gfxRows(){return '<div class="wt2">AYRINTILI GRAFİK</div>'+GFXOPT.map(o=>'<div class="wr"><span>'+o.name+'</span><button data-gfx="'+o.k+'">'+gfxLabel(o)+'</button></div>').join('')+
 '<div class="sk">OTO: seçili kalite katmanını izler. Sabitlenen ayar, kare hızı düşse bile değişmez.</div>'}
function gfxCycle(k){const o=GFXOPT.find(x=>x.k===k);if(!o)return;SYS[k]=((gfxVal(k))+1)%(o.vals.length+1);QUAL.apply()}
