// Keyframed hero animation: clip sampler, attack principles (anticipation, sequencing, follow-through),
// smooth combo chaining, locomotion (walk→run blend, turn lean) and breathing idle.
// node test/harness.js test/s-anim.js [out]
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, X = g.X, IN = g.IN, SYS = g.SYS, DT = 1 / 60, { mkClip, sampleChan, CLIPS } = g.ANIM; g.GT.paused = true;
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f && f() === false) break; } };
    const fresh = (x, z) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, hp: X.maxHP(), sta: 100, guard: 100, inv: 0, pinBy: null, alive: true, air: false, yaw: 0, counterT: 0 }); P.rag.ang = 0; IN.blockHeld = false; IN.atkHeld = false; IN.mx = IN.mz = 0; for (const k in g.BUF) g.BUF[k] = -9; };
    const far = (x, z) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - x, a.z - z) < 60) { a.x += 400; a.hx = a.x; } };
    const o = {}, T0 = [30, 420]; far(...T0);
    // --- sampler: hits keys exactly, never leaves the [min,max] of neighbouring keys (monotone cubic)
    const c = mkClip([[0, { a: 0 }], [.3, { a: 1 }], [.5, { a: 1 }], [1, { a: -2 }]]);
    let over = 0, keyErr = 0, prev = sampleChan(c.a, 0), jump = 0;
    for (let u = 0; u <= 1.0001; u += .002) { const v = sampleChan(c.a, u); if (u < .3 && (v < -1e-9 || v > 1 + 1e-9)) over++; if (u > .3 && u < .5 && Math.abs(v - 1) > 1e-9) over++; if (u > .5 && (v > 1 + 1e-9 || v < -2 - 1e-9)) over++; jump = Math.max(jump, Math.abs(v - prev)); prev = v; }
    for (const [u, k] of [[0, 0], [.3, 1], [.5, 1], [1, -2]]) keyErr = Math.max(keyErr, Math.abs(sampleChan(c.a, u) - k));
    o.sampler = { over, keyErr: +keyErr.toFixed(6), maxStep: +jump.toFixed(4) };
    // --- every clip: channels defined, finite, start/end inside clip
    o.clips = Object.keys(CLIPS).length; o.finite = Object.values(CLIPS).every((cl) => Object.values(cl).every((ch) => ch.K.every((k) => isFinite(k[1])) && Array.from(ch.t).every(isFinite)));
    // --- light attack forehand: record pose channels over the swing
    fresh(...T0); SYS.stances = { stone: 1 }; SYS.stance = 'stone'; X.setStance('stone');
    const rec = []; g.press('atk'); IN.atkEdge = true; sim(.6, () => { if (P.st === 'attack' && P.combo === 0) rec.push({ u: P.t / P.atkT, RaY: P.ps.RaY, chY: P.ps.chY, spY: P.ps.spY, hipY: P.ps.hipY }); else if (rec.length) return false; });
    const at = (u) => rec.reduce((b, x) => Math.abs(x.u - u) < Math.abs(b.u - u) ? x : b, rec[0]);
    const minRaY = Math.min(...rec.map((x) => x.RaY)), maxRaY = Math.max(...rec.map((x) => x.RaY)), endRaY = rec[rec.length - 1].RaY;
    o.fore = { start: +rec[0].RaY.toFixed(2), min: +minRaY.toFixed(2), max: +maxRaY.toFixed(2), end: +endRaY.toFixed(2), lowest: +Math.min(...rec.map((x) => x.hipY)).toFixed(3) };
    // hips lead: when does each channel cross the middle of its own travel?
    const cross = (k) => { const lo = Math.min(...rec.map((x) => x[k])), hi = Math.max(...rec.map((x) => x[k])), m = (lo + hi) / 2; const i = rec.findIndex((x, j) => j > 0 && x.u > .25 && rec[j - 1][k] < m && x[k] >= m); return i < 0 ? 9 : rec[i].u; };
    o.order = { spY: +cross('spY').toFixed(2), chY: +cross('chY').toFixed(2), RaY: +cross('RaY').toFixed(2) };
    // --- three-hit combo: largest per-frame change of the sword arm (smooth chaining, no pops)
    fresh(...T0); let worst = 0, lastP = null, hits = 0, lc = -1; g.press('atk'); IN.atkEdge = true;
    let since = 99, swing = 0;
    // a pop = big per-frame change in the frames right after one hit hands over to the next; the swing itself is meant to be fast
    sim(3, () => { if (P.st === 'attack') { if (P.combo !== lc) { hits++; lc = P.combo; since = 0; } g.press('atk'); } else if (hits) return false; since++; const p = [P.ps.RaY, P.ps.RaX, P.ps.RaZ, P.ps.chY]; if (lastP) { const d = Math.max(...p.map((v, i) => Math.abs(v - lastP[i]))); if (since <= 4 && hits > 1) worst = Math.max(worst, d); else swing = Math.max(swing, d); } lastP = p; });
    o.combo = { hits, worstStep: +worst.toFixed(3), swingPeak: +swing.toFixed(3) };
    // --- heavy: pelvis drops into the blow, blade lifts beyond the charge pose first
    fresh(...T0); IN.atkHeld = true; IN.atkAt = g.GT.clock; IN.atkUsed = false; sim(1.0); IN.atkHeld = false; IN.atkUp = true;
    const hv = []; sim(1.2, () => { if (P.st === 'heavy') hv.push({ RaX: P.ps.RaX, hipY: P.ps.hipY }); else if (hv.length) return false; });
    o.heavy = { n: hv.length, minRaX: hv.length ? +Math.min(...hv.map((x) => x.RaX)).toFixed(2) : 0, maxRaX: hv.length ? +Math.max(...hv.map((x) => x.RaX)).toFixed(2) : 0, lowHip: hv.length ? +Math.min(...hv.map((x) => x.hipY)).toFixed(3) : 0 };
    // --- locomotion: run in a circle -> spine banks into the turn; idle breathes
    fresh(...T0); IN.mz = 1; P.sprintHeld = true; let bank = 0; sim(1.2); g.__lockCam = 1; sim(1.5, () => { g.CAM.yaw += 2.2 * DT; bank = Math.max(bank, Math.abs(P.ps.spZ)); });
    o.turnBank = +bank.toFixed(3); g.__lockCam = 0; IN.mz = 0; P.sprintHeld = false;
    fresh(...T0); sim(1); const chx = []; sim(4, () => { chx.push(P.ps.chX); }); o.breath = +(Math.max(...chx) - Math.min(...chx)).toFixed(3);
    return o;
  });
  log('örnekleyici: anahtar karelere tam oturuyor, aralarında taşma yok', r.sampler.over === 0 && r.sampler.keyErr < 1e-6 && r.sampler.maxStep < .02, JSON.stringify(r.sampler));
  log('tüm klipler sonlu sayılar', r.finite && r.clips >= 5, r.clips);
  log('hafif kesik: hazırlık (kılıç önce daha geriye gider)', r.fore.min < r.fore.start - .15, JSON.stringify(r.fore));
  log('hafif kesik: devam hareketi (son pozu geçip geri oturuyor)', r.fore.max > r.fore.end + .12, JSON.stringify(r.fore));
  log('hafif kesik: ağırlık aktarımı (kalça vuruşta iner)', r.fore.lowest < -.035, r.fore.lowest);
  log('sıralı dönüş: kalça → göğüs → kol', r.order.spY <= r.order.chY && r.order.chY <= r.order.RaY && r.order.RaY < 9, JSON.stringify(r.order));
  log('3\'lü kombo akıcı: karede ani sıçrama yok', r.combo.hits === 3 && r.combo.worstStep < .3 && r.combo.swingPeak < .75, JSON.stringify(r.combo));
  log('ağır saldırı: kılıç önce yükseliyor, kalça vuruşa çöküyor', r.heavy.n > 10 && r.heavy.minRaX < -1.15 && r.heavy.maxRaX > 1.6 && r.heavy.lowHip < -.1, JSON.stringify(r.heavy));
  log('koşarken dönüşte gövde içe yatıyor', r.turnBank > .05, r.turnBank);
  log('beklerken nefes alıyor', r.breath > .02, r.breath);
  // frames of the forehand for eyeballing
  await G(() => { const g = __G, P = g.P, IN = g.IN, DT = 1 / 60; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, sta: 100 }); for (let i = 0; i < 40; i++) { g.GT.time += DT; g.step(DT); } g.press('atk'); IN.atkEdge = true; });
  const cam = () => G(() => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + .6; g.CAM.dist = 3.8; g.CAM.pitch = .12; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + 1.15; });
  for (const [n, f] of [['an-windup', 6], ['an-contact', 3], ['an-follow', 6], ['an-settle', 8]]) { await G((f) => { const g = __G; for (let i = 0; i < f; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } }, f); await cam(); await shot(n, { wait: 350 }); }
};
