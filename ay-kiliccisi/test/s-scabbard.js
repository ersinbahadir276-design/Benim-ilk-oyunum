// node test/harness.js test/s-scabbard.js -> the back scabbard (src/49n-scabbard.js, run 66): while the bow is out the greatsword
// sits in a scabbard on Kael's back (hilt behind the left shoulder) instead of vanishing; the sword's grip is exactly in the
// scabbard's throat, the scabbard follows the chest (side-on draw turn), nothing of the hero mesh cuts into it, the drawing hand
// never goes through the hilt, the sword returns to the hand after the shot, SCAB.on=0 = old hiding, SCAB.always shows it idle.
// SHOTS=1 also writes look-dev shots (scab-back, scab-side, scab-front, scab-always).
module.exports = async ({ G, log, shot }) => {
  if (process.env.SCABP) await G((j) => Object.assign(__G.SCAB, JSON.parse(j)), process.env.SCABP);
  const r = await G(() => {
    const g = __G, P = g.P, B = g.BOWD, S = g.SK, H = g.HB, SC = g.SCAB, DT = 1 / 60, o = { bad: {} };
    g.GT.paused = true; window.__noAutoQ = 1;
    const step = () => { g.GT.time += DT; g.step(DT); };
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) step(); };
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const fresh = (craft) => { g.SYS.craft = craft; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } sim(1); };
    const draw = () => { g.swordSkin.o.M = g.PM; g.swordSkin.o.vis = true; if (g.swordSkin.og) g.swordSkin.og.M = g.PM; g.skinAll(); g.drawBowDraw(); g.drawSheath(); g.drawScabbard(); };
    const isPM = (M) => { const pm = g.PM; for (let i = 0; i < 16; i++) if (Math.abs(M[i] - pm[i]) > 1e-6) return false; return true; };
    const aff = (A, p) => [A.R[0] * p[0] + A.R[1] * p[1] + A.R[2] * p[2] + A.t[0], A.R[3] * p[0] + A.R[4] * p[1] + A.R[5] * p[2] + A.t[1], A.R[6] * p[0] + A.R[7] * p[1] + A.R[8] * p[2] + A.t[2]];
    // the sheath axis in model space (from the throat to the tip) + the hero mesh's distance to it
    const axis = () => { const n = g.scNow(), L = S.bladeLen; return [[n.gw[0] + n.a[0] * .16, n.gw[1] + n.a[1] * .16, n.gw[2] + n.a[2] * .16], [n.gw[0] + n.a[0] * L, n.gw[1] + n.a[1] * L, n.gw[2] + n.a[2] * L]]; };
    const segD = (p, a, b) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2]))); return D(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]); };
    const meshClear = () => { const [a0, a1] = axis(), sk = g.skins[0], Pm = sk.P; let m = 9, inside = 0; for (let i = 0; i < Pm.length; i += 3) { const d = segD([Pm[i], Pm[i + 1], Pm[i + 2]], a0, a1); if (d < m) m = d; if (d < SC.thick) { inside++; const b = sk.J[i / 3 * 4]; o.bad[b] = (o.bad[b] || 0) + 1; o.badT = +P.t.toFixed(3); } } return [m, inside]; };
    // before the shot: no scabbard, the sword drawn with the hero's matrix
    fresh({ quiver: 1 }); draw(); o.idleScab = !!(SC.ob && SC.ob.vis); o.idleSwordPM = isPM(g.swordSkin.o.M) && g.swordSkin.o.vis !== false;
    const cycle = (craft) => { fresh(craft); const c = { vis: 1, scab: 1, gripErr: 0, tipErr: 0, clear: 9, inside: 0, handHilt: 9, grip: null, tipY: 9, nan: false };
      P.bowCd = 0; g.useBow(); let n = 0;
      // run 67: the first shot starts by sheathing the sword (49o-sheathe.js, its own test s-sheathe): the checks below are for
      // the frames with the sword in the scabbard; the bow-draw ones (hand vs hilt) for the frames after that lead-in
      while (P.st === 'shoot') { step(); draw(); if (!g.sheaInSheath()) { if (!(SC.ob && SC.ob.vis)) c.scab = 0; continue; } n++;
        if (!(g.swordSkin.o.vis !== false)) c.vis = 0; if (!(SC.ob && SC.ob.vis)) c.scab = 0;
        if (!Array.from(g.swordSkin.o.M).every(isFinite)) c.nan = true;
        // where the sword's grip/tip are drawn (object matrix applied to the hand-skinned rest points) vs the scabbard's throat/tip
        const hand = g.scBoneA(H.rightHand), gw = g.mpt(g.swordSkin.o.M, aff(hand, S.gripRest)), tw = g.mpt(g.swordSkin.o.M, aff(hand, S.tipRest));
        const sg = g.mpt(g.PM, SC.last.grip), sd = SC.last.dir, st = g.mpt(g.PM, [SC.last.grip[0] + sd[0] * D(S.tipRest, S.gripRest), SC.last.grip[1] + sd[1] * D(S.tipRest, S.gripRest), SC.last.grip[2] + sd[2] * D(S.tipRest, S.gripRest)]);
        c.gripErr = Math.max(c.gripErr, D(gw, sg)); c.tipErr = Math.max(c.tipErr, D(tw, st));
        const [m, ins] = meshClear(); c.clear = Math.min(c.clear, m); c.inside = Math.max(c.inside, ins);
        const [a0] = axis(), hilt0 = [a0[0] - SC.last.dir[0] * .5, a0[1] - SC.last.dir[1] * .5, a0[2] - SC.last.dir[2] * .5]; if (P.t >= (P.shOff || 0) + .02) c.handHilt = Math.min(c.handHilt, segD(S.GP[H.rightHand], hilt0, a0));
        c.tipY = Math.min(c.tipY, SC.last.tip[1]); if (P.t - (P.shOff || 0) > B.tDraw && P.t - (P.shOff || 0) < B.rel) { c.grip = SC.last.grip.map((v) => +v.toFixed(3)); c.tip = SC.last.tip.map((v) => +v.toFixed(3)); c.dir = SC.last.dir.map((v) => +v.toFixed(3)); }
      }
      c.frames = n; sim(.3); draw(); c.backAfter = !!(SC.ob && SC.ob.vis) && g.sheaInSheath(); sim(g.SHEA.linger + g.SHEA.tDr); draw(); c.afterScab = !!(SC.ob && SC.ob.vis); c.afterPM = isPM(g.swordSkin.o.M);
      for (const k of ['gripErr', 'tipErr', 'clear', 'handHilt', 'tipY']) c[k] = +c[k].toFixed(4); return c; };
    o.q = cycle({ quiver: 1 });
    o.back = cycle({});
    // idle stance clearance with SCAB.always (the empty scabbard while walking / sprinting)
    SC.always = 1; fresh({ quiver: 1 }); draw(); o.alwaysVis = !!(SC.ob && SC.ob.vis) && isPM(g.swordSkin.o.M);
    { const n = g.scNow(), L = S.bladeLen, gr = n.gw, tp = [n.gw[0] + n.a[0] * L, n.gw[1] + n.a[1] * L, n.gw[2] + n.a[2] * L], sh = S.GP[H.leftUpperArm];
      o.place = { grip: gr.map((v) => +v.toFixed(3)), tip: tp.map((v) => +v.toFixed(3)), lsh: sh.map((v) => +v.toFixed(3)) }; }
    let wc = 9, wi = 0; g.IN.mz = 1; P.sprintHeld = true; for (let i = 0; i < 120; i++) { step(); g.skinAll(); const [m, ins] = meshClear(); wc = Math.min(wc, m); wi = Math.max(wi, ins); } g.IN.mz = 0; P.sprintHeld = false; sim(.5);
    o.sprintClear = +wc.toFixed(4); o.sprintInside = wi; SC.always = 0;
    // SCAB.on=0: the run-65 behaviour (sword hidden while drawing)
    SC.on = 0; fresh({ quiver: 1 }); P.bowCd = 0; g.useBow(); while (P.t < .3) step(); draw(); o.offHidden = g.swordSkin.o.vis === false && !(SC.ob && SC.ob.vis); while (P.st === 'shoot') step(); SC.on = 1; sim(.3);
    // hidden with the hero
    fresh({ quiver: 1 }); P.bowCd = 0; g.useBow(); while (P.t < .3) step(); g.skinAll(); g.drawBowDraw(); g.HERO.armor.vis = false; const lv = g.HERO.lod && g.HERO.lod.vis; if (g.HERO.lod) g.HERO.lod.vis = false; g.drawScabbard(); o.heroHidden = !(SC.ob && SC.ob.vis); g.HERO.armor.vis = true; if (g.HERO.lod) g.HERO.lod.vis = lv; while (P.st === 'shoot') step(); sim(.3);
    // cost
    fresh({ quiver: 1 }); P.bowCd = 0; g.useBow(); while (P.t < .3) step(); g.skinAll(); const t0 = performance.now(); for (let i = 0; i < 300; i++) { g.drawBowDraw(); g.drawScabbard(); } o.ms = +((performance.now() - t0) / 300).toFixed(4); while (P.st === 'shoot') step();
    o.blade = S.bladeLen;
    return o;
  });
  console.log(JSON.stringify(r));
  log('bekleyişte kın yok, kılıç elde', !r.idleScab && r.idleSwordPM, JSON.stringify([r.idleScab, r.idleSwordPM]));
  for (const [k, n] of [['q', 'sadaktan'], ['back', 'omuz üstünden']]) {
    const c = r[k];
    log(`${n} atış: kılıç atış boyunca görünür ve kında (sırtta), kın görünür`, c.vis && c.scab && c.frames > 30, JSON.stringify([c.vis, c.scab, c.frames]));
    log(`${n} atış: kabza kının ağzında, uç kının ucunda (< 1 mm)`, c.gripErr < .001 && c.tipErr < .001, c.gripErr + ' / ' + c.tipErr);
    log(`${n} atış: kın gövdeyle döner, kabza yukarıda, kın aşağı bakıyor`, c.grip && c.grip[1] > 1.65 && c.dir[1] < -.8, JSON.stringify([c.grip, c.tip, c.dir]));
    log(`${n} atış: kahramanın gövdesi/pelerini kına girmiyor (eksene ≥ 2,6 cm)`, c.inside === 0 && c.clear >= .026, c.clear + ' m, ' + c.inside + ' köşe');
    log(`${n} atış: çeken el kabzanın içinden geçmiyor (≥ 8 cm)`, c.handHilt >= .08, c.handHilt);
    log(`${n} atış: kın ucu yere değmiyor (≥ 25 cm)`, c.tipY >= .25, c.tipY);
    log(`${n} atış: NaN yok; atıştan sonra kılıç bir süre sırtta kalır, sonra ele döner, kın gizlenir`, !c.nan && c.backAfter && c.afterPM && !c.afterScab, JSON.stringify([c.nan, c.backAfter, c.afterPM, c.afterScab]));
  }
  log('SCAB.always=1: boş kın beklerken de görünür, kılıç elde', r.alwaysVis);
  { const p = r.place; log('ayakta: kabza sol omzun arkasında ve üstünde, uç sağ bacağın arkasında, diz hizasının üstünde', p.grip[0] > 0 && p.grip[0] < p.lsh[0] && p.grip[1] > p.lsh[1] + .1 && p.grip[2] < -.25 && p.tip[0] < -.12 && p.tip[2] < -.25 && p.tip[1] > .4 && p.tip[1] < .8, JSON.stringify(p)); }
  log('SCAB.always=1 (isteğe bağlı): depar boyunca pelerin kına en çok 1,4 cm sokulur (eksene ≥ 1,2 cm)', r.sprintClear >= .012, r.sprintClear + ' m, ' + r.sprintInside + ' köşe');
  log('SCAB.on=0: eski davranış (kılıç gizli, kın yok)', r.offHidden);
  log('kahraman gizliyken kın da gizli', r.heroHidden);
  log('maliyet < 0,05 ms/kare', r.ms < .05, r.ms + ' ms');
  if (process.env.SHOTS) {
    const cam = (yawOff, dist, ty) => G(([yawOff, dist, ty]) => { const g = __G, P = g.P; g.__lockCam = 1; g.CAM.yaw = P.yaw + yawOff; g.CAM.dist = dist; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + ty; }, [yawOff, dist, ty]);
    const at = (tt, always) => G(([tt, always]) => { const g = __G, P = g.P, DT = 1 / 60; g.SCAB.always = always; g.SYS.craft = { quiver: 1, bag: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', yaw: 0, alive: true, sta: 100, vx: 0, vz: 0 });
      for (let i = 0; i < 60; i++) { g.GT.time += DT; g.step(DT); } if (tt > 0) { P.bowCd = 0; g.useBow(); while (P.st === 'shoot' && P.t < tt) { g.GT.time += DT; g.step(DT); } } }, [tt, always]);
    await at(.4, 0); await cam(0, 2.8, 1.2); await shot('scab-back', { wait: 300 });
    await cam(-Math.PI / 2, 2.8, 1.2); await shot('scab-side', { wait: 300 });
    await cam(Math.PI * .8, 2.8, 1.2); await shot('scab-front', { wait: 300 });
    await at(0, 1); await cam(.4, 2.8, 1.2); await shot('scab-always', { wait: 300 });
    await G(() => { __G.SCAB.always = 0; });
  }
};
module.exports.pauseAtStart = true;
