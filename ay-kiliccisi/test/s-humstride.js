// node test/harness.js test/s-humstride.js  -> humanoid NPC feet don't skate: a planted ankle stays where it touched down
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 8; r < 600; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 3; if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  await G((f) => { __G.tp(f.x + 6, f.z + 6); }, flat);
  // move one rig in a straight line (or a curve) at v m/s and report metres of planted-ankle slide per metre travelled
  const run = (o) => G(([fx, fz, o]) => {
    const g = __G, dt = 1 / 60; g.RSTRIDE.on = o.on; g.RSTRIDE.lock = o.lock ?? 1; g.RSTRIDE.rel = 0; const pk = [];
    let e, def, draw, runW = 0, old;
    if (o.kind === 'veyra') { e = g.VEYRA; Object.assign(e, { forceShow: 1, act: null, down: 0, st: 'follow' }); def = e.R.def; draw = (t) => g.drawVeyra(t); runW = Math.min(1, Math.max(0, (o.v - 3) / 3)); old = 4.6; e.sc = 1; }
    else if (o.kind === 'gob' || o.kind === 'big') { e = g.GOBS.find((q) => (o.kind === 'big' ? q.big : !q.big && !q.skel) && !q.dead); def = e.R.def; draw = (t) => g.drawGobs(t); runW = e.big ? 0 : Math.min(1, Math.max(0, (o.v - 2) / 3)); old = e.big ? 2.2 : 4.2; Object.assign(e, { st: 'idle', t: 0, flash: 0 }); }
    else { e = g.NPCS.find((n) => n.kind === o.kind); def = e.R.def; draw = (t) => g.drawNpcs(t); old = 4.4; Object.assign(e, { st: 'walk', t: 0 }); }
    const sc0 = e.sc || 1; Object.assign(e, { x: fx, z: fz, y: g.hAt(fx, fz), yaw: .4, spd: 0, ph: 0, _lk: undefined, hyaw: 0 }); draw(0);
    const ref = Math.min(...[11, 14].map((a) => def.WP[a][1] - g.hAt(def.WP[a][0], def.WP[a][2])));
    const sc = sc0, L = (Math.hypot(...def[10].o) + Math.hypot(...def[11].o)) * sc, rate = g.strideRate(def, sc, runW, old);
    Object.assign(e, { x: fx, z: fz, y: g.hAt(fx, fz), yaw: .4, spd: o.v, ph: 0, _lk: undefined, hyaw: 0 });
    const prev = [null, null]; let slide = 0, dist = 0, peak = 0, nan = false, reach = 0, grounded = 0, samples = 0, minY = 9, maxY = -9;
    for (let f = 0; f < o.frames; f++) {
      e.yaw += (o.turn || 0) * dt;
      e.x += Math.sin(e.yaw) * o.v * dt; e.z += Math.cos(e.yaw) * o.v * dt; e.y = g.hAt(e.x, e.z); e.ph += o.v * dt * rate; dist += o.v * dt;
      draw(f * dt);
      [11, 14].forEach((a, i) => {
        const p = def.WP[a], h = def.WP[a - 2]; if (p.some((v) => !isFinite(v))) nan = true;
        reach = Math.max(reach, Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]) / L);
        const up = p[1] - g.hAt(p[0], p[2]) - ref;
        if (f > 60) { samples++; minY = Math.min(minY, def.WP[0][1] - e.y); maxY = Math.max(maxY, def.WP[0][1] - e.y); }
        if (up < .015) { if (f > 60) grounded++; if (prev[i] && f > 60) { const d = Math.hypot(p[0] - prev[i][0], p[2] - prev[i][2]); slide += d; if (d / dt > peak) pk.push([+(d / dt).toFixed(2), i, +((((e.ph / 6.2832) - (i ? .75 : .25)) % 1 + 1) % 1).toFixed(3)]); peak = Math.max(peak, d / dt); } prev[i] = p.slice(); } else prev[i] = null;
      });
      if (f === 60) { slide = 0; dist = 0; peak = 0; }
    }
    if (o.kind === 'veyra') e.forceShow = 0;
    g.RSTRIDE.on = 1; g.RSTRIDE.lock = 1;
    return { pk: pk.slice(-4), slide: +(slide / 2 / dist).toFixed(3), peak: +peak.toFixed(2), duty: +(grounded / samples).toFixed(2), reach: +reach.toFixed(3), bob: +(maxY - minY).toFixed(3), rel: g.RSTRIDE.rel, nan, cad: +(o.v * rate / Math.PI).toFixed(2) };
  }, [flat.x, flat.z, o]);
  const cases = [['köylü yürüyüş', { kind: 'villager', v: 1.25 }, .08], ['muhafız devriye', { kind: 'guard', v: 1.6 }, .08], ['köylü dönerek', { kind: 'villager', v: 1.25, turn: 1 }, .12],
    ['goblin yürüyüş', { kind: 'gob', v: 1.6 }, .1], ['goblin koşu', { kind: 'gob', v: 4.6 }, .12], ['büyük goblin', { kind: 'big', v: 2 }, .1], ['Veyra yürüyüş', { kind: 'veyra', v: 2.2 }, .1], ['Veyra koşu', { kind: 'veyra', v: 6 }, .14]];
  for (const [name, o, lim] of cases) {
    const a = await run({ ...o, frames: 360, on: 0 }), b = await run({ ...o, frames: 360, on: 1 });
    log(`${name}: ayak kayması azaldı (< ${lim} m/m)`, b.slide < lim && b.slide < a.slide * .5 && !b.nan, `kapalı ${a.slide} (tepe ${a.peak} m/s, ${a.cad} adım/sn) → açık ${b.slide} (tepe ${b.peak} m/s, ${b.cad} adım/sn), yerde ${b.duty}, bırakma ${b.rel} ${process.env.DBG ? JSON.stringify(b.pk) : ""}`);
    log(`${name}: bacak boyu aşılmıyor, kalça salınımı makul`, b.reach < 1.001 && b.bob < .12, `uzanım ${b.reach}, kalça ${b.bob} m (önce ${a.bob})`);
  }
  // teleport: no ankle left behind
  const tp = await G(() => { const g = __G, n = g.NPCS.find((q) => q.kind === 'villager'); n.x += 30; n.y = g.hAt(n.x, n.z); g.tp(n.x + 5, n.z + 5); g.drawNpcs(9); return Math.max(...[11, 14].map((a) => Math.hypot(n.R.def.WP[a][0] - n.x, n.R.def.WP[a][2] - n.z))); });
  log('ışınlanınca ayak geride kalmıyor', tp < .7, tp.toFixed(2));
  // screenshot: a walking villager seen from the side
  await G((sp) => { const g = __G, n = g.NPCS.find((q) => q.kind === 'villager'); Object.assign(n, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: 0, st: 'walk', spd: 1.25, ph: 1.2 }); g.tp(sp.x + 4, sp.z + 3);
    g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .9; }, flat);
  await shot('humstride', { wait: 400 });
};
module.exports.pauseAtStart = true;
