// Ayak IK: eğimli zeminde ayaklar yere basıyor mu? (önce/sonra karşılaştırması, düz zeminde değişiklik yok, yürüyüşte hata yok)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // spawn yakınında eğimi ~%25–45 olan bir nokta bul (su yok)
  const spot = await G(() => { const g = __G; let best = null;
    for (let r = 160; r < 900 && !best; r += 20) for (let a = 0; a < 6.28; a += .2) { const x = Math.sin(a) * r, z = Math.cos(a) * r, e = .5;
      const gx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), gz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(gx, gz);
      if (s > .25 && s < .45 && g.depthAt(x, z) === 0 && g.zoneAt(x, z) !== 'kingdom') { best = { x, z, s, yaw: Math.atan2(gx, gz) + Math.PI / 2 }; break } }
    return best });
  log('eğimli nokta bulundu', !!spot, JSON.stringify(spot));
  if (!spot) return;
  const stand = (noIK, at = spot) => G(([s, noIK]) => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; g.GT.noFootIK = noIK; g.tp(s.x, s.z); g.P.yaw = s.yaw; g.IN.mx = 0; g.IN.mz = 0;
    for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60) }
    // ayak bileklerinin zemin üstü yüksekliği (dinlenme ayak bileği yüksekliği çıkarılmış)
    const ank = g.SK.rest[g.HB.leftFoot][1], gaps = ['leftFoot', 'rightFoot'].map((b) => { const w = g.mpt(g.PM, g.SK.GP[g.HB[b]]); return +(w[1] - ank - g.hAt(w[0], w[2])).toFixed(3) });
    return { gaps, on: +g.FIK.on.toFixed(2), drop: +g.FIK.drop.toFixed(3) } }, [at, noIK]);
  const cam = () => G((s) => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + 1.57; g.CAM.dist = 3.2; g.CAM.pitch = .05; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .7 }, spot);
  const before = await stand(true); await cam(); await shot('fik-before', { wait: 500 });
  const after = await stand(false); await cam(); await shot('fik-after', { wait: 500 });
  const worst = (r) => Math.max(...r.gaps.map(Math.abs));
  log('IK kapalıyken eğimde ayaklardan biri havada/gömülü (sorun gerçekten var)', worst(before) > .04, JSON.stringify(before));
  log('IK açıkken iki ayak da zeminde (±3 cm)', worst(after) < .03, JSON.stringify(after));
  log('eğimde kalça aşağı iner', after.drop < -.02, after.drop);
  // düz zeminde poz değişmez
  const flat = await G(() => { const g = __G; let p = null; for (let r = 20; r < 120 && !p; r += 5) for (let a = 0; a < 6.28; a += .5) { const x = Math.sin(a) * r, z = Math.cos(a) * r, e = .6; if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .002 && g.depthAt(x, z) === 0) { p = { x, z, yaw: 0 }; break } } return p });
  if (flat) { const f = await stand(false, flat); log('düz zeminde kalça inmiyor, ayaklar yerde', Math.abs(f.drop) < .005 && worst(f) < .03, JSON.stringify(f)) } else log('düz nokta bulundu', false);
  // eğimde yürüme/koşma + zıplama: NaN yok, havadayken IK söner
  const walk = await G((s) => { const g = __G; g.tp(s.x, s.z); let bad = 0, maxDrop = 0;
    for (let i = 0; i < 240; i++) { g.IN.mz = 1; g.P.yaw += .01; g.P.sprintHeld = i > 120; g.GT.time += 1 / 60; g.step(1 / 60);
      for (const v of g.SK.GP) if (!isFinite(v[0] + v[1] + v[2])) bad++; maxDrop = Math.min(maxDrop, g.FIK.drop) }
    g.IN.mz = 0; g.P.sprintHeld = false; g.press && g.press('jump'); let airOn = null;
    for (let i = 0; i < 30; i++) { g.GT.time += 1 / 60; g.step(1 / 60); if (g.P.air && i > 10 && airOn === null) airOn = g.FIK.on }
    return { bad, maxDrop: +maxDrop.toFixed(3), airOn } }, spot);
  log('eğimde yürüyüş/koşu: geçersiz kemik yok, kalça inişi sınırlı', walk.bad === 0 && walk.maxDrop >= -.43, JSON.stringify(walk));
  if (walk.airOn !== null) log('havadayken ayak IK sönüyor', walk.airOn < .5, walk.airOn);
};
