// node test/harness.js test/s-foxik.js  -> fox (submitted GLB) on slopes: body pitches/rolls/sinks, all four paws reach the ground,
// head-down dip pivots on the hind paws with the forelegs folding; FFIK.on=0 / far = old rigid slope pitch
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const find = (lo, hi) => G(([lo, hi]) => {
    const g = __G, sl = (x, z, e) => { const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); return [Math.hypot(hx, hz), Math.atan2(hx, hz)]; };
    for (let r = 20; r < 1900; r += 7) for (let a = 0; a < 6.28; a += 7 / r) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const [s, up] = sl(x, z, .5), [s2] = sl(x, z, 1.2); if (s < lo || s >= hi || Math.abs(s2 - s) > .05) continue;
      let dry = true; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (g.waterAt(x + p, z + q) > g.hAt(x + p, z + q) - .5) dry = false;
      if (dry) return { x, z, s, up };
    }
    return null;
  }, [lo, hi]);
  const spot = await find(.3, .45), flat = await find(0, .004);
  log('eğimli ve düz zemin bulundu', !!spot && !!flat, spot && spot.s.toFixed(2));
  if (!spot || !flat) return;
  // place fox 0, pose clip at time t, settle 40 frames; paw heights above their own ground (world)
  const meas = (x, z, yaw, on, clip = 'survey', t = 0, dip = 0) => G(([x, z, yaw, on, clip, t, dip]) => {
    const g = __G, f = g.FOXES[0], D = g.FOX, sc = g.FOXA.sc; g.P.x = x + 30; g.P.z = z + 30;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), pitch = Math.max(-.45, Math.min(.45, Math.atan2(g.hAt(x - fx * .45, z - fz * .45) - g.hAt(x + fx * .45, z + fz * .45), .9)));
    Object.assign(f, { x, z, y: g.hAt(x, z), yaw, pitch, dip, clip, ct: t, rate: 0, prate: 0, prev: null, fade: 1, gp: undefined, gr: undefined, gs: undefined });
    for (let i = 0; i < 40; i++) g.foxSample(f, 1 / 30, on);
    const M = g.foxM(f), L = g.foxLimbs(); let nan = false;
    const paws = L.map((l) => { const p = [f.G[l.end * 16 + 12] * sc, f.G[l.end * 16 + 13] * sc, f.G[l.end * 16 + 14] * sc];
      const w = [0, 1, 2].map((k) => M[k] * p[0] + M[4 + k] * p[1] + M[8 + k] * p[2] + M[12 + k]); if (w.some((v) => !isFinite(v))) nan = true; return +(w[1] - g.hAt(w[0], w[2])).toFixed(3); });
    const hd = D.names.findIndex((n) => n.indexOf('Head') >= 0), hp = [f.G[hd * 16 + 12] * sc, f.G[hd * 16 + 13] * sc, f.G[hd * 16 + 14] * sc];
    const head = [0, 1, 2].map((k) => M[k] * hp[0] + M[4 + k] * hp[1] + M[8 + k] * hp[2] + M[12 + k]);
    return { paws, nan, p: f.gp, r: f.gr, s: f.gs, head: +(head[1] - g.hAt(head[0], head[2])).toFixed(3), last: on ? g.FFIK.last : null };
  }, [x, z, yaw, on, clip, t, dip]);
  const fOn = await meas(flat.x, flat.z, 0, 1), fOff = await meas(flat.x, flat.z, 0, 0);
  const ref = fOff.paws, err = (m) => Math.max(...m.paws.map((v, i) => Math.abs(v - ref[i])));
  log('düz zeminde duruş değişmez (±0,5 cm)', err(fOn) < .005 && !fOn.nan, `${fOn.paws} / ${fOff.paws}`);
  for (const [name, off] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI], ['yan eğim', Math.PI / 2], ['çapraz', Math.PI / 4]]) {
    const yaw = spot.up + off, a = await meas(spot.x, spot.z, yaw, 0), b = await meas(spot.x, spot.z, yaw, 1);
    log(`${name}: dört pati zeminde (±1,5 cm)`, err(b) < .015 && !b.nan && err(b) < err(a), `kapalı ${err(a).toFixed(3)} → açık ${err(b).toFixed(3)} · eğim ${b.p.toFixed(3)} yatış ${b.r.toFixed(3)} çökme ${b.s.toFixed(3)} · uzanma ${b.last.reach}`);
  }
  const up = await meas(spot.x, spot.z, spot.up, 1), dn = await meas(spot.x, spot.z, spot.up + Math.PI, 1), sd = await meas(spot.x, spot.z, spot.up + Math.PI / 2, 1);
  log('gövde eğime uyar: yokuşta burun yukarı/aşağı, yan eğimde yatış', up.p < -.15 && dn.p > .15 && Math.abs(sd.r) > .15 && Math.abs(sd.p) < .08, `${up.p.toFixed(3)} / ${dn.p.toFixed(3)} / yatış ${sd.r.toFixed(3)}`);
  log('bacaklar aşırı gerilmiyor (≤ %99,5)', [up, dn, sd].every((m) => m.last.reach.every((v) => v <= .996)), JSON.stringify([up.last.reach, dn.last.reach, sd.last.reach]));
  // walk and run cycles across the slope: no paw sinks into the ground
  // (compared per clip frame with the same frame on flat ground: worst paw-height error over the cycle)
  let worst = 0, wOld = 0, nan = false;
  for (const clip of ['walk', 'run']) for (let t = 0; t < 1; t += .1) {
    // reference: the same frame on flat ground — raw clip for the fit-off run, fitted (paw contact floor, run 63) for the fit-on run
    const fl0 = await meas(flat.x, flat.z, 0, 0, clip, t), fl = await meas(flat.x, flat.z, 0, 1, clip, t);
    for (const off of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
      const r = await meas(spot.x, spot.z, spot.up + off, 1, clip, t), o = await meas(spot.x, spot.z, spot.up + off, 0, clip, t);
      worst = Math.max(worst, ...r.paws.map((v, i) => Math.abs(v - fl.paws[i]))); wOld = Math.max(wOld, ...o.paws.map((v, i) => Math.abs(v - fl0.paws[i]))); nan = nan || r.nan; } }
  log('eğimde yürüyüş/koşu döngüsünde patiler düzdeki yükseklikte (±1,5 cm)', worst < .015 && worst < wOld && !nan, `kapalı ${wOld.toFixed(3)} → açık ${worst.toFixed(3)}`);
  // head-down dip (eating): hind paws stay, front paws stay on the ground (forelegs fold), the head goes down
  const e0 = await meas(flat.x, flat.z, 0, 1, 'survey', 0, 0), eOn = await meas(flat.x, flat.z, 0, 1, 'survey', 0, .3), eOff = await meas(flat.x, flat.z, 0, 0, 'survey', 0, .3);
  const eErr = (m) => Math.max(...m.paws.map((v, i) => Math.abs(v - e0.paws[i])));
  log('yerken eğilme: patiler yerde kalır, baş iner', eErr(eOn) < .015 && eOn.head < e0.head - .05 && eErr(eOn) < eErr(eOff), `pati hatası kapalı ${eErr(eOff).toFixed(3)} → açık ${eErr(eOn).toFixed(3)} · baş ${e0.head} → ${eOn.head} (kapalı ${eOff.head}) · uzanma ${eOn.last.reach}`);
  // live path: the fox state machine + drawFoxes run without NaN; far foxes skip the fit
  const live = await G((sp) => { const g = __G, f = g.FOXES[0]; Object.assign(f, { x: sp.x, z: sp.z, st: 'idle', t: 0, dur: 1, gp: undefined }); g.P.x = sp.x + 30; g.P.z = sp.z + 30;
    g.CAM.tx = sp.x; g.CAM.tz = sp.z; let ok = true; for (let i = 0; i < 120; i++) { g.updateFoxes(1 / 60); g.drawFoxes(); if (!Array.from(f.o.M).every(isFinite)) ok = false; }
    const far = g.FOXES.find((q) => Math.hypot(q.x - g.CAM.tx, q.z - g.CAM.tz) > g.FFIK.dist && Math.hypot(q.x - g.CAM.tx, q.z - g.CAM.tz) < g.FOXA.dist);
    return { ok, fit: !!f.fitM, far: far ? !far.fitM : 'yok' }; }, spot);
  log('canlı güncelleme yolu NaN üretmiyor, uyum yakında açık', live.ok && live.fit && live.far !== false, JSON.stringify(live));
  const ms = await G((sp) => { const g = __G, f = g.FOXES[0]; Object.assign(f, { x: sp.x, z: sp.z, clip: 'walk', fade: 1, prev: null, rate: 1 });
    const t0 = performance.now(); for (let i = 0; i < 300; i++) g.foxSample(f, 1 / 60, 1); const a = performance.now() - t0;
    const t1 = performance.now(); for (let i = 0; i < 300; i++) g.foxSample(f, 1 / 60, 0); return +((a - (performance.now() - t1)) / 300).toFixed(4); }, spot);
  log('ek maliyet tilki başına < 0,05 ms', ms < .05, ms + ' ms');
  if (process.env.SHOTS) for (const on of [1, 0]) {
    await G(([sp, on]) => { const g = __G, f = g.FOXES[0]; g.FFIK.on = on; Object.assign(f, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: sp.up + Math.PI / 2, st: 'test', v: 0, clip: 'survey', ct: 0, rate: 0, gp: undefined });
      g.foxGrass(0); g.P.x = sp.x + 6; g.P.z = sp.z + 6; g.__lockCam = 1; g.CAM.yaw = sp.up + Math.PI; g.CAM.dist = 2.4; g.CAM.pitch = .08; g.CAM.tx = f.x; g.CAM.tz = f.z; g.CAM.ty = f.y + .25; }, [spot, on]);
    await shot('foxik-' + (on ? 'new' : 'old'), { wait: 600 });
  }
  await G(() => { __G.FFIK.on = 1; });
};
