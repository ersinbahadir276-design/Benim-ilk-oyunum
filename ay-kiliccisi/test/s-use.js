// node test/harness.js test/s-use.js -> interaction clips: kneel (chest, altar, wolf feeding) and reach (greeting an NPC)
// Kael plays PickUp_Kneeling / Interact (Quaternius UAL, CC0) when he interacts; checks pose, feet, timing, cancelling.
module.exports = async ({ page, G, log, shot }) => {
  await page.waitForTimeout(800);
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, out = {};
    GT.paused = true;
    const sim = (s, each) => { for (let i = 0; i < Math.round(s * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); if (each) each(); } };
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const tip = () => { const h = W('rightHand'), m = g.swordTip(); return [0, 1, 2].map((i) => h[i] + 2 * (m[i] - h[i])); };
    const nanA = () => { for (const v of SK.A) if (!isFinite(v)) return true; return false; };
    out.clips = ['kneel', 'inter'].filter((k) => g.CLIP.clips && g.CLIP.clips[k]);
    const reset = () => { g.tp(6, 60); P.yaw = 0; IN.mx = 0; IN.mz = 0; P.crouch = false; P.st = 'move'; P.t = 0; sim(1.2); };
    // ---- kneel
    reset(); const gy = () => g.hAt(P.x, P.z); const hip0 = W('hips')[1] - gy();
    g.startUse('kneel', [P.x + 3, P.z]); out.kSt = P.st; out.kYaw0 = P.yaw;
    let tipK = 9, hipMin = 9, handMin = 9, handMinT = 0, footMin = 9, footMax = -9, nan = false, wK = 0;
    const rest = SK.rest[HB.leftFoot][1], T = P.useT;
    sim(T * .98, () => { const h = W('hips')[1] - gy(); hipMin = Math.min(hipMin, h); const lh = Math.min(W('leftHand')[1], W('rightHand')[1]) - gy(); if (lh < handMin) { handMin = lh; handMinT = P.t / T; }
      const f = Math.min(W('leftFoot')[1], W('rightFoot')[1], W('leftToes')[1], W('rightToes')[1]) - gy(); footMin = Math.min(footMin, f); footMax = Math.max(footMax, f); wK = Math.max(wK, g.CGAIT.w.kneel || 0); if (nanA()) nan = true; tipK = Math.min(tipK, tip()[1] - g.hAt(tip()[0], tip()[2])); });
    out.k = { tipK, hip0, hipMin, handMin, handMinT, footMin, footMax, wK, nan, yaw: P.yaw, armW: g.CLIP.armW };
    sim(.3); out.kEnd = { st: P.st, hip: W('hips')[1] - gy(), w: JSON.stringify(g.CGAIT.w) };
    // ---- reach (greeting)
    reset(); const lh0 = W('leftHand'), rh0 = W('rightHand'); g.startUse('inter', null); let lhMax = -9, lhFwd = -9, rhMove = 0, wI = 0, tipY = 9, tipF = -9;
    sim(P.useT * .98, () => { const l = W('leftHand'), rr = W('rightHand'); lhMax = Math.max(lhMax, l[1] - gy()); lhFwd = Math.max(lhFwd, l[2] - P.z); rhMove = Math.max(rhMove, Math.hypot(rr[0] - rh0[0], rr[1] - rh0[1], rr[2] - rh0[2])); wI = Math.max(wI, g.CGAIT.w.inter || 0); const t = tip(); tipY = Math.min(tipY, t[1] - g.hAt(t[0], t[2])); if (P.t > P.useT * .3) tipF = Math.max(tipF, (t[0] - P.x) * Math.sin(P.yaw) + (t[2] - P.z) * Math.cos(P.yaw)); });
    out.i = { tipY, tipF, lh0: lh0[1] - gy(), lhMax, lhFwd, rhMove, wI };
    sim(.3); out.iEnd = P.st;
    // ---- cancel: dodge right away, stick after the reach
    reset(); g.startUse('kneel', null); sim(.2); g.press('dodge'); sim(.05); out.cDodge = P.st;
    reset(); g.startUse('kneel', null); sim(.2); IN.mz = 1; sim(.1); out.cEarly = P.st; sim(.7); out.cLate = P.st; IN.mz = 0;
    // ---- real interactions start it: chest
    reset(); const ci = g.X.CHESTS.findIndex((c, i) => !(g.SYS.chests && g.SYS.chests[i]));
    if (ci >= 0) { const c = g.X.CHESTS[ci]; g.tp(c.x + 1.2, c.z); P.st = 'move'; sim(.3); const n0 = g.SYS.chestsOpened || 0; g.press('inter'); sim(.1); const st = P.st, k = P.useK; let hMin = 9; sim(.9, () => { hMin = Math.min(hMin, Math.hypot(W('leftHand')[0] - c.x, W('leftHand')[2] - c.z), Math.hypot(W('rightHand')[0] - c.x, W('rightHand')[2] - c.z)); }); const op = (g.SYS.chestsOpened || 0) - n0;
      out.chest = { st, k, opened: op, d: Math.hypot(P.x - c.x, P.z - c.z), hand: hMin, face: Math.abs(((P.yaw - Math.atan2(c.x - P.x, c.z - P.z)) + 9 * Math.PI) % (2 * Math.PI) - Math.PI) }; sim(.7); out.chest.after = P.st; }
    // ---- the lid opens on hand contact (reach frame), not on the button press; a cut kneel leaves the chest shut
    const shut = () => g.X.CHESTS.findIndex((c, i) => !(g.SYS.chests && g.SYS.chests[i]));
    reset(); const cj = shut();
    if (cj >= 0) { const c = g.X.CHESTS[cj]; g.tp(c.x + Math.sin(c.yaw) * 1.3, c.z + Math.cos(c.yaw) * 1.3); P.st = 'move'; sim(.3); const n0 = g.SYS.chestsOpened || 0;
      const opened = () => !!(g.SYS.chests && g.SYS.chests[cj]); const hand = () => Math.min(Math.hypot(W('leftHand')[0] - c.x, W('leftHand')[2] - c.z), Math.hypot(W('rightHand')[0] - c.x, W('rightHand')[2] - c.z));
      const handY = () => Math.min(W('leftHand')[1], W('rightHand')[1]) - g.hAt(c.x, c.z);
      g.press('inter'); sim(.05); const early = opened(), lidEarly = c.lid; let uOpen = -1, hOpen = 9, yOpen = 9, lidAtOpen = -1, lidPrev = 0;
      g.press('inter'); sim(.05); const restart = P.t; // a second press while the kneel is pending must not restart it
      sim(P.useT, () => { if (uOpen < 0 && opened()) { uOpen = P.t / P.useT; hOpen = hand(); yOpen = handY(); lidAtOpen = lidPrev; } lidPrev = c.lid; });
      sim(.4); out.lid = { early, lidEarly, uOpen, hOpen, yOpen, lidAtOpen, lidEnd: c.lid, n: (g.SYS.chestsOpened || 0) - n0, restart, fxU: P.useFxU }; }
    reset(); const ck = shut();
    if (ck >= 0) { const c = g.X.CHESTS[ck]; g.tp(c.x + Math.sin(c.yaw) * 1.3, c.z + Math.cos(c.yaw) * 1.3); P.st = 'move'; sim(.3); P.stam = 100;
      g.press('inter'); sim(.25); g.press('dodge'); sim(.05); const st = P.st; sim(1.2); const cut = !!(g.SYS.chests && g.SYS.chests[ck]);
      P.st = 'move'; g.tp(c.x + Math.sin(c.yaw) * 1.3, c.z + Math.cos(c.yaw) * 1.3); sim(.3); g.press('inter'); sim(1.2); out.cut = { st, cut, retry: !!(g.SYS.chests && g.SYS.chests[ck]) }; }
    // ---- wolf feeding: the meat changes hands on the reach frame; a cut kneel keeps the meat
    const feedRun = (cut) => { reset(); const w = g.wolves.find((w) => !w.dead && !w.tame); if (!w) return null; const wx = P.x + 2, wz = P.z;
      w.x = wx; w.z = wz; w.st = 'idle'; w.aware = 0; w.calm = 9; w.trust = 0; g.SYS.meat = 3; P.crouch = true; P.stam = 100; sim(.05); w.x = wx; w.z = wz;
      const m0 = g.SYS.meat; g.interact(); const st = P.st; sim(.1); const mEarly = g.SYS.meat, tEarly = w.trust;
      if (cut) { g.press('dodge'); sim(.05); } sim(1.6); const o = { st, mEarly: m0 - mEarly, tEarly, meat: m0 - g.SYS.meat, trust: w.trust, after: P.st }; P.crouch = false; w.trust = 0; return o; };
    out.feed = feedRun(false); out.feedCut = feedRun(true);
    // ---- motion refused (airborne) -> the effect still happens at once
    reset(); { let ran = 0; P.air = true; const okS = g.startUse('kneel', null, 0, () => ran++); P.air = false; out.refused = { okS, ran, st: P.st }; }
    // ---- greeting an NPC
    reset(); const n = g.NPCS[0]; g.tp(n.x + 1.5, n.z); P.st = 'move'; sim(.1); g.press('inter'); sim(.05); out.npc = { st: P.st, k: P.useK };
    document.querySelectorAll('#dlg,#talk').forEach((e) => e.style.display = 'none');
    P.st = 'move'; return out;
  });
  log('iki etkileşim klibi yüklendi', r.clips.length === 2, r.clips.join(','));
  log('diz çökme: durum use, klip ağırlığı 1', r.kSt === 'use' && r.k.wK > .95, r.kSt + ' w=' + r.k.wK.toFixed(2));
  log('diz çökme: kalça ≥45 cm iner', r.k.hip0 - r.k.hipMin > .45, (r.k.hip0 * 100).toFixed(0) + '→' + (r.k.hipMin * 100).toFixed(0) + ' cm');
  log('diz çökme: eller sandık kapağı yüksekliğine (≤50 cm) iner, uzanma ortada', r.k.handMin < .5 && r.k.handMinT > .25 && r.k.handMinT < .7, (r.k.handMin * 100).toFixed(0) + ' cm @u=' + r.k.handMinT.toFixed(2));
  log('diz çökme: ayaklar zeminde (gömülmez, havada kalmaz)', r.k.footMin > -.03 && r.k.footMin < .12, 'en alçak ' + (r.k.footMin * 100).toFixed(1) + ' cm');
  log('diz çökme: hedefe döner', Math.abs(r.k.yaw - Math.PI / 2) < .15, r.k.yaw.toFixed(2));
  log('diz çökme: NaN yok', !r.k.nan);
  log('diz çökme bitince ayağa kalkar, hareket durumuna döner', r.kEnd.st === 'move' && r.kEnd.hip > r.k.hip0 - .08, r.kEnd.st + ' kalça ' + (r.kEnd.hip * 100).toFixed(0) + ' cm');
  log('uzanma: sol el öne ve yukarı', r.i.wI > .95 && r.i.lhMax - r.i.lh0 > .35 && r.i.lhFwd > .4, `sol el ${(r.i.lh0 * 100).toFixed(0)}→${(r.i.lhMax * 100).toFixed(0)} cm, öne ${(r.i.lhFwd * 100).toFixed(0)} cm`);
  log('uzanma: kılıç eli bıçağı indirir (öne uzanmaz)', r.i.rhMove < .6, (r.i.rhMove * 100).toFixed(1) + ' cm');
  log('selamda kılıç ucu aşağıda ama yere girmez, karşıdakine doğrulmaz', r.i.tipY > .03 && r.i.tipF < .35, `uç yerden ${(r.i.tipY * 100).toFixed(0)} cm, öne ${(r.i.tipF * 100).toFixed(0)} cm`);
  log('diz çökerken kılıç ucu yere gömülmez', r.k.tipK > -.02, (r.k.tipK * 100).toFixed(1) + ' cm');
  log('uzanma bitince hareket durumu', r.iEnd === 'move', r.iEnd);
  log('kaçınma etkileşimi keser', r.cDodge === 'dodge', r.cDodge);
  log('erken joystick kesmez, geç joystick keser', r.cEarly === 'use' && r.cLate === 'move', r.cEarly + '/' + r.cLate);
  log('sandık: ETKİLEŞ diz çöktürür, sandık açılır, sandığa döner, yanına adım atar, eller sandığın üstünde', r.chest && r.chest.st === 'use' && r.chest.k === 'kneel' && r.chest.opened === 1 && r.chest.face < .1 && r.chest.d < .9 && r.chest.hand < .45 && r.chest.after === 'move', JSON.stringify(r.chest));
  const L = r.lid || {};
  log('sandık: kapak tuşa basınca değil, el değince açılır (basınca kapalı)', L.early === false && L.lidEarly < .05, `basınca açık=${L.early} kapak=${(L.lidEarly || 0).toFixed(2)}`);
  log('sandık: uzanma karesinde açılır, eller sandıkta ve kapak hizasında', L.uOpen > .35 && L.uOpen < .5 && L.hOpen < .5 && L.yOpen < .75, `u=${(L.uOpen || 0).toFixed(2)} el ${((L.hOpen || 0) * 100).toFixed(0)} cm uzakta, ${((L.yOpen || 0) * 100).toFixed(0)} cm yüksekte`);
  log('sandık: kapak el değene kadar kapalı, sonra kalkar, bir kez açılır', L.lidAtOpen < .02 && L.lidEnd > 1.5 && L.n === 1, `kapak ${(L.lidAtOpen || 0).toFixed(2)}→${(L.lidEnd || 0).toFixed(2)} rad, açılış ${L.n}`);
  log('sandık: diz çökerken ikinci basış hareketi baştan başlatmaz', L.restart > .08, 't=' + (L.restart || 0).toFixed(2));
  log('sandık: kaçınmayla kesilen diz çökme sandığı açmaz, sonra yeniden açılabilir', r.cut && r.cut.st === 'dodge' && !r.cut.cut && r.cut.retry, JSON.stringify(r.cut));
  log('hareket başlayamazsa (havada) etki hemen olur', r.refused.okS === false && r.refused.ran === 1, JSON.stringify(r.refused));
  const F = r.feed, FC = r.feedCut;
  log('kurt besleme: diz çöker, et uzanma karesinde verilir (basınca değil), güven artar', F && F.st === 'use' && F.mEarly === 0 && F.tEarly === 0 && F.meat === 1 && F.trust === 34, JSON.stringify(F));
  log('kurt besleme: kaçınmayla kesilirse et harcanmaz, güven değişmez', FC && FC.st === 'use' && FC.meat === 0 && FC.trust === 0, JSON.stringify(FC));
  log('köylü: ETKİLEŞ ile selam (uzanma)', r.npc.st === 'use' && r.npc.k === 'inter', JSON.stringify(r.npc));
};
// screenshots: side view at the chest, at the deepest kneel and when the lid is open; greeting from the front
module.exports.shots = true;
const base = module.exports;
module.exports = async (ctx) => { await base(ctx); const { G, shot } = ctx;
  const setup = (u) => G((u) => { const g = __G, P = g.P, GT = g.GT; GT.paused = true; const sim = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); } };
    const c = g.X.CHESTS[1]; if (g.SYS.chests) delete g.SYS.chests[1]; g.tp(c.x + Math.sin(c.yaw) * 1.4, c.z + Math.cos(c.yaw) * 1.4); P.st = 'move'; g.IN.mz = 0; g.IN.mx = 0; sim(.4); g.press('inter'); sim(.02); sim(P.useT * u);
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - 1.5; g.CAM.dist = 3.2; g.CAM.pitch = .1; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = g.hAt(P.x, P.z) + .8; }, u);
  await setup(.45); await shot('use-kneel', { wait: 500 });
  await G(() => { const g = __G, P = g.P, GT = g.GT; const n = g.NPCS[0]; g.tp(n.x + Math.sin(n.yaw || 0) * 1.6, n.z + Math.cos(n.yaw || 0) * 1.6); P.st = 'move'; g.startUse('inter', [n.x, n.z]); for (let i = 0; i < Math.round(P.useT * .45 * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); }
    document.querySelectorAll('#dlg,#talk').forEach((e) => e.style.display = 'none'); g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - 2.2; g.CAM.dist = 3.4; g.CAM.pitch = .08; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = g.hAt(P.x, P.z) + 1.1; });
  await shot('use-reach', { wait: 500 });
};
