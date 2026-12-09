// Kahraman hareket gerçekçiliği: arazi ayak IK'sı (eğimde iki ayak da zemine basar), topuk-parmak yuvarlanması,
// leğen dönüşü / kalça düşüşü, dönüşe yatma, bekleme ağırlık aktarımı. node test/harness.js test/s-anim.js
module.exports = async ({ G, log, shot }) => {
  await G(() => { __G.GT.paused = true; window.__noAutoQ = 1; });
  // bir eğim bul: köy çevresinde, suyun dışında, eğimi 0.25–0.6 olan nokta
  const spot = await G(() => { const g = __G; let best = null;
    for (let r = 20; r < 400 && !best; r += 6) for (let a = 0; a < 6.28; a += .2) { const x = 30 + Math.cos(a) * r, z = 420 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.depthAt(x + 2, z) > 0 || g.depthAt(x - 2, z) > 0) continue;
      const gx = (g.hAt(x + .5, z) - g.hAt(x - .5, z)), gz = (g.hAt(x, z + .5) - g.hAt(x, z - .5)), s = Math.hypot(gx, gz);
      if (s > .25 && s < .6) { best = { x, z, s, yaw: Math.atan2(gz, gx) }; break; } }
    return best; });
  log('eğimli test noktası bulundu', !!spot, spot && JSON.stringify({ x: spot.x.toFixed(1), z: spot.z.toFixed(1), eğim: spot.s.toFixed(2) }));
  if (!spot) return;
  // ayak bileği yerden yüksekliği − dinlenme yüksekliği (0 = tam basıyor)
  const measure = (noIK) => G(([sp, noIK]) => { const g = __G; window.__noFootIK = noIK; g.tp(sp.x, sp.z);
    // yan dur: bir ayak yokuş yukarıda, öteki aşağıda
    g.P.yaw = sp.yaw; g.P.st = 'move'; g.IN.mx = 0; g.IN.mz = 0; for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const out = {}; for (const s of ['left', 'right']) { const b = g.HB[s + 'Foot'], w = g.mpt(g.PM, g.SK.GP[b]); out[s] = w[1] - g.hAt(w[0], w[2]) - g.SK.rest[b][1]; }
    return out; }, [spot, noIK]);
  const off = await measure(true), on = await measure(false);
  const worst = (o) => Math.max(Math.abs(o.left), Math.abs(o.right));
  log('IK kapalı: eğimde bir ayak havada, öteki gömülü', Math.abs(off.left - off.right) > .07, JSON.stringify(off));
  log('IK açık: iki ayak da zemine basar (±4 cm)', worst(on) < .04, JSON.stringify(on));
  await G(() => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + 1.57; g.CAM.dist = 3.4; g.CAM.pitch = .42; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .9; g.render(0); });
  await shot('anim-slope-ik', { wait: 400 });
  // düz zeminde IK hiçbir şeyi bozmaz
  const flat = await G(() => { const g = __G; window.__noFootIK = false; let x = 30, z = 420;
    for (let r = 0; r < 300; r += 3) { const xx = 30 + r, zz = 420 - r * .5; if (g.depthAt(xx, zz) === 0 && Math.abs(g.hAt(xx + .5, zz) - g.hAt(xx - .5, zz)) < .01 && Math.abs(g.hAt(xx, zz + .5) - g.hAt(xx, zz - .5)) < .01) { x = xx; z = zz; break; } }
    g.tp(x, z); for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } return { drop: g.P.foot.drop, L: g.P.foot.L, R: g.P.foot.R }; });
  log('düz zeminde leğen inmez', Math.abs(flat.drop) < .01, JSON.stringify(flat));
  // yürüyüş döngüsü: topuk-parmak, leğen dönüşü, NaN yok, ayak gömülmez
  const walk = await G(() => { const g = __G; g.IN.mz = 1; let minFt = 9, maxFt = -9, minPelY = 9, maxPelY = -9, sink = 0, nan = false;
    for (let i = 0; i < 240; i++) { g.GT.time += 1 / 60; g.step(1 / 60); const p = g.P.ps; minFt = Math.min(minFt, p.LftX); maxFt = Math.max(maxFt, p.LftX); minPelY = Math.min(minPelY, p.pelY); maxPelY = Math.max(maxPelY, p.pelY);
      for (const s of ['left', 'right']) { const b = g.HB[s + 'Foot'], w = g.mpt(g.PM, g.SK.GP[b]); if (!isFinite(w[1])) nan = true; sink = Math.max(sink, g.hAt(w[0], w[2]) + .05 - w[1]); } }
    g.IN.mz = 0; return { minFt, maxFt, minPelY, maxPelY, sink, nan }; });
  log('yürüyüşte topuk basma ve parmak itişi', walk.minFt < -.15 && walk.maxFt > .15, `ayak açısı ${walk.minFt.toFixed(2)}…${walk.maxFt.toFixed(2)}`);
  log('yürüyüşte leğen dönüşü', walk.maxPelY - walk.minPelY > .08, `${walk.minPelY.toFixed(2)}…${walk.maxPelY.toFixed(2)}`);
  log('yürüyüşte NaN yok, ayak bileği zemine gömülmez', !walk.nan && walk.sink < .03, `en çok gömülme ${(walk.sink * 100).toFixed(1)} cm`);
  // dönüşe yatma: koşarken sürekli sola dön → gövde sola yatar (spZ < 0)
  const lean = await G(() => { const g = __G; g.IN.mz = 1; g.P.sprintHeld = true; let acc = 0;
    for (let i = 0; i < 120; i++) { g.CAM.yaw += 2.2 / 60; g.GT.time += 1 / 60; g.step(1 / 60); if (i > 60) acc += g.P.ps.spZ; }
    g.IN.mz = 0; g.P.sprintHeld = false; return acc / 59; });
  log('koşarken dönüşün içine yatar', lean < -.04, `ortalama gövde yatışı ${lean.toFixed(3)}`);
  // bekleme: ağırlık bir ayaktan ötekine geçer
  const idle = await G(() => { const g = __G; let a = 9, b = -9; for (let i = 0; i < 60 * 12; i++) { g.GT.time += 1 / 60; g.step(1 / 60); if (i > 120) { a = Math.min(a, g.P.ps.pelZ); b = Math.max(b, g.P.ps.pelZ); } } return { a, b }; });
  log('beklerken ağırlık aktarımı (leğen yatışı)', idle.b - idle.a > .04, `${idle.a.toFixed(3)}…${idle.b.toFixed(3)}`);
  // IK açıkken saldırı/blok gibi duruşlarda da NaN yok
  const combat = await G(() => { const g = __G, IN = g.IN; let bad = false; const chk = () => { for (const v of g.SK.GP) if (!isFinite(v[0] + v[1] + v[2])) bad = true; };
    for (let k = 0; k < 3; k++) { IN.atkHeld = true; IN.atkAt = g.GT.clock; IN.atkUsed = false; for (let i = 0; i < 4; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } IN.atkHeld = false; IN.atkUp = true; for (let i = 0; i < 30; i++) { g.GT.time += 1 / 60; g.step(1 / 60); chk(); } }
    IN.blockHeld = true; for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); chk(); } IN.blockHeld = false; return bad; });
  log('saldırı/blok sırasında iskelet bozulmaz', !combat);
};
