// node test/harness.js test/s-bladeimp.js  -> heavy slam blade impact (src/32c-bladeimp.js):
// the slam stops where the blade meets the ground (raw blade no longer swings deep into the ground / hillside), with a short
// rebound; the hit still lands, the attack still finishes, no big tip jump on a steep hill any more.
module.exports = async ({ page, G, log, shot }) => {
  await page.waitForTimeout(800);
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, GT = g.GT, B = g.BCLR, I = g.BIMP, out = {};
    GT.paused = true;
    const sim = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); } };
    const nanA = () => { for (const v of SK.A) if (!isFinite(v)) return true; return false; };
    const clr = () => { const b = g.bladeSeg(g.PM); return Math.min(...b.w.map((p) => p[1] - g.hAt(p[0], p[2]))); };
    const tipW = () => g.bladeSeg(g.PM).w[0];
    // slope near the spawn, facing uphill (the ground ahead is higher: least room for the blade)
    let sl = null;
    for (let rr = 20; rr < 1900 && !sl; rr += 8) for (let a = 0; a < 6.28; a += 8 / rr) {
      const x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      let ok = s > .38 && s < .6 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake';
      // steady over the 3 m the lunge covers
      if (ok) for (let d = 0; d <= 3; d += .5) { const xx = x + hx / s * (d - 3.5), zz = z + hz / s * (d - 3.5), h2x = (g.hAt(xx + e, zz) - g.hAt(xx - e, zz)) / (2 * e), h2z = (g.hAt(xx, zz + e) - g.hAt(xx, zz - e)) / (2 * e); if (Math.hypot(h2x, h2z) < .25 || g.depthAt(xx, zz) > 0) ok = false; }
      if (ok) { sl = { x, z, s, yaw: Math.atan2(hx, hz) }; break; }
    }
    out.slope = sl && +sl.s.toFixed(2);
    const heavy = (at, on) => {
      I.on = on; B.on = 1; g.tp(at.x, at.z); P.yaw = at.yaw; IN.mx = 0; IN.mz = 0; P.sprintHeld = false; P.crouch = false; P.sta = 100; sim(1.2);
      P.charge = 1; g.startHeavy();
      const raw = [], cl = [], tipY = []; let jump = 0, last = null, nan = false, hit = false, imp = null, n = 0, fin = false;
      for (let i = 0; i < 80; i++) { sim(1 / 60); if (P.st !== 'heavy') { fin = true; break; } n++;
        const d = B.dbg; if (d) raw.push([d.pre, !!P.hvImp && P.hvImp.t < P.t - 1e-6]); cl.push(clr()); const t = tipW(); tipY.push(t[1] - g.hAt(t[0], t[2]));
        if (last) jump = Math.max(jump, Math.hypot(t[0] - last[0], t[1] - last[1], t[2] - last[2])); last = t;
        if (nanA()) nan = true; if (P.hitDone) hit = true; if (P.hvImp && !imp) imp = { u: P.hvImp.u, i: tipY.length - 1 }; }
      // rebound: after the impact frame the tip rises before it settles
      let reb = 0; if (imp) { const y0 = tipY[imp.i]; for (let j = imp.i + 1; j < Math.min(tipY.length, imp.i + 16); j++) reb = Math.max(reb, tipY[j] - y0); }
      // raw = lowest uncorrected blade point after the impact frame (off: after u = .5, where the impact would be)
      const after = raw.filter((x, j) => on ? x[1] : j >= 20).map((x) => x[0]);
      return { raw: after.length ? Math.min(...after) : 9, min: Math.min(...cl), jump, nan, hit, imp, fin, n, reb, wa: B.a };
    };
    const res = {};
    for (const [lab, at] of [['flat', { x: 6, z: 60, yaw: 0 }], ['slope', sl]]) { if (!at) continue;
      for (const on of [0, 1]) { const v = heavy(at, on); res[lab + ':' + on] = { raw: +v.raw.toFixed(3), min: +v.min.toFixed(3), jump: +v.jump.toFixed(3), nan: v.nan, hit: v.hit, imp: v.imp && +v.imp.u.toFixed(3), fin: v.fin, n: v.n, reb: +v.reb.toFixed(3) }; } }
    out.res = res;
    // not a heavy: no impact state lingers, other attacks untouched
    I.on = 1; g.tp(6, 60); P.yaw = 0; sim(1); g.startLight(0); let any = false; for (let i = 0; i < 40; i++) { sim(1 / 60); if (P.hvImp) any = true; } out.lightImp = any;
    // a second heavy right after: impact resets
    P.sta = 100; P.charge = 0; sim(1); g.startHeavy(); out.reset = P.hvImp === null; for (let i = 0; i < 50 && P.st === 'heavy'; i++) sim(1 / 60); out.second = !!(g.BIMP.dbg);
    g.bladeImpact(g.PM); out.nan0 = nanA();
    return out;
  });
  log('eğim bulundu (0.38–0.6)', r.slope, r.slope);
  const R = r.res;
  for (const lab of ['flat', 'slope']) { const off = R[lab + ':0'], on = R[lab + ':1']; if (!on) continue;
    log(`${lab}: çarpma algılandı (iniş sırasında)`, on.imp && on.imp >= .36 && on.imp <= .9, `u=${on.imp}`);
    log(`${lab}: çarpmadan sonra ham bıçak zemine gömülmüyor (≥ −3 cm)`, on.raw >= -.03 && on.raw > off.raw, `çarpmadan sonra ham en düşük nokta ${off.raw} → ${on.raw} m`);
    log(`${lab}: çizilen bıçak zemine değer ama girmez (≥ 0.5 cm)`, on.min >= .005, `${off.min} → ${on.min} m`);
    log(`${lab}: geri sekme (uç yükselir)`, on.reb > .04, `${on.reb} m`);
    log(`${lab}: vuruş hâlâ iniyor, saldırı bitiyor`, on.hit && on.fin, `vuruş ${on.hit}, bitti ${on.fin}, ${on.n} kare (kapalı: ${off.n})`);
    log(`${lab}: kare başı uç adımı büyümedi`, on.jump <= Math.max(1.1, off.jump * 1.05), `${off.jump} → ${on.jump} m`);
    log(`${lab}: NaN yok`, !on.nan); }
  if (R['slope:1']) log('dik yokuşta 2 m uç sıçraması gitti (≤ 1.2 m)', R['slope:1'].jump <= 1.2, `${R['slope:0'].jump} → ${R['slope:1'].jump} m`);
  log('hafif saldırıda çarpma durumu yok', !r.lightImp);
  log('yeni ağır saldırıda çarpma sıfırlanır', r.reset && r.second);
  log('dt=0 / tekrar çağrı NaN yok', !r.nan0);
};
