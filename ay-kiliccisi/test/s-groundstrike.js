// node test/harness.js test/s-groundstrike.js  -> jump attack landing + Yer Yaran slam skill (src/32c-bladeimp.js, run 32):
// both strikes now bite into the ground like the heavy slam: the blade stops where it meets the ground, rebounds, the hit
// still lands and the move still ends; no big per-frame tip jumps on landing. BIMP.on=0 is the old behaviour.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, GT = g.GT, B = g.BCLR, I = g.BIMP, out = {};
    GT.paused = true; window.__dbgRows = [];
    const sim = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); } };
    const nanA = () => { for (const v of SK.A) if (!isFinite(v)) return true; return false; };
    let sl = null;
    for (let rr = 20; rr < 1900 && !sl; rr += 8) for (let a = 0; a < 6.28; a += 8 / rr) {
      const x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      let ok = s > .38 && s < .6 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake';
      if (ok) for (let d = 0; d <= 3; d += .5) { const xx = x + hx / s * (d - 3.5), zz = z + hz / s * (d - 3.5), h2x = (g.hAt(xx + e, zz) - g.hAt(xx - e, zz)) / (2 * e), h2z = (g.hAt(xx, zz + e) - g.hAt(xx, zz - e)) / (2 * e); if (Math.hypot(h2x, h2z) < .25 || g.depthAt(xx, zz) > 0) ok = false; }
      if (ok) { sl = { x: x - hx / s * 2, z: z - hz / s * 2, s, yaw: Math.atan2(hx, hz) }; break; }
    }
    out.slope = sl && +sl.s.toFixed(2);
    const run = (at, kind, on, lab) => {
      I.on = on; B.on = 1; g.tp(at.x, at.z); P.yaw = at.yaw; IN.mx = 0; IN.mz = 0; P.sprintHeld = false; P.crouch = false; P.sta = 100; P.st = 'move'; sim(1.2);
      if (kind === 'ja') { g.press('jump'); sim(1 / 60); sim(.2); g.press('atk'); }
      else { g.SYS.skills = g.SYS.skills || {}; g.SYS.skills.slam = 1; g.SYS.skill = 'slam'; P.cd = {}; g.X.useSkill(); }
      const inS = () => kind === 'ja' ? (P.st === 'jumpatk' || P.st === 'land') : P.st === 'skill';
      let last = null, jump = 0, nan = false, hit = false, imp = null, n = 0, fin = false, minDrawn = 9, hand = 0, landed = -1, tLand = 0;
      const raw = [], tipY = [];
      for (let i = 0; i < 160; i++) { sim(1 / 60);
        const t = g.bladeSeg(g.PM).w[0];
        if (!inS()) { if (last) hand = Math.hypot(t[0] - last[0], t[1] - last[1], t[2] - last[2]); fin = true; break; }
        n++; if (!P.air && landed < 0) { landed = n; tLand = P.t; }
        const d = B.dbg; raw.push([d ? d.pre : 9, !!P.hvImp && P.hvImp.t < P.t - 1e-6, !P.air]);
        if (window.__dbgRows) window.__dbgRows.push([kind, lab, on, n, P.st + (P.air ? '^' : ''), +P.t.toFixed(2), d ? +d.pre.toFixed(3) : null, +g.bladeGap(g.PM).toFixed(3), P.hvImp ? 1 : 0, +(P.slamK || 0).toFixed(2), +(B.a || 0).toFixed(2)].join(' '));
        minDrawn = Math.min(minDrawn, g.bladeGap(g.PM)); tipY.push(t[1] - g.hAt(t[0], t[2]));
        if (last) jump = Math.max(jump, Math.hypot(t[0] - last[0], t[1] - last[1], t[2] - last[2])); last = t;
        if (nanA()) nan = true;
        if (kind === 'ja' ? P.hitDone || P.st === 'land' : P.hits >= 1) hit = true;
        if (P.hvImp && !imp) imp = { kind: P.hvImp.kind, i: tipY.length - 1, t: P.t, fw: (t[0] - P.x) * Math.sin(P.yaw) + (t[2] - P.z) * Math.cos(P.yaw) }; }
      let reb = 0; if (imp) { const y0 = tipY[imp.i]; for (let j = imp.i + 1; j < Math.min(tipY.length, imp.i + 16); j++) reb = Math.max(reb, tipY[j] - y0); }
      // raw = lowest uncorrected blade point on the ground after the impact frame (off: everything after touchdown)
      const after = raw.filter((x) => on ? x[1] : x[2]).map((x) => x[0]);
      return { raw: +(after.length ? Math.min(...after) : 9).toFixed(3), min: +minDrawn.toFixed(3), jump: +jump.toFixed(2), hand: +hand.toFixed(2), nan, hit, imp: imp && imp.kind, fw: imp ? +imp.fw.toFixed(2) : null, fin, n, reb: +reb.toFixed(3), ground: n - landed + 1 };
    };
    const res = {};
    for (const kind of ['ja', 'slam']) for (const [lab, at] of [['flat', { x: 6, z: 60, yaw: 0 }], ['slope', sl]]) { if (!at) continue;
      for (const on of [0, 1]) res[kind + ':' + lab + ':' + on] = run(at, kind, on, lab); }
    out.res = res;
    // a plain jump (no attack) and a light attack never set an impact state
    I.on = 1; g.tp(6, 60); P.st = 'move'; sim(1); g.press('jump'); let any = false; for (let i = 0; i < 60; i++) { sim(1 / 60); if (P.hvImp || g.strikeKind()) any = true; } out.plainJump = any;
    // slam swing progress: 0 while rising, between 0 and slamAir while falling, 1 a little after touchdown
    out.swingUp = (() => { P.air = true; P.vy = 3; return g.slamSwing(); })(); P.air = false; P.vy = 0;
    out.nan0 = (() => { g.bladeImpact(g.PM); return nanA(); })();
    out.rows = window.__dbgRows.filter((x) => x.startsWith('slam')); return out;
  });
  if (process.env.GSDBG) console.log(r.rows.join('\n'));
  log('eğim bulundu (0.38–0.6)', r.slope, r.slope);
  const R = r.res;
  for (const kind of ['ja', 'slam']) for (const lab of ['flat', 'slope']) { const off = R[kind + ':' + lab + ':0'], on = R[kind + ':' + lab + ':1']; if (!on) continue;
    const nm = (kind === 'ja' ? 'zıplama saldırısı' : 'Yer Yaran') + ' / ' + lab;
    log(`${nm}: çarpma algılandı`, on.imp === kind, `${on.imp}`);
    log(`${nm}: çarpmadan sonra ham bıçak ≥ −10 cm ve eskisinden iyi`, on.raw >= -.1 && on.raw > off.raw, `${off.raw} → ${on.raw} m`);
    log(`${nm}: çizilen bıçak zemine girmez (≥ −0.5 cm)`, on.min >= -.005, `${off.min} → ${on.min} m`);
    log(`${nm}: bıçak ucu Kael'in önünde iner (≥ 0.4 m)`, on.fw >= .4, `${on.fw} m`);
    log(`${nm}: geri sekme`, on.reb > .04, `${on.reb} m`);
    log(`${nm}: vuruş iniyor, hareket bitiyor`, on.hit && on.fin, `${on.n} kare (kapalı ${off.n}), yerde ${on.ground} kare (kapalı ${off.ground})`);
    log(`${nm}: kare başı uç adımı ≤ 0.75 m ve eskisinden küçük`, on.jump <= .75 && on.jump < off.jump, `${off.jump} → ${on.jump} m`);
    log(`${nm}: harekete geçişte uç adımı ≤ 0.8 m`, on.hand <= .8, `${off.hand} → ${on.hand} m`);
    log(`${nm}: NaN yok`, !on.nan); }
  log('Yer Yaran yerde okunur kalır (≥ 0.3 sn)', R['slam:flat:1'].ground >= 18, `${R['slam:flat:0'].ground} → ${R['slam:flat:1'].ground} kare`);
  log('düz zıplamada çarpma durumu yok', !r.plainJump);
  log('yükselirken Yer Yaran inişi başlamaz', r.swingUp === 0, r.swingUp);
  log('dt=0 / tekrar çağrı NaN yok', !r.nan0);
};
