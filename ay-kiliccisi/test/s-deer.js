// node test/harness.js test/s-deer.js  -> red deer herds: sculpted stag/doe on 12 bones, grazing, distance-matched gaits,
// hooves on the ground (flat and slope), alert -> herd flight, calm-down, sword scare. SHOTS=1 adds look-dev shots.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const info = await G(() => {
    const g = __G, D = g.DEERS, H = g.DHERDS;
    return { herds: H.length, n: D.length, stags: H.map((h) => h.m.filter((d) => d.stag).length), bad: D.filter((d) => ![d.x, d.y, d.z, d.yaw].every(isFinite)).length,
      zone: D.filter((d) => g.zoneAt(d.x, d.z) !== 'forest').length, water: D.filter((d) => g.depthAt(d.x, d.z) > .01).length, slots: g.dslots.length, graze: +g.DEER.graze.toFixed(2) };
  });
  log('5 sürü, 15–25 geyik, her sürüde 1 erkek, NaN yok', info.herds === 5 && info.n >= 15 && info.n <= 25 && info.stags.every((k) => k === 1) && info.bad === 0, JSON.stringify(info));
  log('hepsi ormanda ve karada', info.zone === 0 && info.water === 0, info.zone + ' / ' + info.water);

  // helpers inside the page: hoof world points, muzzle tip, flat test spot
  await G(() => { const g = __G, DE = g.DEER;
    window.__hooves = (d) => { const parts = g.deerPose(d, 0); return parts.slice(8, 12).map((M) => g.mpt(M, [0, -DE.LO, 0])); };
    window.__flat = () => { for (let r = 0; r < 900; r += 7) for (let a = 0; a < 6.28; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) !== 'forest') continue; let ok = true; for (let k = -12; k <= 12 && ok; k += 3) for (let j = -3; j <= 3 && ok; j += 3) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .06) ok = false; if (ok) return [x, z]; } return null; };
    window.__far = () => { const P = g.P; P.x = 1200; P.z = 1200; };
  });

  // standing on flat ground: hooves on the ground; grazing: muzzle on the ground
  const stand = await G(() => { const g = __G, d = g.DHERDS[4].m[1], f = __flat(), sv = [g.P.x, g.P.z]; __far();
    Object.assign(d, { x: f[0], z: f[1], y: g.hAt(f[0], f[1]), v: 0, yaw: .7, pitch: 0, sink: 0, st: 'look', t: 0, dur: 99, nk: 0, hp: .05, hy: 0, stamp: 0, legs: [{}, {}, {}, {}] });
    for (let i = 0; i < 30; i++) g.deerPose(d, 0);
    const err = __hooves(d).map((p) => +(p[1] - g.hAt(p[0], p[2])).toFixed(3)), reach = Math.max(...d.legs.map((l) => l.reach));
    d.nk = g.DEER.graze; d.hp = g.DEER.gHead; d.gd = g.DEER.gDip; for (let i = 0; i < 30; i++) g.deerPose(d, 0); window.__gErr = __hooves(d).map((p) => +(p[1] - g.hAt(p[0], p[2])).toFixed(3)); const parts = g.deerPose(d, 0), tip = g.mpt(parts[2], [0, -.05, .3]), mz = +(tip[1] - g.hAt(tip[0], tip[2])).toFixed(3);
    const ht = g.mpt(parts[2], [0, .14, -.01]); g.P.x = sv[0]; g.P.z = sv[1];
    return { gErr: window.__gErr, err, reach: +reach.toFixed(3), mz, headH: +(g.mpt(g.deerPose(Object.assign(d, { nk: 0, hp: .05, gd: 0 }), 0)[2], [0, 0, 0])[1] - d.y).toFixed(2), sc: +d.sc.toFixed(2) };
  });
  log('ayakta: dört toynak da zeminde (±3 cm)', stand.err.every((e) => Math.abs(e) < .03), stand.err.join(' '));
  log('ayakta bacak açılımı ≤ %99,5', stand.reach <= .996, stand.reach);
  log('otlarken burun yerde (0–10 cm), toynaklar yine zeminde', stand.mz > -.02 && stand.mz < .1 && stand.gErr.every((e) => Math.abs(e) < .03), stand.mz + ' m; toynak ' + stand.gErr.join(' '));
  log('baş yüksekliği gerçekçi (1,3–1,8 m)', stand.headH > 1.3 && stand.headH < 1.8, stand.headH + ' m (ölçek ' + stand.sc + ')');

  // planted-hoof slide per metre travelled, straight line on flat ground, each gait at its speed
  const slide = (v) => G((v) => {
    const g = __G, DE = g.DEER, d = g.DHERDS[4].m[2], f = __flat(), dt = 1 / 60, sv = [g.P.x, g.P.z]; __far();
    const gait = v > DE.trotV * 1.35 ? 'gallop' : v > DE.walkV * 1.45 ? 'trot' : 'walk';
    Object.assign(d, { x: f[0] - 6, z: f[1], yaw: Math.PI / 2, v, pitch: 0, sink: 0, st: 'walk', gait, gPrev: null, gBlend: 1, ph: 0, nk: .3, hp: .05, hy: 0, legs: [{}, {}, {}, {}] });
    d.y = g.hAt(d.x, d.z); let prev = [null, null, null, null], sum = 0, dist = 0, maxR = 0, sink = 0, minH = 9;
    for (let i = 0; i < 150; i++) { const s = v * dt; d.x += s; d.y = g.hAt(d.x, d.z); d.ph += s * 2 * Math.PI / (DE.gaits[gait].S * d.sc); dist += s;
      const hv = __hooves(d); hv.forEach((p, k) => { const h = p[1] - g.hAt(p[0], p[2]); minH = Math.min(minH, h); const planted = h < .015;
        if (planted && prev[k] && i > 20) sum += Math.hypot(p[0] - prev[k][0], p[2] - prev[k][2]); prev[k] = planted ? p : null; });
      if (i > 20) maxR = Math.max(maxR, ...d.legs.map((l) => l.reach)); }
    g.P.x = sv[0]; g.P.z = sv[1]; d.st = 'look'; d.t = 0; d.dur = 2; d.v = 0;
    return { gait, slide: +(sum / 4 / Math.max(1e-6, dist - 21 * v * dt)).toFixed(3), reach: +maxR.toFixed(3), minH: +minH.toFixed(3) };
  }, v);
  for (const v of [1.1, 2.6, 8.5]) { const r = await slide(v);
    log(`${r.gait} ${v} m/s: basan toynak kayması < 0,06 m/m, toynak zemine gömülmüyor, bacak ≤ %99,5 açılır`, r.slide < .06 && r.minH > -.02 && r.reach <= .996, JSON.stringify(r)); }

  // slope: standing across / up a slope, hooves stay on the ground and the body pitches nose-up facing uphill
  const slope = await G(() => {
    const g = __G, d = g.DHERDS[4].m[0]; let best = null;
    for (let r = 5; r < 1200 && !best; r += 6) for (let a = 0; a < 6.28; a += .2) { const x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r, e = .8;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      if (s > .25 && s < .45 && g.depthAt(x, z) <= 0) { best = { x, z, up: Math.atan2(hx, hz), s }; break; } }
    if (!best) return null; const sv = [g.P.x, g.P.z]; __far(); const out = {};
    for (const [k, yaw] of [['up', best.up], ['down', best.up + Math.PI], ['side', best.up + Math.PI / 2]]) {
      Object.assign(d, { x: best.x, z: best.z, y: g.hAt(best.x, best.z), yaw, v: 0, st: 'look', t: 0, dur: 99, pitch: 0, sink: 0, nk: 0, hp: .05, hy: 0, legs: [{}, {}, {}, {}] });
      for (let i = 0; i < 40; i++) g.deerPose(d, 0); const err = __hooves(d).map((p) => p[1] - g.hAt(p[0], p[2]));
      out[k] = { worst: +Math.max(...err.map(Math.abs)).toFixed(3), pitch: +d.pitch.toFixed(2), reach: +Math.max(...d.legs.map((l) => l.reach)).toFixed(3) }; }
    g.P.x = sv[0]; g.P.z = sv[1]; d.dur = 2; out.s = +best.s.toFixed(2); return out;
  });
  log('yokuşta (yukarı / aşağı / yan) toynaklar zeminde (≤ 4 cm), yukarı bakınca burun kalkık',
    slope && slope.up.worst < .04 && slope.down.worst < .04 && slope.side.worst < .04 && slope.up.pitch < -.12, JSON.stringify(slope));

  // reaction: walking Kael 15 m away -> alert (faces him, tail up); walks in to 12 m -> bark, the whole herd gallops off
  const react = await G(() => {
    const g = __G, herd = g.DHERDS[0], d = herd.m[0], P = g.P, sv = [P.x, P.z, P.crouch, P.spd], dt = 1 / 60;
    for (const m of herd.m) Object.assign(m, { st: 'graze', t: 0, dur: 99, v: 0 });
    const ax = d.x - herd.cx, az = d.z - herd.cz, an = Math.hypot(ax, az) || 1; // approach from outside the herd
    P.crouch = false; P.spd = 1.2; P.x = d.x + ax / an * 15; P.z = d.z + az / an * 15;
    for (let i = 0; i < 75; i++) g.updateDeer(dt);
    const a = { st: d.st, face: +Math.abs(g.angd(Math.atan2(P.x - d.x, P.z - d.z), d.yaw)).toFixed(2), tail: +d.tail.toFixed(2), mates: herd.m.filter((m) => m.st === 'flee').length };
    P.x = d.x + ax / an * 11; P.z = d.z + az / an * 11; let t0 = null;
    for (let i = 0; i < 400; i++) { g.updateDeer(dt); if (t0 === null && d.st === 'flee') t0 = i * dt; }
    const b = { st: d.st, all: herd.m.every((m) => m.st === 'flee'), dist: +Math.min(...herd.m.map((m) => Math.hypot(m.x - P.x, m.z - P.z))).toFixed(1), gait: d.gait, v: +d.v.toFixed(1),
      spread: +Math.max(...herd.m.map((m) => Math.hypot(m.x - herd.cx, m.z - herd.cz))).toFixed(1), t0 };
    for (let i = 0; i < 900; i++) g.updateDeer(dt);
    const c = { st: herd.m.map((m) => m.st).join(','), dist: +Math.min(...herd.m.map((m) => Math.hypot(m.x - P.x, m.z - P.z))).toFixed(0) };
    P.x = sv[0]; P.z = sv[1]; P.crouch = sv[2]; P.spd = sv[3]; return { a, b, c };
  });
  log('yürüyen Kael 15 m: geyik uyanık, 1,25 sn içinde ona döner, kuyruk kalkık, sürü henüz kaçmıyor', react.a.st === 'alert' && react.a.face < .5 && react.a.tail < -.5 && react.a.mates === 0, JSON.stringify(react.a));
  log('11 m\'ye girince havlar ve bütün sürü dörtnala kaçar, 6,7 sn sonra en yakını > 40 m', react.b.all && react.b.gait === 'gallop' && react.b.v > 6 && react.b.dist > 40 && react.b.spread < 15, JSON.stringify(react.b));
  log('güvenli mesafede durup sakinleşirler', !react.c.st.includes('flee') && react.c.dist >= 65, JSON.stringify(react.c));

  // crouched at 12 m: stays calm. Alert, then Kael backs off: calms after ~4 s
  const calm = await G(() => {
    const g = __G, herd = g.DHERDS[1], d = herd.m[0], P = g.P, sv = [P.x, P.z, P.crouch, P.spd], dt = 1 / 60;
    for (const m of herd.m) Object.assign(m, { st: 'graze', t: 0, dur: 99, v: 0 });
    const ax = d.x - herd.cx, az = d.z - herd.cz, an = Math.hypot(ax, az) || 1;
    P.crouch = true; P.spd = .8; P.x = d.x + ax / an * 12; P.z = d.z + az / an * 12; for (let i = 0; i < 60; i++) g.updateDeer(dt); const crouched = d.st;
    P.crouch = false; P.spd = 1.2; P.x = d.x + ax / an * 20; P.z = d.z + az / an * 20; for (let i = 0; i < 20; i++) g.updateDeer(dt); const alerted = d.st;
    P.x = d.x + ax / an * 32; P.z = d.z + az / an * 32; let calmAt = null; for (let i = 0; i < 400; i++) { g.updateDeer(dt); if (calmAt === null && d.st !== 'alert') calmAt = +(i * dt).toFixed(2); }
    const fled = herd.m.some((m) => m.st === 'flee'); P.x = sv[0]; P.z = sv[1]; P.crouch = sv[2]; P.spd = sv[3]; return { crouched, alerted, calmAt, after: d.st, fled };
  });
  log('çömelen Kael 12 m: sürü otlamaya devam eder', calm.crouched === 'graze', calm.crouched);
  log('uyanık geyik, Kael geri çekilince ~4 sn\'de sakinleşir, kaçmaz', calm.alerted === 'alert' && calm.calmAt > 3.5 && calm.calmAt < 5 && !calm.fled, JSON.stringify(calm));

  // a sword swing next to a deer scares it (no damage, no loot)
  const swing = await G(() => { const g = __G, herd = g.DHERDS[2], d = herd.m[1], P = g.P, sv = [P.x, P.z, P.yaw];
    for (const m of herd.m) Object.assign(m, { st: 'graze', t: 0, dur: 99, v: 0 }); P.x = d.x - 1.5; P.z = d.z; P.yaw = Math.PI / 2;
    const n = g.deerSwing(2.2, 1.2); for (let i = 0; i < 40; i++) g.updateDeer(1 / 60); const r = { n, st: d.st, herd: herd.m.filter((m) => m.st === 'flee').length, of: herd.m.length };
    P.x = sv[0]; P.z = sv[1]; P.yaw = sv[2]; return r; });
  log('kılıç savurunca geyik ve sürüsü kaçar', swing.n >= 1 && swing.st === 'flee' && swing.herd === swing.of, JSON.stringify(swing));

  // cost: behaviour update for every deer + pose for 12 drawn deer
  const cost = await G(() => { const g = __G, t0 = performance.now(); for (let i = 0; i < 60; i++) { g.updateDeer(1 / 60); for (let k = 0; k < 12; k++) g.deerPose(g.DEERS[k], i / 60); }
    return +((performance.now() - t0) / 60).toFixed(3); });
  log('tüm geyiklerin güncellemesi + 12 poz < 1,2 ms / kare', cost < 1.2, cost + ' ms');

  if (process.env.SHOTS) {
    // look-dev: a grazing herd next to Kael, grass hidden so the legs show; then the herd in flight
    await G(() => { const g = __G, herd = g.DHERDS[0], P = g.P; window.__gn = g.foxGrass(0); const d = herd.m[0];
      for (const m of herd.m) Object.assign(m, { st: 'graze', t: 0, dur: 99, v: 0 }); P.x = d.x + 9; P.z = d.z + 3; P.crouch = true; window.__cam = () => { const c = g.CAM, h = g.DHERDS[0]; g.__lockCam = 1; c.tx = h.cx; c.tz = h.cz; c.ty = g.hAt(h.cx, h.cz) + .9; c.yaw = Math.atan2(h.cx - P.x, h.cz - P.z) + .5; c.dist = 9; c.pitch = .12; }; __cam(); });
    await page.waitForTimeout(1500); await shot('deer-graze');
    await G(() => { const herd = __G.DHERDS[0]; herd.m[0].st = 'alert'; herd.m[0].t = 0; for (const m of herd.m.slice(1)) Object.assign(m, { st: 'look', t: 0, dur: 99 }); });
    await G(() => __cam()); await page.waitForTimeout(900); await shot('deer-alert');
    await G(() => { const herd = __G.DHERDS[0]; __G.deerFlee(herd.m[0]); for (const m of herd.m.slice(1)) __G.deerFlee(m, .1); __G.P.crouch = false; });
    await page.waitForTimeout(500); await G(() => { const c = __G.CAM, d = __G.DHERDS[0].m[0]; c.tx = d.x; c.tz = d.z; c.ty = d.y + .9; c.yaw = d.yaw + 1.4; c.dist = 7; }); await page.waitForTimeout(150); await shot('deer-flee');
    await G(() => { __G.foxGrass(window.__gn); __G.__lockCam = 0; });
  }
};
