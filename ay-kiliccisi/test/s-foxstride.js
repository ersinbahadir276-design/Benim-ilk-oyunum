// node test/harness.js test/s-foxstride.js  -> fox (submitted GLB) stride lock: planted paws stay put in the world while
// walking, running, walking in a curve and turning on the spot; legs never over-stretch; slopes keep paws on the ground.
// FXLOCK.on=0 = old behaviour (the clip's own paw slide).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const find = (lo, hi) => G(([lo, hi]) => {
    const g = __G, sl = (x, z, e) => { const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); return [Math.hypot(hx, hz), Math.atan2(hx, hz)]; };
    for (let r = 20; r < 1900; r += 7) for (let a = 0; a < 6.28; a += 7 / r) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const [s, up] = sl(x, z, .5); let ok = s >= lo && s < hi;
      // the whole 12 m test track must stay in the band and dry
      for (let d = -6; d <= 6 && ok; d += 1.5) for (const o of [[d, 0], [0, d]]) { const [s2] = sl(x + o[0], z + o[1], .5); if (s2 < lo - .03 || s2 >= hi + .03) ok = false; if (g.waterAt(x + o[0], z + o[1]) > g.hAt(x + o[0], z + o[1]) - .5) ok = false; }
      if (ok) return { x, z, s, up };
    }
    return null;
  }, [lo, hi]);
  const flat = await find(0, .01), slope = await find(.25, .4);
  log('düz ve eğimli parkur bulundu', !!flat && !!slope, slope && slope.s.toFixed(2));
  if (!flat) return;
  const cal = await G(() => { const g = __G.foxGaitCal(); const o = {}; for (const k in g) o[k] = g[k].st.map((m) => +(m.reduce((a, b) => a + b, 0) / m.length).toFixed(2)); return o; });
  log('her klipte her pati için basma evresi ölçüldü (yürüme 0,15–0,85, dörtnal 0,08–0,5, bekleme hepsi basıyor)',
    cal.walk.every((d) => d > .15 && d < .85) && cal.run.every((d) => d > .08 && d < .5) && cal.survey.every((d) => d > .9), JSON.stringify(cal));

  // drive fox 0 like updateFoxes does (speed v, yaw rate w), sample with the terrain fit; per paw: world slide during its
  // stance phases (from the clip), worst leg reach, lowest paw height above the local ground
  const run = (sp, v, w, lock, yaw0 = 0, secs = 4) => G(([sp, v, w, lock, yaw0, secs]) => {
    const g = __G, f = g.FOXES[0], sc = g.FOXA.sc, dt = 1 / 60, Ls = g.foxLimbs(); g.FXLOCK.on = lock;
    const sx = g.P.x, sz = g.P.z; g.P.x = sp.x + 300; g.P.z = sp.z + 300;
    const clip = v > 2.2 ? 'run' : v > .12 ? 'walk' : 'survey';
    Object.assign(f, { st: 'test', v, x: sp.x - Math.sin(yaw0) * v * secs / 2, z: sp.z - Math.cos(yaw0) * v * secs / 2, yaw: yaw0, pitch: 0, dip: 0, clip, ct: 0, prev: null, fade: 1,
      rate: clip === 'survey' ? 1 : v / g.FOXA.nat[clip], prate: 0, gp: undefined, lk: null, lx: undefined, lyaw: undefined });
    f.y = g.hAt(f.x, f.z);
    const wpos = (l) => { const M = g.foxM(f), p = [f.G[l.end * 16 + 12] * sc, f.G[l.end * 16 + 13] * sc, f.G[l.end * 16 + 14] * sc];
      return [0, 1, 2].map((k) => M[k] * p[0] + M[4 + k] * p[1] + M[8 + k] * p[2] + M[12 + k]); };
    const prev = Ls.map(() => null); let restep = 0, slide = 0, dist = 0, reach = 0, low = 1e9, nan = false, peak = 0;
    for (let i = 0; i < secs * 60; i++) {
      f.yaw += w * dt; const nx = f.x + Math.sin(f.yaw) * v * dt, nz = f.z + Math.cos(f.yaw) * v * dt; dist += Math.hypot(nx - f.x, nz - f.z); f.x = nx; f.z = nz; f.y = g.hAt(f.x, f.z);
      g.foxSample(f, dt, 1);
      for (const l of Ls) { const p = (b) => [f.G[b * 16 + 12], f.G[b * 16 + 13], f.G[b * 16 + 14]], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        const H = p(l.h), K = p(l.k), A = p(l.e); reach = Math.max(reach, d(A, H) / (d(K, H) + d(A, K))); }
      if (f.lk) f.lk.forEach((k) => { if (k.re && k.ot === 0) restep++; });
      Ls.forEach((l, k) => { const q = wpos(l); if (q.some((c) => !isFinite(c))) nan = true; low = Math.min(low, q[1] - g.hAt(q[0], q[2]));
        const st = g.foxStance(f, k) && !(f.lk && f.lk[k].off && f.lk[k].re); if (i > 30 && st && prev[k]) { const d = Math.hypot(q[0] - prev[k][0], q[2] - prev[k][2]); slide += d; peak = Math.max(peak, d / dt); } prev[k] = st ? q : null; });
    }
    g.P.x = sx; g.P.z = sz; f.st = 'idle'; f.t = 0; f.dur = 1; g.FXLOCK.on = 1;
    return { slide: +(slide / Ls.length).toFixed(4), dist: +dist.toFixed(3), perM: dist > .05 ? +(slide / Ls.length / dist).toFixed(4) : null, restep, reach: +reach.toFixed(3), low: +low.toFixed(3), nan, peak: +peak.toFixed(2) };
  }, [sp, v, w, lock, yaw0, secs]);

  for (const [name, v, w, lim] of [['yürüyüş 0,95 m/s', .95, 0, .04], ['yavaş yürüyüş 0,45 m/s', .45, 0, .04], ['koşu 4,6 m/s', 4.6, 0, .03], ['dönerek yürüyüş 0,95 m/s · 1,2 rad/s', .95, 1.2, .05]]) {
    const off = await run(flat, v, w, 0), on = await run(flat, v, w, 1);
    log(`${name}: basan pati kayması / metre < ${lim} ve eskisinin yarısından az`, on.perM < lim && on.perM < off.perM / 2 && !on.nan, `eski ${off.perM} → yeni ${on.perM} · tepe hız ${off.peak} → ${on.peak} m/s · uzanma ${on.reach}`);
    log(`${name}: kilit bacağı klibin kendisinden fazla germiyor (+0,5 %), pati eskisinden derine gömülmüyor`, on.reach <= Math.max(off.reach, .99) + .005 && on.low > Math.min(off.low, 0) - .005,
      `bacak açıklığı eski ${off.reach} → yeni ${on.reach} · en alçak pati ${off.low} → ${on.low}`);
    log(`${name}: pim nadiren bırakılıyor (pati başına metrede ≤ ${w ? 1.5 : .6} yeniden adım)`, on.restep / 4 / on.dist <= (w ? 1.5 : .6), `${on.restep} yeniden adım / ${on.dist} m`);
  }
  // turning on the spot (survey clip, 2 rad/s): planted paws stay put, re-step when twisted too far
  const tOff = await run(flat, 0, 2, 0, 0, 3), tOn = await run(flat, 0, 2, 1, 0, 3);
  log('yerinde dönüş 2 rad/s: basan pati kayması en az %60 azalır (kaldırılan yeniden adımlar sayılmaz), bacak gerilmiyor', tOn.slide < tOff.slide * .4 && tOn.reach <= Math.max(tOff.reach, .99) + .005 && !tOn.nan, `eski ${tOff.slide} m → yeni ${tOn.slide} m · ${tOn.restep} yeniden adım · bacak açıklığı ${tOff.reach} → ${tOn.reach}`);
  // standing still: the lock changes nothing
  const still = await G(() => { const g = __G, f = g.FOXES[0], Ls = g.foxLimbs(), sc = g.FOXA.sc;
    const pose = (on) => { g.FXLOCK.on = on; Object.assign(f, { clip: 'survey', ct: .3, rate: 0, prev: null, fade: 1, gp: undefined, dip: 0 }); for (let i = 0; i < 30; i++) g.foxSample(f, 1 / 30, 1);
      return Ls.map((l) => [f.G[l.end * 16 + 12] * sc, f.G[l.end * 16 + 13] * sc, f.G[l.end * 16 + 14] * sc]); };
    const a = pose(0), b = pose(1); g.FXLOCK.on = 1; return +Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1], p[2] - b[i][2]))).toFixed(4); });
  log('dururken kilit pozu değiştirmiyor (< 2 mm)', still < .002, still + ' m');
  if (slope) {
    for (const [name, off] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI], ['yan eğim', Math.PI / 2]]) {
      const a = await run(slope, .95, 0, 0, slope.up + off), b = await run(slope, .95, 0, 1, slope.up + off);
      log(`eğimde (${slope.s.toFixed(2)}) ${name} yürüyüş: kayma azalır, pati gömülmez, bacak gerilmez`, b.perM < a.perM / 2 && b.low > Math.min(a.low, 0) - .005 && b.reach <= Math.max(a.reach, .99) + .005 && !b.nan, `kayma ${a.perM} → ${b.perM} · en alçak ${a.low} → ${b.low} · bacak açıklığı ${a.reach} → ${b.reach} · ${b.restep} yeniden adım`);
    }
  }
  // live path: state machine + drawFoxes, no NaN, lock active near the camera, cleared far away
  const live = await G((sp) => { const g = __G, f = g.FOXES[0]; Object.assign(f, { x: sp.x, z: sp.z, st: 'wander', t: 0, tx: sp.x + 8, tz: sp.z + 3, hx: sp.x, hz: sp.z, gp: undefined });
    g.P.x = sp.x + 60; g.P.z = sp.z + 60; g.CAM.tx = sp.x; g.CAM.tz = sp.z; let ok = true, act = 0;
    for (let i = 0; i < 180; i++) { g.updateFoxes(1 / 60); g.drawFoxes(); if (!Array.from(f.o.M).every(isFinite)) ok = false; if (f.lk && f.lk.some((k) => k.pin)) act++; }
    const far = g.FOXES.find((q) => q !== f && Math.hypot(q.x - g.CAM.tx, q.z - g.CAM.tz) > g.FFIK.dist && Math.hypot(q.x - g.CAM.tx, q.z - g.CAM.tz) < g.FOXA.dist);
    return { ok, act, far: far ? !far.lk : 'yok' }; }, flat);
  log('canlı yol: NaN yok, yakında kilit çalışıyor, uzakta temiz', live.ok && live.act > 60 && live.far !== false, JSON.stringify(live));
  const ms = await G((sp) => { const g = __G, f = g.FOXES[0]; Object.assign(f, { x: sp.x, z: sp.z, clip: 'walk', fade: 1, prev: null, rate: 1, gp: undefined });
    const t = (on) => { g.FXLOCK.on = on; const t0 = performance.now(); for (let i = 0; i < 300; i++) { f.x += .016; g.foxSample(f, 1 / 60, 1); } return performance.now() - t0; };
    t(1); const a = t(1), b = t(0); g.FXLOCK.on = 1; return +((a - b) / 300).toFixed(4); }, flat);
  log('ek maliyet tilki başına < 0,05 ms', ms < .05, ms + ' ms');
};
