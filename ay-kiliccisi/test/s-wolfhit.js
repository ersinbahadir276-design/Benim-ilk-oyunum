// node test/harness.js test/s-wolfhit.js  -> wolves react to the direction of a hit: body/head go along the push,
// standing paws stay planted, the real hit path starts the spring, HITR.on=0 leaves the wolf untouched
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 600; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 1;
    if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0 && Math.hypot(x, z) > 30) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // pose the wolf, kick it with push (dx,dz) in its local frame, step n frames; returns head/body/paw displacement
  const run = (yaw, lx, lz, n, opts = {}) => G(([x, z, yaw, lx, lz, n, opts]) => {
    const g = __G, w = g.wolves[0], P = { x: x + 4, z: z + 4 };
    Object.assign(w, { x, z, y: g.hAt(x, z), yaw, st: 'idle', spd: 0, air: 0, dead: 0, roll: 0, crouch: 0, pitch: 0, hyaw: 0, hpit: 0, jaw: 0, tail: 0, gp: undefined, gd: undefined, tame: false, hr: null, pl: null });
    const draw = () => { for (let f = 0; f < 3; f++) g.drawWolves(P, 1); const s = g.wslots.find((q) => q.w === w);
      return { head: [s.head.M[12], s.head.M[13], s.head.M[14]], body: [s.body.M[12], s.body.M[13], s.body.M[14]], paws: s.legs.map((l) => g.mpt(l[1].M, [0, -g.W_LO - .025, 0])) }; };
    const a = draw(); if (opts.off) g.HITR.on = 0;
    const dx = lx * Math.cos(yaw) + lz * Math.sin(yaw), dz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);
    if (opts.real) { const hp = w.hp; g.wolfHurt(w, 20, dx, dz, g.P); w.hp = hp; w.st = 'idle'; w.kx = w.kz = 0; } else g.hitKick(w, dx, dz, 1);
    let peak = 0, b = null, nan = false;
    for (let i = 0; i < n; i++) { g.hitStep(w, 1 / 60); const c = draw(); const m = (c.head[0] - a.head[0]) * dx + (c.head[2] - a.head[2]) * dz; if (m > peak) { peak = m; b = c; } if (c.head.concat(...c.paws).some((v) => !isFinite(v))) nan = true; }
    const last = draw(); if (!b) b = last;
    const hx = b.head[0] - a.head[0], hz = b.head[2] - a.head[2];
    const slide = Math.max(...b.paws.map((p, i) => Math.hypot(p[0] - a.paws[i][0], p[2] - a.paws[i][2])));
    const lift = Math.max(...b.paws.map((p) => Math.abs(p[1] - g.hAt(p[0], p[2]) - (a.paws[0][1] - g.hAt(a.paws[0][0], a.paws[0][2])))));
    const settle = Math.hypot(last.head[0] - a.head[0], last.head[2] - a.head[2]);
    const r = { along: +(hx * dx + hz * dz).toFixed(3), side: +Math.abs(hx * dz - hz * dx).toFixed(3), slide: +slide.toFixed(3), lift: +lift.toFixed(3), settle: +settle.toFixed(4), nan, hr: !!w.hr, vel: w.hr ? Math.hypot(w.hr.vf, w.hr.vs) : 0 };
    g.HITR.on = 1; w.hr = null; return r;
  }, [flat.x, flat.z, yaw, lx, lz, n, opts]);
  const res = [];
  for (const yaw of [0, 1.1]) for (const [lx, lz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) res.push(await run(yaw, lx, lz, 12));
  const minAlong = Math.min(...res.map((x) => x.along)), worstSide = Math.max(...res.map((x) => x.side / Math.max(x.along, 1e-3)));
  log('kurt: 4 yönden vuruşta baş itme yönünde gider (≥ 8 cm)', minAlong > .08 && !res.some((x) => x.nan), res.map((x) => x.along).join(','));
  log('kurt: yön sapması küçük (yan / ileri < 0,6)', worstSide < .6, worstSide.toFixed(2));
  const slide = Math.max(...res.map((x) => x.slide)), lift = Math.max(...res.map((x) => x.lift));
  log('kurt: duran patiler yerinde kalır (kayma < 3 cm)', slide < .03, slide);
  log('kurt: patiler zeminde (±3 cm)', lift < .03, lift);
  const long = await run(0, 1, 0, 90);
  log('kurt: tepki 1,5 sn içinde durulur', long.settle < .005, long.settle);
  const real = await run(0.4, 0, -1, 1, { real: true });
  log('gerçek vuruş (wolfHurt) yayı başlatır', real.hr && real.along > 0, `${real.along} m, ${real.vel.toFixed(2)}`);
  const off = await run(0, 1, 0, 8, { off: true });
  log('HITR.on=0: kurt yerinden oynamaz', Math.abs(off.along) < 1e-4 && off.slide < 1e-4, off.along);
  // cost: 9 slots drawn with an active reaction
  const cost = await G(() => { const g = __G, L = g.wolves.slice(0, 9), P = { x: L[0].x, z: L[0].z };
    for (const w of L) { w.x = P.x + Math.random() * 6; w.z = P.z + Math.random() * 6; w.y = g.hAt(w.x, w.z); w.hr = null; }
    const time = (on) => { for (const w of L) { w.hr = null; if (on) g.hitKick(w, 1, 0, 1); } const t0 = performance.now(); for (let k = 0; k < 40; k++) { for (const w of L) g.hitStep(w, 1 / 60); g.drawWolves(P, k / 40); } return (performance.now() - t0) / 40; };
    time(0); const a = time(0), b = time(1); for (const w of L) w.hr = null; return { a: +a.toFixed(3), b: +b.toFixed(3) }; });
  log('9 kurtta ek maliyet < 0,15 ms/kare', cost.b - cost.a < .15, `${cost.a} → ${cost.b} ms`);
};
module.exports.pauseAtStart = true;
