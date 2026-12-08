// node test/harness.js test/s-foxfloor.js  -> fox paw contact floor (run 63): the submitted gallop clip no longer pushes
// paws into the ground; stand and walk poses are unchanged. FFIK.floor=0 = old behaviour.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const find = (lo, hi) => G(([lo, hi]) => {
    const g = __G, sl = (x, z, e) => { const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); return [Math.hypot(hx, hz), Math.atan2(hx, hz)]; };
    for (let r = 20; r < 1900; r += 7) for (let a = 0; a < 6.28; a += 7 / r) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const [s, up] = sl(x, z, .5); let ok = s >= lo && s < hi;
      for (let d = -10; d <= 10 && ok; d += 2) for (const o of [[d, 0], [0, d]]) { const [s2] = sl(x + o[0], z + o[1], .5); if (s2 < lo - .03 || s2 >= hi + .03) ok = false; if (g.waterAt(x + o[0], z + o[1]) > g.hAt(x + o[0], z + o[1]) - .5) ok = false; }
      if (ok) return { x, z, s, up };
    }
    return null;
  }, [lo, hi]);
  const flat = await find(0, .01), slope = await find(.25, .4);
  log('düz ve eğimli parkur bulundu', !!flat && !!slope, slope && slope.s.toFixed(2));
  if (!flat) return;
  const fl = await G(() => [0, 1, 2, 3].map((i) => +__G.foxFloor(i).toFixed(4)));
  log('pati temas yükseklikleri ölçüldü (arka ≈ 0–1 cm, ön ≈ 3–5 cm: ön ayak kemiği tabanın üstünde)', fl[0] >= -.005 && fl[0] < .012 && fl[1] >= -.005 && fl[1] < .012 && fl[2] > .03 && fl[2] < .05 && fl[3] > .03 && fl[3] < .05, JSON.stringify(fl));

  // drive fox 0 at speed v (yaw rate w) with the terrain fit + stride lock; per paw: lowest height above its own ground
  // relative to its contact floor, worst leg reach, planted-paw slide per metre
  const run = (sp, v, w, floor, yaw0 = 0, secs = 4) => G(([sp, v, w, floor, yaw0, secs]) => {
    const g = __G, f = g.FOXES[0], sc = g.FOXA.sc, dt = 1 / 60, Ls = g.foxLimbs(); g.FFIK.floor = floor;
    const sx = g.P.x, sz = g.P.z; g.P.x = sp.x + 300; g.P.z = sp.z + 300;
    const clip = v > 2.2 ? 'run' : v > .12 ? 'walk' : 'survey';
    Object.assign(f, { st: 'test', v, x: sp.x - Math.sin(yaw0) * v * secs / 2, z: sp.z - Math.cos(yaw0) * v * secs / 2, yaw: yaw0, pitch: 0, dip: 0, clip, ct: 0, prev: null, fade: 1,
      rate: clip === 'survey' ? 1 : v / g.FOXA.nat[clip], prate: 0, gp: undefined, lk: null, lx: undefined, lyaw: undefined });
    f.y = g.hAt(f.x, f.z);
    const wpos = (l) => { const M = g.foxM(f), p = [f.G[l.end * 16 + 12] * sc, f.G[l.end * 16 + 13] * sc, f.G[l.end * 16 + 14] * sc];
      return [0, 1, 2].map((k) => M[k] * p[0] + M[4 + k] * p[1] + M[8 + k] * p[2] + M[12 + k]); };
    const prev = Ls.map(() => null), low = Ls.map(() => 1e9); let slide = 0, dist = 0, reach = 0, nan = false;
    for (let i = 0; i < secs * 60; i++) {
      f.yaw += w * dt; const nx = f.x + Math.sin(f.yaw) * v * dt, nz = f.z + Math.cos(f.yaw) * v * dt; dist += Math.hypot(nx - f.x, nz - f.z); f.x = nx; f.z = nz; f.y = g.hAt(f.x, f.z);
      g.foxSample(f, dt, 1);
      for (const l of Ls) { const p = (b) => [f.G[b * 16 + 12], f.G[b * 16 + 13], f.G[b * 16 + 14]], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        const H = p(l.h), K = p(l.k), A = p(l.e); reach = Math.max(reach, d(A, H) / (d(K, H) + d(A, K))); }
      Ls.forEach((l, k) => { const q = wpos(l); if (q.some((c) => !isFinite(c))) nan = true; if (i > 30) low[k] = Math.min(low[k], q[1] - g.hAt(q[0], q[2]) - g.foxFloor(k));
        const st = g.foxStance(f, k) && !(f.lk && f.lk[k].off && f.lk[k].re); if (i > 30 && st && prev[k]) slide += Math.hypot(q[0] - prev[k][0], q[2] - prev[k][2]); prev[k] = st ? q : null; });
    }
    g.P.x = sx; g.P.z = sz; f.st = 'idle'; f.t = 0; f.dur = 1; g.FFIK.floor = 1;
    return { low: low.map((x) => +x.toFixed(4)), min: +Math.min(...low).toFixed(4), reach: +reach.toFixed(3), perM: dist > .05 ? +(slide / Ls.length / dist).toFixed(4) : 0, nan };
  }, [sp, v, w, floor, yaw0, secs]);

  const gOff = await run(flat, 4.6, 0, 0), gOn = await run(flat, 4.6, 0, 1);
  log('dörtnal 4,6 m/s düz zemin: eskiden patiler zemine > 1,5 cm gömülüyordu', gOff.min < -.015, JSON.stringify(gOff.low));
  log('dörtnal 4,6 m/s düz zemin: hiçbir pati temas yüksekliğinin 3 mm altına inmiyor', gOn.min > -.003 && !gOn.nan, `${gOff.min} → ${gOn.min} · ${JSON.stringify(gOn.low)}`);
  log('dörtnal: bacak klipten fazla gerilmiyor, basan pati kayması artmıyor', gOn.reach <= Math.max(gOff.reach, .99) + .005 && gOn.perM <= gOff.perM + .005, `uzanma ${gOff.reach} → ${gOn.reach} · kayma/m ${gOff.perM} → ${gOn.perM}`);
  const hOff = await run(flat, 2.6, .8, 0), hOn = await run(flat, 2.6, .8, 1);
  log('yavaş dörtnal 2,6 m/s dönerek: pati gömülmüyor', hOn.min > -.003 && !hOn.nan, `${hOff.min} → ${hOn.min}`);
  if (slope) for (const [name, off] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI], ['yan eğim', Math.PI / 2]]) {
    const a = await run(slope, 4.6, 0, 0, slope.up + off), b = await run(slope, 4.6, 0, 1, slope.up + off);
    log(`eğimde (${slope.s.toFixed(2)}) ${name} dörtnal: pati 3 mm'den fazla gömülmüyor, bacak gerilmiyor`, b.min > Math.min(a.min, 0) && b.min > -.003 && b.reach <= Math.max(a.reach, .99) + .005 && !b.nan,
      `en alçak ${a.min} → ${b.min} · uzanma ${a.reach} → ${b.reach}`);
  }
  // walk and stand: the floor never lifts a paw (identical paw heights with the floor on and off)
  for (const [name, v] of [['yürüyüş 0,95 m/s', .95], ['bekleme', 0]]) {
    const a = await run(flat, v, 0, 0, 0, 2), b = await run(flat, v, 0, 1, 0, 2);
    const dmax = Math.max(...a.low.map((x, i) => Math.abs(x - b.low[i])));
    log(`${name}: zemin sınırı pozu değiştirmiyor (< 1 mm)`, dmax < .001 && Math.abs(a.perM - b.perM) < .001, `fark ${dmax.toFixed(4)} m · ${JSON.stringify(b.low)}`);
  }
  // live: fleeing fox drawn near the camera, no NaN
  const live = await G((sp) => { const g = __G, f = g.FOXES[0]; Object.assign(f, { x: sp.x, z: sp.z, st: 'flee', t: 0, gp: undefined, v: 4.6 });
    g.P.x = sp.x + 6; g.P.z = sp.z + 6; g.CAM.tx = sp.x; g.CAM.tz = sp.z; let ok = true;
    for (let i = 0; i < 120; i++) { g.updateFoxes(1 / 60); g.CAM.tx = f.x; g.CAM.tz = f.z; g.drawFoxes(); if (!Array.from(f.o.M).every(isFinite)) ok = false; }
    return { ok, clip: f.clip }; }, flat);
  log('canlı kaçış: NaN yok, dörtnal klibi', live.ok && live.clip === 'run', JSON.stringify(live));
};
