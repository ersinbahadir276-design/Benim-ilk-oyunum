// node test/harness.js test/s-prsreact.js  -> the Snake Priestess shows where a blow lands (PRX, 49v-priestess.js, run 83).
// Before: every blow bowed her chest back a little (g.jolt), from any side. Now a damped spring in her body frame:
// front blow -> head rocks back; behind -> shoved forward; side -> bends away (struck shoulder lifts) and the tail lags;
// the hip vipers rear and turn their heads to the attacker; a parry kicks hardest; heavy blows harder; committed moves
// go on with a smaller kick; settles in ~1.5 s. PRX.on=0 = the old jolt for comparison. SHOTS=1: screenshots.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const hit = (ang, o) => G(([ang, o]) => {
    const g = __G, Q = g.PRIESTESS, P = g.P, dt = 1 / 60, yaw = .6; g.PRX.on = o.off ? 0 : 1; g.GT.paused = true;
    P.x = Q.hx + 30; P.z = Q.hz; P.y = g.hAt(P.x, P.z); P.alive = true; P.hp = 5000; g.SYS.priestess = 0;
    Object.assign(Q, { x: Q.hx, z: Q.hz, y: g.prsFloor(Q.hx, Q.hz), yaw, st: o.st || 'recover', t: 0, recT: 999, dead: 0, hp: 99999, max: 99999, flash: 0, cd: 99, tailCd: 99, boltCd: 99, subCd: 99,
      move: o.st ? 'staff' : null, pz: null, jolt: 0, unseen: 0, kx: 0, kz: 0, vx: 0, vz: 0, spd: 0, aware: 1, phase: 1, rx: null, snT: 0, snA: 0, sg: null, ls: [P.x, P.z] });
    const step = () => { g.GT.clock += dt; g.GT.time += dt; g.GT.dt = dt; if (o.st) { Q.st = o.st; Q.t = Math.min(Q.t, .1); } else { Q.st = 'recover'; } Q.yaw = yaw; Q.x = Q.hx; Q.z = Q.hz; Q.kx = Q.kz = 0; g.updatePriestess(dt); g.drawPriestess(g.GT.time); };
    const c = Math.cos(yaw), sn = Math.sin(yaw), fw = [sn, c], rt = [c, -sn];
    const B = (i) => g.boneW(Q.R.def, i, [0, 0, 0], Q.sc);
    const loc = () => { const rel = (p) => [(p[0] - Q.x) * rt[0] + (p[2] - Q.z) * rt[1], p[1] - Q.y, (p[0] - Q.x) * fw[0] + (p[2] - Q.z) * fw[1]];
      return { h: rel(B(2)), sL: rel(B(3)), sR: rel(B(5)), w: rel(B(0)), tt: rel(B(11)), v0: rel(B(13)), v1: rel(B(15)), t1: rel(B(8)) }; };
    // the idle S-wave of the tail and the swaying vipers move on their own: run the same frames once without the blow
    // (same clock, same pose state) and measure every point against that control run
    const sim = (cb) => { g.GT.time = 500; g.GT.clock = 500; Object.assign(Q, { pz: null, rx: null, snT: 0, sg: null, wph: 0, t: 0, jolt: 0 }); for (let i = 0; i < 60; i++) step(); return cb(); };
    const tm = o.sim || 90, ctl = sim(() => { const out = [loc()]; for (let fr = 0; fr < tm; fr++) { step(); out.push(loc()); } return out; });
    const L0 = sim(() => loc()), a = yaw + ang, d = [-Math.sin(a), -Math.cos(a)];
    if (o.parry) Q.onParried(); else Q.hurt(o.dmg || 18, d[0], d[1], o.kind); const st = Q.st;
    let hf = 0, hb = 0, hx = 0, hxn = 0, lift = 0, drop = 0, nan = false, tail = 0, vip = 0, vipUp = 0, t1y = 0;
    for (let fr = 0; fr < tm; fr++) { step(); const L1 = loc(), C = ctl[fr + 1], L = {}; for (const k in L1) L[k] = L1[k].map((v, j) => v - C[k][j] + ctl[0][k][j]);
      if ([...L.h, ...L.w, ...L.tt].some((v) => !isFinite(v))) nan = true;
      hf = Math.max(hf, L.h[2] - L0.h[2]); hb = Math.min(hb, L.h[2] - L0.h[2]); hx = Math.max(hx, L.h[0] - L0.h[0]); hxn = Math.min(hxn, L.h[0] - L0.h[0]);
      const sl = (L.sL[1] - L.sR[1]) - (L0.sL[1] - L0.sR[1]); if (Math.abs(sl) > Math.abs(lift)) lift = sl; drop = Math.min(drop, L.w[1] - L0.w[1]);
      const tx = L.tt[0] - L0.tt[0]; if (Math.abs(tx) > Math.abs(tail)) tail = tx;
      const vx = ((L.v0[0] - L0.v0[0]) + (L.v1[0] - L0.v1[0])) / 2; if (Math.abs(vx) > Math.abs(vip)) vip = vx;
      vipUp = Math.max(vipUp, ((L.v0[1] - L0.v0[1]) + (L.v1[1] - L0.v1[1])) / 2, -((L.v0[2] - L0.v0[2]) + (L.v1[2] - L0.v1[2])) / 2);
      t1y = Math.max(t1y, Math.abs(L.t1[1] - L0.t1[1])); }
    const rx = Q.rx, settle = rx ? Math.max(Math.abs(rx.p), Math.abs(rx.r), Math.abs(rx.w)) * 1.8 + Math.abs(rx.y) : 0, stEnd = Q.st;
    g.PRX.on = 1; const r3 = (v) => +v.toFixed(3);
    return { st, stEnd, fwd: r3(hf), back: r3(hb), xP: r3(hx), xN: r3(hxn), lift: r3(lift), drop: r3(drop), tail: r3(tail), vip: r3(vip), vipUp: r3(vipUp), t1y: r3(t1y), settle: r3(settle), nan };
  }, [ang, o || {}]);
  const F = await hit(0), Bk = await hit(Math.PI), Lp = await hit(Math.PI / 2), Rn = await hit(-Math.PI / 2);
  log('önden vuruş: baş geriye sallanıyor (≥ 5 cm), öne gitmiyor', F.back <= -.05 && F.fwd < -F.back * .3, JSON.stringify(F));
  log('arkadan vuruş: baş öne itiliyor (≥ 5 cm)', Bk.fwd >= .05 && -Bk.back < Bk.fwd * .3, JSON.stringify(Bk));
  // ang +π/2: attacker on her local +x side, the push goes to −x: head moves to −x, +x (struck) shoulder lifts
  log('yandan: gövde darbeden uzağa eğiliyor (baş ≥ 4 cm yana)', Lp.xN <= -.04 && Rn.xP >= .04, `+x'ten: ${Lp.xN} · −x'ten: ${Rn.xP}`);
  log('vurulan omuz kalkıyor (≥ 3 cm, iki yan ters)', Lp.lift >= .03 && Rn.lift <= -.03, `+x'ten ${Lp.lift} · −x'ten ${Rn.lift}`);
  log('ağır kuyruk yandan vuruşta geride kalıyor (uç ≥ 5 cm, iki yan ters)', Math.abs(Lp.tail) >= .05 && Math.sign(Lp.tail) === -Math.sign(Rn.tail), `+x'ten ${Lp.tail} · −x'ten ${Rn.tail}`);
  log('yılan başları saldırgana dönüyor (≥ 5 cm, saldırgan tarafına) ve şahlanıyor', Lp.vip >= .05 && Rn.vip <= -.05 && F.vipUp >= .03, `+x'ten ${Lp.vip} · −x'ten ${Rn.vip} · şahlanma ${F.vipUp}`);
  log('bel ağırlıkla çöküyor (≥ 1,5 cm)', [F, Bk, Lp, Rn].every((r) => r.drop <= -.015), [F, Bk, Lp, Rn].map((r) => r.drop).join(' '));
  log('kuyruğun yere değen halkası yerinde kalıyor (< 3 cm)', [F, Bk, Lp, Rn].every((r) => r.t1y < .03), [F, Bk, Lp, Rn].map((r) => r.t1y).join(' '));
  log('1,5 sn sonra yay sönüyor (kalan < 5 mm), NaN yok', [F, Bk, Lp, Rn].every((r) => r.settle < .005 && !r.nan), [F, Bk, Lp, Rn].map((r) => r.settle).join(' '));
  const old = await hit(Math.PI, { off: 1 });
  log('eski tepki: arkadan vuruşta bile baş öne gitmiyordu (karşılaştırma)', old.fwd < .02, JSON.stringify(old));
  const hv = await hit(0, { kind: 'heavy' });
  log('ağır vuruş daha sert sarsıyor', -hv.back > -F.back * 1.2, `${-F.back} → ${-hv.back}`);
  const pr = await hit(0, { parry: 1 });
  log('savuşturma: en sert geri sarsılma, sendeleme sürüyor', pr.st === 'stagger' && -pr.back > -F.back * 1.3, `${-F.back} → ${-pr.back} · ${pr.st}`);
  const bz = await hit(0, { st: 'windup' });
  log('saldırı hazırlığında: hamle sürüyor, küçük sarsıntı', bz.st === 'windup' && bz.stEnd === 'windup' && -bz.back > .01 && -bz.back < -F.back * .75, JSON.stringify(bz));
  const cost = await G(() => { const g = __G, o = g.PRIESTESS, t0 = performance.now(); for (let i = 0; i < 2000; i++) { g.prsReact(o, 10, 1, 0); g.prsReactTick(o, 1 / 60); } return (performance.now() - t0) / 2000; });
  log('maliyet küçük (< 0,05 ms / vuruş+kare)', cost < .05, cost.toFixed(4) + ' ms');
  if (process.env.SHOTS) {
    for (const [name, ang] of [['prx-front', 0], ['prx-side', Math.PI / 2]]) {
      await G(([ang]) => { const g = __G, o = g.PRIESTESS, P = g.P; P.x = o.hx + Math.sin(.6 + .9) * 4.5; P.z = o.hz + Math.cos(.6 + .9) * 4.5; P.y = g.hAt(P.x, P.z);
        Object.assign(o, { x: o.hx, z: o.hz, yaw: .6, st: 'recover', t: 0, recT: 999, rx: null, snT: 0, pz: null, hp: 99999, kx: 0, kz: 0, cd: 99 }); for (let i = 0; i < 40; i++) g.updatePriestess(1 / 60);
        const a = .6 + ang; o.hurt(30, -Math.sin(a), -Math.cos(a), 'heavy'); for (let i = 0; i < 8; i++) { o.kx = o.kz = 0; g.updatePriestess(1 / 60); }
        g.CAM.yaw = Math.atan2(o.x - P.x, o.z - P.z) + .5; g.CAM.pitch = .3; P.yaw = g.CAM.yaw + 1.2; g.GT.paused = true; }, [ang]);
      await shot(name, { wait: 600 }); await G(() => { __G.GT.paused = false; });
    }
  }
};
