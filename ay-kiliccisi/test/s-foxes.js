// node test/harness.js test/s-foxes.js  -> submitted fox GLB in the world: skinned, own clips, speed-matched paws, flees from Kael
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const info = await G(() => {
    const g = __G, F = g.FOXES, bad = F.filter((f) => ![f.x, f.y, f.z, f.yaw].every(isFinite));
    const f = F[0]; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < f.P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], f.P[i + k]); hi[k] = Math.max(hi[k], f.P[i + k]); }
    const head = g.FOX.names.findIndex((n) => n.indexOf('Head') >= 0), hz = f.G[head * 16 + 14];
    return { n: F.length, bad: bad.length, nat: g.FOXA.nat, size: hi.map((v, k) => +(v - lo[k]).toFixed(2)), headZ: +hz.toFixed(1),
      ground: F.map((q) => +(q.y - g.hAt(q.x, q.z)).toFixed(3)), water: F.filter((q) => g.depthAt(q.x, q.z) > .01).length };
  });
  log('9 tilki doğdu, hiçbirinde NaN yok', info.n === 9 && info.bad === 0, info.n);
  log('hepsi karada ve zeminde', info.water === 0 && info.ground.every((v) => Math.abs(v) < .02), info.ground.join(' '));
  log('boyut gerçekçi (boy 0,4–0,7 m, uzunluk 0,8–1,4 m)', info.size[1] > .4 && info.size[1] < .7 && info.size[2] > .8 && info.size[2] < 1.4, info.size.join(' × '));
  log('baş +Z yönünde (model ileri bakıyor)', info.headZ > 10, info.headZ);
  log('klip adım hızları ölçüldü (yürüme 0,3–2, koşu 0,6–10 m/s)', info.nat.walk > .3 && info.nat.walk < 2 && info.nat.run > .6 && info.nat.run < 10, JSON.stringify(info.nat));

  // planted-paw slide per metre travelled, fox moving straight on its own heading at speed v, with or without rate matching
  const slide = (v, match) => G(([v, match]) => {
    const g = __G, f = g.FOXES[0], D = g.FOX, sc = g.FOXA.sc, dt = 1 / 60; const P = g.P;
    const saveP = [P.x, P.z]; P.x = f.x + 400; P.z = f.z + 400; // Kael far away
    Object.assign(f, { st: 'test', v, pitch: 0, t: 0, fade: 1, prev: null });
    const clip = v > 2.2 ? 'run' : 'walk'; f.clip = clip; f.ct = 0; f.rate = match ? v / g.FOXA.nat[clip] : 1;
    const feet = D.feet, prev = feet.map(() => null), lo = feet.map(() => 1e9); let slideSum = 0, dist = 0;
    const world = (b) => { const M = (() => { const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw); return [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, f.x, f.y, f.z, 1]; })();
      const p = [f.G[b * 16 + 12] * sc, f.G[b * 16 + 13] * sc, f.G[b * 16 + 14] * sc]; return [M[0] * p[0] + M[8] * p[2] + M[12], p[1] + M[13], M[2] * p[0] + M[10] * p[2] + M[14]]; };
    // pass 1: lowest paw height in the clip
    for (let i = 0; i < 120; i++) { g.foxSample(f, dt); feet.forEach((b, k) => { lo[k] = Math.min(lo[k], f.G[b * 16 + 13] * sc); }); }
    for (let i = 0; i < 240; i++) {
      f.x += Math.sin(f.yaw) * v * dt; f.z += Math.cos(f.yaw) * v * dt; dist += v * dt; g.foxSample(f, dt);
      feet.forEach((b, k) => { const w = world(b), planted = f.G[b * 16 + 13] * sc < lo[k] + .012;
        if (planted && prev[k]) slideSum += Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); prev[k] = planted ? w : null; });
    }
    f.st = 'idle'; f.t = 0; f.dur = 1; P.x = saveP[0]; P.z = saveP[1];
    return +(slideSum / feet.length / dist).toFixed(3);
  }, [v, match]);
  const wOff = await slide(.45, 0), wOn = await slide(.45, 1), rOff = await slide(4.6, 0), rOn = await slide(4.6, 1);
  log('yavaş yürüyüş 0,45 m/s: pati kayması / metre < 0,25 ve eşlemesizden az (eşlemesiz ' + wOff + '; klibin kendi kayması ~0,18)', wOn < .25 && wOn < wOff, wOn);
  log('koşu 4,6 m/s: basan pati kayması / metre < 0,12 (eşlemesiz ' + rOff + ')', rOn < .12 && rOn < rOff, rOn);

  // reaction: walking Kael 8 m away -> flee and gain distance; crouched at 8 m -> stays calm
  const react = (crouch) => G(([crouch]) => {
    const g = __G, P = g.P, f = g.FOXES[1], save = [P.x, P.z, P.crouch, P.spd];
    Object.assign(f, { st: 'idle', t: 0, dur: 99, v: 0, scared: 0 }); P.x = f.x + 8; P.z = f.z; P.crouch = crouch; P.spd = 1.2;
    const d0 = Math.hypot(f.x - P.x, f.z - P.z); let st = null;
    for (let i = 0; i < 180; i++) { g.updateFoxes(1 / 60); if (i === 5) st = f.st; }
    const d1 = Math.hypot(f.x - P.x, f.z - P.z), out = { st, d0: +d0.toFixed(1), d1: +d1.toFixed(1), clip: f.clip, v: +f.v.toFixed(2) };
    P.x = save[0]; P.z = save[1]; P.crouch = save[2]; P.spd = save[3]; f.st = 'idle'; f.t = 0; f.dur = 2; return out;
  }, [crouch]);
  const rw = await react(false), rc = await react(true);
  log('yürüyen Kael 8 m: tilki kaçar, koşu klibi, mesafe açılır', rw.st === 'flee' && rw.clip === 'run' && rw.d1 > rw.d0 + 7, JSON.stringify(rw));
  log('çömelen Kael 8 m: tilki sakin kalır', rc.st === 'idle', JSON.stringify(rc));

  // slope: nose up when walking uphill
  const pitch = await G(() => {
    const g = __G, f = g.FOXES[2]; let best = null;
    for (let r = 5; r < 900 && !best; r += 6) for (let a = 0; a < 6.28; a += .2) { const x = f.x + Math.cos(a) * r, z = f.z + Math.sin(a) * r, e = .6;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      if (s > .25 && s < .6 && g.depthAt(x, z) <= 0) { best = { x, z, up: Math.atan2(hx, hz), s }; break; } }
    if (!best) return null; const P = g.P, save = [P.x, P.z]; P.x = best.x + 120; P.z = best.z + 120;
    Object.assign(f, { x: best.x, z: best.z, yaw: best.up, st: 'idle', t: 0, dur: 99, v: 0, pitch: 0 });
    for (let i = 0; i < 60; i++) g.updateFoxes(1 / 60); const p = f.pitch; P.x = save[0]; P.z = save[1]; f.dur = 2;
    return { p: +p.toFixed(2), s: +best.s.toFixed(2) };
  });
  log('yokuş yukarı bakan tilkinin burnu kalkık', pitch && pitch.p < -.15, JSON.stringify(pitch));

  // cost: update + draw of all foxes near the camera
  const cost = await G(() => { const g = __G, F = g.FOXES, t0 = performance.now(); for (let i = 0; i < 30; i++) for (const f of F) { g.foxSample(f, 1 / 60); g.foxSkin(f); } return +((performance.now() - t0) / 30 / F.length).toFixed(3); });
  log('tilki başına çizim hazırlığı < 0,6 ms', cost < .6, cost + ' ms');

  // look: put Kael next to a walking fox and take a shot
  await G(() => { const g = __G, f = g.FOXES[0], P = g.P; P.x = f.x - Math.sin(f.yaw) * 3.2 + 1.2; P.z = f.z - Math.cos(f.yaw) * 3.2; P.crouch = true; g.CAM.tx = P.x; g.CAM.tz = P.z;
    Object.assign(f, { st: 'wander', tx: f.x + Math.sin(f.yaw) * 30, tz: f.z + Math.cos(f.yaw) * 30, t: 0 }); });
  await page.waitForTimeout(1500);
  await shot('fox-walk');
  await G(() => { const g = __G, f = g.FOXES[0], P = g.P; window.__gn = g.foxGrass(0);
    Object.assign(f, { st: 'idle', t: 0, dur: 99, v: 0 }); P.x = f.x + Math.cos(f.yaw) * 3; P.z = f.z - Math.sin(f.yaw) * 3; P.crouch = true; g.CAM.tx = P.x; g.CAM.tz = P.z; });
  await page.waitForTimeout(1200); await shot('fox-side-nograss');
  await G(() => { const f = __G.FOXES[0]; Object.assign(f, { st: 'flee', t: 0 }); __G.P.crouch = false; });
  await page.waitForTimeout(250); await shot('fox-run-nograss');
  await G(() => { __G.foxGrass(window.__gn); });
};
