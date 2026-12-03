// node test/harness.js test/s-rigstride.js  -> distance-matched stride for humanoid rigs: planted feet don't slide
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // walk a rig straight ahead on flat ground (pure pose + FK, no terrain) and measure how far each planted ankle slides
  const sim = (kind, spd, on) => G(([kind, spd, on]) => {
    const g = __G; g.RGAIT.on = on;
    const src = kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : kind === 'veyra' ? g.VEYRA : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = kind === 'veyra' ? 1 : src.sc, isG = ['gob', 'skel', 'big'].includes(kind);
    const A = kind === 'veyra' ? Math.min(1, spd / 4) : isG ? Math.min(1, spd / (src.big ? 2.4 : 5)) : Math.min(1, spd / 1.4);
    const run = kind === 'veyra' ? Math.max(0, Math.min(1, (spd - 3) / 3)) : isG && !src.big ? Math.max(0, Math.min(1, (spd - 2) / 3)) : 0;
    const oldK = kind === 'veyra' ? 4.6 : isG ? (src.big ? 2.2 : 4.2) : 4.4, k = g.rigGaitRate(def, sc, spd, run, oldK);
    const th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o), hipH = (th + sh + .06) * sc, tmp = new Float32Array(22 * 12);
    let ph = .3, x = 0, slide = 0, contact = 0, dist = 0, maxV = 0, nan = false, reach = 0, minY = 1e9, maxDrop = 0; const prev = [null, null], ys = [];
    const dt = 1 / 60, frames = [];
    for (let i = 0; i < 240; i++) { x += spd * dt; ph += spd * dt * k;
      const q = {}; g.gaitPose(q, ph, A, run, { def, sc, spd }); const rot = g.humanPose(q), y = hipH + (q.bob || 0); maxDrop = Math.min(maxDrop, q.bob || 0);
      g.rigFK(def, rot, [0, y, x], 0, sc, tmp, null);
      const f = [def.WP[11].slice(), def.WP[14].slice()]; frames.push(f); for (const p of f) { minY = Math.min(minY, p[1]); if (!p.every(isFinite)) nan = true; }
      for (const [t, a] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[a][j] - def.WP[t][j])) / ((th + sh) * sc));
    }
    // contact = ankle within 1.5 cm of its lowest height
    for (let i = 60; i < frames.length; i++) for (let s = 0; s < 2; s++) { const p = frames[i][s], c = p[1] < minY + .01;
      if (c && prev[s]) { const d = Math.hypot(p[0] - prev[s][0], p[2] - prev[s][2]); slide += d; contact += dt; maxV = Math.max(maxV, d / dt); }
      prev[s] = c ? p : null; }
    dist = spd * dt * (frames.length - 60);
    g.RGAIT.on = 1;
    return { slidePerM: +(slide / dist).toFixed(3), maxV: +maxV.toFixed(2), contact: +contact.toFixed(2), reach: +reach.toFixed(3), drop: +maxDrop.toFixed(3), cadence: +(k * spd / (2 * Math.PI)).toFixed(2), nan };
  }, [kind, spd, on]);
  const cases = [['villager', 1.4], ['guard', 1.4], ['merchant', 0.9], ['gob', 2.0], ['gob', 5.0], ['skel', 2.0], ['big', 2.4], ['veyra', 2.2], ['veyra', 6.0]];
  for (const [kind, spd] of cases) {
    const off = await sim(kind, spd, 0), on = await sim(kind, spd, 1);
    if (!off || !on) { log(`${kind} ${spd} m/s: model bulundu`, false); continue; }
    log(`${kind} ${spd} m/s: basan ayak kaymıyor (< 0,06 m / m)`, on.slidePerM < .06 && !on.nan && (off.slidePerM < .05 || on.slidePerM < off.slidePerM * .4),
      `eski ${off.slidePerM} → yeni ${on.slidePerM} (en hızlı ${off.maxV} → ${on.maxV} m/s), adım ${on.cadence} Hz, kalça ${on.drop} m, yerde ${on.contact} sn`);
    log(`${kind} ${spd} m/s: bacak boyunu aşmıyor, yere değiyor`, on.reach <= 1.0 && on.contact > .8, `erişim ${on.reach}`);
  }
  // standing still: identical to the old rest pose (no gait applied)
  const rest = await G(() => { const g = __G, n = g.NPCS[0], a = {}, b = {}; g.gaitPose(a, 1, 0, 0, { def: n.R.def, sc: n.sc, spd: 0 }); g.RGAIT.on = 0; g.gaitPose(b, 1, 0, 0); g.RGAIT.on = 1; return JSON.stringify(a) === JSON.stringify(b); });
  log('dururken poz değişmiyor', rest);
  // in game: villagers and goblins walk around for a few seconds without errors and their phase keeps advancing
  const live = await G(() => { const g = __G; g.GT.paused = false; return g.NPCS.concat(g.GOBS).map((n) => n.ph); });
  await page.waitForTimeout(5000);
  const live2 = await G(() => { const g = __G; return { ph: g.NPCS.concat(g.GOBS).map((n) => n.ph), last: g.RGAIT.last && { D: +g.RGAIT.last.D.toFixed(3), S: +g.RGAIT.last.S.toFixed(3) } }; });
  log('oyunda köylüler yürüyor, yeni adım çizimde çalışıyor', live2.last && live2.ph.some((p, i) => p !== live[i]) && live2.ph.every(isFinite), JSON.stringify(live2.last));
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.spd > .5) || g.NPCS[0]; g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.6; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
