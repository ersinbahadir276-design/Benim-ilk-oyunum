// node test/harness.js test/s-rigstride.js  -> humanoid rigs (villager, guard, goblin, skeleton, big goblin, Veyra):
// stride-matched gait + foot lock, a planted ankle stays where it touched down instead of skating
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 600; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 3; if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // walk one rig: v m/s, turn rad/s, A = gait amplitude, run 0..1. Returns metres of planted-ankle slide per metre
  // travelled (per foot), peak planted-ankle speed, fraction of time a foot is planted, max leg reach, lock releases.
  const walk = (o, at) => G(([fx, fz, o]) => {
    const g = __G, src = o.kind === 'gob' ? g.GOBS.find((e) => !e.big && !e.skel) : o.kind === 'skel' ? g.GOBS.find((e) => e.skel) : o.kind === 'big' ? g.GOBS.find((e) => e.big) : o.kind === 'veyra' ? g.VEYRA : g.NPCS.find((n) => n.kind === o.kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = o.kind === 'veyra' ? 1 : src.sc, th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o), hipH = (th + sh + .06) * sc, dt = 1 / 60;
    g.RGAIT.lin = o.lin; g.RGAIT.lock = o.lock ?? o.lin; g.RFIK.latS = o.latS ?? 1; g.RGAIT.rel = 0;
    const e = { fl: undefined }, tmp = new Float32Array(32 * 12), rate = g.rigRate(def, sc, o.run || 0, o.old);
    // rest ankle height (standing, flat)
    g.rigFK(def, g.humanPose({}), [0, hipH, 0], 0, sc, tmp, null); const rest = [def.WP[11][1], def.WP[14][1]];
    let x = fx, z = fz, yaw = o.yaw ?? .4, ph = 0, slide = 0, dist = 0, peak = 0, nan = false, planted = 0, samples = 0, reach = 0; const prev = [null, null];
    for (let f = 0; f < o.frames; f++) {
      g.GT.dt = dt; yaw += (o.turn || 0) * dt; x += Math.sin(yaw) * o.v * dt; z += Math.cos(yaw) * o.v * dt; ph += o.v * dt * rate; if (f > 60) dist += o.v * dt;
      const q = {}; g.gaitPose(q, ph, o.A, o.run || 0, def, sc); const rot = g.humanPose(q), gy = g.hAt(x, z);
      let y = gy + hipH + (q.bob || 0); y += g.rigFootIK(def, rot, x, y, z, yaw, sc, gy, null, g.rigLock(e, q, true));
      g.rigFK(def, rot, [x, y, z], yaw, sc, tmp, null);
      [11, 14].forEach((fi, i) => {
        const p = def.WP[fi], hp = def.WP[fi - 2]; if (p.some((v) => !isFinite(v))) nan = true;
        reach = Math.max(reach, Math.hypot(p[0] - hp[0], p[1] - hp[1], p[2] - hp[2]) / ((th + sh) * sc));
        const up = p[1] - g.hAt(p[0], p[2]) - rest[i]; if (f > 60) samples++;
        if (up < .015 * sc + .005) { if (f > 60) planted++; if (prev[i] && f > 60) { const d = Math.hypot(p[0] - prev[i][0], p[2] - prev[i][2]); slide += d; peak = Math.max(peak, d / dt); } prev[i] = p.slice(); } else prev[i] = null;
      });
    }
    g.RGAIT.lin = 1; g.RGAIT.lock = 1; g.RFIK.latS = 1;
    return { climb: +(g.hAt(x, z) - g.hAt(fx, fz)).toFixed(2), slide: +(slide / 2 / dist).toFixed(3), peak: +peak.toFixed(2), duty: +(planted / samples).toFixed(2), reach: +reach.toFixed(3), rel: g.RGAIT.rel, nan };
  }, [(at || flat).x, (at || flat).z, o]);
  const cases = [
    ['köylü yürüyüş 1.4 m/s', { kind: 'villager', v: 1.4, A: 1, old: 4.4 }],
    ['muhafız dönerek yürüyüş', { kind: 'guard', v: 1.4, A: 1, turn: .9, old: 4.4 }],
    ['goblin koşu 5 m/s', { kind: 'gob', v: 5, A: 1, run: 1, old: 4.2 }],
    ['goblin yürüyüş 1.6 m/s', { kind: 'gob', v: 1.6, A: .32, run: 0, old: 4.2 }],
    ['iskelet kovalama 3.2 m/s', { kind: 'skel', v: 3.2, A: .64, run: .4, old: 4.2 }],
    ['büyük goblin 2.4 m/s', { kind: 'big', v: 2.4, A: 1, run: 0, old: 2.2 }],
    ['Veyra koşu 6 m/s', { kind: 'veyra', v: 6, A: 1, run: 1, old: 4.6 }],
    ['Veyra yürüyüş 2.2 m/s', { kind: 'veyra', v: 2.2, A: .55, run: 0, old: 4.6 }],
  ];
  for (const [name, o] of cases) {
    const a = await walk({ ...o, frames: 360, lin: 0 }), b = await walk({ ...o, frames: 360, lin: 1 });
    if (!a || !b) { log(name + ': model bulundu', false); continue; }
    log(`${name}: ayak kayması azaldı (< 0.1 m/m)`, b.slide < .1 && b.slide < a.slide * .5 && !b.nan, `eski ${a.slide} (tepe ${a.peak} m/s) → yeni ${b.slide} (tepe ${b.peak} m/s), yerde ${a.duty}→${b.duty}, bırakma ${b.rel}`);
    log(`${name}: bacak boyu aşılmıyor, yere basıyor`, b.reach <= 1.0 && b.duty > .3, `uzanım ${b.reach}`);
  }
  // tight turn: the gait alone keeps the stride matched, the lock (with hip roll) holds the foot through the turn
  for (const [name, o] of [['muhafız sıkı dönüş 2 rad/s', { kind: 'guard', v: 1.4, A: 1, turn: 2, old: 4.4 }], ['goblin koşarak dönüş 3 rad/s', { kind: 'gob', v: 5, A: 1, run: 1, turn: 3, old: 4.2 }]]) {
    const a = await walk({ ...o, frames: 360, lin: 1, lock: 0 }), b = await walk({ ...o, frames: 360, lin: 1 });
    log(`${name}: kilit kaymayı yarıdan çok azaltıyor`, b.slide < a.slide * .5 && b.slide < .05, `kilitsiz ${a.slide} → kilitli ${b.slide}, bırakma ${b.rel}`);
  }
  // slope: stride lock + terrain IK together, walking straight up and down a hillside
  const hill = await G(() => { const g = __G; for (let r = 20; r < 1900; r += 8) for (let a = 0; a < 6.28; a += 8 / r) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
    const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz); if (s > .3 && s < .45 && g.depthAt(x, z) <= 0) return { x, z, s, up: Math.atan2(hx, hz) }; } return null; });
  log('eğimli zemin bulundu', !!hill);
  if (hill) for (const [dir, yo] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI]]) {
    const o = { kind: 'villager', v: 1.4, A: 1, old: 4.4, yaw: hill.up + yo, frames: 150 };
    // downhill starts at the top of the uphill walk, so both cover the same stretch of hillside
    const at = yo ? { x: hill.x + Math.sin(hill.up) * 3.4, z: hill.z + Math.cos(hill.up) * 3.4 } : hill;
    const a = await walk({ ...o, lin: 0 }, at), b = await walk({ ...o, lin: 1 }, at);
    log(`köylü ${dir} (eğim ${hill.s.toFixed(2)}): ayak kayması azaldı`, b.slide < .1 && b.slide < a.slide * .5 && !b.nan, `eski ${a.slide} → yeni ${b.slide}, bırakma ${b.rel}, tırmanış ${b.climb} m`);
  }
  // in game: a villager walking through the real draw path gets locked feet, no errors
  const live = await G(([fx, fz]) => { const g = __G, n = g.NPCS.find((e) => e.kind === 'villager'); g.tp(fx + 3, fz + 3); n.x = fx; n.z = fz; n.y = g.hAt(fx, fz); n.fl = undefined;
    let held = 0, frames = 0, nan = false; for (let f = 0; f < 120; f++) { g.GT.dt = 1 / 60; n.spd = 1.4; n.yaw = .4; n.st = 'walk'; n.x += Math.sin(.4) * 1.4 / 60; n.z += Math.cos(.4) * 1.4 / 60; n.y = g.hAt(n.x, n.z); n.ph += 1.4 / 60 * g.rigRate(n.R.def, n.sc, 0, 4.4);
      g.drawNpcs(f / 60); if (n.fl && n.fl.held.some(Boolean)) held++; frames++; if (n.R.ob.bones.some((v) => !isFinite(v))) nan = true; }
    return { held: +(held / frames).toFixed(2), nan }; }, [flat.x, flat.z]);
  log('oyunda yürüyen köylünün ayağı kilitleniyor', live.held > .8 && !live.nan, JSON.stringify(live));
};
module.exports.pauseAtStart = true;
