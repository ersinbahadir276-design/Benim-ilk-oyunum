// node test/harness.js test/s-spiders.js  -> giant forest spiders (feature 4): sculpted 20-bone model, nests in the
// Kara Orman, procedural 8-leg stepping (two alternating tetrapods, planted feet pinned in the world, two-bone leg IK),
// body fits the ground, AI (notice -> chase -> rear-up tell -> lunge bite + poison -> hit-and-run), parry -> stagger,
// poison cured by a flask, death curl, altar respawn. SHOTS=1 adds look-dev screenshots.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const info = await G(() => { const g = __G, S = g.SPIDERS;
    return { n: S.length, model: !!(S[0] && S[0].R), dense: S.filter((s) => g.zoneAt(s.x, s.z) !== 'dense').length, water: S.filter((s) => g.depthAt(s.x, s.z) > .01).length,
      bad: S.filter((s) => ![s.x, s.z, s.yaw, s.sc].every(isFinite)).length, groups: new Set(S.map((s) => s.group)).size, lv: S.map((s) => s.lv || 0) }; });
  log('12 örümcek, 4 yuva, hepsi Kara Orman\'da ve karada', info.n === 12 && info.model && info.dense === 0 && info.water === 0 && info.bad === 0 && info.groups === 4, JSON.stringify(info));

  // helpers in the page
  await G(() => { const g = __G, SP = g.SPID;
    window.__feet = (s) => { const d = s.R.def; return [0, 1, 2, 3, 4, 5, 6, 7].map((l) => { const K = SP.KNEE[l], F = SP.FOOT[l]; return g.boneW(d, 12 + l, [F[0] - K[0], F[1] - K[1], F[2] - K[2]], s.sc); }); };
    window.__flat = (x0, z0) => { for (let r = 0; r < 600; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0) continue; let ok = true; for (let k = -10; k <= 10 && ok; k += 2.5) for (let j = -10; j <= 10 && ok; j += 2.5) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .05 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; };
    window.__slope = (x0, z0, lo, hi) => { for (let r = 0; r < 900; r += 6) for (let a = 0; a < 6.28; a += .3) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0) continue; const gx = (g.hAt(x + 2, z) - g.hAt(x - 2, z)) / 4, gz = (g.hAt(x, z + 2) - g.hAt(x, z - 2)) / 4, s = Math.hypot(gx, gz); if (s > lo && s < hi) return [x, z, Math.atan2(gx, gz)]; } return null; };
    // drive spider s along a path by hand (AI off): v m/s forward, turn rad/s, strafe m/s
    window.__drive = (s, o) => { const dt = 1 / 60, prev = []; let slide = 0, dist = 0, rot = 0, minPl = 8, peak = 0, sink = 0, nan = false, reach = 0, sw = 0, frames = 0; const rel0 = s.rel;
      for (let f = 0; f < o.frames; f++) { s.yaw += (o.turn || 0) * dt; rot += Math.abs(o.turn || 0) * dt; const v = o.stopAt && f > o.stopAt ? 0 : o.v || 0, st = o.strafe || 0;
        const px = s.x, pz = s.z; s.x += (Math.sin(s.yaw) * v + Math.cos(s.yaw) * st) * dt; s.z += (Math.cos(s.yaw) * v - Math.sin(s.yaw) * st) * dt; s.y = g.hAt(s.x, s.z); dist += Math.hypot(s.x - px, s.z - pz);
        const k = Math.min(1, dt * 10); s.vx += ((s.x - px) / dt - s.vx) * k; s.vz += ((s.z - pz) / dt - s.vz) * k; s.spd = Math.hypot(s.vx, s.vz);
        g.spLegs(s, dt); g.spBody(s, dt); g.drawSpiders(f * dt); const F = __feet(s); let pl = 0;
        F.forEach((p, l) => { if (p.some((q) => !isFinite(q))) nan = true; const q = s.legs[l]; if (!q.sw) { pl++; if (f > 60) { const e = p[1] - g.hAt(p[0], p[2]); sink = Math.min(sink, e); if (prev[l]) { const m = Math.hypot(p[0] - prev[l][0], p[2] - prev[l][2]); slide += m; peak = Math.max(peak, m / dt); } } prev[l] = p; } else prev[l] = null; });
        if (f > 60) { minPl = Math.min(minPl, pl); reach = Math.max(reach, s.reach); frames++; sw += 8 - pl; }
        if (f === 60) { slide = 0; dist = 0; rot = 0; peak = 0; } }
      return { slide: +(slide / 8 / Math.max(dist, rot * 1.2, 1e-3)).toFixed(4), abs: +(slide / 8).toFixed(4), peak: +peak.toFixed(3), minPl, sink: +sink.toFixed(3), reach: +reach.toFixed(3), steps: s.rel - rel0, swing: +(sw / Math.max(1, frames) / 8).toFixed(2), nan }; };
    window.__park = (s, x, z, yaw) => { Object.assign(s, { x, z, y: g.hAt(x, z), yaw, st: 'idle', t: 0, dur: 999, dead: 0, flip: 0, rear: 0, fang: 0, hop: 0, vx: 0, vz: 0, spd: 0, legs: null, by: null, pitch: 0, roll: 0, kx: 0, kz: 0, aware: 0, hp: s.max, _yw: undefined, wy: 0, flash: 0 }); };
  });

  // 1) standing on flat ground: every foot on the ground, the rest pose is reproduced (reach < 1)
  const flat = await G(() => { const g = __G, s = g.SPIDERS[0], f = __flat(s.hx, s.hz); if (!f) return null; g.P.x = f[0] + 60; g.P.z = f[1] + 60; __park(s, f[0], f[1], .4);
    for (let i = 0; i < 40; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } g.drawSpiders(0); const F = __feet(s);
    return { f, err: F.map((p) => +(p[1] - g.hAt(p[0], p[2])).toFixed(3)), reach: +s.reach.toFixed(3), body: +(s.R.ob.pos[1] - g.hAt(s.x, s.z)).toFixed(3), sc: +s.sc.toFixed(2) }; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  log('ayakta: 8 ayak da zeminde (±2 cm)', flat.err.every((e) => Math.abs(e) < .02), flat.err.join(' ') + ' · gövde ' + flat.body + ' m · ölçek ' + flat.sc + ' · uzanma ' + flat.reach);

  // 2) walking / running / turning / strafing: planted feet don't slide, always >= 4 feet down, no sinking
  const cases = [['yürüyüş 0,9 m/s', { v: .9, frames: 420 }], ['koşu 5,6 m/s', { v: 5.6, frames: 300 }], ['dönerek yürüyüş 1,5 m/s · 1,2 rad/s', { v: 1.5, turn: 1.2, frames: 360 }],
    ['yan adım (çember) 3,4 m/s', { strafe: 3.4, frames: 300 }], ['geri kaçış 4,2 m/s', { v: -4.2, frames: 240 }]];
  for (const [name, o] of cases) {
    const r = await G(([f, o]) => { const g = __G, s = g.SPIDERS[0]; g.SPID.lock = o.lock; __park(s, f[0], f[1], .4); for (let i = 0; i < 30; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } const r = __drive(s, o); g.SPID.lock = 1; return r; }, [flat.f, { ...o, lock: 1 }]);
    const r0 = await G(([f, o]) => { const g = __G, s = g.SPIDERS[0]; g.SPID.lock = 0; __park(s, f[0], f[1], .4); for (let i = 0; i < 30; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } const r = __drive(s, o); g.SPID.lock = 1; return r; }, [flat.f, { ...o, lock: 0 }]);
    log(`${name}: basan ayak kaymıyor (< 0,02 m/m) ve en az 4 ayak yerde`, r.slide < .02 && r.minPl >= 4 && !r.nan && r.steps > 0, `kilitsiz ${r0.slide} m/m → ${r.slide} m/m (tepe ${r.peak} m/s), en az ${r.minPl} ayak yerde, adım ${r.steps}, havada pay ${r.swing}, uzanma ${r.reach}`);
    log(`${name}: ayak gömülmüyor (≥ −2 cm), bacak gerilmiyor`, r.sink > -.02 && r.reach < .995, `${r.sink} · uzanma ${r.reach}`);
  }
  // 3) turning on the spot: planted feet stay put, the legs re-step round
  const tip = await G((f) => { const g = __G, s = g.SPIDERS[0]; __park(s, f[0], f[1], .4); for (let i = 0; i < 30; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } return __drive(s, { turn: 2.5, frames: 240 }); }, flat.f);
  log('yerinde dönüş: basan ayaklar sabit, bacaklar adımla döner', tip.abs < .02 && tip.steps >= 8 && tip.minPl >= 4, `kayma ${tip.abs} m, adım ${tip.steps}, en az ${tip.minPl} ayak yerde`);
  // 4) stopping: the feet tidy up under the body (no leg left stretched)
  const stop = await G((f) => { const g = __G, s = g.SPIDERS[0]; __park(s, f[0], f[1], .4); __drive(s, { v: 5.6, frames: 200, stopAt: 100 });
    const R = g.SPID.FOOT, e = s.legs.map((q, l) => { const h = g.spHome(s, l, 0); return +Math.hypot(q.p[0] - h[0], q.p[2] - h[2]).toFixed(3); }); return { e, sw: s.legs.filter((q) => q.sw).length }; }, flat.f);
  log('koşup durunca ayaklar toparlanıyor (her ayak evine < 12 cm)', stop.e.every((v) => v < .12) && stop.sw === 0, stop.e.join(' '));

  // 5) slope: feet on the ground, body pitches/rolls with the hill
  const sl = await G(() => { const g = __G, s = g.SPIDERS[1], p = __slope(s.hx, s.hz, .25, .5); if (!p) return null; g.P.x = p[0] + 60; g.P.z = p[1] + 60;
    const out = []; for (const [k, yaw] of [['yokuş yukarı', p[2]], ['yokuş aşağı', p[2] + Math.PI], ['yan', p[2] + Math.PI / 2]]) { __park(s, p[0], p[1], yaw); for (let i = 0; i < 60; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } g.drawSpiders(0);
      const F = __feet(s), e = F.map((q) => q[1] - g.hAt(q[0], q[2])); out.push({ k, worst: +Math.max(...e.map(Math.abs)).toFixed(3), pitch: +s.pitch.toFixed(2), roll: +s.roll.toFixed(2), reach: +s.reach.toFixed(3) }); }
    return out; });
  if (sl) for (const r of sl) log(`eğim (${r.k}): ayaklar zeminde (±3 cm), gövde eğime uyuyor`, r.worst < .03 && r.reach < .995 && (r.k === 'yan' ? Math.abs(r.roll) > .1 : Math.abs(r.pitch) > .1), JSON.stringify(r));
  else log('eğimli zemin bulundu', false);

  // 6) AI: notices Kael, chases, rears up (tell), lunges, bites (damage + poison), backs off
  const ai = await G((f) => { const g = __G, s = g.SPIDERS[0], P = g.P; for (const o of g.SPIDERS) if (o !== s) { o.x = o.hx + 5000; } __park(s, f[0], f[1], 0); s.hx = f[0]; s.hz = f[1]; s.dur = 999;
    P.x = f[0]; P.z = f[1] + 9; P.y = g.hAt(P.x, P.z); P.st = 'move'; P.hp = P.maxHp || 200; const hp0 = P.hp; P.inv = 0; P.poisonT = 0; P.crouch = false; s.cd = 0;
    const seen = []; let tWind = -1, tLunge = -1, bite = -1, pois = 0, mark = null, rearMax = 0, back = 0;
    for (let i = 0; i < 600; i++) { g.GT.clock = (g.GT.clock || 0) + 1 / 60; P.inv = 0; if (P.st !== 'move' && P.st !== 'hurt') P.st = 'move'; g.updateSpider(s, 1 / 60); g.drawSpiders(i / 60);
      if (!seen.includes(s.st)) seen.push(s.st); if (s.st === 'windup' && tWind < 0) { tWind = i; mark = g.markFor ? g.markFor(s, 'spider') : null; } if (s.st === 'windup') rearMax = Math.max(rearMax, s.rear);
      if (s.st === 'lunge' && tLunge < 0) tLunge = i; if (bite < 0 && P.hp < hp0) { bite = i; pois = P.poisonT; } if (s.st === 'retreat') back = Math.max(back, Math.hypot(s.x - P.x, s.z - P.z));
      if (bite > 0 && seen.includes('retreat') && s.st === 'chase') break; }
    return { seen, tWind, tLunge, bite, dmg: +(hp0 - P.hp).toFixed(1), pois: +pois.toFixed(2), mark, rear: +rearMax.toFixed(2), back: +back.toFixed(2) }; }, flat.f);
  log('yapay zekâ: fark eder → kovalar → şahlanır → atılır → ısırır → geri çekilir', ['alert', 'chase', 'windup', 'lunge', 'retreat'].every((k) => ai.seen.includes(k)) || ['chase', 'windup', 'lunge', 'retreat'].every((k) => ai.seen.includes(k)), ai.seen.join(' → '));
  log('ısırık hasar verir ve zehirler', ai.bite > 0 && ai.dmg > 5 && ai.pois > 4, `hasar ${ai.dmg}, zehir ${ai.pois} sn`);
  log('işaret: şahlanınca şahlanma görünür (gövde kalkar)', ai.rear > .6, `şahlanma ${ai.rear}`);
  // 7) poison ticks, and a flask cures it
  const pz = await G(() => { const g = __G, P = g.P; P.hp = 150; P.st = 'move'; P.alive = true; P.poisonT = 5; for (let i = 0; i < 120; i++) g.spPoisonTick(1 / 60); const lost = 150 - P.hp; P.st = 'drink'; g.spPoisonTick(1 / 60); const cured = !(P.poisonT > 0); P.st = 'move'; return { lost: +lost.toFixed(2), cured }; });
  log('zehir canı eritir (2 sn → ~5 can), iksir zehri keser', pz.lost > 4.5 && pz.lost < 5.5 && pz.cured, JSON.stringify(pz));
  // 8) parry: block from the moment it is fully reared -> stagger (open to a counter)
  const par = await G((f) => { const g = __G, s = g.SPIDERS[0], P = g.P; __park(s, f[0], f[1], 0); s.hx = f[0]; s.hz = f[1]; P.x = f[0]; P.z = f[1] + 2.6; P.y = g.hAt(P.x, P.z); P.hp = 150; P.poisonT = 0; P.alive = true; P.st = 'move'; s.aware = 1; s.st = 'chase'; s.cd = 0; s.ls = [P.x, P.z];
    let res = null; for (let i = 0; i < 120; i++) { g.GT.clock += 1 / 60; P.inv = 0; if (s.st === 'windup' && s.t > g.SPID.bite.parry + .05 && P.st !== 'block' && P.st !== 'parry') { P.st = 'block'; P.blockAt = g.GT.clock; P.yaw = Math.atan2(s.x - P.x, s.z - P.z); } g.updateSpider(s, 1 / 60);
      if (s.st === 'stagger') { res = { st: s.st, open: s.open(), hp: P.hp, pst: P.st }; break; } }
    P.st = 'move'; return res; }, flat.f);
  log('savuşturma: şahlanmışken blok → örümcek sendeler, açık kalır, can gitmez', !!par && par.open && par.hp === 150, JSON.stringify(par));
  if (process.env.SHOTS) {
    // look-dev: grass off, camera locked on the spider, Kael parked out of frame
    await G((f) => { const g = __G, s = g.SPIDERS[0], P = g.P, o = g.GFXOPT.find((q) => /grass|cim|çim/i.test(q.k)); if (o) { g.SYS[o.k] = o.vals.length - 1; g.gfxCycle(o.k); }
      __park(s, f[0], f[1], 2.4); for (let i = 0; i < 30; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } P.x = f[0] + 30; P.z = f[1] + 30; P.st = 'move';
      g.__lockCam = 1; g.CAM.tx = f[0]; g.CAM.tz = f[1]; g.CAM.ty = g.hAt(f[0], f[1]) + .45; g.CAM.yaw = 1.2; g.CAM.pitch = .32; g.CAM.dist = 3.6; s.dur = 999; g.GT.paused = true; }, flat.f);
    await shot('spider-stand', { wait: 700 });
    await G(() => { const g = __G, s = g.SPIDERS[0]; s.st = 'windup'; s.t = .45; s.rear = 1; s.fang = 1; g.CAM.yaw = 3.6; g.drawSpiders(0); });
    await shot('spider-rear', { wait: 500 });
    await G((f) => { const g = __G, s = g.SPIDERS[0]; g.GT.paused = false; __park(s, f[0], f[1], 2.4); s.dur = 999; __drive(s, { v: 2.5, turn: .4, frames: 75 }); g.CAM.tx = s.x; g.CAM.tz = s.z; g.CAM.yaw = 1.0; g.GT.paused = true; }, flat.f);
    await shot('spider-walk', { wait: 500 });
    await G(() => { const g = __G; g.GT.paused = false; });
  }
  // 9) death: flips onto its back, legs curl, gives XP; leaves foes(); respawns at an altar rest
  const dead = await G(() => { const g = __G, s = g.SPIDERS[0], P = g.P; const xp0 = g.SYS.xp, lv0 = g.SYS.lv; s.st = 'chase'; const k = s.hurt(9999, 0, 1, 'heavy'); if (k && g.onFoeKilled) g.onFoeKilled(s);
    for (let i = 0; i < 90; i++) { g.updateSpider(s, 1 / 60); g.drawSpiders(i / 60); } const up = g.SPID ? s.R.ob.bones[4] : 0;
    return { k, st: s.st, flip: +s.flip.toFixed(2), inFoes: g.foes().includes(s), xp: g.SYS.xp - xp0 + (g.SYS.lv - lv0) * 1000, body: +(s.R.ob.pos[1] - g.hAt(s.x, s.z)).toFixed(2), reach: +s.reach.toFixed(2) }; });
  log('ölüm: sırt üstü döner, bacaklar kıvrılır, XP verir, düşman listesinden çıkar', dead.k && dead.flip === 1 && !dead.inFoes && dead.xp > 0 && dead.body < .35, JSON.stringify(dead));
  if (process.env.SHOTS) { await G(() => { const g = __G, s = g.SPIDERS[0]; g.CAM.tx = s.x; g.CAM.tz = s.z; g.CAM.ty = g.hAt(s.x, s.z) + .3; g.CAM.yaw = 2.2; g.GT.paused = true; }); await shot('spider-dead', { wait: 500 }); await G(() => { __G.GT.paused = false; __G.__lockCam = 0; }); }
  const rev = await G(() => { const g = __G, s = g.SPIDERS[0]; g.restAt && g.restAt(0); return { dead: s.dead, st: s.st, hp: s.hp === s.max, home: Math.hypot(s.x - s.hx, s.z - s.hz) < .01 }; });
  log('sunakta dinlenince örümcek yuvasında dirilir', !rev.dead && rev.st === 'idle' && rev.hp && rev.home, JSON.stringify(rev));
  const mk = await G(() => { const g = __G; return { radar: typeof g.drawRadar, foes: g.foes().filter((f) => f.spider).length }; });
  log('canlı örümcekler düşman listesinde', mk.foes >= 1, JSON.stringify(mk));
  // 10) cost: a whole nest (3 spiders) chasing next to Kael, AI + legs + pose, per frame
  const cost = await G(() => { const g = __G, S = g.SPIDERS.filter((s) => s.group === 'nest1'), P = g.P; for (const s of g.SPIDERS) if (!S.includes(s)) { s.x = s.hx + 5000; }
    P.x = S[0].hx + 6; P.z = S[0].hz; P.y = g.hAt(P.x, P.z); P.alive = true; P.st = 'move'; P.hp = 1e6; for (const s of S) { Object.assign(s, { x: s.hx, z: s.hz, aware: 1, st: 'chase', t: 0, dead: 0, legs: null, flash: 0 }); }
    for (let i = 0; i < 60; i++) { for (const s of S) g.updateSpider(s, 1 / 60); g.drawSpiders(i / 60); }
    const t0 = performance.now(), N = 300; for (let i = 0; i < N; i++) { g.GT.clock += 1 / 60; for (const s of S) g.updateSpider(s, 1 / 60); g.drawSpiders(i / 60); } P.hp = 100;
    return +((performance.now() - t0) / N).toFixed(3); });
  log('maliyet: 3 örümcekli yuva savaşta < 1 ms/kare (bu CPU)', cost < 1, cost + ' ms');
};
