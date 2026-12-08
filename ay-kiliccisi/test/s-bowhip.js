// node test/harness.js test/s-bowhip.js -> the bow on the hip (src/49p-bowhip.js, run 68): while the greatsword is in the hand the
// bow hangs on Kael's left hip; the first shot's lead-in (the right arm sheathing the sword) has the left hand take it from the hip,
// it stays in the fist while the sword is on the back, and the sword draw has the left hand put it back. Measures: the bow's
// clearance from the body on the hip (stand, walk, sprint, crouch-walk), the hand-offs (no jump of the bow at the grab and at the
// seat), the IK reach, the bow's per-frame travel through the whole cycle (no pops into/out of the aim frame), snap on attack,
// BOWH.on=0 = run 67, cost. SHOTS=1 also writes look-dev shots (bowhip-stand, -walk, -grab, -lift, -hold, -stow; side + back).
module.exports = async ({ G, log, shot, page }) => {
  const r = await G(() => {
    const g = __G, P = g.P, S = g.SK, H = g.HB, BH = g.BOWH, SH = g.SHEA, B = g.BOWD, DT = 1 / 60, o = {};
    g.GT.paused = true; window.__noAutoQ = 1; 
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const segD = (p, a, b) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2]))); return D(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]); };
    const draw = () => { for (const ob of [g.swordSkin.o, g.swordSkin.og]) if (ob) { ob.M = g.PM; ob.vis = true; } g.skinAll(); g.drawBowDraw(); g.drawSheath(); g.drawScabbard(); };
    const step = () => { g.GT.time += DT; g.step(DT); draw(); };
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { step(); if (f) f(); } };
    const fresh = (craft) => { g.SYS.craft = craft || { quiver: 1, bag: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0, crouch: false }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0; g.IN.run = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; }
      SH.mode = 'hand'; SH.ph = null; SH.idle = 0; BH.mode = 'hip'; BH.ph = null; sim(1); };
    // the bow's centre line in model space (the limb tube of bdBowGeo: x = bx, y = by, z = dir, from O)
    const LIMB = [[0, .42, 0], [0, .32, .04], [0, .22, .07], [0, .11, .085], [0, 0, .09], [0, -.11, .085], [0, -.22, .07], [0, -.32, .04], [0, -.42, 0]];
    const bowPts = (F) => LIMB.map((q) => [0, 1, 2].map((i) => F.O[i] + F.bx[i] * q[0] + F.by[i] * q[1] + F.dir[i] * q[2]));
    const sk = g.skins[0], J = sk.J, W = sk.W, nv = sk.P.length / 3;
    const lArm = new Set([H.leftUpperArm, H.leftLowerArm, H.leftHand]); for (let i = 0; i < S.n; i++) { let p = S.par[i]; while (p >= 0) { if (p === H.leftHand) lArm.add(i); p = S.par[p]; } }
    const lHand = new Set([H.leftHand]); for (let i = 0; i < S.n; i++) { let p = S.par[i]; while (p >= 0) { if (p === H.leftHand) lHand.add(i); p = S.par[p]; } }
    const nm = {}; for (const k in H) nm[H[k]] = k;
    const dom = (v) => { let b = J[v * 4], w = W[v * 4]; for (let k = 1; k < 4; k++) if (W[v * 4 + k] > w) { w = W[v * 4 + k]; b = J[v * 4 + k]; } return b; };
    const isCape = new Uint8Array(nv); for (let v = 0; v < nv; v++) isCape[v] = /^cape/.test(nm[dom(v)] || '') ? 1 : 0;
    const isArm = new Uint8Array(nv), isHand = new Uint8Array(nv); for (let v = 0; v < nv; v++) { const b = dom(v); isArm[v] = lArm.has(b) ? 1 : 0; isHand[v] = lHand.has(b) ? 1 : 0; }
    let FR = 0; { const rb = g.PLD().bones, e = rb[H.leftLowerArm].r, w = rb[H.leftHand].r, ds = []; for (let v = 0; v < nv; v++) if (dom(v) === H.leftLowerArm) ds.push(segD([sk.restP[v * 3], sk.restP[v * 3 + 1], sk.restP[v * 3 + 2]], e, w)); ds.sort((a, b) => a - b); FR = ds[Math.floor(ds.length * .75)]; }
    const R0 = .02; // limb radius (bdBowGeo: .011-.015, the grip .019)
    // clearance of the bow from the hero mesh: skip = vertices left out (the fist that holds it)
    const clear = (skip, limbsOnly) => { const F = B.F; if (!F) return [9, 0, null]; const pts = bowPts(F), P3 = sk.P, segs = limbsOnly ? [0, 1, 2, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7]; let m = 9, n = 0, wb = null;
      for (let v = 0; v < nv; v++) { if (skip[v]) continue; const p = [P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]]; let d = 9; for (const k of segs) d = Math.min(d, segD(p, pts[k], pts[k + 1])); d -= R0; if (d < m) { m = d; wb = nm[dom(v)] + "@" + p.map((x) => x.toFixed(2)).join(","); } if (d < 0) n++; } return [+m.toFixed(4), n, wb]; };
    const worldO = () => g.mpt(g.PM, B.F.O);
    // 1) standing with the sword in the hand: bow on the hip
    fresh(); draw(); o.stand = { mode: BH.mode, vis: !!(B.ob && B.ob.vis), inHand: g.bowhInHand() };
    { const F = B.F, h = g.bhHip(), F2 = g.bhFrameOf(h.G, h.R); o.stand.onHip = D(F.O, F2.O) < 1e-6; o.stand.clear = clear(isArm); o.stand.clearArm = clear(new Uint8Array(nv)); o.stand.O = F.O.map((x) => +x.toFixed(3)); o.stand.top = bowPts(F)[0].map((x) => +x.toFixed(3)); o.stand.bot = bowPts(F)[8].map((x) => +x.toFixed(3)); }
    // 2) moving with the bow on the hip (not the left arm: its swing passes the hip by design; the body/legs/cape must stay clear)
    const gait = (label, set) => { fresh(); set(); let m = [9, 0, null], mx = 0; sim(2.2, () => { const c = clear(isArm); if (c[0] < m[0]) m = c; mx = Math.max(mx, c[1]); }); g.IN.mz = 0; g.IN.run = 0; P.crouch = false; sim(.5); return { min: m[0], where: m[2], maxIn: mx }; };
    o.walk = gait('walk', () => { g.IN.mz = .5; });
    o.run = gait('run', () => { g.IN.mz = 1; });
    o.sprint = gait('sprint', () => { g.IN.mz = 1; g.IN.run = 1; });
    o.crouch = gait('crouch', () => { g.IN.mz = .6; P.crouch = true; });
    { const e = S.GP[H.leftLowerArm], wr = S.GP[H.leftHand], P3 = sk.P; let m = 9; for (let v = 0; v < nv; v++) { if (isArm[v]) continue; const d = segD([P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]], e, wr) - FR; if (d < m) m = d; } o.foreBase = +m.toFixed(4); }
    // 3) the first shot: the take during the sheathe lead-in
    fresh(); draw(); let prevIn = g.bowhInHand(), prevO = worldO(); const c = { maxStep: 0, stepAt: null, reach: 0, frames: 0, phases: {}, fist: 0, fistN: 0, hipErr: 0, foreClear: 9, foreCape: 9 };
    P.bowCd = 0; g.useBow(); o.shOff = P.shOff; const t0 = g.GT.time; let tk = null;
    const track = () => { const a = BH.arm, inH = g.bowhInHand();
      if (a) { c.frames++; c.phases[a.ph] = 1; if (a.w > .999) c.reach = Math.max(c.reach, D(S.GP[H.leftHand], a.T)); if (tk === null && a.ph === 'take') tk = +(g.GT.time - t0).toFixed(3); }
      if (inH !== prevIn) { const hF = g.bhFrameOf(g.bdGripPt('left'), S.GR[H.leftHand]), h = g.bhHip(), pF = g.bhFrameOf(h.G, h.R);
        const ang = Math.acos(Math.min(1, (hF.by[0] * pF.by[0] + hF.by[1] * pF.by[1] + hF.by[2] * pF.by[2]))), ang2 = Math.acos(Math.min(1, (hF.dir[0] * pF.dir[0] + hF.dir[1] * pF.dir[1] + hF.dir[2] * pF.dir[2])));
        (c.seams = c.seams || []).push({ to: inH ? 'hand' : 'hip', d: +D(hF.O, pF.O).toFixed(4), ang: +Math.max(ang, ang2).toFixed(4), t: +(g.GT.time - t0).toFixed(3) }); }
      if (inH && B.F) { const gb = [0, 1, 2].map((i) => B.F.O[i] + B.F.dir[i] * .09), e = D(gb, g.bdGripPt('left')); if (e > c.fist) { c.fist = e; c.fistAt = [P.st, BH.ph, B.st && B.st.ph, +(g.GT.time - t0).toFixed(3)]; } c.fistN++; }
      if (!inH && B.F) { const h = g.bhHip(), e = D(B.F.O, g.bhFrameOf(h.G, h.R).O); c.hipErr = Math.max(c.hipErr, e); }
      if (a && a.w > .3) { const e = S.GP[H.leftLowerArm], wr = S.GP[H.leftHand], P3 = sk.P; let m = 9, wh = null, mc = 9; for (let v = 0; v < nv; v++) { if (isArm[v]) continue; const q = [P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]], d = segD(q, e, wr) - FR; if (isCape[v]) { if (d < mc) mc = d; continue; } if (d < m) { m = d; wh = nm[dom(v)]; } } if (m < c.foreClear) { c.foreClear = m; c.foreWhere = [a.ph, a.t, wh]; } if (mc < c.foreCape) c.foreCape = mc; }
      prevIn = inH; const Ow = worldO(), dd = D(Ow, prevO); if (dd > c.maxStep) { c.maxStep = dd; c.stepAt = [P.st, BH.ph, BH.mode, B.st && B.st.ph, +(g.GT.time - t0).toFixed(3)]; } prevO = Ow; };
    while (P.st === 'shoot') { step(); track(); }
    o.take = { tk, modeAfter: BH.mode, shoot: true }; sim(.3, track); o.hold = { mode: BH.mode, inHand: g.bowhInHand(), sword: SH.mode, clear: clear(isHand, 1) };
    { g.IN.mz = .6; let m = [9, 0, null]; sim(1, () => { track(); const q = clear(isHand, 1); if (q[0] < m[0]) m = q; }); g.IN.mz = 0; o.holdWalk = m; o.holdWalkMode = BH.mode; }
    // 4) a quick second shot (bow already in the hand: no take)
    P.bowCd = 0; g.useBow(); let took2 = 0; while (P.st === 'shoot') { step(); track(); if (BH.ph) took2 = 1; } o.took2 = took2;
    // 5) the stow with the sword draw after SHEA.linger
    let st0 = null; sim(SH.linger + SH.tDr + .6, () => { track(); if (BH.ph === 'stow' && st0 === null) st0 = +(g.GT.time - t0).toFixed(3); });
    o.stow = { st0, mode: BH.mode, sword: SH.mode, ph: BH.ph, onHip: !g.bowhInHand() };
    c.maxStep = +c.maxStep.toFixed(4); c.reach = +c.reach.toFixed(4); c.fist = +c.fist.toFixed(4); c.hipErr = +c.hipErr.toFixed(4); c.foreClear = +c.foreClear.toFixed(4); c.foreCape = +c.foreCape.toFixed(4); o.cyc = c;
    // 6) attack with the bow in the hand: on the hip at once
    fresh(); P.bowCd = 0; g.useBow(); while (P.st === 'shoot') step(); sim(.2); o.snapPre = BH.mode; g.startLight(0); step(); o.snap = BH.mode === 'hip' && !BH.ph && !g.bowhInHand(); sim(1.2);
    // 7) a shot cut during the take (hit before the grab): the bow stays on the hip; after the grab: in the hand
    fresh(); P.bowCd = 0; g.useBow(); sim(.05); P.st = 'hurt'; P.t = 0; step(); o.cutEarly = BH.mode === 'hip' && !BH.ph; P.st = 'move'; sim(.1);
    // 8) BOWH.on = 0: run 67 (no bow outside the shot)
    BH.on = 0; fresh(); draw(); o.off = !(B.ob && B.ob.vis); P.bowCd = 0; g.useBow(); let offVis = 0; while (P.st === 'shoot') { step(); if (B.ob.vis) offVis = 1; } o.offShot = offVis; BH.on = 1;
    // 9) cost of bowhArm (take phase, the most work)
    fresh(); P.bowCd = 0; g.useBow(); sim(.05); while (BH.ph !== 'take' && P.st === 'shoot') step(); sim(.05); { const sv = { t: BH.t, ph: BH.ph, mode: BH.mode }, N = 400, a = performance.now(); for (let i = 0; i < N; i++) { BH.t = sv.t; BH.ph = sv.ph; BH.mode = sv.mode; g.bowhArm(g.PM, 0); } o.ms = +((performance.now() - a) / N).toFixed(4); }
    return o;
  });
  console.log(JSON.stringify(r));
  const c = r.cyc, st = r.stand, sd = c.seams || [];
  log('bekleyişte (kılıç elde) yay sol kalçada asılı, görünür, elde değil', st.mode === 'hip' && st.vis && !st.inHand && st.onHip, JSON.stringify([st.O, st.top, st.bot]));
  log('kalçadaki yay gövdeye/bacağa/pelerine girmiyor (dururken ≥ 1 cm)', st.clear[0] >= .01 && st.clear[1] === 0, JSON.stringify(st.clear));
  log('yürürken/koşarken/depar/çömelerek: yay bacağa girmiyor; pelerin eteğinin yanı en çok 2,5 cm, en çok 10 köşe (bilinen sınır)', [r.walk, r.run, r.sprint, r.crouch].every((q) => q.min > (/cape/.test(q.where) ? -.025 : -.006) && q.maxIn <= 10), JSON.stringify([r.walk, r.run, r.sprint, r.crouch]));
  log('ilk atış: kınlamayla birlikte sol el yayı kalçadan alır (' + r.take.tk + ' s), atış başlarken yay elde', r.take.tk !== null && r.take.tk <= .32 && r.take.modeAfter === 'hand' && c.phases.take);
  log('alma ve geri koyma: sol el tam ağırlıkta hedefe ulaşır (< 3 mm)', c.reach < .003, c.reach + ' m');
  log('kalçadan ele ve elden kalçaya geçişte yay sıçramaz (< 3 mm, < 0,01 rad)', sd.length === 2 && sd.every((q) => q.d < .003 && q.ang < .01), JSON.stringify(sd));
  log('elde olduğu her karede (tutuş, nişan geçişi, atış, bırakış) yayın kabzası yumrukta (< 1 mm)', c.fistN > 100 && c.fist < .001, c.fist + ' m, ' + c.fistN + ' kare ' + JSON.stringify(c.fistAt));
  log('kalçada olduğu her karede yay kalçadaki yerinde', c.hipErr < 1e-6, c.hipErr);
  log('sol ön kol alma/koymada gövdeye girmiyor (≥ -0,5 cm; önce dışarıdan yaklaşır); kalçanın üstündeki pelerin kumaşına en çok 2 cm', c.foreClear > -.005 && c.foreCape > -.02, c.foreClear + ' ' + JSON.stringify(c.foreWhere) + ', pelerin ' + c.foreCape);
  log('atıştan sonra kılıç sırtta, yay elde; elde yürürken yay gövdeye girmiyor', r.hold.mode === 'hand' && r.hold.inHand && r.hold.sword === 'back' && r.hold.clear[1] === 0 && r.holdWalk[1] === 0, JSON.stringify([r.hold, r.holdWalk]));
  log('hemen ikinci atış: yay zaten elde, alma yok', r.took2 === 0);
  log('kılıç çekilirken sol el yayı kalçaya geri koyar; sonunda yay kalçada, kılıç elde', r.stow.st0 !== null && r.stow.mode === 'hip' && r.stow.onHip && r.stow.sword === 'hand' && !r.stow.ph, JSON.stringify(r.stow));
  log('yay eldeyken saldırı: yay anında kalçaya döner', r.snapPre === 'hand' && r.snap);
  log('atış almadan önce kesilirse yay kalçada kalır', r.cutEarly);
  log('BOWH.on=0: koşu 67 (yay yalnız atışta görünür)', r.off && r.offShot === 1, JSON.stringify([r.off, r.offShot]));
  log('maliyet < 0,1 ms/kare', r.ms < .1, r.ms + ' ms');
  if (process.env.SHOTS) {
    const cam = (yawOff, dist, ty) => G(([yawOff, dist, ty]) => { const g = __G, P = g.P; g.__lockCam = 1; g.CAM.yaw = P.yaw + yawOff; g.CAM.dist = dist; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + ty; }, [yawOff, dist, ty]);
    const at = (what, tt) => G(([what, tt]) => { const g = __G, P = g.P, SH = g.SHEA, BH = g.BOWH, DT = 1 / 60, st = () => { g.GT.time += DT; g.step(DT); };
      g.SYS.craft = { quiver: 1, bag: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0 }); g.IN.mz = 0; SH.mode = 'hand'; SH.ph = null; BH.mode = 'hip'; BH.ph = null; for (let i = 0; i < 60; i++) st();
      if (what === 'stand') return; if (what === 'walk') { g.IN.mz = .5; for (let i = 0; i < Math.round(tt / DT); i++) st(); g.IN.mz = 0; return; }
      P.bowCd = 0; g.useBow(); if (what === 'take') { while (BH.ph !== 'take' && P.st === 'shoot') st(); while (BH.ph === 'take' && BH.t < tt) st(); return; }
      while (P.st === 'shoot') st(); if (what === 'hold') { for (let i = 0; i < 20; i++) st(); return; }
      SH.idle = SH.linger; st(); while (BH.ph === 'stow' && BH.t < tt) st(); }, [what, tt]);
    for (const [nm, what, tt] of [['stand', 'stand', 0], ['walk', 'walk', .9], ['grab', 'take', .15], ['lift', 'take', .27], ['hold', 'hold', 0], ['stow', 'stow', .2]]) {
      await at(what, tt); await cam(-Math.PI / 2, 1.6, 1.0); await shot('bowhip-' + nm + '-side', { wait: 250 }); await cam(-Math.PI * .75, 1.8, 1.0); await shot('bowhip-' + nm + '-back', { wait: 250 });
    }
    await G(() => { __G.__lockCam = 0; });
  }
};
module.exports.pauseAtStart = true;
