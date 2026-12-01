// node test/harness.js test/s-bladeclr.js  -> greatsword ground clearance (src/32b-bladeclr.js):
// the blade tip of the one-handed combo/sprint clips no longer touches or cuts into the ground, on flat ground and on slopes;
// the hand path (and so the cut and its hit frame) is unchanged; heavy attacks still reach the ground without sinking in.
module.exports = async ({ page, G, log, shot }) => {
  await page.waitForTimeout(800);
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, B = g.BCLR, out = {};
    GT.paused = true;
    const sim = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); } };
    const nanA = () => { for (const v of SK.A) if (!isFinite(v)) return true; return false; };
    // blade clearance (tip and 3/4 point, metres above the terrain under each)
    const clr = () => { const b = g.bladeSeg(g.PM); return Math.min(...b.w.map((p) => p[1] - g.hAt(p[0], p[2]))); };
    const tipW = () => g.bladeSeg(g.PM).w[0];
    // slope near the spawn, facing uphill (the ground ahead is higher: least room for the blade)
    let sl = null;
    for (let rr = 20; rr < 1900 && !sl; rr += 8) for (let a = 0; a < 6.28; a += 8 / rr) {
      const x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      let ok = s > .38 && s < .6 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake';
      // steady over the 3 m the lunge covers
      if (ok) for (let d = 0; d <= 3; d += .5) { const xx = x + hx / s * (d - 3.5), zz = z + hz / s * (d - 3.5), h2x = (g.hAt(xx + e, zz) - g.hAt(xx - e, zz)) / (2 * e), h2z = (g.hAt(xx, zz + e) - g.hAt(xx, zz - e)) / (2 * e); if (Math.hypot(h2x, h2z) < .25 || g.depthAt(xx, zz) > 0) ok = false; }
      if (ok) { sl = { x, z, s, yaw: Math.atan2(hx, hz) }; break; }
    }
    out.slope = sl && +sl.s.toFixed(2);
    // run one move, record min clearance, hand path, max per-frame tip jump, NaN
    const move = (kind, at, on) => {
      B.on = on; g.tp(at.x, at.z); P.yaw = at.yaw; IN.mx = 0; IN.mz = 0; P.sprintHeld = false; P.crouch = false; P.sta = 100; sim(1.2);
      if (kind === 'run') { IN.mz = 1; P.sprintHeld = true; sim(.5); P.sta = 100; g.startRunAtk(); IN.mz = 0; P.sprintHeld = false; }
      else if (kind === 'heavy') { P.charge = 1; g.startHeavy(); }
      else g.startLight(kind);
      const st0 = P.st, pre = [], cl = []; let jump = 0, jump0 = 0, last = null, last0 = null, nan = false, aMax = 0, cMax = 0, hd = 0, hc = 0;
      for (let i = 0; i < 60 && P.st === st0; i++) { sim(1 / 60); const d = B.dbg; if (d) { pre.push(d.pre); hd = Math.max(hd, d.hd); hc = Math.max(hc, d.hc || 0); if (last0) jump0 = Math.max(jump0, Math.hypot(...[0, 1, 2].map((j) => d.t0[j] - last0[j]))); last0 = d.t0; } cl.push(clr()); const t = tipW(); if (last) jump = Math.max(jump, Math.hypot(t[0] - last[0], t[1] - last[1], t[2] - last[2])); last = t; if (nanA()) nan = true; aMax = Math.max(aMax, B.a); cMax = Math.max(cMax, B.c); }
      return { st0, min: Math.min(...cl), pre: pre.length ? Math.min(...pre) : 9, hd, hc, jump, jump0, nan, aMax, cMax, n: cl.length };
    };
    const kinds = [0, 1, 2, 'run', 'heavy'], res = {};
    for (const [lab, at] of [['flat', { x: 6, z: 60, yaw: 0 }], ['slope', sl]]) { if (!at) continue;
      for (const k of kinds) { const a2 = k === 'run' ? { x: at.x - Math.sin(at.yaw) * 3.3, z: at.z - Math.cos(at.yaw) * 3.3, yaw: at.yaw } : at, on = move(k, a2, 1);
        res[lab + ':' + k] = { st: on.st0, off: +on.pre.toFixed(3), on: +on.min.toFixed(3), hand: +on.hd.toFixed(4), hc: +on.hc.toFixed(3), jOff: +on.jump0.toFixed(3), jOn: +on.jump.toFixed(3), a: +on.aMax.toFixed(2), c: +on.cMax.toFixed(2), nan: on.nan, n: on.n }; } }
    out.res = res;
    // idle / walking on flat ground: nothing to correct
    B.on = 1; g.tp(6, 60); P.yaw = 0; IN.mz = 1; sim(1.5); let aw = 0; for (let i = 0; i < 60; i++) { sim(1 / 60); aw = Math.max(aw, B.a); } out.walkA = aw; IN.mz = 0; sim(1); out.idleA = B.a;
    // dt=0 probe keeps the pose finite
    g.bladeClear(g.PM, 0); out.nan0 = nanA();
    return out;
  });
  log('eğim bulundu (0.38–0.6)', r.slope, r.slope);
  const R = r.res;
  for (const k in R) { const v = R[k], hv = k.endsWith('heavy'), need = hv ? .015 : .09;
    log(`${k}: bıçak zemine girmiyor (≥ ${need * 100} cm${hv ? ', ağır saldırı zemine değebilir' : ''})`, v.on >= need, `düzeltmeden önce ${v.off} → sonra ${v.on} m, bilek ≤ ${v.a}, göğüs ≤ ${v.c} rad`);
    log(`${k}: bilek aşaması eli oynatmıyor`, v.hand < .001, `${v.hand} m; göğüs aşaması eli ${v.hc} m oynattı`);
    // known limit: a heavy slam into a steep hill has one impact frame with a bigger tip step (see src/32b-bladeclr.js)
    const jl = k === 'slope:heavy' ? 2.1 : 1.25;
    log(`${k}: uç sıçramıyor${k === 'slope:heavy' ? ' (bilinen sınır: ≤ 2.1×)' : ''}`, v.jOn <= Math.max(.6, v.jOff * jl), `kare başı en büyük uç adımı: düzeltmesiz ${v.jOff} → düzeltmeli ${v.jOn} m`);
    log(`${k}: NaN yok`, !v.nan && v.n > 10, `${v.n} kare`); }
  const bad = Object.keys(R).filter((k) => R[k].off < (k.endsWith('heavy') ? 0 : .09)); log('düzeltme gereken durum vardı (düzeltmeden önce < 9 cm)', bad.length >= 2, bad.join(','));
  log('yürürken / dururken düzeltme yok', r.walkA < .01 && r.idleA < .01, `${r.walkA} / ${r.idleA}`);
  log('dt=0 NaN yok', !r.nan0);
  // look-dev: end of combo B on the slope, on/off
  await G(() => { const g = __G; g.BCLR.on = 1; });
};
