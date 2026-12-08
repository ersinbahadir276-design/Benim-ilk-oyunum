// node test/harness.js test/s-gallopfloor.js  -> run 64: the 'lowest paw vs contact height' check from the fox fix (run 63)
// applied to the procedural wolves and deer. Both already place every paw/hoof on the ground by IK, so no fix was needed;
// this guards it: no paw sinks more than 5 mm below its standing contact height at any gait, on flat ground or a slope.
module.exports = async ({ G, log, page }) => {
  await page.waitForTimeout(800);
  const spot = (lo, hi, R, fo) => G(([lo, hi, R, fo]) => { const g = __G, sl = (x, z) => { const e = .5, hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); return [Math.hypot(hx, hz), Math.atan2(hx, hz)]; };
    for (let r = 0; r < 1200; r += 7) for (let a = 0; a < 6.28; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r; if (fo && g.zoneAt(x, z) !== 'forest') continue; let ok = true;
      for (let k = -R; k <= R && ok; k += 3) for (let j = -R; j <= R && ok; j += 3) { const [s] = sl(x + k, z + j); if (s < lo || s > hi || g.depthAt(x + k, z + j) > 0) ok = false; }
      if (ok) return { x, z, up: sl(x, z)[1] }; } return null; }, [lo, hi, R, fo]);
  const flat = await spot(0, .012, 12, 1), slope = await spot(.2, .4, 12, 0), dslope = await spot(.15, .45, 6, 1);
  log('düz ve eğimli parkurlar bulundu', !!flat && !!slope && !!dslope);
  if (!flat) return;
  // wolf 0 driven at v m/s along yaw; per paw: lowest sole height above the ground minus the flat standing sole height
  const wolf = (sp, v, yaw, ref) => G(([sp, v, yaw, ref]) => { const g = __G, w = g.wolves[0], dt = 1 / 60, rate = g.wolfRate(v > 4), sole = (l) => g.mpt(l[1].M, [0, -g.W_LO - .025, 0]);
    Object.assign(w, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw, st: 'idle', spd: 0, air: 0, dead: 0, roll: 0, crouch: 0, pitch: 0, gp: undefined, gd: undefined, tame: false, pl: undefined, ph: 0, lx: undefined, grm: 1 });
    g.drawWolves({ x: sp.x + 30, z: sp.z + 30 }, 0); let s = g.wslots.find((q) => q.w === w);
    const r0 = s.legs.map((l) => { const p = sole(l); return p[1] - g.hAt(p[0], p[2]); }), base = ref || r0;
    w.spd = v; w.x -= Math.sin(yaw) * v * 2; w.z -= Math.cos(yaw) * v * 2; const low = [9, 9, 9, 9]; let nan = false;
    for (let f = 0; f < 240; f++) { w.x += Math.sin(w.yaw) * v * dt; w.z += Math.cos(w.yaw) * v * dt; w.y = g.hAt(w.x, w.z); w.ph += v * dt * rate;
      g.drawWolves({ x: w.x + 30, z: w.z + 30 }, f * dt); s = g.wslots.find((q) => q.w === w);
      if (f > 40) s.legs.forEach((l, i) => { const p = sole(l); if (!p.every(isFinite)) nan = true; low[i] = Math.min(low[i], p[1] - g.hAt(p[0], p[2]) - base[i]); }); }
    return { r0, low: low.map((x) => +x.toFixed(4)), min: +Math.min(...low).toFixed(4), nan }; }, [sp, v, yaw, ref]);
  const ref = (await wolf(flat, 0, .3)).r0;
  for (const v of [2, 4.5, 6.6, 9]) { const a = await wolf(flat, v, .3, ref);
    log(`kurt ${v} m/s düz zemin: hiçbir pati duruş yüksekliğinin 5 mm altına inmiyor`, a.min > -.005 && !a.nan, JSON.stringify(a.low)); }
  if (slope) for (const [n, o] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI], ['yan eğim', Math.PI / 2]]) { const a = await wolf(slope, 6.6, slope.up + o, ref);
    log(`kurt dörtnal eğimde (${n}): pati düz zemindeki duruş yüksekliğinin 5 mm altına inmiyor`, a.min > -.005 && !a.nan, JSON.stringify(a.low)); }
  // deer m[2] of herd 4 at each gait: lowest hoof sole above the ground (standing contact = 0)
  const deer = (sp, v, yaw) => G(([sp, v, yaw]) => { const g = __G, DE = g.DEER, d = g.DHERDS[4].m[2], dt = 1 / 60, sv = [g.P.x, g.P.z]; g.P.x = 1200; g.P.z = 1200;
    const hooves = () => g.deerPose(d, 0, dt).slice(8, 12).map((M) => g.mpt(M, [0, -DE.LO, 0])), gaitOf = (v) => v > DE.trotV * 1.35 ? 'gallop' : v > DE.walkV * 1.45 ? 'trot' : 'walk';
    Object.assign(d, { x: sp.x - Math.sin(yaw) * v, z: sp.z - Math.cos(yaw) * v, yaw, v: 0, pitch: 0, sink: 0, st: 'look', t: 0, dur: 99, gait: 'walk', gPrev: null, gBlend: 1, ph: 0, nk: .3, hp: .05, hy: 0, stamp: 0, legs: [{}, {}, {}, {}], lk: null, lkN: 0, rx: null });
    d.y = g.hAt(d.x, d.z); for (let i = 0; i < 30; i++) hooves(); Object.assign(d, { v, st: 'walk', gait: gaitOf(v) }); let low = 9, nan = false;
    for (let i = 0; i < 150; i++) { const s = v * dt; d.x += Math.sin(d.yaw) * s; d.z += Math.cos(d.yaw) * s; d.y = g.hAt(d.x, d.z); d.ph += s * 2 * Math.PI / (DE.gaits[d.gait].S * d.sc);
      hooves().forEach((q) => { if (!q.every(isFinite)) nan = true; if (i > 20) low = Math.min(low, q[1] - g.hAt(q[0], q[2])); }); }
    g.P.x = sv[0]; g.P.z = sv[1]; d.st = 'look'; d.t = 0; d.dur = 2; d.v = 0; d.lk = null; return { low: +low.toFixed(4), gait: d.gait, nan }; }, [sp, v, yaw]);
  for (const v of [1.1, 2.6, 5, 8.5]) { const a = await deer(flat, v, .4);
    log(`geyik ${v} m/s (${a.gait}) düz zemin: toynak zemine gömülmüyor (≥ −2 mm)`, a.low > -.002 && !a.nan, a.low); }
  if (dslope) for (const [n, o] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI], ['yan eğim', Math.PI / 2]]) { const a = await deer(dslope, 8.5, dslope.up + o);
    log(`geyik dörtnal eğimde (${n}): toynak zemine 5 mm'den fazla gömülmüyor`, a.low > -.005 && !a.nan, a.low); }
};
module.exports.pauseAtStart = true;
