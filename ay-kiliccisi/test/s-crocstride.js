// node test/harness.js test/s-crocstride.js  -> crocodile feet don't skate: a planted foot stays where it touched down
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G;
    for (let r = 20; r < 1900; r += 8) for (let a = 0; a < 6.28; a += 8 / r) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 3; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) > .004) continue; let dry = true;
      for (let q = -14; q <= 14; q += 2) for (let p = -14; p <= 14; p += 2) if (g.waterAt(x + p, z + q) > g.hAt(x + p, z + q) - .5) dry = false; if (dry) return { x, z }; }
    return null; });
  log('düz kuru zemin bulundu', !!flat);
  if (!flat) return;
  const FT = [[9, 1], [11, -1], [13, 1], [15, -1]];
  // rest foot heights (standing still on flat ground)
  const ref = await G(([x, z]) => { const g = __G, c = g.CROCS[0]; Object.assign(c, { x, z, y: g.crocY(x, z), yaw: .3, st: 'idle', spd: 0, dead: 0, jaw: 0, hyaw: 0, gp: undefined, gr: undefined, pl: undefined, hrT: undefined });
    g.P.x = x + 6; g.P.z = z + 6; for (let f = 0; f < 5; f++) g.drawCrocs(0); const d = c.R.def;
    return [[9, 1], [11, -1], [13, 1], [15, -1]].map(([l, s]) => { const p = g.boneW(d, l, g.crocFootLocal(l, s), c.sc); return p[1] - g.crocY(p[0], p[2]); }); }, [flat.x, flat.z]);
  // move croc 0 along a path: v m/s, turn rad/s. Returns metres of planted-foot slide per metre travelled (per foot)
  const run = (o) => G(([fx, fz, o, ref]) => {
    const g = __G, c = g.CROCS[0], dt = 1 / 60; g.TGAIT.lock = o.lock; g.TGAIT.rel = 0;
    Object.assign(c, { x: fx, z: fz, y: g.crocY(fx, fz), yaw: .3, st: 'drift', spd: o.v, dead: 0, jaw: 0, hyaw: 0, gp: undefined, gr: undefined, pl: undefined, ph: 0, hrT: undefined });
    g.P.x = fx + 40; g.P.z = fz + 40;
    const d = c.R.def, prev = [null, null, null, null]; let slide = 0, dist = 0, peak = 0, nan = false, grounded = 0, samples = 0, sink = 0, rot = 0;
    for (let f = 0; f < o.frames; f++) {
      c.yaw += (o.turn || 0) * dt; rot += Math.abs(o.turn || 0) * dt;
      const sp = o.v * (o.stopAt && f > o.stopAt ? 0 : 1); c.spd = o.stopAt && f > o.stopAt ? Math.max(0, c.spd - dt * 12) : sp;
      c.x += Math.sin(c.yaw) * c.spd * dt; c.z += Math.cos(c.yaw) * c.spd * dt; c.y = g.crocY(c.x, c.z); if (c.spd > .1) c.ph += c.spd * dt * g.crocRate(c.spd); dist += c.spd * dt;
      g.drawCrocs(f * dt);
      [[9, 1], [11, -1], [13, 1], [15, -1]].forEach(([l, s], i) => {
        const p = g.boneW(d, l, g.crocFootLocal(l, s), c.sc); if (p.some((v) => !isFinite(v))) nan = true;
        const up = p[1] - g.crocY(p[0], p[2]) - ref[i]; if (f > 60) { samples++; sink = Math.min(sink, up); }
        if (up < .015) { if (f > 60) grounded++; if (prev[i] && f > 60) { const q = Math.hypot(p[0] - prev[i][0], p[2] - prev[i][2]); slide += q; peak = Math.max(peak, q / dt); } prev[i] = p; } else prev[i] = null;
      });
      if (f === 60) { slide = 0; dist = 0; peak = 0; rot = 0; }
    }
    g.TGAIT.lock = 1;
    return { slide: +(slide / 4 / Math.max(dist, rot * 1.2, 1e-3)).toFixed(3), abs: +(slide / 4).toFixed(3), peak: +peak.toFixed(2), duty: +(grounded / samples).toFixed(2), sink: +sink.toFixed(3), rel: g.TGAIT.rel, nan };
  }, [flat.x, flat.z, o, ref]);
  const cases = [['süzülme 0,8 m/s', { v: .8, frames: 360 }, .1], ['yürüyüş 2,5 m/s', { v: 2.5, frames: 300 }, .1], ['saldırı koşusu 7,4 m/s', { v: 7.4, frames: 300 }, .15],
    ['dönerek yürüyüş', { v: 2.5, turn: 1.5, frames: 300 }, .15]];
  for (const [name, o, lim] of cases) {
    const a = await run({ ...o, lock: 0 }), b = await run({ ...o, lock: 1 });
    log(`${name}: ayak kayması azaldı (< ${lim} m/m)`, b.slide < lim && b.slide < a.slide * .5 && !b.nan, `kapalı ${a.slide} (tepe ${a.peak} m/s) → açık ${b.slide} (tepe ${b.peak} m/s), yerde ${b.duty}, bırakma ${b.rel}`);
    log(`${name}: ayak zemine gömülmüyor (≥ −3 cm)`, b.sink > -.03, `${b.sink}`);
  }
  // turning in place (alert: faces the player without moving): planted feet stay put, then re-step
  const a = await run({ v: 0, turn: 2, frames: 240, lock: 0 }), b = await run({ v: 0, turn: 2, frames: 240, lock: 1 });
  log('yerinde dönüş: basan ayaklar sabit, sonra yeniden adım', b.abs < a.abs * .5 && b.rel > 0 && !b.nan, `kapalı ${a.abs} m → açık ${b.abs} m, yeniden adım ${b.rel}`);
  // rush, then stop: no foot left stretched behind
  const st = await run({ v: 7.4, frames: 300, stopAt: 150, lock: 1 });
  const settled = await G(() => { const g = __G, c = g.CROCS[0]; return c.pl.map((p) => +(Math.abs(p.sa || 0) + Math.abs(p.eb || 0)).toFixed(3)); });
  log('koşup durunca ayaklar toparlanıyor (sapma < 0,3 rad)', settled.every((v) => v < .3) && !st.nan, JSON.stringify(settled));
  // teleport: pins drop, nothing stretched
  const tp = await G(([x, z]) => { const g = __G, c = g.CROCS[0]; c.x += 40; c.y = g.crocY(c.x, c.z); c.spd = 2; g.P.x = c.x + 6; g.P.z = c.z + 6; g.drawCrocs(9); g.drawCrocs(9.02); const d = c.R.def;
    return Math.max(...[[9, 1], [11, -1], [13, 1], [15, -1]].map(([l, s]) => { const p = g.boneW(d, l, g.crocFootLocal(l, s), c.sc); return Math.hypot(p[0] - c.x, p[2] - c.z); })); }, [flat.x, flat.z]);
  const rest = await G(([x, z]) => { const g = __G, c = g.CROCS[0]; Object.assign(c, { x, z, y: g.crocY(x, z), spd: 0, pl: undefined }); g.P.x = x + 6; g.P.z = z + 6; g.drawCrocs(0); const d = c.R.def;
    return Math.max(...[[9, 1], [11, -1], [13, 1], [15, -1]].map(([l, s]) => { const p = g.boneW(d, l, g.crocFootLocal(l, s), c.sc); return Math.hypot(p[0] - c.x, p[2] - c.z); })); }, [flat.x, flat.z]);
  log('ışınlanınca ayak geride kalmıyor', tp < rest + .15, `${tp.toFixed(2)} (ayakta ${rest.toFixed(2)})`);
  // cost with pins
  const ms = await G((sp) => { const g = __G, c = g.CROCS[0]; Object.assign(c, { x: sp.x, z: sp.z, y: g.crocY(sp.x, sp.z), spd: 2.5, dead: 0, pl: undefined }); g.P.x = sp.x + 4; g.P.z = sp.z + 4;
    const t = performance.now(); for (let i = 0; i < 300; i++) { c.ph += 2.5 / 60 * g.crocRate(2.5); c.x += .04; g.drawCrocs(i / 60); } return (performance.now() - t) / 300; }, flat);
  log('çizim maliyeti makul (< 1 ms / kare, 7 timsah)', ms < 1, ms.toFixed(3) + ' ms');
  await G((sp) => { const g = __G, c = g.CROCS[0]; Object.assign(c, { x: sp.x, z: sp.z, y: g.crocY(sp.x, sp.z), yaw: 0, st: 'idle', spd: 2.5, ph: 1.2, pl: undefined, aware: 0, t: 0, hx: sp.x, hz: sp.z });
    g.tp(sp.x + 3.5, sp.z + 2.5); g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 4.2; g.CAM.pitch = .1; g.CAM.tx = c.x; g.CAM.tz = c.z; g.CAM.ty = c.y + .4; }, flat);
  await shot('crocstride', { wait: 400 });
  if (process.env.CROC_TOP) { await G(() => { const g = __G; g.CAM.pitch = 1.05; g.CAM.dist = 3.4; }); await shot('crocstride-top', { wait: 400 }); }
};
module.exports.pauseAtStart = true;
