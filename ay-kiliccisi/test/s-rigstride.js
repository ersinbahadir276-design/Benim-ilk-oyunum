// node test/harness.js test/s-rigstride.js  -> humanoid NPC feet don't skate: a planted foot stays where it touched down
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 600; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 3; if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // drive one rig along a path with the game's own gait (phase rate per m/s like the game), call the foot IK each frame
  // and measure: metres of planted-ankle slide per metre travelled (per foot), peak planted speed, leg reach, sinking.
  const run = (o) => G(([fx, fz, o]) => {
    const g = __G, src = o.kind === 'gob' ? g.GOBS.find((q) => !q.big && !q.skel) : o.kind === 'skel' ? g.GOBS.find((q) => q.skel) : o.kind === 'big' ? g.GOBS.find((q) => q.big) : g.NPCS.find((n) => n.kind === o.kind);
    const def = src.R.def, sc = src.sc, th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o), tmp = new Float32Array(22 * 12), dt = 1 / 60;
    g.RFIK.lock = o.lock; g.RFIK.rel = 0; const st = {}; let x = fx, z = fz, yaw = .4, ph = 0, slide = 0, dist = 0, peak = 0, reach = 0, sink = 0, nan = false, grounded = 0, samples = 0;
    const prev = [null, null];
    // rest ankle height above the ground when standing
    g.rigFK(def, g.humanPose({}), [0, (th + sh + .06) * sc, 0], 0, sc, tmp, null); const rest = def.WP[11][1];
    for (let f = 0; f < o.frames; f++) {
      const v = f < o.stopAt ? o.v : 0; yaw += (o.turn || 0) * dt; x += Math.sin(yaw) * v * dt; z += Math.cos(yaw) * v * dt; if (v > .2) ph += v * dt * o.rate; dist += v * dt;
      const A = o.kind === 'gob' ? Math.min(1, v / 5) : o.kind === 'big' ? Math.min(1, v / 2.4) : Math.min(1, v / 1.4), runK = o.kind === 'gob' ? Math.min(1, Math.max(0, (v - 2) / 3)) : 0;
      const q = g.gaitPose({}, ph, A, runK), rot = g.humanPose(q), gy = g.hAt(x, z), y = gy + (th + sh + .06) * sc + (q.bob || 0);
      const drop = g.rigFootIK(def, rot, x, y, z, yaw, sc, gy, null, st, f * dt);
      g.rigFK(def, rot, [x, y + drop, z], yaw, sc, tmp, null);
      [11, 14].forEach((a, i) => {
        const p = def.WP[a], h = def.WP[a - 2]; if (p.some((w) => !isFinite(w))) nan = true;
        reach = Math.max(reach, Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]) / ((th + sh) * sc));
        const up = p[1] - g.hAt(p[0], p[2]) - rest; sink = Math.min(sink, up);
        if (f > 60 && f < o.stopAt) samples++;
        if (up < .03 * sc && f < o.stopAt) { if (f > 60) grounded++; if (prev[i] && f > 60) { const d = Math.hypot(p[0] - prev[i][0], p[2] - prev[i][2]); slide += d; peak = Math.max(peak, d / dt); } prev[i] = p.slice(); } else prev[i] = null;
      });
      if (f === 60) { slide = 0; dist = 0; peak = 0; }
    }
    // after stopping, the feet must have settled back under the body (no foot left stuck behind)
    const settle = Math.max(...[11, 14].map((a) => { const p = def.WP[a]; return Math.hypot(p[0] - def.WP[a - 2][0], p[2] - def.WP[a - 2][2]); }));
    const rel = g.RFIK.rel; g.RFIK.lock = 1;
    return { slide: +(slide / 2 / Math.max(dist, 1e-3)).toFixed(3), peak: +peak.toFixed(2), duty: +(grounded / Math.max(1, samples)).toFixed(2), reach: +reach.toFixed(3), sink: +sink.toFixed(3), settle: +settle.toFixed(3), rel, nan };
  }, [flat.x, flat.z, o]);
  const cases = [
    ['köylü yürüyüş 1.25 m/s', { kind: 'villager', v: 1.25, rate: 4.4 }],
    ['muhafız devriye 1.6 m/s', { kind: 'guard', v: 1.6, rate: 4.4 }],
    ['köylü dönerek yürüyüş', { kind: 'villager', v: 1.25, rate: 4.4, turn: 1.0 }],
    ['goblin koşu 5.4 m/s', { kind: 'gob', v: 5.4, rate: 4.2 }],
    ['iskelet yürüyüş 1.6 m/s', { kind: 'skel', v: 1.6, rate: 4.2 }],
    ['büyük goblin 2 m/s', { kind: 'big', v: 2, rate: 2.2 }],
  ];
  for (const [name, c] of cases) {
    const o = { frames: 360, stopAt: 300, ...c };
    const a = await run({ ...o, lock: 0 }), b = await run({ ...o, lock: 1 });
    log(`${name}: ayak kayması azaldı`, b.slide < a.slide * .5 && b.slide < .15 && !b.nan, `kapalı ${a.slide} (tepe ${a.peak} m/s) → açık ${b.slide} (tepe ${b.peak} m/s), yerde ${b.duty}, bırakma ${b.rel}`);
    log(`${name}: bacak aşırı gerilmiyor, ayak gömülmüyor, durunca toparlanıyor`, b.reach <= 1.0 && b.sink > -.03 && b.settle < .3, `uzanım ${b.reach}, en derin ${b.sink}, durunca ${b.settle}`);
  }
  // without a character (old call) nothing is locked and the flat-ground pose is unchanged
  const plain = await G(([x, z]) => { const g = __G, n = g.NPCS[0], rot = g.humanPose({}), before = JSON.stringify(rot); const d = g.rigFootIK(n.R.def, rot, x, g.hAt(x, z) + 1, z, 0, n.sc, g.hAt(x, z), null); return { d, same: before === JSON.stringify(rot) }; }, [flat.x, flat.z]);
  log('karakter verilmeden çağrı eskisi gibi', plain.same && Math.abs(plain.d) < 1e-6, JSON.stringify(plain));
  // in game: village NPCs walk around for a while, no errors, locks appear and release
  const live = await G(() => { const g = __G; g.RFIK.rel = 0; for (const n of g.NPCS) { n.st = 'walk'; n.t = 0; n.tx = n.x + 12; n.tz = n.z + 5; } g.tp(g.NPCS[0].x + 3, g.NPCS[0].z + 3); g.GT.paused = false; return 1; });
  await page.waitForTimeout(3000);
  const st = await G(() => { const g = __G; const locked = g.NPCS.filter((n) => n.fl && n.fl.some((s) => s.lk)).length; return { locked, rel: g.RFIK.rel, nan: g.NPCS.some((n) => !isFinite(n.x)) }; });
  log('oyunda köylüler yürürken ayak kilitleniyor ve bırakılıyor', live && st.rel > 0 && !st.nan, JSON.stringify(st));
  await G(() => { const g = __G, n = g.NPCS[0]; g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.6; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('rigstride-villager', { wait: 300 });
};
module.exports.pauseAtStart = true;
