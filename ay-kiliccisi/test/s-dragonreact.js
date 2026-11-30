// node test/harness.js test/s-dragonreact.js  -> the dragon recoils along the push of a hit (DREACT, 49-dragon.js):
// neck/head thrown toward the push, tail counter-swings and lifts, wings flare; legs and the terrain fit untouched.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 20; r < 1900; r += 9) for (let a = 0; a < 6.28; a += 9 / r) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 5;
    if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
    if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .01 && g.waterAt(x, z) < g.hAt(x, z) - .5) return { x, z }; } return null; });
  log('düz kuru zemin bulundu', !!flat);
  if (!flat) return;
  // hit from direction ang (0 = attacker in front); frozen 'stand' clip, 60 fps; track head, tail tip, wing tips, limb ends
  const hit = (ang, opts) => G(([sp, ang, opts]) => {
    const g = __G, d = g.DRAGON, D = g.DRG, yaw = .6; g.DREACT.on = opts.off ? 0 : 1;
    Object.assign(d, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw, dead: 0, st: opts.st || 'approach', t: 0, clip: 'stand', ct: 0, prev: null, fade: 1, speed: 0, hp: 99999, hr: null, gp: undefined, gr: undefined, gs: undefined });
    g.P.x = sp.x + 15; g.P.z = sp.z + 15;
    const R = g.dReactBones(), frame = (dt) => { g.dSample(d, 0); d.M = g.dFit(d, dt); g.dReact(d, dt); g.dSkinMats(d); };
    const wingTip = (i) => { const ids = R.wingSub[i], B = g.dBone(d, R.wings[i]); let best = B, bd = 0; for (const j of ids) { const q = g.dBone(d, j), l = Math.hypot(q[0] - B[0], q[1] - B[1], q[2] - B[2]); if (l > bd) { bd = l; best = q } } return best; };
    const snap = () => ({ h: g.dBone(d, D.headBone), t: g.dBone(d, R.tip), w: [0, 1].map(wingTip), L: g.dLimbs().map((L) => g.dBone(d, L.e)), pel: g.dBone(d, D.pelvis) });
    for (let f = 0; f < 30; f++) frame(1 / 60);
    const s0 = snap(), a = yaw + ang, dir = [-Math.sin(a), -Math.cos(a)];
    d.hurt(opts.dmg || 30, dir[0], dir[1]);
    const along = (p, q) => (p[0] - q[0]) * dir[0] + (p[2] - q[2]) * dir[1];
    let hA = -9, hUp = -9, hDn = -9, tA = 9, tUp = -9, wUp = -9, limb = 0, pel = 0, nan = false, an = 0, at = 0;
    for (let f = 0; f < 60; f++) { frame(1 / 60); const s = snap();
      if ([...s.h, ...s.t, ...s.w.flat(), ...s.L.flat()].some((v) => !isFinite(v))) nan = true;
      hA = Math.max(hA, along(s.h, s0.h)); hUp = Math.max(hUp, s.h[1] - s0.h[1]); hDn = Math.max(hDn, s0.h[1] - s.h[1]); tA = Math.min(tA, along(s.t, s0.t)); tUp = Math.max(tUp, s.t[1] - s0.t[1]);
      wUp = Math.max(wUp, Math.min(s.w[0][1] - s0.w[0][1], s.w[1][1] - s0.w[1][1]));
      s.L.forEach((p, i) => { limb = Math.max(limb, Math.hypot(p[0] - s0.L[i][0], p[1] - s0.L[i][1], p[2] - s0.L[i][2])); });
      pel = Math.max(pel, Math.hypot(s.pel[0] - s0.pel[0], s.pel[1] - s0.pel[1], s.pel[2] - s0.pel[2]));
      if (g.DREACT.last) { an = Math.max(an, g.DREACT.last.an); at = Math.max(at, g.DREACT.last.at); } }
    for (let f = 0; f < 60; f++) frame(1 / 60);
    const s2 = snap(), settle = Math.max(Math.hypot(...s2.h.map((v, i) => v - s0.h[i])), Math.hypot(...s2.t.map((v, i) => v - s0.t[i])));
    g.DREACT.on = 1; const r = (v) => +v.toFixed(3);
    return { headAlong: r(hA), headUp: r(hUp), headDown: r(hDn), tailAlong: r(tA), tailUp: r(tUp), wingUp: r(wUp), limb: r(limb), pel: r(pel), an: r(an), at: r(at), settle: r(settle), nan, hr: !!d.hr };
  }, [flat, ang, opts || {}]);
  const dirs = { 'önden': 0, 'arkadan': Math.PI, 'soldan': Math.PI / 2, 'sağdan': -Math.PI / 2 }, R = {};
  for (const [n, a] of Object.entries(dirs)) R[n] = await hit(a);
  for (const n of ['soldan', 'sağdan']) log(`${n}: baş itiş yönünde savruluyor (≥ 15 cm)`, R[n].headAlong >= .15, JSON.stringify(R[n]));
  log('önden: baş yukarı ve geri kalkıyor (≥ 15 cm yukarı, geri > 0)', R['önden'].headUp > .15 && R['önden'].headAlong > 0, JSON.stringify(R['önden']));
  log('arkadan: baş öne eğilip iniyor (≥ 10 cm aşağı)', R['arkadan'].headDown > .1 && R['arkadan'].headAlong > 0, JSON.stringify(R['arkadan']));
  for (const n of ['soldan', 'sağdan']) log(`${n}: kuyruk ucu ters yöne savruluyor (≥ 20 cm)`, R[n].tailAlong < -.2, R[n].tailAlong);
  log('her yönde kuyruk kalkıyor (≥ 10 cm), en çok 80 cm; kanatlar açılıyor (5–80 cm)', Object.values(R).every((r) => r.tailUp > .1 && r.tailUp < .8 && r.wingUp > .05 && r.wingUp < .8), Object.values(R).map((r) => r.tailUp + '/' + r.wingUp));
  log('bacaklar, kollar ve leğen kemiği yerinden oynamıyor (< 5 mm)', Object.values(R).every((r) => r.limb < .005 && r.pel < .005), Object.values(R).map((r) => r.limb + '/' + r.pel));
  log('abartı yok: boyun ≤ 0,34 rad, kuyruk ≤ 0,42 rad', Object.values(R).every((r) => r.an <= .341 && r.at <= .421 && r.an > .12), Object.values(R).map((r) => r.an + '/' + r.at));
  log('NaN yok; 1 sn sonra yerine oturuyor (< 2 cm), yay sönüyor', Object.values(R).every((r) => !r.nan && r.settle < .02), Object.values(R).map((r) => r.settle + (r.hr ? ' (yay sürüyor)' : '')));
  const big = await hit(Math.PI / 2, { dmg: 90 }), small = await hit(Math.PI / 2, { dmg: 5 });
  log('ağır vuruş hafif vuruştan büyük sarsıyor', big.headAlong > small.headAlong * 1.3, `${small.headAlong} → ${big.headAlong}`);
  const old = await hit(Math.PI / 2, { off: 1 });
  log('eski davranış (DREACT.on=0): vuruşta hiçbir şey kıpırdamıyordu', old.headAlong < .005 && old.tailUp < .005, JSON.stringify(old));
  // screenshot: side hit near the neck peak
  await G((sp) => { const g = __G, d = g.DRAGON; Object.assign(d, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: .6, dead: 0, st: 'approach', clip: 'stand', ct: 0, prev: null, fade: 1, speed: 0, hp: 99999, hr: null });
    g.tp(sp.x + 9, sp.z - 6); const a = d.yaw + Math.PI / 2; d.hurt(40, -Math.sin(a), -Math.cos(a));
    for (let f = 0; f < 9; f++) { g.dSample(d, 0); d.M = g.dFit(d, 1 / 60); g.dReact(d, 1 / 60); g.dSkinMats(d); } d.flash = 0;
    g.__lockCam = 1; g.CAM.yaw = d.yaw + Math.PI; g.CAM.dist = 16; g.CAM.pitch = .25; g.CAM.tx = d.x; g.CAM.tz = d.z; g.CAM.ty = d.y + 2; }, flat);
  await shot('dragonreact-side', { wait: 80 });
};
module.exports.pauseAtStart = true;
