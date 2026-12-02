// node test/harness.js test/s-foxscout.js  -> the tamed fox scouts (FWARN, 49b-foxes.js): it growls and points at an unaware
// foe near Kael (once per foe), marks it, keeps out of fights (hides on Kael's far side, bolts from close foes) and comes
// back to heel when the fight is over.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });
  const sim = (sec) => G((sec) => { const g = __G; for (let i = 0; i < sec * 60; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); } }, sec);

  // a lone goblin; Kael 20 m east of it; fox 3 tamed at Kael's side; every other foe pushed out of the way
  const set = await G(() => {
    const g = __G, P = g.P; const gob = g.GOBS.find((o) => !o.skel && !o.big && !o.archer && !o.dead && g.depthAt(o.x + 20, o.z) <= 0 && g.depthAt(o.x + 30, o.z) <= 0);
    for (const o of g.foes()) if (o !== gob) { o.x += 5000; o.z += 5000; }
    Object.assign(gob, { st: 'idle', aware: 0, foxSeen: 0, foxMark: 0 });
    P.x = gob.x + 20; P.z = gob.z; P.yaw = -Math.PI / 2; P.crouch = false; P.spd = 0; P.st = 'move'; P.alive = true;
    const f = g.FOXES[3]; f.tame = 1; f.trust = 100; g.foxNear(f); f.lastChest = -1; f.t = 5;
    window.__gob = gob; return { n: g.foes().length, gx: gob.x | 0, gz: gob.z | 0 };
  });
  log('kurulum: yalnız bir goblin, evcil tilki Kael\'in yanında', !!set, JSON.stringify(set));

  await sim(1);
  const w1 = await G(() => { const g = __G, f = g.FOXES[3], o = __gob; const err = Math.abs(g.angd(Math.atan2(o.x - f.x, o.z - f.z), f.yaw));
    return { st: f.st, same: f.warnFoe === o, mark: o.foxMark > 0, aware: o.aware, err: +err.toFixed(2), v: +f.v.toFixed(2), dip: +f.dip.toFixed(2) }; });
  log('20 m ötedeki habersiz goblin: tilki durur, ona döner, başını eğip hırlar, goblin işaretlenir', w1.st === 'warn' && w1.same && w1.mark && w1.err < .35 && w1.v < .3 && w1.dip > .05, JSON.stringify(w1));
  log('hırlama goblini uyandırmaz', w1.aware === 0);

  await sim(4);
  const w2 = await G(() => { const f = __G.FOXES[3]; return { st: f.st, foe: !!f.warnFoe }; });
  log('2,6 sn sonra tilki yanına döner, aynı goblini yeniden göstermez', w2.st === 'pet' && !w2.foe, JSON.stringify(w2));

  // range: 38 m standing -> nothing; crouched -> warn (sneaking widens the scout radius)
  const rng = await G(() => { const g = __G, P = g.P, f = g.FOXES[3], o = __gob; o.foxSeen = 0; o.foxMark = 0; P.x = o.x + 38; P.spd = 1; g.foxNear(f); f.t = 5;
    for (let i = 0; i < 90; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); } const a = f.st; P.crouch = true; for (let i = 0; i < 90; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); } const b = f.st; P.crouch = false; return { stand: a, crouch: b }; });
  log('38 m: ayaktayken uyarmaz, eğilince (gizlenme) uyarır', rng.stand === 'pet' && rng.crouch === 'warn', JSON.stringify(rng));

  // the mark goes away once the foe notices Kael
  const mk = await G(() => { const g = __G, o = __gob; const had = o.foxMark > 0; o.aware = .8; g.FWARN.mT = 0; g.foxMarks(1 / 60); const st = g.FOXES[3]; for (let i = 0; i < 10; i++) g.updateFoxes(1 / 60); o.aware = 0; return { had, after: o.foxMark, fst: st.st }; });
  log('goblin Kael\'i fark edince işaret kalkar ve tilki göstermeyi bırakır', mk.had && mk.after === 0 && mk.fst === 'pet', JSON.stringify(mk));

  // fight: the goblin chases Kael 10 m away -> the fox hides on the far side of Kael
  const hide = await G(() => { const g = __G, P = g.P, f = g.FOXES[3], o = __gob; P.x = o.x + 10; P.z = o.z; g.foxNear(f); f.x = P.x - 2; f.z = P.z + 1; f.t = 5; o.st = 'chase'; o.aware = 1;
    let st0 = null; for (let i = 0; i < 60 * 6; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); if (i === 30) st0 = f.st; }
    const kx = f.x - P.x, kz = f.z - P.z, side = (kx * (P.x - o.x) + kz * (P.z - o.z)) / Math.hypot(P.x - o.x, P.z - o.z);
    return { st0, st: f.st, dK: +Math.hypot(kx, kz).toFixed(1), side: +side.toFixed(1), dG: +Math.hypot(f.x - o.x, f.z - o.z).toFixed(1) }; });
  log('kavga başlayınca tilki 0,5 sn içinde saklanır', hide.st0 === 'hide', JSON.stringify(hide));
  log('tilki Kael\'in goblinin karşı tarafında, ~8 m geride bekler', hide.st === 'hide' && hide.dK > 6 && hide.dK < 10 && hide.side > 5 && hide.dG > 14);

  // a foe 3 m from the fox -> it bolts away
  const bolt = await G(() => { const g = __G, f = g.FOXES[3], o = __gob; o.x = f.x + 3; o.z = f.z; const d0 = Math.hypot(f.x - o.x, f.z - o.z); let vmax = 0;
    for (let i = 0; i < 60; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); vmax = Math.max(vmax, f.v); } return { d0: +d0.toFixed(1), d1: +Math.hypot(f.x - o.x, f.z - o.z).toFixed(1), vmax: +vmax.toFixed(1) }; });
  log('3 m yakındaki uyanık düşmandan koşarak uzaklaşır', bolt.d1 > bolt.d0 + 2 && bolt.vmax > 3, JSON.stringify(bolt));

  // no chest sniffing during a fight
  const sn = await G(() => { const g = __G, P = g.P, f = g.FOXES[3]; let s = false; P.spd = 0; for (let i = 0; i < 60 * 4; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); if (f.st === 'sniff') s = true; } return s; });
  log('kavgada sandık koklamaz', sn === false);

  // the goblin dies -> after ~3 s calm the fox comes back to heel
  const back = await G(() => { const g = __G, P = g.P, f = g.FOXES[3], o = __gob; o.dead = 1; o.st = 'dead'; let n = 0; for (; n < 60 * 10 && f.st === 'hide'; n++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); }
    for (let i = 0; i < 60 * 4; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); } return { sec: +(n / 60).toFixed(1), st: f.st, d: +Math.hypot(f.x - P.x, f.z - P.z).toFixed(1) }; });
  log('kavga bitince ~3 sn sonra Kael\'in yanına döner (ya da yine sandık koklar)', (back.st === 'pet' || back.st === 'sniff') && back.sec > 2.5 && back.sec < 4 && back.d < 4, JSON.stringify(back));

  // FWARN.on=0 -> the fox just follows
  const off = await G(() => { const g = __G, P = g.P, f = g.FOXES[3], o = __gob; Object.assign(o, { dead: 0, st: 'idle', aware: 0, foxSeen: 0, foxMark: 0 }); o.x = P.x - 20; o.z = P.z; g.FWARN.on = 0;
    let w = false; for (let i = 0; i < 120; i++) { g.GT.clock += 1 / 60; g.updateFoxes(1 / 60); if (f.st === 'warn') w = true; } g.FWARN.on = 1; return w; });
  log('FWARN.on=0: uyarı yok (eski davranış)', off === false);

  // look-dev: the fox pointing at the goblin
  if (process.env.SHOTS) {
    await G(() => { const g = __G, f = g.FOXES[3], o = __gob, P = g.P; o.foxSeen = 0; g.foxGrass(0); g.foxNear(f); f.t = 5; g.GT.paused = false; g.CAM.tx = P.x; g.CAM.tz = P.z; });
    await page.waitForTimeout(2000); await shot('foxscout-warn');
  }
};
