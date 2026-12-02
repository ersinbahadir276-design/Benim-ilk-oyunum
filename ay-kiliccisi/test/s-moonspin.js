// Moon (Ay) stance spinning heavy (MSPIN in src/32e-moonspin.js).
// Checks the new pose (blade low behind in the wind-up, level and out to the side in the spin), the pivot foot staying on
// its spot while Kael turns over it, and hits that follow the blade (each foe on the frame the blade reaches it) instead of
// every foe on the same frame. MSPIN.on=0 must still give the old behaviour; other stances' heavy is unchanged.
// node test/harness.js test/s-moonspin.js
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(500);
  const R = await G(() => {
    const g = __G, P = g.P, X = g.X, out = {}; g.GT.paused = true;
    const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } };
    const prep = (on, st) => { g.MSPIN.on = on; g.tp(6, 60); P.yaw = 0; g.IN.mx = 0; g.IN.mz = 0; P.sta = 100; P.hp = 999; P.charge = 0;
      g.SYS.stances = { stone: 1, moon: 1 }; X.setStance(st || 'moon'); P.st = 'move'; P.lock = null; sim(70); };
    const gap = () => { const t = g.bladeSeg(g.PM).w[0]; return { h: t[1] - g.hAt(t[0], t[2]), r: Math.hypot(t[0] - P.x, t[2] - P.z) }; };
    const foot = (s) => g.mpt(g.PM, g.SK.GP[g.HB[s + 'Foot']]);
    // pose + pivot trace (no foes near)
    const trace = (on) => { prep(on); const o = { wind: null, spinH: [9, -9], spinR: 9, piv: 0, out: 0, nan: false }; g.startHeavy();
      let pv = null, ov = null;
      for (let i = 0; i < 70 && P.st === 'heavy'; i++) { sim(1); const u = P.t / P.hvT, b = gap(), lf = foot('left'), rf = foot('right');
        if (![P.x, P.z, b.h, b.r, lf[0], rf[0]].every(isFinite)) o.nan = true;
        if (i === 14) o.wind = { h: +b.h.toFixed(2), r: +b.r.toFixed(2) };
        if (u > .4 && u < .7) { o.spinH[0] = Math.min(o.spinH[0], b.h); o.spinH[1] = Math.max(o.spinH[1], b.h); o.spinR = Math.min(o.spinR, b.r); }
        if (u > .33 && u < .75) { if (pv) { o.piv += Math.hypot(lf[0] - pv[0], lf[2] - pv[2]); o.out += Math.hypot(rf[0] - ov[0], rf[2] - ov[2]); } pv = lf; ov = rf; } }
      o.spinH = o.spinH.map((v) => +v.toFixed(2)); o.spinR = +o.spinR.toFixed(2); o.piv = +o.piv.toFixed(3); o.out = +o.out.toFixed(2); o.end = P.st; return o; };
    out.on = trace(1); out.off = trace(0);
    // hits: four goblins round Kael at 2 m (front, right, back, left) + one at 5 m (out of reach)
    const hits = (on, st) => { prep(on, st); const gs = g.GOBS.filter((o) => !o.big && !o.boss && !o.dead).slice(0, 5); if (gs.length < 5) return null;
      const ang = [0, Math.PI / 2, Math.PI, -Math.PI / 2, .3], dist = [2, 2, 2, 2, 5];
      const pin = () => gs.forEach((o, k) => { if (o._hitAt !== undefined) return; o.x = P.x + Math.sin(ang[k]) * dist[k]; o.z = P.z + Math.cos(ang[k]) * dist[k]; o.y = g.hAt(o.x, o.z); });
      gs.forEach((o) => { Object.assign(o, { hp: 9999, st: 'idle', t: 0, aware: 0, spd: 0 }); o._hitAt = undefined; o._hp0 = 9999; });
      pin(); g.startHeavy(); const sy = P.yaw;
      for (let i = 0; i < 80 && P.st === 'heavy'; i++) { pin(); sim(1); gs.forEach((o) => { if (o._hitAt === undefined && o.hp < o._hp0) o._hitAt = +(P.t).toFixed(3); }); }
      const r = { at: gs.map((o) => o._hitAt === undefined ? null : o._hitAt), yaw0: +sy.toFixed(2), hits: g.MSPIN.st ? g.MSPIN.st.hits : null };
      gs.forEach((o) => { o.hp = 50; o.st = 'idle'; delete o._hitAt; }); return r; };
    out.hOn = hits(1); out.hOff = hits(0); out.hStone = hits(1, 'stone');
    // stone heavy still bites the ground
    prep(1, 'stone'); g.startHeavy(); let imp = false; for (let i = 0; i < 60 && P.st === 'heavy'; i++) { sim(1); if (P.hvImp) imp = true; } out.stoneImp = imp;
    g.MSPIN.on = 1; X.setStance('stone'); return out; });
  const r = R;
  log('rüzgârlanma: kılıç bel hizasında, arkada (eskiden başın üstünde)', r.on.wind.h < 1.4 && r.off.wind.h > 2.2, JSON.stringify({ on: r.on.wind, off: r.off.wind }));
  log('dönüş: bıçak ucu bel/kalça hizasında (0.5–1.6 m; eskiden yere iniyordu) ve gövdeden ≥ 1.35 m dışarıda', r.on.spinH[0] > .5 && r.off.spinH[0] < .1 && r.on.spinH[1] < 1.6 && r.on.spinR >= 1.35, JSON.stringify({ on: [r.on.spinH, r.on.spinR], off: [r.off.spinH, r.off.spinR] }));
  log('pivot ayağı yerinde döner (dönüş boyunca kayma ≤ 3 cm; eskiden çok daha fazla)', r.on.piv <= .03 && r.off.piv > .1, `açık ${r.on.piv} m, kapalı ${r.off.piv} m (dış ayak ${r.on.out} / ${r.off.out} m)`);
  log('hareket bitiyor, NaN yok', r.on.end === 'move' && !r.on.nan && !r.off.nan, r.on.end);
  const a = r.hOn && r.hOn.at;
  log('dönüş: 2 m çevresindeki 4 goblinin hepsi bir kez vuruldu, 5 m ötedeki vurulmadı', a && a.slice(0, 4).every((v) => v !== null) && a[4] === null, JSON.stringify(r.hOn));
  if (a) { const t = a.slice(0, 4), spread = Math.max(...t) - Math.min(...t);
    // blade starts behind on the trailing side and turns with +yaw: order = right (π/2)... the exact order depends on the start azimuth; check it is the sweep order
    const order = t.map((v, k) => [v, k]).sort((x, y) => x[0] - y[0]).map((x) => x[1]).join('');
    const cyc = ['0123', '1230', '2301', '3012'].includes(order);
    log('vuruşlar bıçağı izler: dördü ayrı karelerde (dönüş 0.38 s sürer) ve dönüş yönü sırasıyla gelir', spread >= .06 && new Set(t).size === 4 && cyc, `yayılma ${spread.toFixed(3)} s, sıra ${order}`); }
  const b = r.hOff && r.hOff.at;
  log('MSPIN.on=0: eski davranış (dördü aynı karede)', b && new Set(b.slice(0, 4)).size === 1 && b[0] !== null, JSON.stringify(b));
  const c = r.hStone && r.hStone.at;
  log('Taş duruşu ağır saldırısı değişmedi: yalnızca öndeki vurulur, kılıç yere ısırır', c && c[0] !== null && c[2] === null && r.stoneImp, JSON.stringify(c) + ' imp ' + r.stoneImp);
};
