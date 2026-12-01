// node test/harness.js test/s-airstrike.js  -> jump attack + Yer Yaran slam (src/32d-airstrike.js):
// the downswing is timed to the landing, the blade meets the ground with the feet, no tip snap on touchdown,
// the blade bites but doesn't sink in, the hit still lands, the move still ends; ASTR.on=0 = old behaviour for comparison.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, GT = g.GT, A = g.ASTR, out = {};
    GT.paused = true;
    const sim = (n) => { for (let i = 0; i < n; i++) { GT.time += 1 / 60; g.step(1 / 60); } };
    const nanA = () => { for (const v of SK.A) if (!isFinite(v)) return true; return false; };
    const gap = () => { const b = g.bladeSeg(g.PM); return Math.min(...b.w.map((p) => p[1] - g.hAt(p[0], p[2]))); };
    // a slope facing uphill (least room for the blade), steady over a few metres
    let sl = null;
    for (let rr = 20; rr < 1900 && !sl; rr += 8) for (let a = 0; a < 6.28; a += 8 / rr) {
      const x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      let ok = s > .3 && s < .5 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake';
      if (ok) for (let d = -2; d <= 3; d += .5) { const xx = x + hx / s * d, zz = z + hz / s * d, h2x = (g.hAt(xx + e, zz) - g.hAt(xx - e, zz)) / (2 * e), h2z = (g.hAt(xx, zz + e) - g.hAt(xx, zz - e)) / (2 * e); if (Math.hypot(h2x, h2z) < .22 || g.depthAt(xx, zz) > 0) ok = false; }
      if (ok) { sl = { x, z, s, yaw: Math.atan2(hx, hz) }; break; }
    }
    out.slope = sl && +sl.s.toFixed(2);
    // kind: 'jump' (jump, then attack after `delay` s), 'slam' (Yer Yaran skill)
    const run = (kind, at, on, delay = .25) => {
      A.on = on; g.tp(at.x, at.z); P.yaw = at.yaw; IN.mx = 0; IN.mz = 0; P.crouch = false; P.sta = 100; sim(70);
      if (kind === 'jump') { g.startJump(); sim(Math.round(delay * 60)); g.startJumpAtk(); }
      else { g.SYS.skills = { slam: 1 }; g.SYS.skill = 'slam'; P.cd = {}; g.useSkill(); }
      const st0 = P.st; let exitStep = 0, last = null, jump = 0, land = null, n = 0, nan = false, minD = 9, rawAfter = 9, hit = false, fin = false, tgap = null, stop = false;
      for (let i = 0; i < 200; i++) { sim(1);
        if (P.st === 'move') { fin = true; // the first walk frame: how far the blade jumps out of the move
          const t = g.bladeSeg(g.PM).w[0]; if (last) exitStep = Math.hypot(t[0] - last[0], t[1] - last[1], t[2] - last[2]); break; }
        n++; const t = g.bladeSeg(g.PM).w[0];
        if (last) jump = Math.max(jump, Math.hypot(t[0] - last[0], t[1] - last[1], t[2] - last[2])); last = t;
        if (nanA()) nan = true;
        const d = g.BCLR.dbg; if (!P.air && land === null) { land = n; tgap = gap(); } else if (land !== null && n === land + 1) tgap = Math.min(tgap, gap()); // touchdown frame or the next (≤ 33 ms)
        if (land !== null) { minD = Math.min(minD, gap()); if (d && n > land) rawAfter = Math.min(rawAfter, d.pre); }
        if (P.aswStop) stop = true;
        if (kind === 'jump' ? P.hitDone : P.hits === 1) hit = true; }
      return { exitStep: +exitStep.toFixed(3), st0, jump: +jump.toFixed(3), tgap: tgap === null ? null : +tgap.toFixed(3), minD: +minD.toFixed(3), raw: +rawAfter.toFixed(3), hit, fin, n, nan, land, stop };
    };
    const res = {};
    for (const [lab, at] of [['flat', { x: 6, z: 60, yaw: 0 }], ['slope', sl]]) { if (!at) continue;
      for (const kind of ['jump', 'slam']) for (const on of [0, 1]) res[`${lab}:${kind}:${on}`] = run(kind, at, on); }
    // a late jump attack (pressed just before touchdown): the rest of the swing runs on the ground and stops on contact
    res.late = run('jump', { x: 6, z: 60, yaw: 0 }, 1, .6);
    out.res = res;
    // other moves: no air-strike state
    A.on = 1; g.tp(6, 60); P.yaw = 0; sim(60); g.startJump(); let any = false; for (let i = 0; i < 60; i++) { sim(1); if (g.airStrike()) any = true; } out.plainJump = any;
    out.landAtk = !!P.landAtk;
    // dt = 0 frame: no NaN
    g.step(0); out.nan0 = nanA();
    return out;
  });
  log('eğim bulundu (0.3–0.5)', r.slope, r.slope);
  const R = r.res;
  for (const lab of ['flat', 'slope']) for (const kind of ['jump', 'slam']) {
    const off = R[`${lab}:${kind}:0`], on = R[`${lab}:${kind}:1`]; if (!on) continue; const nm = `${lab} ${kind === 'jump' ? 'zıplama saldırısı' : 'Yer Yaran'}`;
    log(`${nm}: başladı`, on.st0 === (kind === 'jump' ? 'jumpatk' : 'skill'), on.st0);
    log(`${nm}: inişte bıçak yerde (iniş karesi ya da sonraki, ≤ 15 cm)`, on.tgap !== null && on.tgap <= .15, `inişte bıçak yüksekliği ${off.tgap} → ${on.tgap} m`);
    log(`${nm}: inişte uç sıçraması yok (kare başı ≤ 0.7 m)`, on.jump <= .7 && on.jump < off.jump, `${off.jump} → ${on.jump} m`);
    log(`${nm}: bıçak zemine değer ama girmez (≥ 0.5 cm)`, on.minD >= .005, `${off.minD} → ${on.minD} m`);
    log(`${nm}: vuruş iniyor, hareket bitiyor`, on.hit && on.fin, `vuruş ${on.hit}, bitti ${on.fin}, ${on.n} kare (eski: ${off.n})`);
    log(`${nm}: süre en çok 0.5 sn uzadı`, on.n <= off.n + 30, `${off.n} → ${on.n} kare`);
    log(`${nm}: harekete çıkış adımı eskisinden büyük değil (≤ 0.65 m)`, on.exitStep <= Math.max(.65, off.exitStep), `${off.exitStep} → ${on.exitStep} m`);
    log(`${nm}: NaN yok`, !on.nan); }
  log('geç basılan zıplama saldırısı: vuruş iner, biter, bıçak gömülmez, adım ağır saldırınınkini geçmez (≤ 1 m)', R.late.hit && R.late.fin && R.late.minD >= .005 && R.late.jump <= 1, `temasta durdu ${R.late.stop}, en düşük ${R.late.minD} m, en büyük adım ${R.late.jump} m`);
  log('düz zıplamada hava vuruşu durumu yok', !r.plainJump && !r.landAtk);
  log('dt=0 NaN yok', !r.nan0);
};
