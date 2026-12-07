// Stance-specific attack animations: every stance's combo uses its own swing shapes (thrust, wide sweep, rising flick).
// Measures the sword tip in the hero's own frame (x = right, z = forward) through each swing, then photographs the hit frames.
module.exports = async ({ G, log, shot }) => {
  const S = await G(() => { const g = __G, P = g.P, X = g.X, IN = g.IN, SYS = g.SYS, DT = 1 / 60; g.GT.paused = true; window.__noAutoQ = 1;
    const T0 = [30, 420]; for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - T0[0], a.z - T0[1]) < 60) { a.x += 400; a.hx = a.x; }
    SYS.stances = { stone: 1, wind: 1, moon: 1, water: 1 };
    const fresh = () => { g.tp(...T0); Object.assign(P, { st: 'move', t: 0, hp: X.maxHP(), sta: 100, guard: 100, yaw: 0, vx: 0, vz: 0 }); P.rag.ang = 0; for (const k in g.BUF) g.BUF[k] = -9; for (let i = 0; i < 40; i++) { g.GT.time += DT; g.step(DT); } };
    // local tip: undo the hero's yaw and position
    const tip = () => { g.render && 0; const t = X.swordTip(), dx = t[0] - P.x, dz = t[2] - P.z, c = Math.cos(-P.yaw), s = Math.sin(-P.yaw); return [-(dx * c + dz * s), t[1] - P.y, -dx * s + dz * c]; };
    const out = {};
    for (const k of ['stone', 'wind', 'moon', 'water']) { fresh(); X.setStance(k); const n = X.STANCES[k].combo, sw = [];
      for (let c = 0; c < n; c++) { const r = { pose: X.STANCES[k].pose[c], tr: [], nan: false }; P.st = 'attack'; P.t = 0; P.combo = c; P.hitDone = false; P.queued = false; P.atkT = X.STANCES[k].T;
        P.x = T0[0]; P.z = T0[1]; P.yaw = 0;
        for (let i = 0; i < 200 && P.st === 'attack'; i++) { g.GT.time += DT; g.step(DT); g.drawn && 0; const u = P.t / P.atkT; const tp = tip(); if (tp.some((v) => !isFinite(v))) r.nan = true; r.tr.push([+u.toFixed(2), ...tp.map((v) => +v.toFixed(2))]); if (u > 1) break; }
        sw.push(r); }
      out[k] = sw; }
    return out; });
  const at = (tr, u) => tr.reduce((b, p) => Math.abs(p[0] - u) < Math.abs(b[0] - u) ? p : b);
  const span = (tr, i) => { const v = tr.filter((p) => p[0] > .25 && p[0] < .65).map((p) => p[i]); return Math.max(...v) - Math.min(...v); };
  const nan = Object.values(S).flat().some((r) => r.nan);
  log('pozlar: kılıç ucu hiçbir duruşta NaN değil', !nan);
  const th = S.wind[2], a = at(th.tr, .2), b = at(th.tr, .45);
  log('Rüzgâr 3. vuruş SAPLAMA: kılıç kalçadan öne itilir (uç ≥0.45 m öne gider, yan sapma küçük)', th.pose === 3 && b[3] - a[3] > .45 && Math.abs(b[1]) < .45 && b[2] > .9 && b[2] < 1.8, JSON.stringify([a, b]));
  const mo = S.moon[0], st = S.stone[0];
  // horizontal arc swept by the tip around the hero (degrees), unwrapped
  const arc = (tr) => { let prev = null, acc = 0, lo = 0, hi = 0; for (const p of tr) { if (p[0] < .05 || p[0] > .75) continue; const a = Math.atan2(p[1], p[3]); if (prev !== null) { let d = a - prev; d = Math.atan2(Math.sin(d), Math.cos(d)); acc += d; lo = Math.min(lo, acc); hi = Math.max(hi, acc); } prev = a; } return Math.round((hi - lo) * 180 / Math.PI); };
  log('Ay 1. vuruş GENİŞ SÜPÜRME: iki elle, yayı Taş kesiğinden en az %25 geniş', mo.pose === 4 && arc(mo.tr) > arc(st.tr) * 1.25, JSON.stringify({ moon: arc(mo.tr), stone: arc(st.tr), spanMoon: [span(mo.tr, 1), span(mo.tr, 3)] }));
  const wa = S.water[0], w0 = at(wa.tr, .28), w1 = at(wa.tr, .55);
  log('Su 1. vuruş YÜKSELEN KESİK: uç aşağıdan yukarı kalkar', wa.pose === 5 && w1[2] - w0[2] > .3, JSON.stringify([w0, w1]));
  log('Taş kombosu değişmedi (0,1,2)', S.stone.map((r) => r.pose).join() === '0,1,2');
  // photographs of the hit frame of each new pose (manual check)
  await G(() => { document.querySelectorAll('.btn,#notes,#quest,#hudp,#radar,#compass,#meat').forEach((e) => e.style.display = 'none'); });
  for (const [k, c, name] of [['wind', 2, 'pose-thrust'], ['moon', 0, 'pose-sweep'], ['water', 0, 'pose-flick'], ['stone', 0, 'pose-stone']]) {
    for (const [cu, tag] of [[.18, 'a'], [.46, 'b']]) {
      await G(([k, c, cu]) => { const g = __G, P = g.P, X = g.X, DT = 1 / 60; X.setStance(k); g.tp(30, 420); Object.assign(P, { st: 'attack', t: 0, combo: c, hitDone: false, queued: false, yaw: 0, atkT: X.STANCES[k].T }); P.rag.ang = 0;
        while (P.t / P.atkT < cu) { g.GT.time += DT; g.step(DT); } P.x = 30; P.z = 420; P.yaw = 0;
        g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI + 1.1; g.CAM.dist = 3.6; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; }, [k, c, cu]);
      await shot(name + '-' + tag, { wait: 500 }); } }
};
module.exports.pauseAtStart = true;
