// node test/harness.js test/s-deerreact.js  -> deer hit reactions + limp (49f-deerreact.js): a side blow tips the deer's
// back along the blow with the hooves staying put, the neck lags, a head hit tosses the head, a body hit fires both hind
// legs back (mule kick), the flinch dies out in < 1 s; a deer that survives limps on the leg on the side it was hit
// (head nod for a front leg, hip hike for a hind leg), walks slower, heals over time; no extra hoof slide; DERX.on=0 = old.
// SHOTS=1 adds look-dev shots (deerreact-kick, deerreact-limp).
const scen = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(600);
  await G(() => {
    const g = __G, P = g.P, DE = g.DEER;
    window.__home = () => { P.x = 1300; P.z = 1300; P.crouch = false; P.spd = 0; };
    window.__flat = () => { for (let r = 0; r < 900; r += 7) for (let a = 0; a < 6.28; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) !== 'forest') continue; let ok = true; for (let k = -30; k <= 30 && ok; k += 3) for (let j = -4; j <= 4 && ok; j += 4) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .08) ok = false; if (ok) return [x, z]; } return null; };
    window.__deer = (x, z, yaw) => { const d = g.DHERDS[2].m[1]; g.deerRevive(d); Object.assign(d, { x, z, y: g.hAt(x, z), yaw, st: 'look', t: 0, dur: 999, v: 0, thr: null, pitch: 0, sink: 0, nk: 0, hp: .05, hy: 0, stamp: 0 });
      d.life = g.deerMaxHp(d); for (const m of g.DHERDS[2].m) if (m !== d) { m.x = 1500 + m.id; m.z = -1500; } return d; };
    window.__hooves = (parts) => parts.slice(8, 12).map((M) => g.mpt(M, [0, -DE.LO, 0]));
    window.__pt = (M, p) => g.mpt(M, p || [0, 0, 0]);
  });
  const spot = await G(() => { __home(); return __flat(); });
  log('test alanı (düz orman zemini)', !!spot, JSON.stringify(spot));
  if (!spot) return;

  // 1) side blow on a standing deer (pushed toward +x): sample the pose without moving the deer
  const side = await G((S) => { const g = __G, [cx, cz] = S, d = __deer(cx, cz, 0); for (let i = 0; i < 40; i++) g.deerPose(d, 0);
    const p0 = g.deerPose(d, 0), back0 = __pt(p0[0], [0, .32, 0]), root0 = __pt(p0[0]), head0 = __pt(p0[2]), hv0 = __hooves(p0);
    g.deerReact(d, [1, 0], false, 15); const dt = 1 / 60; let pk = { back: 0, root: 0, head: 0, t: 0 }, slide = 0, sink = 0, kick = 0, end = null;
    for (let i = 0; i < 90; i++) { g.deerReactTick(d, dt); const p = g.deerPose(d, 0), b = __pt(p[0], [0, .32, 0])[0] - back0[0], r = __pt(p[0])[0] - root0[0], h = __pt(p[2])[0] - head0[0], hv = __hooves(p);
      if (b > pk.back) pk = { back: b, root: r, head: h, t: (i + 1) * dt };
      for (let l = 0; l < 2; l++) { slide = Math.max(slide, Math.hypot(hv[l][0] - hv0[l][0], hv[l][2] - hv0[l][2])); sink = Math.min(sink, hv[l][1] - g.hAt(hv[l][0], hv[l][2])); }
      for (let l = 2; l < 4; l++) kick = Math.max(kick, hv[l][1] - g.hAt(hv[l][0], hv[l][2]));
      if ((i + 1) * dt > .95 && end === null) end = { back: Math.abs(b), head: Math.abs(h) }; }
    const r = (v) => +v.toFixed(3); return { back: r(pk.back), root: r(pk.root), head: r(pk.head), t: r(pk.t), slide: r(slide), sink: r(sink), kick: r(kick), end: { back: r(end.back), head: r(end.head) } }; }, spot);
  log('yandan darbe: sırt darbe yönüne 5–15 cm devrilir (0,08–0,25 sn içinde)', side.back > .05 && side.back < .15 && side.t > .08 && side.t < .25, JSON.stringify(side));
  log('baş gövdeden geri kalır (boyun gecikmesi)', side.head < side.back * .7, JSON.stringify({ head: side.head, back: side.back }));
  log('ön toynaklar yerinde kalır (kayma ≤ 3 cm, gömülme ≤ 2 cm)', side.slide <= .03 && side.sink > -.02, JSON.stringify({ slide: side.slide, sink: side.sink }));
  log('gövde vuruşu: arka bacaklar geri ve yukarı teper (≥ 8 cm)', side.kick > .08, 'kick ' + side.kick);
  log('irkilme 1 sn içinde söner (< 1 cm)', side.end.back < .01 && side.end.head < .02, JSON.stringify(side.end));

  // 2) head hit: the head is tossed up, no kick
  const head = await G((S) => { const g = __G, [cx, cz] = S, d = __deer(cx, cz, 0); for (let i = 0; i < 40; i++) g.deerPose(d, 0);
    d.life = .5 * g.deerMaxHp(d); const y0 = __pt(g.deerPose(d, 0)[2], [0, 0, .3])[1]; g.deerReact(d, [0, -1], true, 15); let up = 0, kick = 0;
    for (let i = 0; i < 40; i++) { g.deerReactTick(d, 1 / 60); const p = g.deerPose(d, 0); up = Math.max(up, __pt(p[2], [0, 0, .3])[1] - y0); const hv = __hooves(p); for (let l = 2; l < 4; l++) kick = Math.max(kick, hv[l][1] - g.hAt(hv[l][0], hv[l][2])); }
    return { up: +up.toFixed(3), kick: +kick.toFixed(3), leg: d.lame && d.lame.leg }; }, spot);
  log('başa isabet: burun yukarı savrulur (≥ 6 cm), arka tekme yok; sakat bacak ön', head.up > .06 && head.kick < .03 && (head.leg === 0 || head.leg === 1), JSON.stringify(head));

  // 3) the lame leg is on the side the blow came from; front/hind by blow direction
  const legs = await G((S) => { const g = __G, [cx, cz] = S, H = g.DEER.HIP, out = [];
    for (const [dir, want] of [[[1, 0], 'side-x front?'], [[-1, 0], ''], [[0, 1], ''], [[0, -1], '']]) { const d = __deer(cx, cz, 0); d.lame = null; g.deerReact(d, dir, false, 15); const h = H[d.lame.leg]; out.push({ dir, x: Math.sign(h[0]), front: h[2] > 0 }); }
    return out; }, spot);
  log('sakat bacak: darbenin geldiği yanda; arkadan gelen → arka bacak, önden → ön bacak',
    legs[0].x === -1 && legs[1].x === 1 && !legs[2].front && legs[3].front, JSON.stringify(legs));

  // 4) limp in a walk: a deer at 40 % health walks a straight line; compare with a healthy deer
  const walk = await G((S) => { const g = __G, [cx, cz] = S, out = {}; g.P.x = cx; g.P.z = cz + 70; g.P.crouch = true;
    for (const mode of ['ok', 'front', 'hind']) { const d = __deer(cx - 25, cz, Math.PI / 2); d.lame = null;
      if (mode !== 'ok') { d.lame = { leg: mode === 'front' ? 0 : 2 }; d.life = .4 * g.deerMaxHp(d); }
      d.st = 'walk'; d.tx = cx + 200; d.tz = cz; d.t = 0; const dt = 1 / 60, hl = d.lame ? d.lame.leg : 0, pl = hl ^ 1, G2 = g.DEER.gaits;
      let nodA = 0, nA = 0, nodB = 0, nB = 0, slide = 0, dist = 0, prev = null, sink = 0, hipA = 0, hipB = 0, x0 = d.x, v = 0, nv = 0;
      for (let i = 0; i < 480; i++) { g.GT.clock += dt; g.updateDeer(dt); const p = g.deerPose(d, g.GT.clock), hv = __hooves(p), u = d.ph / (2 * Math.PI), Gd = G2[d.gait];
        if (i < 120) { prev = hv; continue; } v += d.v; nv++;
        const st = (l) => { const q = ((u + Gd.off[l]) % 1 + 1) % 1; return q < Gd.d ? Math.sin(Math.PI * q / Gd.d) : 0; }, a = st(hl), b = st(pl);
        const hy = __pt(p[2], [0, 0, .3])[1] - d.y, side = Math.sign(g.DEER.HIP[hl][0]), hipW = __pt(p[0], [side * .11, 0, -.4])[1] - __pt(p[0], [-side * .11, 0, -.4])[1];
        if (a > .7) { nodA += hy; nA++; hipA += hipW; } if (b > .7) { nodB += hy; nB++; hipB += hipW; }
        for (let l = 0; l < 4; l++) { if (st(l) > .3) slide += Math.hypot(hv[l][0] - prev[l][0], hv[l][2] - prev[l][2]); sink = Math.min(sink, hv[l][1] - g.hAt(hv[l][0], hv[l][2])); }
        prev = hv; }
      dist = Math.abs(d.x - x0); out[mode] = { nod: +((nodA / nA - nodB / nB) * 100).toFixed(1), hike: +((hipA / nA - hipB / nB) * 100).toFixed(1), slide: +(slide / 4 / (dist || 1)).toFixed(3), sink: +sink.toFixed(3), v: +(v / nv).toFixed(2), gait: d.gait }; }
    __home(); return out; }, spot);
  log('ön bacak topallığı: sakat ayak basarken baş yukarıda (fark 4–14 cm), sağlıklıda ≤ 1 cm', walk.front.nod >= 4 && walk.front.nod <= 14 && Math.abs(walk.ok.nod) <= 1, JSON.stringify({ front: walk.front.nod, ok: walk.ok.nod }));
  log('arka bacak topallığı: sakat yandaki kalça basarken kalkar (≥ 2 cm)', walk.hind.hike >= 2 && Math.abs(walk.ok.hike) <= .5, JSON.stringify({ hind: walk.hind.hike, ok: walk.ok.hike }));
  log('topal geyik yavaş yürür ve uzak noktaya tırıs yerine adımla gider', walk.front.v <= walk.ok.v * .7 && walk.front.v > .6 && walk.front.gait === 'walk' && walk.ok.gait === 'trot', JSON.stringify({ ok: [walk.ok.v, walk.ok.gait], lame: [walk.front.v, walk.front.gait] }));
  log('topallarken toynak kayması artmaz (m/m ≤ sağlıklı + 0,02), gömülme ≤ 2 cm', ['front', 'hind'].every((k) => walk[k].slide <= walk.ok.slide + .02 && walk[k].sink > -.02), JSON.stringify(walk));

  // 5) a real hit through deerHurt (bleeding) then healing: limp fades, lame cleared at full health
  const heal = await G((S) => { const g = __G, [cx, cz] = S, d = __deer(cx, cz, 0); g.DHLOG.length = 0; d.st = 'alert';
    g.deerHurt(d, 14, 'arrow', 0, [1, 0]); const hasHr = !!d.hr, lame0 = !!d.lame; d.wound = 0; const mx = g.deerMaxHp(d); d.life = .3 * mx;
    const L0 = g.deerLm(d); for (let i = 0; i < 60 * 60; i++) g.deerReactTick(d, 1 / 60); const L1 = g.deerLm(d);
    for (let i = 0; i < 60 * 300; i++) g.deerReactTick(d, 1 / 60); return { hasHr, lame0, L0: +L0.toFixed(2), L1: +L1.toFixed(2), cleared: !d.lame, life: Math.round(d.life), mx }; }, spot);
  log('deerHurt tepki ve sakatlık kaydeder; iyileşme: 1 dk sonra daha az topal, tam canda sakatlık biter', heal.hasHr && heal.lame0 && heal.L1 < heal.L0 && heal.cleared && heal.life === heal.mx, JSON.stringify(heal));

  // 6) off switch: no offsets, same pose as before the hit
  const off = await G((S) => { const g = __G, [cx, cz] = S, d = __deer(cx, cz, 0); for (let i = 0; i < 40; i++) g.deerPose(d, 0); const a = __pt(g.deerPose(d, 0)[0], [0, .32, 0]);
    g.DERX.on = 0; g.deerReact(d, [1, 0], false, 15); for (let i = 0; i < 8; i++) g.deerReactTick(d, 1 / 60); const b = __pt(g.deerPose(d, 0)[0], [0, .32, 0]); g.DERX.on = 1;
    return { hr: !!d.hr, dx: +Math.abs(b[0] - a[0]).toFixed(4) }; }, spot);
  log('DERX.on=0: tepki yok, poz değişmez', !off.hr && off.dx < .001, JSON.stringify(off));

  const cost = await G((S) => { const g = __G, [cx, cz] = S, d = __deer(cx, cz, 0); d.lame = { leg: 0 }; d.life = .4 * g.deerMaxHp(d); d.v = 1; g.deerReact(d, [1, 0], false, 15);
    const t0 = performance.now(); for (let i = 0; i < 2000; i++) g.deerReactPose(d, i * .01, true); return +((performance.now() - t0) / 2000).toFixed(4); }, spot);
  log('maliyet: deerReactPose < 0,01 ms', cost < .01, cost + ' ms');

  if (process.env.SHOTS) {
    await G((S) => { const g = __G, P = g.P, [cx, cz] = S, d = __deer(cx, cz, 0); P.x = cx + 6; P.z = cz - 1; P.y = g.hAt(P.x, P.z); P.yaw = -Math.PI / 2; g.CAM.yaw = -Math.PI / 2 - .3;
      g.deerReact(d, [1, 0], false, 20); for (let i = 0; i < 9; i++) g.deerReactTick(d, 1 / 60); __G.__lockCam = false; }, spot);
    await page.evaluate(() => { __G.GT.paused = false; }); await page.waitForTimeout(60); await page.evaluate(() => { __G.GT.paused = true; });
    await shot('deerreact-kick');
  }
};
scen.pauseAtStart = true;
module.exports = scen;
