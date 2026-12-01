// node test/harness.js test/s-cbt.js -> combat-ready stance (run 22): Sword_Idle legs + two-handed middle guard
// P.cbt rises near awake foes / lock-on / after fighting, drops when calm or crouching; feet stay on the ground; blends cleanly.
module.exports = async ({ G, log }) => {
  await new Promise((r) => setTimeout(r, 800));
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, out = {};
    GT.paused = true; let nan = false;
    const sim = (s, each) => { for (let i = 0; i < Math.round(s * 60); i++) { GT.time += 1 / 60; g.step(1 / 60); for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } if (each) each(); } };
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const loc = (p) => { const dx = p[0] - P.x, dz = p[2] - P.z, s = Math.sin(P.yaw), c = Math.cos(P.yaw); return [dx * c - dz * s, p[1] - g.hAt(p[0], p[2]), dx * s + dz * c]; };
    const tip = () => { const h = W('rightHand'), m = g.swordTip(); return [0, 1, 2].map((i) => h[i] + 2 * (m[i] - h[i])); };
    const J = ['hips', 'head', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot', 'leftLowerLeg', 'rightLowerLeg'];
    const jp = () => J.map((b) => loc(W(b)));
    const pop = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1], a[i][2] - b[i][2])); return m; };
    const feet = () => Math.min(...['leftFoot', 'rightFoot', 'leftToes', 'rightToes'].map((b) => loc(W(b))[1] - SK.rest[HB[b]][1]));
    const quiet = () => { for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - P.x, f.z - P.z) < 40) f.st = 'idle'; for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - P.x, w.z - P.z) < 40) w.st = 'idle'; };
    const reset = () => { g.CBT.on = 1; g.tp(30, 420); P.yaw = 0; IN.mx = 0; IN.mz = 0; P.crouch = false; P.st = 'move'; P.t = 0; P.lock = null; P.cbtAt = undefined; P.sprintHeld = false; sim(.2); quiet(); sim(3); };
    // ---- calm: relaxed idle
    reset(); out.calm = { cbt: P.cbt, foe: !!g.cbtFoe(), sidle: g.CGAIT.w.sidle || 0, two: P.ps.two, hip: loc(W('hips'))[1] };
    // ---- after a fight action (block): guard comes up within 0.5 s, holds CBT.hold s, then fades out
    reset(); P.cbtAt = GT.clock; let tUp = -1; sim(1.2, () => { if (tUp < 0 && P.cbt > .9) tUp = GT.clock - P.cbtAt; });
    let fMin = 9; const hipG = loc(W('hips'))[1], rh = loc(W('rightHand')), lh = loc(W('leftHand')), tp = loc(tip());
    sim(.8, () => { fMin = Math.min(fMin, feet()); });
    out.guard = { tUp, cbt: P.cbt, sidle: g.CGAIT.w.sidle || 0, two: P.ps.two, hip: hipG, rh, lh, tip: tp, fMin, grip: Math.hypot(rh[0] - lh[0], rh[1] - lh[1], rh[2] - lh[2]) };
    sim(g.CBT.hold - 2 + 3); out.decay = { cbt: P.cbt, two: P.ps.two, hip: loc(W('hips'))[1] };
    // ---- lock-on keeps it up; crouch drops it
    reset(); { const lf = g.GOBS.find((f) => !f.dead && !f.boss); lf.x = P.x + 20; lf.z = P.z; lf.y = g.hAt(lf.x, lf.z); lf.st = 'idle'; P.lock = lf; } sim(1); out.lock = P.cbt; out.lockKept = !!P.lock; P.lock = null;
    P.cbtAt = GT.clock + 100; P.crouch = true; sim(2.5); out.crouch = { cbt: P.cbt, sidle: g.CGAIT.w.sidle || 0 }; P.crouch = false; P.cbtAt = undefined;
    // ---- an awake goblin within 14 m raises it, a sleeping/idle one does not
    reset(); const gb = g.GOBS.find((f) => !f.dead && !f.boss) || g.GOBS[0];
    gb.x = P.x + 9; gb.z = P.z; gb.y = g.hAt(gb.x, gb.z); gb.st = 'idle'; sim(.02); out.idleFoe = !!g.cbtFoe();
    gb.st = 'alert'; out.awakeFoe = g.cbtFoe() === gb; gb.x = P.x + 30; gb.st = 'alert'; out.farFoe = !!g.cbtFoe(); gb.x = P.x + 9;
    // ---- walking in guard: arms stay up, feet don't sink; jogging fades the guard out
    reset(); P.cbtAt = GT.clock + 100; sim(1); IN.mz = .45; let wMin = 9, gW = 9; sim(2, () => { wMin = Math.min(wMin, feet()); gW = Math.min(gW, g.cbtArmW()); });
    out.walk = { spd: P.spd, gW, fMin: wMin, two: P.ps.two }; IN.mz = 1; P.sprintHeld = true; sim(1.5); out.sprint = { spd: P.spd, gW: g.cbtArmW(), two: P.ps.two, sidle: g.CGAIT.w.sidle || 0 }; IN.mz = 0; P.sprintHeld = false; sim(1.2);
    // ---- guard -> light attack -> back to guard: no pops (largest per-frame joint jump), sword clear of the ground
    const atkRun = (on) => { reset(); g.CBT.on = on; if (on) P.cbtAt = GT.clock + 100; sim(1.5); let jump = 0, tipMin = 9, prev = jp();
      g.press('atk'); sim(1.2, () => { const c = jp(); jump = Math.max(jump, pop(c, prev)); prev = c; const t = tip(); tipMin = Math.min(tipMin, t[1] - g.hAt(t[0], t[2])); }); return { jump, tipMin }; };
    out.atkOff = atkRun(0); out.atk = atkRun(1); g.CBT.on = 1;
    let j0 = 0, prev = jp(); P.cbtAt = undefined; quiet(); sim(6, () => { const c = jp(); j0 = Math.max(j0, pop(c, prev)); prev = c; });
    out.fade = { jump: j0, cbt: P.cbt };
    // ---- CBT.on=0 restores the relaxed idle; cost
    reset(); P.cbtAt = GT.clock + 100; g.CBT.on = 0; sim(1.5); out.off = { cbt: P.cbt, sidle: g.CGAIT.w.sidle || 0, two: P.ps.two }; g.CBT.on = 1;
    const t0 = performance.now(); for (let i = 0; i < 2000; i++) { g.cbtUpdate(1 / 60); } out.ms = (performance.now() - t0) / 2000;
    out.nan = nan; return out;
  });
  console.log(JSON.stringify(r));
  const f = (v, d = 2) => (+v).toFixed(d), cm = (v) => Math.round(v * 100);
  log('sakin: rahat bekleme (cbt 0, Sword_Idle yok, tek el)', r.calm.cbt < .01 && !r.calm.foe && r.calm.sidle === 0 && r.calm.two < .01, JSON.stringify(r.calm));
  log('dövüş hareketinden sonra 0,5 sn içinde savunma duruşu', r.guard.tUp >= 0 && r.guard.tUp < .5 && r.guard.sidle > .95 && r.guard.two > .95, 't=' + f(r.guard.tUp) + ' sidle ' + f(r.guard.sidle));
  log('duruş: kalça 5–16 cm alçalır (dizler bükük)', r.calm.hip - r.guard.hip > .05 && r.calm.hip - r.guard.hip < .16, cm(r.calm.hip) + ' → ' + cm(r.guard.hip) + ' cm');
  log('duruş: iki el kabzada, gövdenin önünde', r.guard.grip < .2 && r.guard.rh[2] > .15 && r.guard.lh[2] > .1 && Math.abs(r.guard.rh[0]) < .3, 'el arası ' + cm(r.guard.grip) + ' cm, sağ el ' + r.guard.rh.map(cm).join('/'));
  log('duruş: kılıç ucu önde, göğüs/boğaz hizasında (orta duruş)', r.guard.tip[2] > 1.4 && r.guard.tip[1] > 1.3 && r.guard.tip[1] < 1.8 && Math.abs(r.guard.tip[0]) < .3, 'uç ' + r.guard.tip.map(cm).join('/') + ' cm');
  log('duruş: ayaklar yerde (gömülme ≤ 1,5 cm)', r.guard.fMin > -.015, cm(r.guard.fMin) + ' cm');
  log('tutma süresi bitince duruş söner, kalça geri kalkar', r.decay.cbt < .1 && r.decay.two < .15 && Math.abs(r.decay.hip - r.calm.hip) < .02, JSON.stringify(r.decay));
  log('hedef kilidi duruşu açık tutar (20 m, boştaki düşman)', r.lock > .95 && r.lockKept, f(r.lock));
  log('çömelince duruş kalkar', r.crouch.cbt < .05 && r.crouch.sidle < .05, JSON.stringify(r.crouch));
  log('uyanık düşman (14 m içinde) tetikler; boşta ya da uzaktaki tetiklemez', r.awakeFoe && !r.idleFoe && !r.farFoe, JSON.stringify([r.awakeFoe, r.idleFoe, r.farFoe]));
  log('savunmada yürüyüş: kollar kalkık, ayaklar gömülmez', r.walk.gW > .9 && r.walk.two > .9 && r.walk.fMin > -.02, JSON.stringify(r.walk));
  log('koşu/deparda savunma kolları iner', r.sprint.gW < .05 && r.sprint.two < .1 && r.sprint.sidle < .01, JSON.stringify(r.sprint));
  log('savunmadan saldırıya geçiş: rahat duruştan geçişten sert değil, kılıç yere girmez', r.atk.jump < r.atkOff.jump * 1.25 + .02 && r.atk.tipMin > -.05, 'kare başı en büyük eklem kayması ' + cm(r.atk.jump) + ' cm (rahat: ' + cm(r.atkOff.jump) + '), uç ' + cm(r.atk.tipMin) + ' cm');
  log('rahat duruşa dönüş yumuşak (eklem ≤ 3 cm/kare)', r.fade.jump < .03 && r.fade.cbt < .02, cm(r.fade.jump) + ' cm');
  log('CBT.on=0 eski rahat beklemeyi geri getirir', r.off.cbt === 0 && r.off.sidle === 0 && r.off.two < .02, JSON.stringify(r.off));
  log('NaN yok', !r.nan);
  log('maliyet < 0,05 ms/kare', r.ms < .05, f(r.ms, 4) + ' ms');
};
