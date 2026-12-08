// node test/harness.js test/s-gear.js  -> Lena's crafted gear drawn on Kael (src/49l-gear.js, run 64): the hip quiver
// (pendulum, strap limit, thigh collision) and the belt pouch show only once crafted, never cut into the right thigh while
// idling / walking / sprinting / crouching / side-stepping, survive jumps, dodges and teleports, and GEAR.on=0 hides them.
// SHOTS=1 also writes look-dev shots (gear-side, gear-back, gear-sprint).
module.exports = async ({ G, log, shot }) => {
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; });
  const r = await G(() => {
    const g = __G, P = g.P, DT = 1 / 60, o = {};
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(); } };
    const calm = () => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } };
    const fresh = (x, z, yaw) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, inv: 0, pinBy: null, alive: true, air: false, yaw, vx: 0, vz: 0, vy: 0, crouch: false }); P.rag.ang = 0; g.IN.mx = 0; g.IN.mz = 0; P.sprintHeld = false; calm(); };
    const vis = () => { g.drawGear(); return [!!(g.GEAR.q && g.GEAR.q.vis), !!(g.GEAR.b && g.GEAR.b.vis)]; };
    const bad = () => g.GEAR.s && (!g.GEAR.s.b.every(isFinite) || !Array.from(g.GEAR.s.M).every(isFinite));
    g.SYS.craft = {}; fresh(30, 420, 0); sim(.3); o.none = vis();
    g.SYS.craft = { bag: 1 }; sim(.1); o.bag = vis();
    g.SYS.craft = { bag: 1, cloak: 1, quiver: 1 }; sim(1.5); o.all = vis(); o.idle = g.GEAR.last;
    // hook and pouch placement relative to the hips (model space, hero rest pose)
    const hk = g.heroLocal(g.GEAR.s.h), hp = g.SK.GP[g.HB.hips]; o.hook = [hk[0] - hp[0], hk[1] - hp[1], hk[2] - hp[2]].map((v) => +v.toFixed(3));
    const bp = g.heroLocal([g.GEAR.b.M[12], g.GEAR.b.M[13], g.GEAR.b.M[14]]); o.bagL = [bp[0] - hp[0], bp[1] - hp[1], bp[2] - hp[2]].map((v) => +v.toFixed(3));
    // the hanging direction in model space: bottom below the hook, mouth tilted forward
    const bl = g.heroLocal(g.GEAR.s.b); o.hang = [bl[0] - hk[0], bl[1] - hk[1], bl[2] - hk[2]].map((v) => +v.toFixed(3));
    const run = (name, setup, secs) => { let clr = 9, ang = 0, amin = 9, nan = false; setup(); sim(secs, () => { const l = g.GEAR.last; clr = Math.min(clr, l.clear); ang = Math.max(ang, l.ang); amin = Math.min(amin, l.ang); if (bad()) nan = true; });
      g.IN.mx = 0; g.IN.mz = 0; P.sprintHeld = false; P.crouch = false; o[name] = { clr: +clr.toFixed(3), ang: +ang.toFixed(3), swing: +(ang - amin).toFixed(3), nan }; };
    fresh(30, 420, 0); sim(1);
    run('walk', () => { g.IN.mz = .5; }, 2);
    run('sprint', () => { g.IN.mz = 1; P.sprintHeld = true; }, 2.5);
    sim(1.5); o.settle = g.GEAR.last;
    run('crouch', () => { P.crouch = true; g.IN.mz = 1; }, 2);
    run('side', () => { g.IN.mx = -1; }, 1.5);
    run('backstep', () => { g.IN.mz = -1; }, 1.5);
    run('turn', () => { g.IN.mz = 1; P.sprintHeld = true; }, .2); for (let k = 0; k < 4; k++) run('turn', () => { g.IN.mx = k % 2 ? 1 : -1; g.IN.mz = -1; }, .35);
    let nan = false; P.st = 'move'; g.press('jump'); sim(1.4, () => { if (bad()) nan = true; }); fresh(30, 420, 0); sim(.3); g.startDodge && g.startDodge(0, 1); sim(1, () => { if (bad()) nan = true; }); o.jumpNan = nan;
    // teleport: no fling (the pendulum restarts at rest)
    sim(.5); g.tp(200, 300); sim(1 / 60); o.tpAng = g.GEAR.last.ang; o.tpV = +Math.hypot(...g.GEAR.s.v).toFixed(2); g.tp(30, 420); sim(.5);
    // story frame (dt=0): deterministic, no drift
    const b0 = g.GEAR.s.b.slice(); g.gearSim(g.PM, 0); g.gearSim(g.PM, 0); o.dt0 = Math.hypot(...b0.map((v, i) => v - g.GEAR.s.b[i]));
    // hidden while the hero is hidden, and with GEAR.on=0
    g.HERO.armor.vis = false; const lv = g.HERO.lod && g.HERO.lod.vis; if (g.HERO.lod) g.HERO.lod.vis = false; o.heroHidden = vis(); g.HERO.armor.vis = true; if (g.HERO.lod) g.HERO.lod.vis = lv;
    g.GEAR.on = 0; sim(.1); o.off = vis(); g.GEAR.on = 1; sim(.2); o.back = vis();
    const t0 = performance.now(); for (let i = 0; i < 400; i++) g.gearSim(g.PM, DT); o.ms = +((performance.now() - t0) / 400).toFixed(4);
    return o;
  });
  console.log(JSON.stringify(r));
  log('işlenmeden önce sadak ve kese görünmüyor', !r.none[0] && !r.none[1], JSON.stringify(r.none));
  log('yalnız Av Torbası: kese görünüyor, sadak görünmüyor', !r.bag[0] && r.bag[1], JSON.stringify(r.bag));
  log('Sadak yapılınca: ikisi de görünüyor', r.all[0] && r.all[1], JSON.stringify(r.all));
  log('sadak sağ kalçada kemer hizasında asılı (x −0,27…−0,36, kalça kemiğinin 0–14 cm altı)', r.hook[0] < -.27 && r.hook[0] > -.36 && r.hook[1] < 0 && r.hook[1] > -.14, JSON.stringify(r.hook));
  log('sadak aşağı sarkıyor, ağzı öne eğik (dip geride ve dışarıda)', r.hang[1] < -.35 && r.hang[2] < -.08 && r.hang[0] < 0, JSON.stringify(r.hang));
  log('kese sol kalçada (x +0,26…+0,34)', r.bagL[0] > .26 && r.bagL[0] < .34 && r.bagL[1] < 0 && r.bagL[1] > -.15, JSON.stringify(r.bagL));
  log('beklerken sadak dinlenme açısına yakın (< 0,2 rad) ve uyluğun dışında', r.idle.ang < .2 && r.idle.clear > -.005, JSON.stringify(r.idle));
  for (const [k, n] of [['walk', 'yürüyüş'], ['sprint', 'depar'], ['crouch', 'çömelerek yürüyüş'], ['side', 'yan adım'], ['backstep', 'geri adım'], ['turn', 'ani dönüşler']])
    log(`${n}: sadak uyluğa girmiyor (≥ −1 cm), kayış sınırını aşmıyor, NaN yok`, r[k].clr > -.01 && r[k].ang <= .751 && !r[k].nan, JSON.stringify(r[k]));
  log('depar: sadak sallanıyor (≥ 0,05 rad salınım)', r.sprint.swing >= .05, r.sprint.swing);
  log('durunca sadak geri sakinleşiyor', r.settle.ang < .2, JSON.stringify(r.settle));
  log('zıplama ve kaçınmada NaN yok', !r.jumpNan);
  log('ışınlanma sadağı savurmuyor', r.tpAng < .2 && r.tpV < 2, r.tpAng + ' rad, ' + r.tpV + ' m/s');
  log('hikâye karesi (dt=0) durumu bozmaz', r.dt0 < 1e-6, r.dt0);
  log('kahraman gizliyken ekipman da gizli', !r.heroHidden[0] && !r.heroHidden[1], JSON.stringify(r.heroHidden));
  log('GEAR.on=0 ikisini de gizler, açınca geri gelir', !r.off[0] && !r.off[1] && r.back[0] && r.back[1], JSON.stringify([r.off, r.back]));
  log('maliyet < 0,05 ms/kare', r.ms < .05, r.ms + ' ms');
  if (process.env.SHOTS) {
    const cam = (yawOff, dist, ty) => G(([yawOff, dist, ty]) => { const g = __G, P = g.P; g.__lockCam = 1; g.CAM.yaw = P.yaw + yawOff; g.CAM.dist = dist; g.CAM.pitch = .1; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + ty; }, [yawOff, dist, ty]);
    await G(() => { const g = __G, P = g.P; g.tp(30, 420); P.yaw = 0; g.IN.mz = 0; for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } });
    for (const [n, a] of [['gear-a', 0], ['gear-b', Math.PI / 2], ['gear-c', Math.PI], ['gear-d', -Math.PI / 2], ['gear-e', Math.PI * .75]]) { await cam(a, 1.5, .85); await shot(n, { wait: 400 }); }
    await G(() => { const g = __G, P = g.P; g.IN.mz = 1; P.sprintHeld = true; for (let i = 0; i < 70; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } });
    await cam(Math.PI / 2 + Math.PI, 3, 1); await shot('gear-sprint', { wait: 400 });
  }
};
