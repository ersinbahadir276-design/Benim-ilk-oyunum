// run 77: manual bow aim (hold YAY, drag, release). node test/harness.js test/s-bowaim.js   (SHOTS=1 for look-dev)
module.exports = async ({ G, log, page, shot }) => {
  const setup = () => G(() => { const g = __G, P = g.P, X = g.X; g.GT.paused = true;
    window.__sim = (n, f) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); if (f && f(i)) return i; } return n; };
    // a quiet open spot in the meadow, foes moved away
    const w = g.wolves.find((x) => !x.dead && !x.boss && !x.tame); window.__w = w;
    for (const o of g.GOBS) o.x += 900; for (const o of g.wolves) if (o !== w) o.x += 900;
    g.tp(w.x, w.z + 16); P.yaw = Math.PI; g.CAM.yaw = Math.PI; P.st = 'move'; P.t = 0; P.sta = 100; P.lock = null; P.bowCd = 0; P.alive = true; P.hp = X.maxHP();
    w.st = 'idle'; w.aware = 0; w.hp = w.max = 400; w.x = P.x; w.z = P.z - 16; w.hx = w.x; w.hz = w.z; w.spd = 0; w.vx = w.vz = 0;
    return true; });
  await setup();
  // 1) tap: unchanged auto shot
  const tap = await G(() => { const g = __G, P = g.P, w = window.__w; const h0 = w.hp; g.bowAimDown(); __sim(3); g.bowAimUp(); let aimOn = 0; __sim(90, () => { if (g.BAIM.on) aimOn = 1; w.x = g.P.x; w.z = g.P.z - 16; w.st = 'idle'; }); return { dmg: h0 - w.hp, aimOn, st: P.st }; });
  log('dokunma (kısa basış): eski otomatik atış, nişan modu açılmıyor', tap.dmg > 0 && !tap.aimOn && tap.st === 'move', JSON.stringify(tap));
  await setup();
  // 2) hold: the draw freezes, aim mode, camera closes in
  const hold = await G(() => { const g = __G, P = g.P, B = g.BAIM, d0 = g.CAM.dist; P.bowCd = 0; g.bowAimDown(); let onAt = -1; const n0 = g.ARROWS.filter((a) => a.on).length;
    __sim(120, (i) => { if (B.on && onAt < 0) onAt = i; });
    return { on: B.on, onAt, st: P.st, shot: P.shot, t: +(P.t - (P.shOff || 0)).toFixed(3), arrows: g.ARROWS.filter((a) => a.on).length - n0, dist: +g.CAM.dist.toFixed(2), d0, sim: !!B.sim, tip: !!(g.BOWD.tip && g.BOWD.tip.every(isFinite)) }; });
  log('basılı tutunca tam çekişte duruyor, ok çıkmıyor, nişan açık', hold.on && hold.st === 'shoot' && !hold.shot && Math.abs(hold.t - 0.405) < 0.01 && hold.arrows === 0 && hold.tip, JSON.stringify(hold));
  log('nişanda kamera omuza yaklaşıyor, yörünge hesaplanıyor', hold.dist < 3.3 && hold.d0 > 4 && hold.sim, JSON.stringify(hold));
  // 3) the assist found the wolf in front; the predicted flight ends on it
  const pred = await G(() => { const g = __G, B = g.BAIM, S = B.sim; return { foe: S.foe === window.__w, hit: S.hit === window.__w, pts: S.pts.length }; });
  log('nişan yardımı öndeki kurdu seçiyor, tahmini yörünge kurda değiyor', pred.foe && pred.hit, JSON.stringify(pred));
  // 4) drag: turning away 40° and up — the wolf is no longer picked, Kael and the camera turn with the aim
  const drag = await G(() => { const g = __G, P = g.P, B = g.BAIM; const y0 = B.yaw, p0 = B.pit; for (let i = 0; i < 20; i++) { g.bowAimDrag(-6.7, -3); __sim(1); } __sim(30);
    return { dy: +(B.yaw - y0).toFixed(3), dp: +(B.pit - p0).toFixed(3), foe: !!B.foe, hit: !!B.sim.hit, pyaw: +g.angd(P.yaw, B.yaw).toFixed(3), cyaw: +g.angd(g.CAM.yaw, B.yaw).toFixed(3), bowT: !!P.bowT, st: P.st }; });
  log('sürükleme: sola ~40° ve yukarı; Kael ve kamera nişanı izliyor, hedef bırakılıyor', drag.dy > .6 && drag.dp > .2 && !drag.foe && Math.abs(drag.pyaw) < .05 && Math.abs(drag.cyaw) < .05 && !drag.bowT && drag.st === 'shoot', JSON.stringify(drag));
  // 5) release: the arrow flies down the aimed line, the wolf is not hit
  const rel = await G(() => { const g = __G, P = g.P, B = g.BAIM, w = window.__w, h0 = w.hp; const pred = B.sim.end.slice(); g.bowAimUp(); __sim(2); const a = g.ARROWS.filter((x) => x.on).sort((p, q) => q.life - p.life)[0];
    const ay = a ? Math.atan2(a.vx, a.vz) : null, ap = a ? Math.atan2(a.vy, Math.hypot(a.vx, a.vz)) : null; let land = null; __sim(200, () => { if (a && a.stuck && !land) land = [a.x, a.y, a.z]; return false; });
    return { arrow: !!a, yawErr: a ? +g.angd(ay, B.yaw).toFixed(3) : null, ap: ap && +ap.toFixed(3), pit: +B.pit.toFixed(3), wolf: h0 - w.hp, land: land && land.map((v) => +v.toFixed(1)), pred: pred.map((v) => +v.toFixed(1)), err: land ? +Math.hypot(land[0] - pred[0], land[2] - pred[2]).toFixed(2) : null, on: B.on, st: P.st, dist: +g.CAM.dist.toFixed(2) }; });
  log('bırakınca ok nişan yönünde çıkıyor, kurda değmiyor', rel.arrow && Math.abs(rel.yawErr) < .03 && rel.ap > .15 && rel.wolf === 0, JSON.stringify(rel));
  log('ok tahmin edilen noktaya düşüyor (< 1.5 m)', rel.land && rel.err !== null && rel.err < 1.5, JSON.stringify(rel));
  log('atıştan sonra nişan kapanıyor, kamera geri çekiliyor', !rel.on && rel.st === 'move' && rel.dist > 4.5, JSON.stringify(rel));
  // 6) a held aim, dragged back onto the wolf: the assist picks it again and the arrow hits
  await setup();
  const back = await G(() => { const g = __G, P = g.P, B = g.BAIM, w = window.__w; P.bowCd = 0; const pin = () => { w.x = P.x; w.z = P.z - 16; w.st = 'idle'; w.aware = 0; }; g.bowAimDown(); __sim(200, () => { pin(); return B.on; }); __sim(5, pin); g.bowAimDrag(-80, 0); __sim(10, pin); const off = !!B.foe, offK = B.foe && [B.foe.kind || B.foe.type || '?', Math.round(B.foe.x - P.x), Math.round(B.foe.z - P.z)], y1 = B.yaw; g.bowAimDrag(80, 0); __sim(10, pin); const on = B.foe === w, dbg = { offK, y1, y2: B.yaw, wx: w.x - P.x, wz: w.z - P.z, foe: B.foe && (B.foe.kind || '?'), sta: P.st, onA: B.on }; const h0 = w.hp; g.bowAimUp(); __sim(90, () => { w.x = P.x; w.z = P.z - 16; w.st = 'idle'; }); return { off, on, dmg: h0 - w.hp, dbg }; });
  log('nişanı kurda geri çevirince yardım tekrar seçiyor, ok isabet ediyor', !back.off && back.on && back.dmg > 0, JSON.stringify(back));
  // 7) dodge cancels: no arrow, Kael dodges, no stamina left in the bow
  await setup();
  const cancel = await G(() => { const g = __G, P = g.P, B = g.BAIM; P.bowCd = 0; g.bowAimDown(); __sim(200, () => B.on); __sim(5); const n0 = g.ARROWS.filter((a) => a.on).length; g.press('dodge'); __sim(2); const st = P.st; g.bowAimUp(); __sim(40); return { st, on: B.on, arrows: g.ARROWS.filter((a) => a.on).length - n0 }; });
  log('KAÇIN nişanı iptal ediyor: ok yok, kaçınma başlıyor', cancel.st === 'dodge' && !cancel.on && cancel.arrows === 0, JSON.stringify(cancel));
  // 8) holding costs stamina; at zero the arrow is loosed by itself
  await setup();
  const tired = await G(() => { const g = __G, P = g.P, B = g.BAIM; P.bowCd = 0; g.bowAimDown(); P.sta = 8; let shotAt = -1; const n0 = g.ARROWS.filter((a) => a.on).length; __sim(400, (i) => { if (P.shot && shotAt < 0) shotAt = i; return shotAt >= 0; }); const r = { shotAt, held: B.held, sta: +P.sta.toFixed(1), arrows: g.ARROWS.filter((a) => a.on && a.owner === 'hero' && a.life > 3.9).length }; g.bowAimUp(); __sim(30); return r; });
  log('tutmak dayanıklılık harcıyor; bitince ok kendiliğinden çıkıyor', tired.shotAt > 100 && tired.shotAt < 200 && !tired.held && tired.arrows === 1, JSON.stringify(tired));
  // 9) real touch: hold the YAY button with a finger and drag it (Playwright touch via CDP)
  await setup();
  const box = await page.evaluate(() => { const r = document.getElementById('bBow').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.evaluate(() => { __G.GT.paused = false; __G.P.bowCd = 0; });
  const cdp = await page.context().newCDPSession(page);
  const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  await tp('touchStart', box.x, box.y); await page.waitForTimeout(1600);
  const t1 = await G(() => ({ on: __G.BAIM.on, held: __G.BAIM.held, yaw: __G.BAIM.yaw }));
  for (let i = 1; i <= 10; i++) { await tp('touchMove', box.x - i * 6, box.y - i * 2); await page.waitForTimeout(30); }
  const t2 = await G(() => ({ yaw: __G.BAIM.yaw, pit: __G.BAIM.pit, cv: !!document.getElementById('aimcv') && document.getElementById('aimcv').style.display === 'block' }));
  if (process.env.SHOTS) await shot('bowaim-hold', { wait: 100 });
  await tp('touchEnd'); await page.waitForTimeout(900);
  const t3 = await G(() => ({ on: __G.BAIM.on, held: __G.BAIM.held, st: __G.P.st, cv: document.getElementById('aimcv').style.display }));
  await page.evaluate(() => { __G.GT.paused = true; });
  log('gerçek dokunuş: YAY basılı → nişan; parmak sürüklenince nişan dönüyor; kalkınca atış', t1.on && t1.held && t2.yaw - t1.yaw > .2 && t2.cv && !t3.on && !t3.held && t3.cv === 'none', JSON.stringify({ t1, t2, t3 }));
  // 10) cost
  await setup();
  const cost = await G(() => { const g = __G, P = g.P; P.bowCd = 0; g.bowAimDown(); __sim(60); const t0 = performance.now(); for (let i = 0; i < 300; i++) g.bowAimSim(); const ms = (performance.now() - t0) / 300; g.bowAimUp(); __sim(40); return { ms: +ms.toFixed(3) }; });
  log('yörünge tahmini ucuz (< 0.3 ms/kare)', cost.ms < 0.3, JSON.stringify(cost));
};
module.exports.pauseAtStart = true;
