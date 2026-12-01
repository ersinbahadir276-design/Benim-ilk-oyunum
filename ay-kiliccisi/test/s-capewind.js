// node test/harness.js test/s-capewind.js -> run 27: wind on Kael's cape and cape vs greatsword collision (src/33-cape.js).
// Wind: head / tail / cross wind against calm air, flutter, legs still clear, WIND.on=0 = old cape.
// Blade: every attack/skill/guard move at three facings (the wind meets the cape from different sides), CAPE.blade on vs off. A blade sample "cuts" the cloth when it is inside the cape
// sheet (along its length and half-width) and within 2.5 cm of the sheet's plane, or crosses the plane between two frames.
module.exports = async ({ G, log, shot }) => {
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; });
  const r = await G(() => {
    const g = __G, P = g.P, DT = 1 / 60, H = g.HB, SK = g.SK, B = g.PLD().bones, o = {};
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; if (f) f(0); g.step(DT); if (f) f(1); } };
    const calm = () => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } };
    const fresh = (yaw) => { g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, inv: 0, pinBy: null, alive: true, air: false, yaw, vx: 0, vz: 0, vy: 0, sta: 100, guard: 100, lock: null, crouch: false }); P.rag.ang = 0; P.cd = {}; g.CAM.yaw = yaw; g.IN.mx = 0; g.IN.mz = 0; g.IN.blockHeld = false; P.sprintHeld = false; calm(); g.capeReset(); };
    const bad = () => SK.GP.some((p) => p.some((v) => !isFinite(v)));
    // geometric leg clearance (as in s-cape.js): knees and feet must stay in front of cape segments A-B and B-C
    const seg = (a, b, p, rr) => { const dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dy, dz), t = ((p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (L * L);
      if (t < 0 || t > 1 || Math.abs(p[0] - a[0]) > .34) return 9; return ((p[2] - a[2]) * (-dy) + (p[1] - a[1]) * dz) / L - rr; };
    const legClear = () => { let w = 9; const A = SK.GP[H.capeA], Bc = SK.GP[H.capeB], C = SK.GP[H.capeC];
      for (const S of ['left', 'right']) for (const [p, rr] of [[SK.GP[H[S + 'LowerLeg']], .085], [SK.GP[H[S + 'Foot']], .07]]) w = Math.min(w, seg(A, Bc, p, rr * .8), seg(Bc, C, p, rr * .8)); return w; };
    // --- wind field
    const W0 = { ...g.WIND }; let wmin = 9, wmax = 0, dirErr = 0;
    for (let t = 0; t < 40; t += .37) { const w = g.windAt(30, 420, t), s = Math.hypot(w[0], w[1]); wmin = Math.min(wmin, s); wmax = Math.max(wmax, s); dirErr = Math.max(dirErr, Math.abs(Math.atan2(w[1], w[0]) - Math.atan2(.6, 1))); }
    o.wind = [+wmin.toFixed(2), +wmax.toFixed(2)]; o.dirErr = +dirErr.toFixed(2);
    const lair = [0, -1050]; o.lairWind = lair ? +Math.hypot(...g.windAt(lair[0], lair[1], 3)).toFixed(2) : null; o.lowWind = +Math.hypot(...g.windAt(30, 420, 3)).toFixed(2);
    g.WIND.on = 0; o.windOff = Math.hypot(...g.windAt(30, 420, 3)); g.WIND.on = 1;
    // --- standing in the wind: mean pitch of the three segments, sideways swing, flutter of the hem segment
    const w = g.windAt(30, 420, g.GT.time);
    const wy = Math.atan2(w[0], w[1]);   // yaw that faces downwind (wind from behind)
    const stand = (yaw, on) => { g.WIND.on = on; fresh(yaw); sim(1.5); let th = 0, ps = 0, n = 0, a = [], legs = 9;
      sim(4, (post) => { if (!post) return; th += (g.CAPE.th[0] + g.CAPE.th[1] + g.CAPE.th[2]) / 3; ps += g.CAPE.ps; n++; a.push(g.CAPE.th[2]); legs = Math.min(legs, legClear()); if (bad()) o.nan = 1; });
      const m = a.reduce((s, v) => s + v, 0) / a.length; g.WIND.on = 1;
      return { th: +(th / n).toFixed(3), ps: +(ps / n).toFixed(3), flut: +Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length).toFixed(3), legs: +legs.toFixed(3) }; };
    o.calm = stand(0, 0); o.head = stand(wy + Math.PI, 1); o.tail = stand(wy, 1); o.crossR = stand(wy + Math.PI / 2, 1); o.crossL = stand(wy - Math.PI / 2, 1);
    // sprint into a head wind vs calm: more lift, legs still clear
    const sprint = (on, yaw) => { g.WIND.on = on; fresh(yaw); g.IN.mz = 1; P.sprintHeld = true; sim(1); let m = 0, n = 0; sim(1.5, (post) => { if (post) { m += (g.CAPE.th[0] + g.CAPE.th[1] + g.CAPE.th[2]) / 3; n++; } if (bad()) o.nan = 1; }); g.IN.mz = 0; P.sprintHeld = false; sim(.5); g.WIND.on = 1; return +(m / n).toFixed(3); };
    o.sprintCalm = sprint(0, wy + Math.PI); o.sprintHead = sprint(1, wy + Math.PI); o.sprintTail = sprint(1, wy);
    // WIND.on=0: the wind state stays at zero (the cape runs the run-19 terms only)
    g.WIND.on = 0; fresh(1); sim(2); o.offWind = Math.hypot(g.CAPE.wf, g.CAPE.ws); g.WIND.on = 1;
    // --- blade vs cloth
    const cut = () => { // count blade samples inside the cloth this frame; returns list of signed plane distances keyed by sample
      const ids = [H.capeA, H.capeB, H.capeC], hem = [0, .5, B[H.capeC].r[2] - .03];
      const pts = ids.map((b) => SK.GP[b]); pts.push(SK.GP[H.capeC].map((v, i) => v + g.r3v(SK.GR[H.capeC], [hem[0] - B[H.capeC].r[0], hem[1] - B[H.capeC].r[1], hem[2] - B[H.capeC].r[2]])[i]));
      const h = SK.GP[H.rightHand], t = h.map((v, i) => v + g.r3v(SK.GR[H.rightHand], [SK.midRest[0] - B[H.rightHand].r[0], SK.midRest[1] - B[H.rightHand].r[1], SK.midRest[2] - B[H.rightHand].r[2]])[i]);
      const res = []; for (let s = 0; s < 3; s++) { const O = pts[s], E = pts[s + 1], L = Math.hypot(E[0] - O[0], E[1] - O[1], E[2] - O[2]), a = [(E[0] - O[0]) / L, (E[1] - O[1]) / L, (E[2] - O[2]) / L];
        let e = [1 - a[0] * a[0], -a[0] * a[1], -a[0] * a[2]]; const el = Math.hypot(...e); e = e.map((v) => v / el); const n = [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]];
        for (let k = 0; k <= 16; k++) { const u = .2 + .8 * k / 16, p = h.map((v, i) => v + (t[i] - v) * u), v = [p[0] - O[0], p[1] - O[1], p[2] - O[2]];
          const sa = v[0] * a[0] + v[1] * a[1] + v[2] * a[2], l = v[0] * e[0] + v[1] * e[1] + v[2] * e[2], dn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
          const inside = sa >= 0 && sa <= L && Math.abs(l) <= .17 + .17 * (s + sa / L) / 3; res.push(inside ? dn : null); } }
      return res; };
    const moves = {
      light3: () => { for (let k = 0; k < 3; k++) { g.startLight(k); sim(.7); } sim(.5); },
      lightB: () => { g.startLight(1); sim(.9); },
      lightRun: () => { g.IN.mz = 1; sim(.8); for (let k = 0; k < 3; k++) { g.startLight(k); sim(.6); } g.IN.mz = 0; sim(.4); },
      heavy: () => { g.IN.atkHeld = true; g.IN.atkAt = g.GT.clock - 1; g.IN.atkUsed = false; g.IN.atkEdge = false; sim(1.2); g.IN.atkHeld = false; sim(1.2); },
      runatk: () => { g.IN.mz = 1; P.sprintHeld = true; sim(1); g.startRunAtk(); sim(1.2); g.IN.mz = 0; P.sprintHeld = false; sim(.5); },
      jumpatk: () => { g.press('jump'); sim(.25); g.IN.atkEdge = true; g.IN.atkUsed = false; sim(1.4); },
      block: () => { sim(1, () => { g.IN.blockHeld = true; P.guard = 100; }); g.IN.blockHeld = false; sim(.3); },
      guard: () => { sim(1.5, () => { P.cbtAt = g.GT.clock + 1e3; }); },
      dodge: () => { g.IN.mz = -1; g.startDodge(); sim(1); g.IN.mz = 0; },
    };
    for (const s of ['spin', 'roar', 'dash', 'slam']) moves['skill-' + s] = () => { g.SYS.skills = { spin: 1, roar: 1, dash: 1, slam: 1 }; g.SYS.skill = s; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyV' })); sim(2); };
    o.blade = {};
    for (const [name, f] of Object.entries(moves)) { const row = {};
      for (const on of [0, 1]) { g.CAPE.blade = on; let cuts = 0, legs = 9; for (const yaw of [0, 2.1, 4.2]) { fresh(yaw); sim(.6); let prev = null; const step0 = g.step;
        // wrap step to sample after every game step
        g.step = (dt) => { step0(dt); const c = cut(); let hit = false; for (let k = 0; k < c.length; k++) { if (c[k] === null) continue; if (Math.abs(c[k]) < .025) hit = true; else if (prev && prev[k] !== null && Math.sign(prev[k]) !== Math.sign(c[k])) hit = true; }
          if (hit) cuts++; if (on) o.sink = Math.max(o.sink || 0, g.CAPE.sink); g.CAPE.sink = 0; prev = c; legs = Math.min(legs, legClear()); if (bad()) o.nan = 1; };
        try { f(); } finally { g.step = step0; } }
        row[on ? 'on' : 'off'] = cuts; row[on ? 'legs' : 'legsOff'] = +legs.toFixed(3); }
      o.blade[name] = row; }
    g.CAPE.blade = 1;
    // cost of the whole cape step with wind + blade
    fresh(0); g.startLight(1); sim(.1); const t0 = performance.now(); for (let i = 0; i < 400; i++) g.capeSim(DT); o.ms = +((performance.now() - t0) / 400).toFixed(4);
    g.WIND.on = 0; fresh(0); sim(.1); const t1 = performance.now(); for (let i = 0; i < 400; i++) g.capeSim(DT); o.msOff = +((performance.now() - t1) / 400).toFixed(4); g.WIND.on = 1;
    Object.assign(g.WIND, W0); return o;
  });
  console.log(JSON.stringify(r));
  const W = r;
  log('rüzgâr çimen ekseninde (±0,3 rad), esinti ile değişir', W.dirErr < .3 && W.wind[1] - W.wind[0] > 1, W.wind.join('–') + ' m/s, sapma ' + W.dirErr);
  log('ejder yuvasında rüzgâr daha sert', W.lairWind === null || W.lairWind > W.lowWind, W.lairWind + ' vs ' + W.lowWind);
  log('WIND.on=0: rüzgâr yok', W.windOff === 0);
  log('karşıdan rüzgâr pelerini kaldırır (durgun havaya göre ≥ +0,1 rad)', W.head.th > W.calm.th + .1, W.calm.th + ' → ' + W.head.th);
  log('arkadan rüzgâr pelerini bacaklara yatırır (durgundan düşük)', W.tail.th < W.calm.th, W.tail.th);
  log('yandan rüzgâr pelerini rüzgâr yönüne savurur (zıt işaret)', W.crossR.ps * W.crossL.ps < 0 && Math.abs(W.crossR.ps) > .05 && Math.abs(W.crossL.ps) > .05, W.crossR.ps + ' / ' + W.crossL.ps);
  log('rüzgârda etek dalgalanır (durgunun ≥ 2 katı)', W.head.flut > 2 * W.calm.flut && W.crossR.flut > 2 * W.calm.flut, W.calm.flut + ' → ' + W.head.flut + ' / ' + W.crossR.flut);
  log('rüzgârda pelerin bacaklara girmez (diz/ayak önde, ≥ −1 cm)', [W.head, W.tail, W.crossR, W.crossL].every((s) => s.legs > -.01), [W.head, W.tail, W.crossR, W.crossL].map((s) => s.legs).join(' / '));
  log('karşı rüzgârda koşu: daha çok açılır; arka rüzgârda daha az', W.sprintHead > W.sprintCalm && W.sprintTail < W.sprintHead, W.sprintCalm + ' / ' + W.sprintHead + ' / ' + W.sprintTail);
  log('WIND.on=0: pelerin rüzgâr görmez', W.offWind === 0, W.offWind);
  const bl = W.blade, names = Object.keys(bl);
  log('eskiden kılıç peleri̇nin içinden geçiyordu (hafif kombo B)', bl.lightB.off > 0, 'kare: ' + bl.lightB.off);
  log('kılıç artık pelerinin içinden geçmiyor (tüm hareketler)', names.every((n) => bl[n].on === 0), names.map((n) => n + ' ' + bl[n].off + '→' + bl[n].on).join(', '));
  log('kılıçla itilen pelerin bacaklara girmez (≥ −1 cm, çarpışmasızdan kötü değil)', names.every((n) => bl[n].legs > -.01 || bl[n].legs >= bl[n].legsOff - .005), Math.min(...names.map((n) => bl[n].legs)) + ' (çarpışmasız ' + Math.min(...names.map((n) => bl[n].legsOff)) + ')');
  log('kılıç pelerini sırt zırhına en çok 12 cm gömer (gizli)', W.sink < .12, (W.sink * 100).toFixed(1) + ' cm');
  log('NaN yok', !W.nan);
  log('maliyet < 0,1 ms/kare', W.ms < .1, W.ms + ' ms (rüzgârsız ' + W.msOff + ')');
  // look-dev: head wind, cross wind
  for (const [n, off] of [['capewind-head', Math.PI], ['capewind-cross', Math.PI / 2]]) {
    await G((off) => { const g = __G, P = g.P, w = g.windAt(30, 420, g.GT.time); g.tp(30, 420); P.yaw = Math.atan2(w[0], w[1]) + off; P.st = 'move'; g.IN.mz = 0; g.capeReset(); for (let i = 0; i < 150; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
      g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - 1.45; g.CAM.dist = 3.6; g.CAM.pitch = .1; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; }, off);
    await shot(n, { wait: 400 }); }
};
