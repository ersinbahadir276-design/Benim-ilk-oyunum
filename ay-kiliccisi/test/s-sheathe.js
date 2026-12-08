// node test/harness.js test/s-sheathe.js -> sheathing / drawing the greatsword (src/49o-sheathe.js, run 67): the first shot with the
// sword in the hand starts with Kael's right arm putting it into the back scabbard (over the head, blade swung down behind the
// back, pushed home); after the last shot (SHEA.linger) he reaches over his head, pulls it out, swings it up behind the back
// and brings it forward into the hand. Measures: timing, the hand-off to/from the scabbard (no jump), IK reach, the arm
// clearing the head, the blade clearing the body, hand speed, snap on attack, interrupted sheathe, SHEA.on=0 = run 66.
// SHOTS=1 also writes look-dev shots (shea-lift, shea-turn, shea-push, shea-pull, shea-rise, shea-swing; back and side).
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, S = g.SK, H = g.HB, SC = g.SCAB, SH = g.SHEA, B = g.BOWD, DT = 1 / 60, o = {};
    g.GT.paused = true; window.__noAutoQ = 1;
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const aff = (A, p) => [A.R[0] * p[0] + A.R[1] * p[1] + A.R[2] * p[2] + A.t[0], A.R[3] * p[0] + A.R[4] * p[1] + A.R[5] * p[2] + A.t[1], A.R[6] * p[0] + A.R[7] * p[1] + A.R[8] * p[2] + A.t[2]];
    const segD = (p, a, b) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2]))); return D(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]); };
    const isPM = (M) => { const pm = g.PM; for (let i = 0; i < 16; i++) if (Math.abs(M[i] - pm[i]) > 1e-6) return false; return true; };
    const draw = () => { for (const ob of [g.swordSkin.o, g.swordSkin.og]) if (ob) { ob.M = g.PM; ob.vis = true; } g.skinAll(); g.drawBowDraw(); g.drawSheath(); g.drawScabbard(); };
    const step = () => { g.GT.time += DT; g.step(DT); draw(); };
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) step(); };
    const fresh = (craft) => { g.SYS.craft = craft || { quiver: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0 }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; }
      SH.mode = 'hand'; SH.ph = null; SH.idle = 0; sim(1); };
    // world-space grip / blade points of the drawn sword (object matrix on top of the hand skinning)
    const L = S.bladeLen, ax = S.gripAx;
    const swordPt = (s) => g.mpt(g.swordSkin.o.M, aff(g.scBoneA(H.rightHand), [S.gripRest[0] + ax[0] * s, S.gripRest[1] + ax[1] * s, S.gripRest[2] + ax[2] * s]));
    // model space versions (hero mesh is in model space): only valid while the sword is in the hand (o.M = PM)
    const handPt = (s) => aff(g.scBoneA(H.rightHand), [S.gripRest[0] + ax[0] * s, S.gripRest[1] + ax[1] * s, S.gripRest[2] + ax[2] * s]);
    const sk = g.skins[0], J = sk.J, W = sk.W, nv = sk.P.length / 3;
    const armBones = new Set([H.rightUpperArm, H.rightLowerArm, H.rightHand]); for (let i = 0; i < S.n; i++) { let p = S.par[i]; while (p >= 0) { if (p === H.rightHand) armBones.add(i); p = S.par[p]; } }
    const headBones = new Set([H.head]); for (let i = 0; i < S.n; i++) { let p = S.par[i]; while (p >= 0) { if (p === H.head) headBones.add(i); p = S.par[p]; } }
    const dom = (v) => { let b = J[v * 4], w = W[v * 4]; for (let k = 1; k < 4; k++) if (W[v * 4 + k] > w) { w = W[v * 4 + k]; b = J[v * 4 + k]; } return b; };
    const isArm = new Uint8Array(nv), isHead = new Uint8Array(nv); for (let v = 0; v < nv; v++) { const b = dom(v); isArm[v] = armBones.has(b) ? 1 : 0; isHead[v] = headBones.has(b) ? 1 : 0; }
    // the right forearm's radius at rest (vertices of the lower arm around the elbow→wrist line)
    let fr = 0; { const rb = g.PLD().bones, e = rb[H.rightLowerArm].r, w = rb[H.rightHand].r, ds = []; for (let v = 0; v < nv; v++) if (dom(v) === H.rightLowerArm) ds.push(segD([sk.restP[v * 3], sk.restP[v * 3 + 1], sk.restP[v * 3 + 2]], e, w)); ds.sort((a, b) => a - b); fr = ds[Math.floor(ds.length * .75)]; o.foreMax = +ds[ds.length - 1].toFixed(3); }
    o.foreR = +fr.toFixed(3);

    const nm = {}; for (const k in H) nm[H[k]] = k; o.bn = [4, 5, 3, 6].map((b) => nm[b]);
    const bladeNow = () => { const b0 = handPt(.2), b1 = handPt(L), P3 = sk.P; let bm = 9, bin = 0; for (let v = 0; v < nv; v++) { if (isArm[v]) continue; const d = segD([P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]], b0, b1); if (d < bm) bm = d; if (d < .012) bin++; } return [+bm.toFixed(4), bin]; };
    const run = (label, phase) => { const c = { gripErr: 0, reachErr: 0, maxStep: 0, headIn: 0, headClear: 9, bladeIn: 0, bladeClear: 9, bladeWhere: null, handV: 0, frames: 0, nan: false, phases: {} };
      let prevG = null, prevH = null;
      return { c, tick: () => { const a = SH.arm, gp = swordPt(0); if (!gp.every(isFinite)) c.nan = true;
        const hw = g.mpt(g.PM, S.GP[H.rightHand]), inPh = a && a.ph === phase;
        if (inPh && prevG) c.maxStep = Math.max(c.maxStep, D(gp, prevG)); if (inPh && prevH && D(hw, prevH) > c.handV) { c.handV = D(hw, prevH); c.handVt = a.t; } prevG = gp; prevH = hw;
        if (!inPh) return; c.frames++; c.phases[a.t < 0 ? 'x' : a.t.toFixed(2)] = 1;
        if (a.w > .999) { c.reachErr = Math.max(c.reachErr, D(S.GP[H.rightHand], a.T)); if (!g.sheaInSheath()) c.gripErr = Math.max(c.gripErr, D(handPt(0), a.G)); }
        // the right forearm (capsule elbow→wrist, forearm radius) vs head/helm vertices
        const e = S.GP[H.rightLowerArm], wr = S.GP[H.rightHand], P3 = sk.P; let hin = 0;
        for (let v = 0; v < nv; v++) { if (!isHead[v]) continue; const d = segD([P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]], e, wr) - fr; if (d < c.headClear) { c.headClear = d; c.headWhere = [a.ph, a.t]; } if (d < 0) hin++; }
        c.headIn = Math.max(c.headIn, hin);
        // the blade (from the guard to the tip, model space) vs the body (all but the right arm), while in the hand
        if (!g.sheaInSheath()) { const b0 = handPt(.2), b1 = handPt(L); let bin = 0, bm = 9, bv = -1;
          for (let v = 0; v < nv; v++) { if (isArm[v]) continue; const d = segD([P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]], b0, b1); if (d < bm) { bm = d; bv = v; } if (d < .012) bin++; }
          if (bm < c.bladeClear) { c.bladeClear = bm; c.bladeWhere = [a.ph, a.t, dom(bv), [P3[bv * 3], P3[bv * 3 + 1], P3[bv * 3 + 2]].map((x) => +x.toFixed(2)), b0.map((x) => +x.toFixed(2)), b1.map((x) => +x.toFixed(2))]; } c.bladeIn = Math.max(c.bladeIn, bin); } } };
    };
    // 1) first shot with the sword in the hand: sheathe lead-in, the shot, the sword stays on the back
    fresh(); draw(); o.idleBlade = bladeNow(); o.idleDir = [handPt(0), handPt(1)].map((p) => p.map((x) => +x.toFixed(2))); o.idleHand = SH.mode === 'hand' && isPM(g.swordSkin.o.M) && !(SC.ob && SC.ob.vis);
    P.bowCd = 0; g.useBow(); o.shOff = P.shOff; const sh = run('sheathe', 'sheathe');
    let rel = null, prevIn = g.sheaInSheath(), seam = 0, seamAx = 1, lastHand = null; const t0 = g.GT.time;
    while (P.st === 'shoot') { const sb = g.SHEA.ph; step(); sh.tick();
      const inS = g.sheaInSheath(); if (inS && !prevIn) { const hp = g.mpt(g.PM, handPt(0)), hq = g.mpt(g.PM, handPt(1)), d0 = swordPt(0), d1 = swordPt(1); seam = D(d0, hp); const u = [d1[0] - d0[0], d1[1] - d0[1], d1[2] - d0[2]], v = [hq[0] - hp[0], hq[1] - hp[1], hq[2] - hp[2]]; seamAx = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v); }
      if (!inS) { const d0 = swordPt(0), d1 = swordPt(1); lastHand = { g: d0, u: [d1[0] - d0[0], d1[1] - d0[1], d1[2] - d0[2]] }; const n = Math.hypot(...lastHand.u); lastHand.u = lastHand.u.map((x) => x / n); }
      prevIn = inS; if (P.shot && rel === null) rel = +(g.GT.time - t0).toFixed(3); }
    o.sheathe = sh.c; o.seamS = +seam.toFixed(4); o.seamAxS = +seamAx.toFixed(4); o.rel1 = rel; o.backAfter = SH.mode === 'back' && g.sheaInSheath() && !isPM(g.swordSkin.o.M) && !!(SC.ob && SC.ob.vis);
    // 2) a quick second shot: no sheathe (already on the back)
    sim(.3); P.bowCd = 0; g.useBow(); o.shOff2 = P.shOff; { const t1 = g.GT.time; let r2 = null; while (P.st === 'shoot') { step(); if (P.shot && r2 === null) r2 = +(g.GT.time - t1).toFixed(3); if (!g.sheaInSheath()) o.out2 = 1; } o.rel2 = r2; }
    // 3) the draw after SHEA.linger s
    const dr = run('draw', 'draw'); let tDraw = null, prevIn2 = true, seamD = 0, seamAxD = 1, lastSh = null; const t2 = g.GT.time;
    for (let i = 0; i < Math.round((SH.linger + SH.tDr + .4) / DT); i++) { const was = SH.ph; step(); dr.tick(); if (SH.ph === 'draw' && tDraw === null) tDraw = +(g.GT.time - t2).toFixed(3);
      const inS = g.sheaInSheath(); if (inS) { const d0 = swordPt(0), d1 = swordPt(1); lastSh = { g: d0, u: [d1[0] - d0[0], d1[1] - d0[1], d1[2] - d0[2]] }; const n = Math.hypot(...lastSh.u); lastSh.u = lastSh.u.map((x) => x / n); }
      if (inS && SH.ph === 'draw') { const hp = g.mpt(g.PM, handPt(0)), hq = g.mpt(g.PM, handPt(1)), d0 = swordPt(0), d1 = swordPt(1); lastSh = { d: D(d0, hp), ax: (() => { const u = [d1[0] - d0[0], d1[1] - d0[1], d1[2] - d0[2]], v = [hq[0] - hp[0], hq[1] - hp[1], hq[2] - hp[2]]; return (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v); })() }; }
      if (!inS && prevIn2 && lastSh) { seamD = lastSh.d; seamAxD = lastSh.ax; }
      prevIn2 = inS; }
    o.draw = dr.c; o.tDraw = tDraw; o.seamD = +seamD.toFixed(4); o.seamAxD = +seamAxD.toFixed(4); o.handAfter = SH.mode === 'hand' && !SH.ph && isPM(g.swordSkin.o.M) && !(SC.ob && SC.ob.vis);
    for (const c of [o.sheathe, o.draw]) for (const k of ['gripErr', 'reachErr', 'maxStep', 'headClear', 'bladeClear', 'handV']) c[k] = +c[k].toFixed(4);
    // 4) attack with the sword on the back: in the hand at once
    fresh(); P.bowCd = 0; g.useBow(); while (P.st === 'shoot') step(); g.startLight(0); o.snapSt = P.st; step(); o.snapSt2 = [P.st, SH.mode, SH.ph]; o.snap = SH.mode === 'hand' && !SH.ph && isPM(g.swordSkin.o.M); sim(1.2);
    // 5) a shot cut during the sheathe (hit before the push): the sword stays in the hand; after the push: on the back
    fresh(); P.bowCd = 0; g.useBow(); sim(.1); P.st = 'hurt'; P.t = 0; step(); o.cutEarly = SH.mode === 'hand' && !SH.ph; P.st = 'move'; sim(.3);
    fresh(); P.bowCd = 0; g.useBow(); sim(SH.sPush + .03); P.st = 'hurt'; P.t = 0; step(); o.cutLate = SH.mode === 'back' && !SH.ph; P.st = 'move'; sim(.1);
    // 6) a lock-on starts the draw at once
    fresh(); P.bowCd = 0; g.useBow(); while (P.st === 'shoot') step(); const wf = g.wolves.find((w) => !w.dead && !w.tame && !w.boss); P.lock = wf; step(); o.lockKeep = SH.ph !== 'draw' && SH.mode === 'back'; P.lock = null;
    const wx = wf.x, wz = wf.z, wst = wf.st; wf.x = P.x + 1; wf.z = P.z + 4; wf.st = 'chase'; step(); o.nearDraw = SH.ph === 'draw'; wf.x = wx; wf.z = wz; wf.st = wst; sim(1);
    // 7) SHEA.on=0: run 66 (no lead-in, sword back in the hand right after the shot)
    SH.on = 0; fresh(); P.bowCd = 0; g.useBow(); o.offShOff = P.shOff; let rr = null; const t3 = g.GT.time; while (P.st === 'shoot') { step(); if (P.shot && rr === null) rr = +(g.GT.time - t3).toFixed(3); } sim(.3); o.offRel = rr; o.offHand = isPM(g.swordSkin.o.M); SH.on = 1;
    // cost
    fresh(); P.bowCd = 0; g.useBow(); sim(.12); { const q = performance.now(); for (let i = 0; i < 300; i++) { SH.t = .12; g.sheaArm(g.PM, 0); } o.ms = +((performance.now() - q) / 300).toFixed(4); } while (P.st === 'shoot') step(); sim(2.5);
    o.pre = { rel: B.rel, tSh: SH.tSh };
    return o;
  });
  console.log(JSON.stringify(r));
  const sh = r.sheathe, dr = r.draw;
  log('bekleyişte kılıç elde, kın gizli', r.idleHand);
  log(`ilk atış kılıcı kınına sokmayı bekler (${r.shOff} s), ok ${r.pre.tSh}+${r.pre.rel} s'de çıkar`, Math.abs(r.shOff - r.pre.tSh) < 1e-6 && Math.abs(r.rel1 - (r.pre.tSh + r.pre.rel)) < .04, r.rel1);
  log('kınlama: el tam ağırlıkta hedefe ulaşır (bilek < 1 cm), kabza hedefte (< 1 cm)', sh.frames > 20 && sh.reachErr < .01 && sh.gripErr < .01, JSON.stringify([sh.frames, sh.reachErr, sh.gripErr]));
  log('kınlama: elden kına geçişte sıçrama yok (kabza < 1 cm, eksen aynı)', r.seamS < .01 && r.seamAxS > .999, r.seamS + ' m, ' + r.seamAxS);
  log('kınlama: sağ ön kol kafanın/miğferin içinden geçmiyor', sh.headIn === 0, sh.headClear + ' m, ' + sh.headIn + ' köşe');
  log('kınlama: kılıç gövdeye/pelerine girmiyor (bıçağa ≥ 1,2 cm)', sh.bladeIn === 0, sh.bladeClear + ' m ' + JSON.stringify(sh.bladeWhere) + ', ' + sh.bladeIn + ' köşe');
  log('kınlama: kabza kare başına ≤ 20 cm, el ≤ 20 cm', sh.maxStep <= .2 && sh.handV <= .2 && !sh.nan, sh.maxStep + ' / ' + sh.handV + ' @' + sh.handVt);
  log('atıştan sonra kılıç sırtta, kın görünür', r.backAfter);
  log('hemen ikinci atış: kınlama yok, ok ' + r.rel2 + ' s, kılıç hep sırtta', r.shOff2 === 0 && Math.abs(r.rel2 - r.pre.rel) < .04 && !r.out2, JSON.stringify([r.shOff2, r.rel2, r.out2]));
  log('son atıştan ' + r.tDraw + ' s sonra çekmeye başlar; sonunda kılıç elde, kın gizli', r.tDraw !== null && r.tDraw > 1 && r.handAfter, JSON.stringify([r.tDraw, r.handAfter]));
  log('çekme: el hedefe ulaşır (< 1 cm), kabza hedefte (< 1 cm)', dr.frames > 20 && dr.reachErr < .01 && dr.gripErr < .01, JSON.stringify([dr.frames, dr.reachErr, dr.gripErr]));
  log('çekme: kından ele geçişte sıçrama yok', r.seamD < .01 && r.seamAxD > .999, r.seamD + ' m, ' + r.seamAxD);
  log('çekme: sağ ön kol kafanın içinden geçmiyor', dr.headIn === 0, dr.headClear + ' m ' + JSON.stringify(dr.headWhere) + ', ' + dr.headIn + ' köşe');
  log('çekme: kılıç gövdeye/pelerine girmiyor', dr.bladeIn === 0, dr.bladeClear + ' m ' + JSON.stringify(dr.bladeWhere) + ', ' + dr.bladeIn + ' köşe');
  log('çekme: kabza kare başına ≤ 20 cm, el ≤ 20 cm', dr.maxStep <= .2 && dr.handV <= .2 && !dr.nan, dr.maxStep + ' / ' + dr.handV + ' @' + dr.handVt);
  log('kılıç sırttayken saldırı: kılıç anında ele gelir', r.snap);
  log('kınlama erken kesilirse kılıç elde, itişten sonra kesilirse sırtta kalır', r.cutEarly && r.cutLate, JSON.stringify([r.cutEarly, r.cutLate]));
  log('kilitli hedef tek başına çektirmez (yay onu vurur); 6 m içinde uyanık düşman hemen çektirir', r.lockKeep && r.nearDraw, JSON.stringify([r.lockKeep, r.nearDraw]));
  log('SHEA.on=0: eski davranış (bekleme yok, atıştan sonra kılıç elde)', r.offShOff === 0 && Math.abs(r.offRel - r.pre.rel) < .04 && r.offHand, JSON.stringify([r.offShOff, r.offRel, r.offHand]));
  log('maliyet < 0,1 ms/kare', r.ms < .1, r.ms + ' ms');
  if (process.env.SHOTS) {
    const cam = (yawOff, dist, ty) => G(([yawOff, dist, ty]) => { const g = __G, P = g.P; g.__lockCam = 1; g.CAM.yaw = P.yaw + yawOff; g.CAM.dist = dist; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + ty; }, [yawOff, dist, ty]);
    const at = (ph, tt) => G(([ph, tt]) => { const g = __G, P = g.P, SH = g.SHEA, DT = 1 / 60, st = () => { g.GT.time += DT; g.step(DT); };
      g.SYS.craft = { quiver: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0 }); SH.mode = 'hand'; SH.ph = null; for (let i = 0; i < 60; i++) st();
      P.bowCd = 0; g.useBow(); if (ph === 'sheathe') { while (SH.ph === 'sheathe' && SH.t < tt) st(); return; }
      while (P.st === 'shoot') st(); SH.idle = SH.linger; st(); while (SH.ph === 'draw' && SH.t < tt) st(); }, [ph, tt]);
    for (const [nm, ph, tt] of [['raise', 'sheathe', .1], ['over', 'sheathe', .24], ['turn', 'sheathe', .33], ['push', 'sheathe', .41], ['pull', 'draw', .25], ['rise', 'draw', .34], ['round', 'draw', .48], ['swing', 'draw', .56]]) {
      await at(ph, tt); await cam(0, 3, 1.2); await shot('shea-' + nm + '-back', { wait: 250 }); await cam(-Math.PI / 2, 3, 1.2); await shot('shea-' + nm + '-side', { wait: 250 });
    }
    await G(() => { __G.__lockCam = 0; });
  }
};
module.exports.pauseAtStart = true;
