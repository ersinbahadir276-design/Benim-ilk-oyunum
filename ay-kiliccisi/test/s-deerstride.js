// node test/harness.js test/s-deerstride.js  -> deer hoof lock (49g-deerlock.js): planted hooves stay put in the world
// while walking/trotting/galloping in curves, turning on the spot and stopping; legs never over-stretch, hooves never sink,
// slopes keep hooves on the ground, a straight walk and standing still are unchanged. DRLOCK.on=0 = old behaviour.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { const g = __G, DE = g.DEER;
    window.__hooves = (d, dt) => { const parts = g.deerPose(d, 0, dt); return parts.slice(8, 12).map((M) => g.mpt(M, [0, -DE.LO, 0])); };
    // a dry forest spot whose whole 24 x 24 m test area is within the given slope band
    window.__spot = (lo, hi, R = 12) => { const sl = (x, z) => { const e = .5, hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); return [Math.hypot(hx, hz), Math.atan2(hx, hz)]; };
      for (let r = 0; r < 1100; r += 7) for (let a = 0; a < 6.28; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r;
        if (g.zoneAt(x, z) !== 'forest') continue; let ok = true;
        for (let k = -R; k <= R && ok; k += 3) for (let j = -R; j <= R && ok; j += 3) { const [s] = sl(x + k, z + j); if (s < lo || s > hi || g.depthAt(x + k, z + j) > 0) ok = false; }
        if (ok) return [x, z, sl(x, z)[1]]; } return null; };
  });
  // drive deer m[2] of herd 4 like updateDeer does: speed v (optionally braking to v2 after 1 s), yaw rate w.
  // Per hoof: world slide while on the ground (< 1.5 cm up), lowest hoof height, worst leg reach, re-steps.
  const run = (o) => G((o) => {
    const g = __G, DE = g.DEER, d = g.DHERDS[4].m[2], f = __spot(o.lo || 0, o.hi || .02, o.R || 12), dt = 1 / 60, sv = [g.P.x, g.P.z]; g.DRLOCK.on = o.lock; g.P.x = 1200; g.P.z = 1200;
    if (!f) return null; const gaitOf = (v) => v > DE.trotV * 1.35 ? 'gallop' : v > DE.walkV * 1.45 ? 'trot' : 'walk';
    Object.assign(d, { x: f[0], z: f[1], yaw: f[2] + (o.yaw0 || 0), v: o.v, pitch: 0, sink: 0, st: 'walk', gait: gaitOf(o.v), gPrev: null, gBlend: 1, ph: 0, nk: .3, hp: .05, hy: 0, stamp: 0, legs: [{}, {}, {}, {}], lk: null, lkN: 0, rx: null });
    d.y = g.hAt(d.x, d.z); for (let i = 0; i < 20; i++) __hooves(d, dt);
    const prev = [null, null, null, null]; let sum = 0, dist = 0, reach = 0, low = 9, nan = false; d.lkN = 0;
    for (let i = 0; i < o.secs * 60; i++) {
      d.yaw += o.w * dt; if (o.v2 !== undefined && i > 60) d.v = Math.max(o.v2, d.v - 4 * dt);
      const s = d.v * dt; d.x += Math.sin(d.yaw) * s; d.z += Math.cos(d.yaw) * s; d.y = g.hAt(d.x, d.z); dist += s;
      const gg = gaitOf(d.v); if (gg !== d.gait) { d.gPrev = d.gait; d.gait = gg; d.gBlend = 0; } d.gBlend = Math.min(1, d.gBlend + dt * 4);
      d.ph += s * 2 * Math.PI / (DE.gaits[d.gait].S * d.sc);
      __hooves(d, dt).forEach((p, k) => { if (!p.every(isFinite)) nan = true; const h = p[1] - g.hAt(p[0], p[2]); low = Math.min(low, h); const pl = h < .015;
        if (pl && prev[k]) sum += Math.hypot(p[0] - prev[k][0], p[2] - prev[k][2]); prev[k] = pl ? p : null; });
      reach = Math.max(reach, ...d.legs.map((l) => l.reach));
    }
    const out = { slide: +(sum / 4).toFixed(3), perM: dist > .5 ? +(sum / 4 / dist).toFixed(3) : null, steps: d.lkN, reach: +reach.toFixed(3), low: +low.toFixed(3), nan };
    g.DRLOCK.on = 1; g.P.x = sv[0]; g.P.z = sv[1]; d.st = 'look'; d.t = 0; d.dur = 2; d.v = 0; d.lk = null; return out;
  }, o);
  const both = async (o) => [await run({ ...o, lock: 0 }), await run({ ...o, lock: 1 })];

  const [w0, w1] = await both({ v: 1.1, w: 0, secs: 3 });
  log('düz yürüyüş: kilitle de kayma ≤ 0,01 m/m, yeniden adım yok', w1 && w1.perM <= .01 && w1.steps === 0, JSON.stringify({ off: w0, on: w1 }));
  for (const [name, o, lim] of [['yürüyüşte dar kavis (1,2 rad/sn)', { v: 1.1, w: 1.2, secs: 3 }, .02], ['tırısta kavis (1 rad/sn)', { v: 2.6, w: 1, secs: 3 }, .01],
    ['dörtnalda kavis (0,8 rad/sn)', { v: 8.5, w: .8, secs: 2 }, .01]]) {
    const [a, b] = await both(o);
    log(`${name}: basan toynak kayması ≤ ${lim} m/m ve kilitsizin ≤ %25'i; bacak ≤ %99,6; toynak gömülmüyor`,
      b && b.perM <= lim && b.perM <= a.perM * .25 + .001 && b.reach <= .996 && b.low > -.02 && !b.nan, JSON.stringify({ off: a, on: b }));
  }
  const [s0, s1] = await both({ v: 0, w: 2.5, secs: 2 });
  log('yerinde dönüş (2,5 rad/sn, 2 sn): toynak başına kayma ≤ 0,1 m (kilitsiz > 1 m), kaldırarak yeniden adım atıyor', s1 && s0.slide > 1 && s1.slide <= .1 && s1.steps >= 6 && s1.low > -.02 && !s1.nan, JSON.stringify({ off: s0, on: s1 }));
  const [t0, t1] = await both({ v: 2.6, w: 0, secs: 3, v2: 0 });
  log('tırıstan duruş: kayma ≤ 0,03 m/m ve kilitsizin yarısından az; duruşu 1–2 adımla topluyor', t1 && t1.perM <= .03 && t1.perM < t0.perM * .5 && t1.steps <= 6, JSON.stringify({ off: t0, on: t1 }));

  // slopes: walking up / down / across and curving on a 0.15-0.45 slope
  for (const [name, y0, w] of [['yokuş yukarı', 0, 0], ['yokuş aşağı', Math.PI, 0], ['yamaç boyunca kavis', Math.PI / 2, .8]]) {
    const [a, b] = await both({ v: 1.1, w, secs: 3, lo: .15, hi: .45, R: 6, yaw0: y0 });
    log(`eğimde ${name}: kayma ≤ 0,02 m/m, toynak ≥ −2 cm, bacak ≤ %99,6`, b && b.perM <= .02 && b.low > -.02 && b.reach <= .996 && !b.nan, JSON.stringify({ off: a, on: b }));
  }

  // standing still: pose identical with the lock on and off (no pin offset when nothing moved)
  const still = await G(() => { const g = __G, d = g.DHERDS[4].m[1], f = __spot(0, .02); g.P.x = 1200; g.P.z = 1200;
    Object.assign(d, { x: f[0], z: f[1], y: g.hAt(f[0], f[1]), v: 0, yaw: .7, pitch: 0, sink: 0, st: 'look', t: 0, dur: 99, nk: 0, hp: .05, hy: 0, stamp: 0, legs: [{}, {}, {}, {}], lk: null });
    // the pins are set on the first frame, while the body still settles into its slope pitch / sink: allow a few mm
    const pose = (on) => { g.DRLOCK.on = on; d.lk = null; d.legs = [{}, {}, {}, {}]; d.pitch = 0; d.sink = 0; let p; for (let i = 0; i < 40; i++) p = __hooves(d); return p; };
    const a = pose(0), b = pose(1); g.DRLOCK.on = 1; return +Math.max(...a.map((p, k) => Math.hypot(p[0] - b[k][0], p[1] - b[k][1], p[2] - b[k][2]))).toFixed(4); });
  log('dururken toynaklar kilitle kilitsiz aynı yerde (≤ 3 mm)', still <= .003, still + ' m');

  // teleport (respawn, test moves): pins dropped, hooves under the deer at once
  const tp = await G(() => { const g = __G, d = g.DHERDS[4].m[1], f = __spot(0, .02); for (let i = 0; i < 5; i++) __hooves(d); d.x += 30; d.y = g.hAt(d.x, d.z);
    const hv = __hooves(d); const r = Math.max(...hv.map((p) => Math.hypot(p[0] - d.x, p[2] - d.z))); d.x -= 30; d.y = g.hAt(d.x, d.z); return +r.toFixed(2); });
  log('ışınlanınca kilit bırakılıyor (toynaklar gövdenin altında)', tp < 1, tp + ' m');

  // cost: 12 deer posed per frame while walking in a curve
  const cost = await G(() => { const g = __G, D = g.DEERS.slice(0, 12); for (const d of D) { d.v = 1.1; d.gait = 'walk'; d.st = 'walk'; }
    const t0 = performance.now(); for (let i = 0; i < 60; i++) for (const d of D) { d.yaw += .02; d.x += Math.sin(d.yaw) * .018; d.z += Math.cos(d.yaw) * .018; d.ph += .11; g.deerPose(d, i / 60, 1 / 60); }
    for (const d of D) { d.v = 0; d.st = 'look'; } return +((performance.now() - t0) / 60).toFixed(3); });
  log('12 geyik pozu (kilitle) < 0,6 ms / kare', cost < .6, cost + ' ms');
};
