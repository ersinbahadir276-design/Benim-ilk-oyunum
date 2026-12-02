// node test/harness.js test/s-npcyaw.js -> pinned NPC feet keep their world yaw (RLOCK.yaw, 45-rig.js, run 35).
// Drives a rig with the real stride gait + foot IK + lock while it turns on the spot or walks a curve, and measures how far
// a planted (pinned, not re-stepping) foot swivels on the ground: summed |heading change| per radian the body turned.
// Also checks the twist doesn't tilt the sole, doesn't add slide, doesn't overstretch, and that straight walking is unchanged.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const sim = (kind, mode, yawOn) => G(([kind, mode, yawOn]) => {
    const g = __G, src = kind === 'veyra' ? g.VEYRA : kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = src.sc || 1, a = Math.hypot(...def[10].o), b = Math.hypot(...def[11].o), hipH = (a + b + .06) * sc, tmp = new Float32Array(22 * 12);
    let best = null; for (let i = 0; i < 400; i++) { const x = src.x + Math.sin(i * 7.1) * 30, z = src.z + Math.cos(i * 3.3) * 30, s = Math.abs(g.hAt(x + 1, z) - g.hAt(x - 1, z)) + Math.abs(g.hAt(x, z + 1) - g.hAt(x, z - 1)); if (!best || s < best.s) best = { x, z, s }; }
    const e = { x: best.x, z: best.z, ph: 0, yaw: 0 }, dt = 1 / 60, t0 = g.GT.time; g.RLOCK.on = 1; g.RLOCK.yaw = yawOn;
    const v = mode === 'turn' ? 0 : kind === 'gob' ? 1.5 : 1.25, A = Math.min(1, v / (kind === 'gob' ? 5 : 1.4)), wTurn = mode === 'turn' ? 1.6 : mode === 'curve' ? .9 : 0;
    const head = (i) => { const R = def.WR[i]; return Math.atan2(R[2], R[8]); };   // world heading of the foot's +z
    let prev = null, swivel = 0, worstSw = 0, ang = 0, dist = 0, slide = 0, reach = 0, nan = false, upMin = 1, steps = 0, maxFy = 0;
    for (let i = 0; i < 300; i++) {
      g.GT.time += dt;
      e.yaw += wTurn * dt; ang += wTurn * dt;
      if (mode !== 'turn') { e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt; dist += v * dt; }
      g.rigStep(e, def, 0, sc);
      const q = {}; g.strideGait(q, e.ph, A, 0, def, sc); const rot = g.humanPose(q), gy = g.hAt(e.x, e.z);
      let y = gy + hipH + (q.bob || 0); y += g.rigFootIK(def, rot, e.x, y, e.z, e.yaw, sc, gy, null, e);
      g.rigFK(def, rot, [e.x, y, e.z], e.yaw, sc, tmp, null);
      const L = g.RLOCK.last, F = [def.WP[11].slice(), def.WP[14].slice()], H = [head(11), head(14)], st = rot.st || [0, 0], on = L ? L.on.slice() : [0, 0], re = L ? L.r.slice() : [0, 0];
      if (L && L.fy) maxFy = Math.max(maxFy, Math.abs(L.fy[0]), Math.abs(L.fy[1]));
      for (const [t, an] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[an][j] - def.WP[t][j])) / ((a + b) * sc));
      for (const f of [11, 14]) upMin = Math.min(upMin, def.WR[f][4]);          // world y of the foot's local up axis (sole level = 1)
      nan = nan || def.WP.some((p) => p.some((x) => !isFinite(x)));
      if (prev && i > 30) for (let k = 0; k < 2; k++) {
        if (on[k] && prev.on[k] && !(re[k] > 0)) { const d = Math.abs(g.angd(H[k], prev.H[k])); swivel += d; worstSw = Math.max(worstSw, d); slide += Math.hypot(F[k][0] - prev.F[k][0], F[k][2] - prev.F[k][2]); }
        if (re[k] > 0 && !(prev.re[k] > 0)) steps++;
      }
      prev = { H, F, on, re };
    }
    g.GT.time = t0; g.RLOCK.yaw = 1;
    const per = mode === 'straight' ? dist : ang;
    return { sw: +(swivel / per).toFixed(4), worst: +worstSw.toFixed(4), slide: +(slide / (mode === 'turn' ? ang : dist)).toFixed(4), reach: +reach.toFixed(3), nan, up: +upMin.toFixed(3), steps, maxFy: +maxFy.toFixed(3) };
  }, [kind, mode, yawOn]);

  for (const [kind, name] of [['villager', 'köylü'], ['guard', 'muhafız'], ['gob', 'goblin'], ['big', 'büyük goblin'], ['skel', 'iskelet'], ['veyra', 'Veyra']]) {
    const off = await sim(kind, 'turn', 0), on = await sim(kind, 'turn', 1);
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    log(name + ' yerinde dönüş: basan ayak yerde dönmüyor', on.sw <= .05 && on.sw < off.sw * .15 && !on.nan, `ayak dönmesi ${off.sw} → ${on.sw} rad/rad, en kötü kare ${off.worst} → ${on.worst} rad`);
    log(name + ' yerinde dönüş: taban düz, kayma yok, bacak gerilmiyor', on.up >= off.up - .02 && on.slide <= off.slide + .005 && on.reach <= 1 && on.steps >= 1 && on.maxFy <= .7,
      `taban dikliği ${off.up} → ${on.up}, kayma ${off.slide} → ${on.slide} m/rad, erişim ${on.reach}, ${on.steps} adım, en büyük ayak burkulması ${on.maxFy} rad`);
  }
  for (const [kind, name] of [['villager', 'köylü'], ['skel', 'iskelet']]) {
    const off = await sim(kind, 'curve', 0), on = await sim(kind, 'curve', 1);
    log(name + ' kavisli yürüyüş: basan ayak dönmüyor', on && on.sw < off.sw * .3 && on.slide <= off.slide + .005 && on.reach <= 1 && !on.nan, `ayak dönmesi ${off.sw} → ${on.sw} rad/rad, kayma ${off.slide} → ${on.slide} m/m, erişim ${on.reach}`);
  }
  for (const kind of ['villager', 'gob', 'veyra']) {
    const off = await sim(kind, 'straight', 0), on = await sim(kind, 'straight', 1);
    log(kind + ' düz yürüyüş: değişmedi', on && Math.abs(on.slide - off.slide) < .002 && on.maxFy < .01 && on.steps === off.steps, `kayma ${off.slide} → ${on.slide}, ayak burkulması ${on.maxFy}`);
  }
  // in game: a guard turning to face the player draws without errors
  const live = await G(async () => {
    const g = __G, n = g.NPCS.find((o) => o.kind === 'guard'); g.GT.paused = false; g.tp(n.x + 2.5, n.z + 1);
    await new Promise((r) => setTimeout(r, 2000)); return { lock: !!n._fl, fy: g.RLOCK.last && g.RLOCK.last.fy };
  });
  log('oyunda muhafız çiziliyor', live.lock, JSON.stringify(live));
};
module.exports.pauseAtStart = true;
