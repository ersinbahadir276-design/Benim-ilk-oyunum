// node test/harness.js test/s-npcstride.js  -> stride locking for humanoid rigs (villagers, guards, goblins, skeletons, Veyra)
// Each rig is walked frame by frame exactly as drawNpcs/drawGobs do it (gaitPose → humanPose → rigFootIK → FK), and the
// ankles are tracked in world space. "Slide" = horizontal movement of a planted ankle (≤ 3 cm above its rest height),
// in metres per metre travelled. RFIK.lock=0 is the old sine gait with terrain IK only.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const spots = await G(() => {
    const g = __G, slope = (x, z) => { const e = .6; return Math.hypot((g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e)); };
    let flat = null, hill = null;
    for (let r = 10; r < 1500 && !(flat && hill); r += 6) for (let a = 0; a < 6.28; a += 6 / r) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (Math.abs(x) > 1300 || Math.abs(z) > 1300 || g.depthAt(x, z) > 0) continue;
      let mx = 0; for (let k = -6; k <= 6; k++) mx = Math.max(mx, slope(x + Math.cos(a) * k, z + Math.sin(a) * k));
      if (!flat && mx < .01) flat = { x, z, yaw: a };
      if (!hill && slope(x, z) > .25 && slope(x, z) < .4) { const e = .6, hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); hill = { x, z, yaw: Math.atan2(hx, hz) }; }
    }
    return { flat, hill };
  });
  log('düz ve eğimli zemin bulundu', spots.flat && spots.hill);
  if (!spots.flat || !spots.hill) return;
  // walk one rig: kind, speed m/s, turn rad/s, seconds; returns slide metrics
  const walk = (o) => G((o) => {
    const g = __G, dt = 1 / 60;
    const src = o.kind === 'gob' ? g.GOBS.find((x) => !x.big && !x.skel) : o.kind === 'skel' ? g.GOBS.find((x) => x.skel) : o.kind === 'big' ? g.GOBS.find((x) => x.big) : o.kind === 'veyra' ? g.VEYRA : g.NPCS.find((n) => n.kind === o.kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = o.kind === 'veyra' ? 1 : src.sc, isGob = /gob|skel|big/.test(o.kind);
    const K = o.kind === 'veyra' ? null : isGob ? null : g.NPCM[o.kind].K;
    const th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o);
    const hipH = o.kind === 'veyra' ? o.vleg : (th + sh + .06) * sc;
    
    const ampDiv = o.kind === 'veyra' ? 4 : o.kind === 'big' ? 2.4 : isGob ? 5 : 1.4;
    const runOf = (v) => isGob && o.kind !== 'big' ? Math.max(0, Math.min(1, (v - 2) / 3)) : o.kind === 'veyra' ? Math.max(0, Math.min(1, (v - 3) / 3)) : 0;
    const k = o.lock ? g.rigRate(def, sc, runOf(o.v)) : o.kind === 'veyra' ? 4.6 : o.kind === 'big' ? 2.2 : isGob ? 4.2 : 4.4;
    const ah = hipH + (def[9].o[1] - th - sh) * sc;
    g.RFIK.lock = o.lock; const ent = { x: o.x, z: o.z, yaw: o.yaw, ph: 0, spd: o.v, fl: {} };
    const tmp = new Float32Array(22 * 12); let dist = 0, slide = [0, 0], prev = [null, null], minH = 9, maxReach = 0, drops = [], nan = false, planted = [0, 0], frames = 0;
    const N = Math.round(o.T / dt);
    for (let i = 0; i < N; i++) {
      const ox = ent.x, oz = ent.z; ent.yaw += o.turn * dt; ent.x += Math.sin(ent.yaw) * o.v * dt; ent.z += Math.cos(ent.yaw) * o.v * dt;
      const m = Math.hypot(ent.x - ox, ent.z - oz); ent.ph += m * k; if (i > 60) dist += m;
      const A = Math.min(1, o.v / ampDiv), run = isGob && o.kind !== 'big' ? Math.max(0, Math.min(1, (o.v - 2) / 3)) : o.kind === 'veyra' ? Math.max(0, Math.min(1, (o.v - 3) / 3)) : 0;
      const q = {}; g.gaitPose(q, ent.ph, A, run); const rot = g.humanPose(q), gy = g.hAt(ent.x, ent.z);
      let y = gy + hipH + (q.bob || 0); const d = g.rigFootIK(def, rot, ent.x, y, ent.z, ent.yaw, sc, gy, null, { st: ent.fl, ph: ent.ph, k, a: A, run, hipH, dt }); y += d;
      g.rigFK(def, rot, [ent.x, y, ent.z], ent.yaw, sc, tmp, null);
      if (i <= 60) { prev = [11, 14].map((f) => def.WP[f].slice()); continue; }
      frames++; drops.push(d);
      [11, 14].forEach((f, j) => {
        const F = def.WP[f], hgt = F[1] - g.hAt(F[0], F[2]) - ah; minH = Math.min(minH, hgt);
        if (hgt < .03 * sc && prev[j]) { slide[j] += Math.hypot(F[0] - prev[j][0], F[2] - prev[j][2]); planted[j]++; }
        prev[j] = F.slice(); const t = def.WP[f - 2]; maxReach = Math.max(maxReach, Math.hypot(F[0] - t[0], F[1] - t[1], F[2] - t[2]) / ((th + sh) * sc));
      });
      if (def.WP.some((p) => p.some((v) => !isFinite(v)))) nan = true;
    }
    g.RFIK.lock = 1;
    const re = ent.fl.L ? ent.fl.L.reduce((s, L) => s + (L.re || 0), 0) : 0;
    return { leg: +((th + sh) * sc).toFixed(2), slide: slide.map((s) => +(s / dist).toFixed(3)), minH: +minH.toFixed(3), reach: +maxReach.toFixed(3), dropMin: +Math.min(...drops).toFixed(3), dropMax: +Math.max(...drops).toFixed(3), bob: +(Math.max(...drops) - Math.min(...drops)).toFixed(3), duty: planted.map((p) => +(p / frames).toFixed(2)), re, nan };
  }, o);
  const vleg = await G(() => __G.VEYRA && __G.VEYRA.R ? null : null);
  const cases = [
    ['villager', 'köylü yürüyüş', 1.25, 0, spots.flat],
    ['guard', 'muhafız devriye', 1.6, 0, spots.flat],
    ['villager', 'köylü dönerek yürüyüş', 1.25, .8, spots.flat],
    ['villager', 'köylü yokuşta', 1.25, 0, spots.hill],
    ['gob', 'goblin koşu', 4.5, 0, spots.flat],
    ['skel', 'iskelet yürüyüş', 1.8, 0, spots.flat],
    ['big', 'büyük goblin', 2.2, 0, spots.flat],
  ];
  for (const [kind, name, v, turn, sp] of cases) {
    const base = { kind, v, turn, T: 5, x: sp.x, z: sp.z, yaw: sp.yaw };
    const off = await walk({ ...base, lock: 0 }), on = await walk({ ...base, lock: 1 });
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    const sOff = Math.max(...off.slide), sOn = Math.max(...on.slide);
    log(name + ': basan ayak kaymıyor (≤ 0.08 m/m)', sOn <= .08 && sOn < sOff * .5 && !on.nan, `kapalı ${sOff} → açık ${sOn} m/m, yere basma oranı ${on.duty}, yeniden adım ${on.re}`);
    log(name + ': ayak zemine gömülmüyor, bacak gerilmiyor', on.minH > -.02 && on.reach <= 1.0, `en alçak ${on.minH} m, erişim ${on.reach}, kalça ${on.dropMin}…${on.dropMax}`);
    if (sp === spots.flat) log(name + ': kalça inip kalkması makul (≤ bacak boyunun %9u)', on.bob <= .09 * on.leg, `${on.bob} m, bacak ${on.leg} m`);
  }
  // standing still: the gait fades out and the old pose is unchanged
  const still = await G((sp) => { const g = __G, n = g.NPCS[0], q = {}; g.gaitPose(q, 1.3, 0, 0); const r1 = g.humanPose(q), r2 = g.humanPose(q), gy = g.hAt(sp.x, sp.z), hipH = 1;
    const st = {}; g.rigFootIK(n.R.def, r1, sp.x, gy + hipH, sp.z, 0, n.sc, gy, null, { st, ph: 1.3, k: 4.4, a: 0, run: 0, hipH, dt: 1 / 60 }); g.rigFootIK(n.R.def, r2, sp.x, gy + hipH, sp.z, 0, n.sc, gy, null);
    return JSON.stringify(r1) === JSON.stringify(r2); }, spots.flat);
  log('dururken poz eski IK ile aynı', still);
  // in-game: the village runs a few seconds with walking NPCs and no errors
  await G(() => { const g = __G; const n0 = g.NPCS.find((n) => !n.post && !n.patrol); g.tp(n0.x + 3, n0.z + 3); g.GT.paused = false; for (const n of g.NPCS) if (!n.post && !n.patrol) { n.st = 'walk'; n.t = 0; n.tx = n.x + 20; n.tz = n.z; } });
  await page.waitForTimeout(2500);
  const live = await G(() => { const g = __G; let n = 0, ok = 0; for (const x of g.NPCS) if (x.fl && x.fl.L && x.fl.w > .5) { n++; ok += x.fl.L.every((L) => L.cur && L.cur.every(isFinite)) ? 1 : 0; } return { n, ok }; });
  log('oyunda yürüyen köylüler adım kilidi kullanıyor', live.n > 0 && live.ok === live.n, JSON.stringify(live));
  const walker = await G(() => { const g = __G, n = g.NPCS.find((x) => x.fl && x.fl.w > .5); if (!n) return false; g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; g.GT.paused = true; return true; });
  if (walker) await shot('npcstride-walker', { wait: 400 });
};
module.exports.pauseAtStart = true;
