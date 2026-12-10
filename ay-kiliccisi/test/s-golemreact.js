// node test/harness.js test/s-golemreact.js  -> rock golems show where a blow lands (GRX, 49t-golems.js, run 82).
// Golems never flinch (state and attack go on), but a damped spring tips the stone body: front blow -> head rocks back;
// behind (rune core) -> shoved forward + core flare; side -> tilts away from the blow (struck shoulder lifts) + chest twist.
// Feet stay planted (legs solved under the body); settles in ~1.5 s; heavy blows kick harder, a committed golem less.
// GRX.on=0 = the old reaction (a small backward jolt whatever the direction) for comparison. SHOTS=1: screenshots.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G, o = g.GOLEMS[0];
    for (let r = 0; r < 1300; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = o.hx + Math.cos(a) * r, z = o.hz + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) === 'lair') continue; let ok = true; for (let k = -9; k <= 9 && ok; k += 3) for (let j = -9; j <= 9 && ok; j += 3) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .05 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // hit golem 0 from direction ang (0 = Kael in front), track head / shoulders in the golem's frame for 1.5 s
  const hit = (ang, o) => G(([f, ang, o]) => {
    const g = __G, G0 = g.GOLEMS[0], dt = 1 / 60, yaw = .6; g.GRX.on = o.off ? 0 : 1;
    for (const q of g.GOLEMS) if (q !== G0) { q.x = q.hx + 5000; q.z = q.hz; }
    const P = g.P; P.x = f[0] + 90; P.z = f[1] + 90; P.alive = true; P.hp = 5000;
    Object.assign(G0, { x: f[0], z: f[1], hx: f[0], hz: f[1], y: g.hAt(f[0], f[1]), yaw, st: o.st || 'idle', t: o.st ? .1 : -999, dead: 0, vx: 0, vz: 0, spd: 0, legs: null, by: null, roll: 0, kx: 0, kz: 0, aware: 1, hp: 9999, max: 180, _yw: undefined, wy: 0, flash: 0, cd: 99, thCd: 99, move: o.st ? 'swipe' : null, rock: null, crouch: 0, glow: 1, pz: null, jolt: 0, unseen: 0, ls: [P.x, P.z], rx: null, coreT: 0, openAt: -9, hitDone: true });
    const step = () => { g.GT.clock += dt; g.GT.time += dt; G0.t = o.st ? Math.min(G0.t, .1) : -999; if (!o.st) G0.st = 'idle'; G0.yaw = yaw; g.updateGolem(G0, dt); };
    for (let i = 0; i < 60; i++) step(); g.drawGolems(g.GT.time);
    const c = Math.cos(yaw), sn = Math.sin(yaw), fw = [sn, c], rt = [c, -sn];
    const B = (i) => g.boneW(G0.R.def, i, [0, 0, 0], G0.sc);
    const loc = () => { const pv = B(0), h = B(2), sL = B(3), sR = B(5), rel = (p) => [(p[0] - pv[0]) * rt[0] + (p[2] - pv[2]) * rt[1], p[1] - pv[1], (p[0] - pv[0]) * fw[0] + (p[2] - pv[2]) * fw[1]];
      return { h: rel(h), sL: rel(sL), sR: rel(sR), y: pv[1] }; };
    const L0 = loc(), feet0 = G0.legs.map((q) => q.p.slice()), a = yaw + ang, d = [-Math.sin(a), -Math.cos(a)], em0 = G0.R.ob.em[2];
    G0.hurt(o.dmg || 18, d[0], d[1], o.kind); const st = G0.st; G0.kx = G0.kz = 0;
    let hf = 0, hb = 0, hx = 0, hxn = 0, lift = 0, drop = 0, plant = 0, nan = false, core = 0;
    for (let fr = 0; fr < 90; fr++) { step(); g.drawGolems(g.GT.time); const L = loc();
      if ([L.y, ...L.h].some((v) => !isFinite(v))) nan = true;
      hf = Math.max(hf, L.h[2] - L0.h[2]); hb = Math.min(hb, L.h[2] - L0.h[2]); hx = Math.max(hx, L.h[0] - L0.h[0]); hxn = Math.min(hxn, L.h[0] - L0.h[0]);
      const sl = (L.sL[1] - L.sR[1]) - (L0.sL[1] - L0.sR[1]); if (Math.abs(sl) > Math.abs(lift)) lift = sl; drop = Math.min(drop, L.y - L0.y);
      core = Math.max(core, G0.R.ob.em[2] - em0);
      G0.legs.forEach((q, l) => { if (!q.sw) plant = Math.max(plant, Math.hypot(q.p[0] - feet0[l][0], q.p[2] - feet0[l][2])); }); }
    const rx = G0.rx, settle = rx ? Math.max(Math.abs(rx.p), Math.abs(rx.r), Math.abs(rx.w)) * 1.6 + Math.abs(rx.y) : 0; // spring residual, as head displacement (m); the idle chest bob is not part of it
    g.GRX.on = 1; const r3 = (v) => +v.toFixed(3);
    return { st, fwd: r3(hf), back: r3(hb), xP: r3(hx), xN: r3(hxn), lift: r3(lift), drop: r3(drop), plant: r3(plant), settle: r3(settle), core: r3(core), nan };
  }, [flat, ang, o || {}]);
  const F = await hit(0), Bk = await hit(Math.PI), Lp = await hit(Math.PI / 2), Rn = await hit(-Math.PI / 2);
  log('golem sendelemiyor: sarsılma durumu yok, kovalamaya geçiyor', [F, Bk, Lp, Rn].every((r) => r.st === 'chase'), [F, Bk, Lp, Rn].map((r) => r.st).join(' '));
  log('önden vuruş: baş geriye sallanıyor (≥ 6 cm), öne gitmiyor', F.back <= -.06 && F.fwd < -F.back * .3, JSON.stringify(F));
  log('arkadan (çekirdek): baş öne itiliyor (≥ 6 cm)', Bk.fwd >= .06 && -Bk.back < Bk.fwd * .3, JSON.stringify(Bk));
  log('arkadan vuruş önden vuruştan sert (çekirdek ×1,35)', Bk.fwd > -F.back * 1.15, `${-F.back} → ${Bk.fwd}`);
  log('çekirdek vuruşunda rünler parlıyor', Bk.core > .5 && F.core < .05, `ön ${F.core} · arka ${Bk.core}`);
  // ang +π/2: attacker on the golem's local +x side, the push goes to −x: head moves to −x, +x (struck) shoulder lifts
  log('yandan: gövde darbeden uzağa yatıyor (baş ≥ 5 cm yana)', Lp.xN <= -.05 && Rn.xP >= .05, `+x'ten: ${Lp.xN} · −x'ten: ${Rn.xP}`);
  log('vurulan omuz kalkıyor (≥ 3 cm, iki yan ters)', Lp.lift >= .03 && Rn.lift <= -.03, `+x'ten ${Lp.lift} · −x'ten ${Rn.lift}`);
  log('gövde ağırlıkla çöküyor (≥ 1,5 cm)', [F, Bk, Lp, Rn].every((r) => r.drop <= -.015), [F, Bk, Lp, Rn].map((r) => r.drop).join(' '));
  log('1,5 sn sonra yay sönüyor (kalan < 5 mm)', [F, Bk, Lp, Rn].every((r) => r.settle < .005), [F, Bk, Lp, Rn].map((r) => r.settle).join(' '));
  log('NaN yok, basan ayaklar yerinde (< 1 cm)', [F, Bk, Lp, Rn].every((r) => !r.nan && r.plant < .01), [F, Bk, Lp, Rn].map((r) => r.plant).join(' '));
  const old = await hit(Math.PI, { off: 1 });
  log('eski tepki: arkadan vuruşta bile baş geriye gidiyordu (karşılaştırma)', old.fwd < .02, JSON.stringify(old));
  const hv = await hit(0, { kind: 'heavy' });
  log('ağır vuruş daha sert sarsıyor', -hv.back > -F.back * 1.2, `${-F.back} → ${-hv.back}`);
  const bz = await hit(0, { st: 'windup' });
  log('saldırı hazırlığındaki golem saldırıyı sürdürüyor, küçük sarsıntı', bz.st === 'windup' && -bz.back > .01 && -bz.back < -F.back * .75, JSON.stringify(bz));
  const cost = await G(() => { const g = __G, o = g.GOLEMS[0], t0 = performance.now(); for (let i = 0; i < 2000; i++) { o.hurt(1, 1, 0); o.hp = 9999; g.golReactTick(o, 1 / 60); } return (performance.now() - t0) / 2000; });
  log('maliyet küçük (< 0,05 ms / vuruş+kare)', cost < .05, cost.toFixed(4) + ' ms');
  if (process.env.SHOTS) {
    for (const [name, ang] of [['grx-front', 0], ['grx-back', Math.PI], ['grx-side', Math.PI / 2]]) {
      await G(([f, ang]) => { const g = __G, o = g.GOLEMS[0], P = g.P; Object.assign(o, { x: f[0], z: f[1], y: g.hAt(f[0], f[1]), yaw: .6, st: 'idle', t: -999, legs: null, by: null, rx: null, hp: 9999, kx: 0, kz: 0, crouch: 0, glow: 1, pz: null, cd: 99, thCd: 99 });
        P.x = f[0] + Math.sin(.6 + 1.9) * 6; P.z = f[1] + Math.cos(.6 + 1.9) * 6; for (let i = 0; i < 40; i++) g.updateGolem(o, 1 / 60);
        const a = .6 + ang; o.hurt(30, -Math.sin(a), -Math.cos(a), 'heavy'); o.kx = o.kz = 0; for (let i = 0; i < 9; i++) g.updateGolem(o, 1 / 60); g.GT.paused = true; }, [flat, ang]);
      await shot(name, { wait: 600 }); await G(() => { __G.GT.paused = false; });
    }
  }
};
