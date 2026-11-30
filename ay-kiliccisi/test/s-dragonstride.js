// node test/harness.js test/s-dragonstride.js  -> dragon stride lock: walk cadence follows ground speed, planted feet/hands stay put
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const find = (lo, hi, flat4 = 9) => G(([lo, hi, flat4]) => {
    const g = __G, sl = (x, z, e) => { const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); return [Math.hypot(hx, hz), Math.atan2(hx, hz)]; };
    for (let r = 20; r < 1900; r += 9) for (let a = 0; a < 6.28; a += 9 / r) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (Math.abs(x) > 1300 || Math.abs(z) > 1300) continue;
      const [s, up] = sl(x, z, 1.2), [s4] = sl(x, z, 4); if (s < lo || s >= hi || Math.abs(s4 - s) > .08 || s4 > flat4) continue;
      let dry = true; for (let q = -14; q <= 14; q += 2) for (let p = -14; p <= 14; p += 2) { const xx = x + p, zz = z + q; if (g.waterAt(xx, zz) > g.hAt(xx, zz) - .5) dry = false; const [s2] = sl(xx, zz, 1.2); if (s2 < lo * .6 || s2 > hi * 1.3 + .004) dry = false; }
      if (dry) return { x, z, s, up };
    }
    return null;
  }, [lo, hi, flat4]);
  const flat = await find(0, .006, .008), spot = await find(.15, .3);
  log('düz ve eğimli zemin bulundu', !!flat && !!spot, spot && spot.s.toFixed(2));
  if (!flat || !spot) return;
  const cal = await G(() => { const g = __G.dGaitCal(); return { sweep: g.sweep, frac: g.st.map((m) => m.reduce((a, b) => a + b, 0) / m.length) }; });
  log('yürüyüş klibi ölçüldü: süpürme hızı, her uzvun basma oranı %35–75', cal.sweep > 1.8 && cal.sweep < 3 && cal.frac.every((f) => f > .35 && f < .75), `${cal.sweep.toFixed(2)} m/kl-sn · ${cal.frac.map((f) => f.toFixed(2))}`);
  // drive the dragon with the real per-frame pipeline; measure limb-end slide while in contact (≤ 6 cm above its lowest height)
  const sim = (o) => G((o) => {
    const g = __G, d = g.DRAGON, Ls = g.dLimbs(); g.DLOCK.on = o.on; g.P.x = o.x + 30; g.P.z = o.z + 30;
    Object.assign(d, { x: o.x, z: o.z, y: g.hAt(o.x, o.z), yaw: o.yaw, dead: 0, st: 'test', clip: o.clip, ct: 0, prev: null, fade: 1, speed: o.speed, gp: undefined, gr: undefined, gs: undefined, lx: undefined, vs: o.v, lk: null, hr: null });
    const dt = 1 / 30, tr = Ls.map(() => []); let nan = false, maxR = 0, dist = 0;
    for (let f = 0; f < o.frames; f++) {
      g.dSample(d, dt); d.M = g.dFit(d, dt); g.dLock(d, dt); g.dSkinMats(d);
      if (o.on) for (const v of g.DLOCK.last.info) if (typeof v === 'number') maxR = Math.max(maxR, v);
      Ls.forEach((L, i) => { const p = g.dBone(d, L.e); if (p.some((v) => !isFinite(v))) nan = true; tr[i].push([p[0], p[1] - g.hAt(p[0], p[2]), p[2]]); });
      d.yaw += (o.w || 0) * dt; const nx = d.x + Math.sin(d.yaw) * o.v * dt, nz = d.z + Math.cos(d.yaw) * o.v * dt; dist += Math.hypot(nx - d.x, nz - d.z); d.x = nx; d.z = nz; d.y = g.hAt(d.x, d.z);
    }
    const skip = 30; let slide = 0, sink = 9, travel = 0;
    tr.forEach((t) => { const mn = Math.min(...t.slice(skip).map((p) => p[1])); for (let f = skip + 1; f < t.length; f++) { const a = t[f - 1], b = t[f], h = Math.hypot(b[0] - a[0], b[2] - a[2]); travel += h; if (a[1] < mn + .06 && b[1] < mn + .06) slide += h; sink = Math.min(sink, b[1]); } });
    g.DLOCK.on = 1; const dd = dist * (o.frames - skip) / o.frames;
    return { slide: slide / 4 / Math.max(.01, dd), travel, sink, nan, maxR, speed: d.speed };
  }, o);
  const walk = (on, extra = {}) => sim({ x: flat.x, z: flat.z, yaw: .3, v: 3.6, on, clip: 'walk', speed: 1.1, frames: 150, ...extra });
  const a0 = await walk(0), a1 = await walk(1);
  log('düz yürüyüş 3,6 m/s: basan uzuv kayması ≥ %80 azaldı', a1.slide < a0.slide * .2 && !a1.nan, `kapalı ${a0.slide.toFixed(3)} → açık ${a1.slide.toFixed(3)} m/m · klip hızı ${a0.speed.toFixed(2)} → ${a1.speed.toFixed(2)}`);
  const s0 = await walk(0, { v: 2.2 }), s1 = await walk(1, { v: 2.2 });
  log('yavaş yürüyüş 2,2 m/s (dönüş yolu hızına yakın): kayma ≥ %80 azaldı', s1.slide < s0.slide * .2, `${s0.slide.toFixed(3)} → ${s1.slide.toFixed(3)}`);
  const t0 = await walk(0, { w: 1.1 }), t1 = await walk(1, { w: 1.1 });
  log('dönerek yürüyüş (1,1 rad/s): kayma ≥ %70 azaldı', t1.slide < t0.slide * .3 && !t1.nan, `${t0.slide.toFixed(3)} → ${t1.slide.toFixed(3)}`);
  log('uzuvlar aşırı gerilmiyor (≤ %99)', Math.max(a1.maxR, t1.maxR) <= .99, `${a1.maxR.toFixed(3)} / ${t1.maxR.toFixed(3)}`);
  const u0 = await sim({ x: spot.x, z: spot.z, yaw: spot.up, v: 3.6, on: 0, clip: 'walk', speed: 1.1, frames: 120 }), u1 = await sim({ x: spot.x, z: spot.z, yaw: spot.up, v: 3.6, on: 1, clip: 'walk', speed: 1.1, frames: 120 });
  log('yokuş yukarı yürüyüş: kayma azaldı, uzuv gömülmüyor (≥ 0,40 m bilek)', u1.slide < u0.slide * .3 && u1.sink > .4 && !u1.nan, `${u0.slide.toFixed(3)} → ${u1.slide.toFixed(3)} · en alçak ${u1.sink.toFixed(3)} (kapalı ${u0.sink.toFixed(3)})`);
  const c0 = await sim({ x: spot.x, z: spot.z, yaw: spot.up + Math.PI / 2, v: 3.6, on: 0, clip: 'walk', speed: 1.1, frames: 120 }), c1 = await sim({ x: spot.x, z: spot.z, yaw: spot.up + Math.PI / 2, v: 3.6, on: 1, clip: 'walk', speed: 1.1, frames: 120 });
  log('yan eğimde yürüyüş: kayma azaldı, uzuv gömülmüyor', c1.slide < c0.slide * .3 && c1.sink > .4 && !c1.nan, `${c0.slide.toFixed(3)} → ${c1.slide.toFixed(3)} · en alçak ${c1.sink.toFixed(3)}`);
  // turning in place in the stand clip: feet hold, re-step when twisted
  const turn = (on) => G((o) => {
    const g = __G, d = g.DRAGON, Ls = g.dLimbs(); g.DLOCK.on = o.on; g.P.x = o.x + 30; g.P.z = o.z + 30;
    Object.assign(d, { x: o.x, z: o.z, y: g.hAt(o.x, o.z), yaw: 0, dead: 0, st: 'test', clip: 'stand', ct: 0, prev: null, fade: 1, speed: .8, gp: undefined, gr: undefined, gs: undefined, lx: undefined, lk: null, hr: null });
    const dt = 1 / 30; let trav = 0, gnd = 0, last = null, nan = false, res = 0, h0 = null;
    for (let f = 0; f < 90; f++) { g.dSample(d, dt); d.M = g.dFit(d, dt); g.dLock(d, dt); g.dSkinMats(d);
      const ps = Ls.map((L) => { const p = g.dBone(d, L.e); return [p[0], p[1] - g.hAt(p[0], p[2]), p[2]]; }); if (ps.flat().some((v) => !isFinite(v))) nan = true; if (!h0) h0 = ps.map((p) => p[1]);
      if (last) ps.forEach((p, i) => { const h = Math.hypot(p[0] - last[i][0], p[2] - last[i][2]); trav += h; if (p[1] < h0[i] + .06 && last[i][1] < h0[i] + .06) gnd += h; }); last = ps;
      if (o.on) res += g.DLOCK.last.info.filter((v) => v === 'r').length; d.yaw += 1.1 * dt; }
    g.DLOCK.on = 1; return { trav, gnd, nan, res };
  }, { x: flat.x, z: flat.z, on });
  const p0 = await turn(0), p1 = await turn(1);
  log('yerinde dönüş (3 sn, 1,1 rad/s): yerdeki uzuv kayması ≥ %60 azaldı, uzuvlar kalkıp yeniden adım atıyor', p1.gnd < p0.gnd * .4 && p1.res > 0 && !p1.nan, `yerde kayma ${p0.gnd.toFixed(2)} m → ${p1.gnd.toFixed(2)} m · toplam yol ${p0.trav.toFixed(2)} → ${p1.trav.toFixed(2)} m · yeniden adım karesi ${p1.res}`);
  // teleport: pins dropped (no limb left behind)
  const tp = await G((sp) => { const g = __G, d = g.DRAGON; g.P.x = sp.x + 30; g.P.z = sp.z + 30; Object.assign(d, { x: sp.x, z: sp.z, clip: 'stand', fade: 1, prev: null, lk: null, lx: undefined });
    for (let i = 0; i < 10; i++) { g.dSample(d, 1 / 30); d.M = g.dFit(d, 1 / 30); g.dLock(d, 1 / 30); }
    d.x += 20; d.y = g.hAt(d.x, d.z); g.dSample(d, 1 / 30); d.M = g.dFit(d, 1 / 30); g.dLock(d, 1 / 30); g.dSkinMats(d);
    return Math.max(...g.dLimbs().map((L) => { const p = g.dBone(d, L.e); return Math.hypot(p[0] - d.x, p[2] - d.z); })); }, flat);
  log('ışınlanınca kilit bırakılır (uzuv gövdede kalır)', tp < 5, tp.toFixed(2) + ' m');
  // live path: chase → close in → stands (not walking on the spot), claw still comes; no NaN
  const live = await G((sp) => { const g = __G, d = g.DRAGON; const spawn = d.spawn; d.spawn = [sp.x, sp.z]; Object.assign(d, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: 0, dead: 0, hp: d.max, st: 'approach', t: 0, claws: 0, stompCd: 1e9, clip: 'walk', fade: 1, prev: null, lk: null, lx: undefined });
    g.P.x = sp.x + 7.6 * Math.sin(1.2); g.P.z = sp.z + 7.6 * Math.cos(1.2); g.P.alive = true; const inv = g.P.inv; g.P.inv = 99; let stood = 0, walkStill = 0, clawed = 0, ok = true;
    for (let i = 0; i < 150; i++) { const x0 = d.x, z0 = d.z; g.updateDragon(d, 1 / 30); const moved = Math.hypot(d.x - x0, d.z - z0);
      if (d.clip === 'stand' && d.st === 'approach') stood++; if (d.clip === 'walk' && d.fade >= 1 && moved < 1e-4 && d.st === 'approach') walkStill++; if (d.st === 'claw') clawed = 1; if (!d.hitPts().flat().every(isFinite)) ok = false; }
    g.P.inv = inv; d.spawn = spawn; d.st = 'sleep'; return { stood, walkStill, clawed, ok }; }, flat);
  log('canlı: yakında durup dikiliyor (yerinde yürümüyor), pençe yine geliyor, NaN yok', live.stood > 0 && live.walkStill === 0 && live.clawed && live.ok, JSON.stringify(live));
  const ms = await G((sp) => { const g = __G, d = g.DRAGON; g.P.x = sp.x + 12; g.P.z = sp.z + 12; Object.assign(d, { x: sp.x, z: sp.z, yaw: .5, clip: 'walk', fade: 1, prev: null, speed: 1, lk: null, lx: undefined });
    const run = (on) => { g.DLOCK.on = on; const t = performance.now(); for (let i = 0; i < 200; i++) { g.dSample(d, 1 / 30); d.M = g.dFit(d, 1 / 30); g.dLock(d, 1 / 30); g.dSkinMats(d); d.x += Math.sin(d.yaw) * .12; d.z += Math.cos(d.yaw) * .12; } return (performance.now() - t) / 200; };
    const a = run(1), b = run(0); g.DLOCK.on = 1; return [a, b]; }, flat);
  log('kilit maliyeti küçük (< 0,3 ms / kare ek)', ms[0] - ms[1] < .3, `açık ${ms[0].toFixed(3)} ms · kapalı ${ms[1].toFixed(3)} ms`);
  // side view of a walking dragon (lock on)
  await G((sp) => { const g = __G, d = g.DRAGON; Object.assign(d, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: Math.PI / 2, st: 'sleep', clip: 'walk', ct: .5, fade: 1, prev: null, speed: 1.5, lk: null, lx: undefined, gp: undefined });
    g.tp(sp.x, sp.z - 16); g.__lockCam = 1; g.CAM.yaw = Math.PI; g.CAM.dist = 13; g.CAM.pitch = .25; g.CAM.tx = d.x; g.CAM.tz = d.z; g.CAM.ty = d.y + 1.8; g.GT.paused = false; }, flat);
  await shot('dragonstride', { wait: 700 });
};
module.exports.pauseAtStart = true;
