// Kahraman animasyon katmanı (src/32-anim.js): yürüyüş/koşu harmanı, eğime basan ayaklar, dönüşte yatma, ivmede eğilme.
// NODE_PATH=$(npm root -g) node test/harness.js test/s-anim.js
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(600);
  await G(() => { window.__noAutoQ = 1; __G.GT.paused = true; });
  const sim = (n, f) => G(([n, f]) => { const g = __G; for (let i = 0; i < n; i++) { if (f) new Function('g', f)(g); g.GT.time += 1 / 60; g.step(1 / 60); } }, [n, f || null]);
  // ayak kemiğinin zemine göre yüksekliği (dünya)
  const feet = () => G(() => { const g = __G, H = g.HB, o = {}; g.GT.time += 1 / 60; g.step(1 / 60); for (const s of ['left', 'right']) { const p = g.mpt(g.PM, g.SK.GP[H[s + 'Foot']]); o[s] = p[1] - g.hAt(p[0], p[2]); } return o; });
  const bad = () => G(() => { const g = __G; return g.SK.GP.some((p) => !isFinite(p[0] + p[1] + p[2])); });

  // 1) düz zemin: ayak bileği yüksekliği (referans)
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 20; r < 400 && !best; r += 6) for (let a = 0; a < 6.28 && !best; a += .3) { const x = Math.cos(a) * r, z = 300 + Math.sin(a) * r, h = g.hAt(x, z), e = .6;
      if (Math.abs(g.hAt(x + e, z) - h) + Math.abs(g.hAt(x, z + e) - h) < .01 && g.depthAt(x, z) <= 0) best = [x, z]; }
    return best; });
  await G((p) => { __G.tp(p[0], p[1]); __G.P.yaw = 0; __G.P.st = 'move'; }, flat); await sim(60);
  const f0 = await feet(); const a0 = (f0.left + f0.right) / 2;
  log('düz zemin: iki ayak aynı yükseklikte', Math.abs(f0.left - f0.right) < .03, JSON.stringify(f0));

  // 2) eğim: yan yamaçta dur, iki ayak da yere bassın (ayak IK)
  const slope = await G(() => { const g = __G; let best = null, bg = 0;
    for (let x = -900; x < 900; x += 9) for (let z = -900; z < 900; z += 9) { const h = g.hAt(x, z), e = .5, gx = (g.hAt(x + e, z) - h) / e, gz = (g.hAt(x, z + e) - h) / e, gr = Math.hypot(gx, gz);
      if (gr > .22 && gr < .45 && gr > bg && g.depthAt(x, z) <= 0 && Math.abs(g.hAt(x + 1, z) - h - gx) < .15) { bg = gr; best = [x, z, Math.atan2(gx, gz), gr]; } }
    return best; });
  log('test için eğimli yer bulundu', !!slope, JSON.stringify(slope));
  if (slope) {
    // yokuşa yan dön: sol taraf yukarıda (yaw = yokuş yönü - 90°)
    await G((s) => { const g = __G; g.tp(s[0], s[1]); g.P.yaw = s[2] - Math.PI / 2; g.P.st = 'move'; }, slope); await sim(60);
    const f = await feet(), ik = await G(() => ({ drop: __G.ANIM.drop, w: __G.ANIM.ikW, gL: __G.ANIM.gL, gR: __G.ANIM.gR }));
    const err = Math.max(Math.abs(f.left - a0), Math.abs(f.right - a0));
    log('yan yamaç: iki ayak da zemine basıyor (hata < 4 cm)', err < .04, JSON.stringify({ sol: f.left.toFixed(3), sağ: f.right.toFixed(3), ref: a0.toFixed(3), ...ik }));
    log('yan yamaç: kalça aşağıdaki ayağa iniyor', ik.drop < -.02, ik.drop.toFixed(3));
    await G(() => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI; g.CAM.dist = 2.6; g.CAM.pitch = .05; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .6; g.GT.time += 1 / 60; g.step(1 / 60); });
    await shot('anim-slope', { wait: 300 }); await G(() => { __G.__lockCam = 0; });
    // IK kapalıyken (havada) aynı yerde yukarıdaki ayak gömülür: karşılaştırma
    log('ayak IK açıkken bükülen bacak NaN üretmiyor', !(await bad()));
    // yokuş yukarı yürü: ayaklar zemine gömülmesin
    let worst = 0;
    await G((s) => { const g = __G; g.tp(s[0], s[1]); g.P.yaw = s[2]; }, slope);
    for (let k = 0; k < 40; k++) { await sim(1, 'g.IN.mz=.45;g.IN.mx=0;'); const f2 = await feet(); worst = Math.min(worst, f2.left - a0 + .005, f2.right - a0 + .005); }
    await G(() => { __G.IN.mz = 0; });
    log('eğimde hareket: ayak zemine 2 cm\'den fazla gömülmüyor', worst > -.02, worst.toFixed(3));
  }

  // 3) yürüyüş: topuk vuruşu (öndeki ayağın burnu yukarı) ve itiş
  await G((p) => { __G.tp(p[0], p[1]); __G.P.yaw = 0; __G.P.st = 'move'; }, flat); await sim(30);
  const walk = await G(() => { const g = __G, P = g.P, ps = P.ps; let heel = 0, push = 0, pelY = 0;
    for (let i = 0; i < 120; i++) { P.vx = 0; P.vz = 1.5; g.IN.mz = .45; g.GT.time += 1 / 60; g.step(1 / 60); heel = Math.min(heel, ps.LftX, ps.RftX); push = Math.max(push, ps.LftX, ps.RftX); pelY = Math.max(pelY, Math.abs(ps.pelY)); }
    g.IN.mz = 0; return { heel, push, pelY, spd: P.spd }; });
  log('yürüyüş: topuk vuruşu + parmak itişi + kalça dönüşü', walk.heel < -.03 && walk.push > .05 && walk.pelY > .02, JSON.stringify(walk));

  // 4) koşarken dönüş: gövde dönüş yönüne yatar (yaw artışı = modelin soluna, +x dönüş → baş +x'e kayar)
  const bank = await G(() => { const g = __G, P = g.P; g.__lockCam = 1; P.sprintHeld = true; let hx = 0, tr = 0;
    for (let i = 0; i < 90; i++) { const a = i * 2.2 / 60; g.IN.mx = Math.sin(a); g.IN.mz = Math.cos(a); g.GT.time += 1 / 60; g.step(1 / 60); if (i > 60) { hx += g.SK.GP[g.HB.head][0] - g.SK.GP[g.HB.hips][0]; tr += g.ANIM.turn; } }
    g.IN.mx = g.IN.mz = 0; P.sprintHeld = false; g.__lockCam = 0; return { hx: hx / 29, turn: tr / 29, bank: g.ANIM.bank, spd: P.spd }; });
  log('dönüşte yatma: baş dönüşün içine kayıyor', Math.abs(bank.turn) > .8 && Math.abs(bank.bank) > .03 && Math.sign(bank.hx) === Math.sign(bank.turn) && Math.abs(bank.hx) > .01, JSON.stringify(bank));

  // 5) bekleme: nefes + ağırlık aktarma (dizler zamanla değişir)
  const idle = await G(() => { const g = __G, ps = g.P.ps; let lo = 9, hi = -9, ch = [9, -9];
    for (let i = 0; i < 60 * 14; i++) { g.GT.time += 1 / 60; g.step(1 / 60); lo = Math.min(lo, ps.Lkn - ps.Rkn); hi = Math.max(hi, ps.Lkn - ps.Rkn); ch[0] = Math.min(ch[0], ps.chX); ch[1] = Math.max(ch[1], ps.chX); }
    return { shift: hi - lo, breath: ch[1] - ch[0] }; });
  log('bekleme: ağırlık bir bacaktan ötekine geçiyor, göğüs nefes alıyor', idle.shift > .15 && idle.breath > .03, JSON.stringify(idle));
  log('hiçbir kemikte NaN yok', !(await bad()));
};
