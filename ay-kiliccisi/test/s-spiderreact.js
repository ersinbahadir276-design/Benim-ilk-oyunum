// node test/harness.js test/s-spiderreact.js  -> giant spiders react to where a blow comes from (SPRX, 49q-spiders.js, run 81):
// front hit → body pitches nose-up (head thrown back, abdomen dips); from behind → nose-down; from the side → rolls away
// from the blow (struck side lifts). Front legs on the struck side snap up to guard; settles back in < 1 s; planted feet stay
// planted; in HURT it turns back toward the attacker. SPRX.on=0 = the old reaction (slide only) for comparison. SHOTS=1: screenshots.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G, s = g.SPIDERS[0];
    for (let r = 0; r < 600; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = s.hx + Math.cos(a) * r, z = s.hz + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0) continue; let ok = true; for (let k = -6; k <= 6 && ok; k += 2) for (let j = -6; j <= 6 && ok; j += 2) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .04 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // hit spider 0 from direction ang (0 = from the front), track head (front point) and side points in the body frame for 1 s.
  const hit = (ang, o) => G(([f, ang, o]) => {
    const g = __G, s = g.SPIDERS[0], SP = g.SPID, dt = 1 / 60, yaw = .6; g.SPRX.on = o.off ? 0 : 1;
    g.P.x = f[0] + 80; g.P.z = f[1] + 80; // Kael far away: the AI does not chase, only the reaction is measured
    Object.assign(s, { hx: f[0], hz: f[1], x: f[0], z: f[1], y: g.hAt(f[0], f[1]), yaw, st: o.st || 'idle', t: 0, dur: 999, dead: 0, flip: 0, rear: 0, fang: 0, hop: 0, vx: 0, vz: 0, spd: 0, legs: null, by: null, pitch: 0, roll: 0, kx: 0, kz: 0, aware: 0, hp: 999, max: 85, _yw: undefined, wy: 0, flash: 0, rx: null, hfT: 9, hfA: 0, cd: 9 });
    for (let i = 0; i < 40; i++) { g.spLegs(s, dt); g.spBody(s, dt); }
    const W = (q, p) => { const b = q.extra, m = [Math.cos(yaw), 0, Math.sin(yaw), 0, 1, 0, -Math.sin(yaw), 0, Math.cos(yaw)]; // rY(yaw) · extra applied to local p (scaled)
      const e = [b[0] * p[0] + b[1] * p[1] + b[2] * p[2], b[3] * p[0] + b[4] * p[1] + b[5] * p[2], b[6] * p[0] + b[7] * p[1] + b[8] * p[2]];
      return [q.x + (m[0] * e[0] + m[1] * e[1] + m[2] * e[2]) * s.sc, q.y + (m[3] * e[0] + m[4] * e[1] + m[5] * e[2]) * s.sc, q.z + (m[6] * e[0] + m[7] * e[1] + m[8] * e[2]) * s.sc]; };
    const pts = (q) => ({ head: W(q, [0, 0, .3]), tail: W(q, [0, 0, -.45]), L: W(q, [.25, 0, 0]), R: W(q, [-.25, 0, 0]), c: W(q, [0, 0, 0]) });
    const q0 = g.spPose(s, 0), p0 = pts(q0), a = yaw + ang, d = [-Math.sin(a), -Math.cos(a)];
    if (o.ai) { g.P.x = f[0] - d[0] * 2.6; g.P.z = f[1] - d[1] * 2.6; } // Kael stands where the blow came from
    const feet0 = s.legs.map((q) => q.p.slice());
    s.hurt(o.dmg || 14, d[0], d[1], o.kind); const st = s.st; s.kx = s.kz = 0; // the knockback slide is not part of the drawn reaction
    let headUp = 0, headDn = 0, tailUp = 0, rollL = 0, rollR = 0, drop = 0, leg = 0, nan = false, plantMove = 0, yaw0 = s.yaw;
    for (let fr = 0; fr < 60; fr++) { g.GT.clock += dt; if (o.ai) g.updateSpider(s, dt); else { s.t += dt; g.spReactTick(s, dt); g.spLegs(s, dt); g.spBody(s, dt); }
      const q = g.spPose(s, fr * dt), p = pts(q); if ([q.x, q.y, q.z].some((v) => !isFinite(v)) || q.rot.some((m) => m && m.some((v) => !isFinite(v)))) nan = true;
      const dh = (p.head[1] - p.c[1]) - (p0.head[1] - p0.c[1]), dtl = (p.tail[1] - p.c[1]) - (p0.tail[1] - p0.c[1]), dl = (p.L[1] - p.c[1]) - (p0.L[1] - p0.c[1]);
      headUp = Math.max(headUp, dh); headDn = Math.min(headDn, dh); tailUp = Math.max(tailUp, dtl); rollL = Math.max(rollL, dl); rollR = Math.min(rollR, dl); drop = Math.min(drop, q.y - q0.y);
      leg = Math.max(leg, g.spFlinchW(s));
      if (o.ai && fr === 20) yaw0 = Math.abs(g.angd(Math.atan2(g.P.x - s.x, g.P.z - s.z), s.yaw)); // 0.33 s: end of HURT
      if (!o.ai) s.legs.forEach((L, l) => { if (!L.sw) plantMove = Math.max(plantMove, Math.hypot(L.p[0] - feet0[l][0], L.p[2] - feet0[l][2])); }); }
    const q1 = g.spPose(s, 0), p1 = pts(q1), settle = Math.max(Math.abs((p1.head[1] - p1.c[1]) - (p0.head[1] - p0.c[1])), Math.abs((p1.L[1] - p1.c[1]) - (p0.L[1] - p0.c[1])), Math.abs(q1.y - q0.y));
    const turned = Math.abs(g.angd(o.ai ? Math.atan2(g.P.x - s.x, g.P.z - s.z) : Math.atan2(-d[0], -d[1]), s.yaw)); // angle left between the facing and the attacker (π at the hit) g.SPRX.on = 1;
    const r3 = (v) => +v.toFixed(3); return { st, headUp: r3(headUp), headDn: r3(headDn), tailUp: r3(tailUp), rollL: r3(rollL), rollR: r3(rollR), drop: r3(drop), leg: r3(leg), settle: r3(settle), plantMove: r3(plantMove), turned: r3(turned), hurtEnd: r3(yaw0), nan };
  }, [flat, ang, o || {}]);
  const F = await hit(0), B = await hit(Math.PI), Lh = await hit(Math.PI / 2), Rh = await hit(-Math.PI / 2);
  log('vuruş örümceği sarsıntı durumuna geçiriyor', [F, B, Lh, Rh].every((r) => r.st === 'hurt'), [F, B, Lh, Rh].map((r) => r.st).join(' '));
  log('önden: baş kalkıyor (≥ 3 cm), karın iniyor', F.headUp >= .03 && F.tailUp < F.headUp * .5, JSON.stringify(F));
  log('arkadan: baş eğiliyor (≤ −3 cm), karın kalkıyor', B.headDn <= -.03 && B.tailUp >= .02, JSON.stringify(B));
  // which side lifts: L point is local +x. Hit "from the left" (ang +π/2) comes from local +x? check both are opposite and large
  const sideOk = (Lh.rollL >= .03 && Rh.rollR <= -.03) || (Lh.rollR <= -.03 && Rh.rollL >= .03);
  log('yandan: gövde yana yuvarlanıyor (≥ 3 cm), iki yan ters yönde', sideOk, `sol vuruş +x ${Lh.rollL}/${Lh.rollR} · sağ vuruş +x ${Rh.rollL}/${Rh.rollR}`);
  // ang +π/2 puts the attacker on the spider's local +x side: the struck (+x) side must lift, i.e. it rolls away from the blow
  log('vurulan taraf kalkıyor (darbeden uzağa yuvarlanma)', Lh.rollL >= .03 && Rh.rollR <= -.03, `+x yandan vuruş: +x ${Lh.rollL} · −x yandan vuruş: +x ${Rh.rollR}`);
  log('gövde bükülen bacaklara çöküyor (≥ 1,5 cm)', [F, B, Lh, Rh].every((r) => r.drop <= -.015), [F, B, Lh, Rh].map((r) => r.drop).join(' '));
  log('ön bacaklar korunmaya kalkıyor (ağırlık ≥ 0,4)', [F, Lh, Rh].every((r) => r.leg >= .4), [F, Lh, Rh].map((r) => r.leg).join(' '));
  log('1 sn sonra eski duruşa dönüyor (< 5 mm)', [F, B, Lh, Rh].every((r) => r.settle < .005), [F, B, Lh, Rh].map((r) => r.settle).join(' '));
  log('NaN yok, basan ayaklar yerinde (< 2 cm)', [F, B, Lh, Rh].every((r) => !r.nan && r.plantMove < .02), [F, B, Lh, Rh].map((r) => r.plantMove).join(' '));
  const old = await hit(0, { off: 1 });
  log('eski tepki: gövde hiç oynamıyordu (karşılaştırma)', Math.abs(old.headUp) < .005 && old.leg === 0, JSON.stringify(old));
  const hv = await hit(0, { kind: 'heavy' });
  log('ağır vuruş daha sert sarsıyor', hv.headUp > F.headUp * 1.15, F.headUp + ' → ' + hv.headUp);
  const ln = await hit(0, { st: 'lunge' });
  log('atılırken vurulan örümcek atılışı sürdürüyor, küçük sarsıntı', ln.st === 'lunge' && ln.headUp > .005 && ln.headUp < F.headUp * .7, JSON.stringify(ln));
  const tb = await hit(Math.PI, { ai: 1 });
  log('arkadan vurulunca saldırgana dönüyor (sarsıntı sonunda kalan açı < 35°)', tb.hurtEnd < .6 && tb.turned < .6, 'saldırgana kalan açı π → ' + tb.hurtEnd + ' rad (0,33 sn) → ' + tb.turned + ' rad (1 sn)');
  const tb0 = await hit(Math.PI, { ai: 1, off: 1 });
  log('eski: sarsıntı süresince dönmüyordu (karşılaştırma)', tb0.hurtEnd > 2.5, 'eski 0,33 sn: ' + tb0.hurtEnd + ' rad → yeni ' + tb.hurtEnd + ' rad');
  const cost = await G(() => { const g = __G, s = g.SPIDERS[0], t0 = performance.now(); for (let i = 0; i < 2000; i++) { s.hurt(1, 1, 0); s.hp = 999; g.spReactTick(s, 1 / 60); g.spPose(s, i / 60); } return (performance.now() - t0) / 2000; });
  log('maliyet küçük (< 0,05 ms / örümcek / kare)', cost < .05, cost.toFixed(4) + ' ms');
  if (process.env.SHOTS) {
    for (const [name, ang] of [['sprx-front', 0], ['sprx-side', Math.PI / 2]]) {
      await G(([f, ang]) => { const g = __G, s = g.SPIDERS[0]; Object.assign(s, { x: f[0], z: f[1], y: g.hAt(f[0], f[1]), yaw: .6, st: 'idle', dur: 999, legs: null, by: null, rx: null, hp: 999, kx: 0, kz: 0 });
        g.P.x = f[0] + 3.2; g.P.z = f[1] - 2.2; for (let i = 0; i < 40; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); }
        const a = .6 + ang; s.hurt(16, -Math.sin(a), -Math.cos(a)); s.kx = s.kz = 0; for (let i = 0; i < 6; i++) { g.spReactTick(s, 1 / 60); } g.GT.paused = true; }, [flat, ang]);
      await shot(name, { wait: 600 }); await G(() => { __G.GT.paused = false; });
    }
  }
};
