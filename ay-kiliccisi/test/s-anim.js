// Kahraman animasyonu: yürüyüş/koşu döngüsü (topuk vuruşu, parmak itişi, leğen dönüşü), duruş (nefes, ağırlık aktarımı), Rüzgâr saplaması
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; g.tp(30, 420); g.P.yaw = 0; for (let i = 0; i < 30; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } document.querySelectorAll('.btn,#notes,#quest,#hudp,#radar,#compass,#meat').forEach((e) => e.style.display = 'none'); });
  // pose channels sampled over one gait cycle
  const gait = await G(() => { const g = __G, P = g.P, IN = g.IN, DT = 1 / 60; IN.mx = 0; IN.mz = 1; const S = { LftX: [], pelY: [], pelZ: [], Lkn: [], foot: [] };
    for (let i = 0; i < 150; i++) { g.GT.time += DT; g.step(DT); if (i > 60) { for (const k of ['LftX', 'pelY', 'pelZ', 'Lkn']) S[k].push(P.ps[k]); const f = g.mpt(g.PM, g.SK.GP[g.HB.leftFoot]); S.foot.push(f[1] - g.hAt(f[0], f[2])); } }
    IN.mx = 0; IN.mz = 0; const rng = (a) => +(Math.max(...a) - Math.min(...a)).toFixed(3); return { spd: +P.spd.toFixed(2), st: P.st, LftX: rng(S.LftX), pelY: rng(S.pelY), pelZ: rng(S.pelZ), Lkn: rng(S.Lkn), footMin: +Math.min(...S.foot).toFixed(3), nan: Object.values(P.ps).some((v) => !isFinite(v)) }; });
  log('yürüyüş: ayak bileği topuk/parmak hareketi', gait.LftX > .1, JSON.stringify(gait));
  log('yürüyüş: leğen dönüyor ve yana eğiliyor', gait.pelY > .05 && gait.pelZ > .03);
  log('yürüyüş: ayak zemine gömülmüyor', gait.footMin > -.06, gait.footMin);
  log('poz değerleri sonlu', !gait.nan);
  const idle = await G(() => { const g = __G, P = g.P, DT = 1 / 60; const a = [], b = []; for (let i = 0; i < 600; i++) { g.GT.time += DT; g.step(DT); a.push(P.ps.chX); b.push(P.ps.pelZ); } const rng = (x) => +(Math.max(...x) - Math.min(...x)).toFixed(3); return { st: P.st, chX: rng(a), pelZ: rng(b) }; });
  log('duruş: nefes alıp veriyor ve ağırlık aktarıyor', idle.chX > .02 && idle.pelZ > .03, JSON.stringify(idle));
  const cam = (a, d, p, ty) => G(([a, d, p, ty]) => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + a; g.CAM.dist = d; g.CAM.pitch = p; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + ty; }, [a, d, p, ty]);
  await cam(1.57, 3.6, .05, 1.0); await shot('anim-idle', { wait: 300 });
  // freeze the gait at contact and at passing for side-view shots
  for (const [nm, ph] of [['anim-contact', Math.PI / 2], ['anim-passing', 0]]) {
    await G((ph) => { const g = __G, P = g.P, IN = g.IN, DT = 1 / 60; IN.mx = 0; IN.mz = 1; for (let i = 0; i < 40; i++) { g.GT.time += DT; g.step(DT); } IN.mz = 0; P.ph = ph; P.spd = 3.4; P.pspd = 3.4; for (let i = 0; i < 20; i++) { P.ph = ph; g.poseTarget ? 0 : 0; g.GT.time += DT; g.step(0); } }, ph);
    await cam(1.57, 3.6, .05, 1.0); await shot(nm, { wait: 300 });
  }
  // wind stance third hit = thrust
  const th = await G(() => { const g = __G, P = g.P, X = g.X, SYS = g.SYS, DT = 1 / 60; SYS.stances = { stone: 1, wind: 1 }; X.setStance('wind'); Object.assign(P, { st: 'attack', t: 0, combo: 2, atkT: .42, hitDone: true }); let mx = 0;
    for (let i = 0; i < 14; i++) { g.GT.time += DT; g.step(DT); } const tip = g.mpt(g.PM, g.SK.GP[g.HB.rightHand]); return { st: P.st, two: +P.ps.two.toFixed(2), RaX: +P.ps.RaX.toFixed(2), fwd: +((tip[2] - P.z) * Math.cos(P.yaw) + (tip[0] - P.x) * Math.sin(P.yaw)).toFixed(2) }; });
  log('Rüzgâr 3. vuruş: iki elle saplama, el öne uzanıyor', th.two > .5 && th.fwd > .35, JSON.stringify(th));
  await cam(1.2, 3.6, .1, 1.0); await shot('anim-thrust', { wait: 300 });
};
module.exports.pauseAtStart = true;
