// node test/harness.js test/s-herolod.js  -> hero LOD: mesh budget, skin weights, switching (distance + quality tier, hysteresis),
// pose match between the two meshes, skinning cost, screenshots (test/out/herolod-*.jpg)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const info = await G(() => {
    const g = __G, F = g.MODEL.hero, L = g.MODEL.heroLod; if (!L) return null; const nb = g.PLD().bones.length;
    let badJ = 0, badW = 0; for (let v = 0; v < L.nv; v++) { let s = 0; for (let k = 0; k < 4; k++) { s += L.K[v * 4 + k]; if (L.K[v * 4 + k] > 0 && L.J[v * 4 + k] >= nb) badJ++; } if (Math.abs(s - 1) > .02) badW++; }
    return { full: F.I.length / 3, lod: L.I.length / 3, nvF: F.nv, nvL: L.nv, badJ, badW };
  });
  log('LOD modeli yüklendi', !!info, JSON.stringify(info));
  if (!info) return;
  log('LOD üçgen bütçesi ≤ 8000 ve tam modelin %45\'inden az', info.lod <= 8000 && info.lod < info.full * .45, info.lod + ' / ' + info.full);
  log('LOD kemik indeksleri geçerli, ağırlık toplamı 1', info.badJ === 0 && info.badW === 0, 'badJ ' + info.badJ + ', badW ' + info.badW);
  // switching: render a frame at a given camera distance / quality tier and read which mesh is drawn and skinned
  const state = (dist, ql, force) => G(([dist, ql, force]) => {
    const g = __G; g.GT.paused = true; window.__noAutoQ = 1; g.QUAL.QL = ql; g.HLOD.force = force ?? -1; g.CAM.dist = dist; g.render(1 / 60);
    return { on: g.HLOD.on, d: +g.HLOD.d.toFixed(1), fullVis: g.HERO.armor.vis, lodVis: g.HERO.lod.vis, fullSkin: !g.HERO.skin.off, lodSkin: !g.HERO.lodSkin.off };
  }, [dist, ql, force]);
  await G(() => { const g = __G; g.GT.paused = true; g.tp(6, 72); g.P.yaw = Math.PI; g.CAM.yaw = Math.PI; for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } });
  const s0 = await state(4.8, 0); log('yakında tam model çizilir, LOD gizli ve deri hesaplanmaz', !s0.on && s0.fullVis && !s0.lodVis && s0.fullSkin && !s0.lodSkin, JSON.stringify(s0));
  const s1 = await state(20, 0); log('uzakta (20 m) LOD çizilir, tam model gizli ve deri hesaplanmaz', s1.on && !s1.fullVis && s1.lodVis && !s1.fullSkin && s1.lodSkin, JSON.stringify(s1));
  const s2 = await state(13, 0); log('histerezis: 13 m\'de LOD kalır', s2.on === 1, 'd ' + s2.d);
  const s3 = await state(10, 0); log('10 m\'de tam modele döner', s3.on === 0 && s3.fullVis, 'd ' + s3.d);
  const s4 = await state(4.8, 2); log('düşük kalite (QL 2) yakında bile LOD kullanır', s4.on === 1 && s4.lodVis, JSON.stringify(s4));
  const s5 = await state(4.8, 1); log('QL 1 yakında tam model', s5.on === 0, JSON.stringify(s5));
  // pose match: the same pose skinned with each mesh; every LOD vertex should lie near the full surface (bones + weights agree)
  const match = await G(() => {
    const g = __G; g.QUAL.QL = 0; g.CAM.dist = 4.8; g.P.st = 'move'; g.IN.mx = 0; g.IN.mz = 1; g.GT.paused = true;
    for (let i = 0; i < 37; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.IN.mz = 0;
    g.HLOD.force = 0; g.render(1 / 60); const F = Float32Array.from(g.HERO.skin.P);
    g.HLOD.force = 1; g.render(1 / 60); const L = Float32Array.from(g.HERO.lodSkin.P); g.HLOD.force = -1;
    // grid hash of the full mesh vertices
    const c = .03, H = new Map(), key = (x, y, z) => Math.floor(x / c) + ',' + Math.floor(y / c) + ',' + Math.floor(z / c);
    for (let i = 0; i < F.length; i += 3) { const k = key(F[i], F[i + 1], F[i + 2]); let a = H.get(k); if (!a) H.set(k, a = []); a.push(i); }
    const ds = []; let nan = 0;
    for (let i = 0; i < L.length; i += 3) { const x = L[i], y = L[i + 1], z = L[i + 2]; if (!isFinite(x + y + z)) { nan++; continue; } let b = 1e9;
      const cx = Math.floor(x / c), cy = Math.floor(y / c), cz = Math.floor(z / c);
      for (let r = 1; r <= 4 && b > (r - 1) * c; r++) { for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) for (let f = -r; f <= r; f++) { const q = H.get((cx + a) + ',' + (cy + e) + ',' + (cz + f)); if (q) for (const j of q) { const d = Math.hypot(F[j] - x, F[j + 1] - y, F[j + 2] - z); if (d < b) b = d; } } }
      ds.push(b); }
    ds.sort((a, b) => a - b); const mean = ds.reduce((s, v) => s + v, 0) / ds.length;
    return { mean: +(mean * 100).toFixed(2), p99: +(ds[Math.floor(ds.length * .99)] * 100).toFixed(2), max: +(ds[ds.length - 1] * 100).toFixed(2), nan };
  });
  log('aynı pozda LOD yüzeyi tam modelin üstünde (ort. < 1 cm, %99 < 3 cm)', match.nan === 0 && match.mean < 1 && match.p99 < 3, 'cm: ' + JSON.stringify(match));
  // skinning cost (CPU): render time with the full mesh vs the LOD
  const cost = await G(() => {
    const g = __G, t = (f) => { g.HLOD.force = f; g.render(1 / 60); const t0 = performance.now(); for (let i = 0; i < 30; i++) g.render(1 / 60); return (performance.now() - t0) / 30; };
    const a = t(0), b = t(1), a2 = t(0), b2 = t(1); g.HLOD.force = -1; return { full: +((a + a2) / 2).toFixed(2), lod: +((b + b2) / 2).toFixed(2) };
  });
  log('LOD ile kare hazırlığı daha ucuz', cost.lod < cost.full, 'ms/kare ' + JSON.stringify(cost));
  // screenshots: close-up full vs LOD (same pose), and a far view
  await G(() => { const g = __G; g.CAM.dist = 3; g.CAM.pitch = .15; g.HLOD.force = 0; g.render(1 / 60); });
  await shot('herolod-near-full', { wait: 50 });
  await G(() => { const g = __G; g.HLOD.force = 1; g.render(1 / 60); });
  await shot('herolod-near-lod', { wait: 50 });
  await G(() => { const g = __G; g.CAM.dist = 16; g.CAM.pitch = .24; g.HLOD.force = -1; g.render(1 / 60); });
  await shot('herolod-far-auto', { wait: 50 });
  await G(() => { const g = __G; g.CAM.dist = 4.8; g.HLOD.force = -1; });
};
