// node test/harness.js test/s-deerhunt.js  -> Kael hunts deer (49e-deerhunt.js): the bow picks a deer, a quiet arrow drops a
// doe, a wounded stag bleeds out at the end of its flight (blood trail), aware deer take normal damage, head hits ×1.5,
// the sword hits deer in reach and only scares the rest, the carcass gives meat + hide, the merchant buys hides.
const scen = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(600);
  await G(() => {
    const g = __G, P = g.P;
    window.__home = () => { const s = window.__spot || [1200, 1200]; P.x = s[0]; P.z = s[1] + 150; P.crouch = false; P.spd = 0; };
    window.__flat = (cx, cz) => { for (let r = 0; r < 600; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || Math.hypot(x, z) < 200) continue; let ok = true; for (let k = -40; k <= 40 && ok; k += 8) for (let j = -40; j <= 40 && ok; j += 8) if (g.depthAt(x + k, z + j) > 0 || Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > 2.5) ok = false;
      if (ok && g.los(x - 30, z, x + 30, z, 1) && g.los(x, z - 30, x, z + 30, 1) && !g.foes().some((f) => Math.hypot(f.x - x, f.z - z) < 90)) return [x, z]; } return null; };
    window.__stage = (cx, cz) => { for (const w of g.wolves) { if (Math.hypot(w.x - cx, w.z - cz) < 260) { w.x = w.hx = -1500; w.z = w.hz = -1500; } w.prey = null; }
      for (const d of g.DEERS) if (Math.hypot(d.x - cx, d.z - cz) < 260 || d.dead) { g.deerRevive(d); d.x = 1400 + d.id; d.z = -1400; d.y = g.hAt(d.x, d.z); d.st = 'graze'; d.dur = 999; } };
    window.__deer = (h, i, x, z, yaw) => { const d = g.DHERDS[h].m[i]; g.deerRevive(d); Object.assign(d, { x, z, y: g.hAt(x, z), yaw, st: 'graze', t: 0, dur: 999, v: 0, thr: null }); return d; };
    // one frame of the parts this test needs (the main loop is paused)
    window.__tick = (dt) => { g.GT.clock += dt; if (P.st === 'shoot') { P.t += dt; g.updateShoot(dt); } g.updateArrows(dt); g.updateDeer(dt); };
    window.__run = (sec, cb) => { const dt = 1 / 60; for (let i = 0; i < sec * 60; i++) { __tick(dt); if (cb && cb(i * dt)) return i * dt; } return null; };
  });
  const spot = await G(() => { __home(); const g = __G, herd = g.DHERDS[0]; const f = __flat(herd.hx, herd.hz); if (f) { window.__spot = f; __stage(f[0], f[1]); __home(); } return f; });
  log('test alanı bulundu (düz, kuru, görüş açık, düşman yok)', !!spot, JSON.stringify(spot));
  if (!spot) return;

  // 1) bow: crouched Kael 22 m from a grazing doe, camera toward it -> YAY picks the doe; the quiet arrow kills it
  const bow = await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __stage(cx, cz); g.DHLOG.length = 0;
    const d = __deer(0, 1, cx, cz, 1.2); P.x = cx; P.z = cz - 22; P.y = g.hAt(P.x, P.z); P.crouch = true; P.st = 'move'; P.t = 0; P.sta = 100; P.bowCd = 0; P.lock = null; P.alive = true;
    g.CAM.yaw = 0; const xp0 = g.SYS.xp + 0, lv0 = g.SYS.lv, k0 = g.SYS.dkills || 0;
    g.useBow(); const picked = P.bowT === d, st = P.st; let flew = 0;
    __run(2.5, (t) => { const on = g.ARROWS.some((a) => a.on && !a.stuck); if (on) flew = t; return d.dead && !on; });
    const h = g.DHLOG.find((e) => e.ev === 'hit'), dmgBase = Math.round(g.weaponDmg ? 0 : 0);
    return { picked, st, hp0: g.deerMaxHp(d), hit: h, dead: !!d.dead, killer: d.killer === P, meat: d.meat, hide: d.hide, kills: (g.SYS.dkills || 0) - k0, xpUp: g.SYS.lv > lv0 || g.SYS.xp > xp0, flew: +flew.toFixed(2), id: d.id, x: d.x, z: d.z, mates: g.DHERDS[0].m.filter((m) => m !== d && m.x < 1300).map((m) => m.st) }; }, spot);
  log('YAY önde düşman yokken 22 m\'deki geyiği hedefler', bow.picked && bow.st === 'shoot', JSON.stringify({ p: bow.picked, st: bow.st }));
  log('fark etmemiş geyiğe ok ×3 (GİZLİ) ve dişi geyik tek okla düşer; avcı Kael', bow.hit && bow.hit.sneak && bow.hit.src === 'arrow' && bow.dead && bow.killer && bow.kills === 1 && bow.xpUp, JSON.stringify(bow));
  log('Kael\'in avı: leşte 2 et + 1 post', bow.meat === 2 && bow.hide === 1, JSON.stringify({ meat: bow.meat, hide: bow.hide }));

  // 2) harvest: kneel at the carcass -> +2 meat, +1 hide; merchant buys the hide
  const h0 = await G((B) => { const g = __G, P = g.P, d = g.DEERS[B.id]; __run(1); P.crouch = false; P.st = 'move'; P.x = d.x + 1.4; P.z = d.z; P.y = g.hAt(P.x, P.z); P.yaw = -Math.PI / 2;
    const r = { meat: g.SYS.meat, hides: g.SYS.hides || 0, ok: g.carcassInteract() }; return r; }, bow);
  await page.evaluate(() => { __G.GT.paused = false; }); await page.waitForTimeout(2600); await page.evaluate(() => { __G.GT.paused = true; });
  const harvest = await G((A) => { const g = __G, d = g.DEERS[A.id], r = { meat: g.SYS.meat - A.h0.meat, hides: (g.SYS.hides || 0) - A.h0.hides, left: d.meat, hideLeft: d.hide };
    const gold0 = g.SYS.gold || 0, hides = g.SYS.hides; const m = g.NPCS.find((n) => n.kind === 'merchant'); const meat0 = g.SYS.meat; g.npcTalk(m);
    r.sold = (g.SYS.gold || 0) - gold0; r.hidesAfter = g.SYS.hides; r.meatSame = g.SYS.meat === meat0; r.hadHides = hides; __home(); return r; }, { id: bow.id, h0 });
  log('leşte diz çök: +2 çiğ et, +1 geyik postu, leş boşalır', harvest.meat === 2 && harvest.hides === 1 && harvest.left === 0 && harvest.hideLeft === 0, JSON.stringify(harvest));
  log('tüccar postları 8 altından alır (o konuşmada et satmaz)', harvest.hadHides >= 1 && harvest.sold === 8 * harvest.hadHides && harvest.hidesAfter === 0 && harvest.meatSame, JSON.stringify(harvest));

  // 3) wounded stag: a quiet hit that doesn't kill -> flees slower with its herd, leaves a blood trail, bleeds out
  const stag = await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __stage(cx, cz); g.DHLOG.length = 0; g.BLOOD.length = 0; __home();
    P.x = cx; P.z = cz - 18; P.crouch = true;
    const d = __deer(1, 0, cx, cz, 0), m = __deer(1, 1, cx + 4, cz + 2, .5); const hp0 = g.deerMaxHp(d);
    const dead0 = g.deerHurt(d, 12, 'arrow', 0, [0, 1]); const h = g.DHLOG[0]; let top = 0, mateFlee = false;
    const t = __run(12, () => { if (d.v > top) top = d.v; if (m.st === 'flee') mateFlee = true; return !!d.dead; });
    const blood = g.BLOOD.length, run = Math.hypot(d.x - cx, d.z - cz);
    const gaps = []; for (let i = 1; i < g.BLOOD.length; i++) gaps.push(Math.hypot(g.BLOOD[i].x - g.BLOOD[i - 1].x, g.BLOOD[i].z - g.BLOOD[i - 1].z));
    return { hp0, dmg: h.dmg, sneak: h.sneak, dead0, diedAt: t === null ? null : +t.toFixed(1), bled: g.DHLOG.some((e) => e.ev === 'bled'), killer: d.killer === P, top: +top.toFixed(2),
      cap: +(g.DEER.runV * 1.05 * g.DHUNT.slow).toFixed(2), mateFlee, blood, run: +run.toFixed(1), maxGap: +Math.max(...gaps).toFixed(2), meat: d.meat, hide: d.hide, id: d.id }; }, spot);
  log('erkek geyik gizli okla düşmez (36 hasar < can), kaçar, sürüsü de kaçar', stag.sneak && stag.dmg === 36 && !stag.dead0 && stag.hp0 > 36 && stag.mateFlee, JSON.stringify(stag));
  log('yaralı geyik %80 hızla kaçar ve kan kaybından düşer (8 sn içinde), avcı yine Kael', stag.bled && stag.killer && stag.diedAt !== null && stag.diedAt < 8 && stag.top <= stag.cap + .05 && stag.top > 4, JSON.stringify({ t: stag.diedAt, top: stag.top, cap: stag.cap }));
  log('kan izi: kaçış boyunca damlalar (≥ 15), aralar ≤ 2,6 m, leş ≥ 15 m uzakta; 3 et + post', stag.blood >= 15 && stag.maxGap <= 2.6 && stag.run >= 15 && stag.meat === 3 && stag.hide === 1, JSON.stringify({ n: stag.blood, gap: stag.maxGap, run: stag.run, meat: stag.meat }));

  // 4) blood drops are drawn (nearest within 45 m)
  const draw = await G((A) => { const g = __G, P = g.P, d = g.DEERS[A.id]; P.x = d.x; P.z = d.z - 5; g.drawBlood(); const vis = g.bslots.filter((o) => o.vis).length; __home(); g.drawBlood(); return { vis, after: g.bslots.filter((o) => o.vis).length }; }, stag);
  log('kan damlaları yakında çizilir (≤ 40), uzaktayken gizlenir', draw.vis >= 15 && draw.vis <= 40 && draw.after === 0, JSON.stringify(draw));

  // 5) hit zones: body hit, head hit ×1.5, a point above the back misses; an aware deer takes normal damage
  const zones = await G((S) => { const g = __G, [cx, cz] = S; __stage(cx, cz); g.DHLOG.length = 0;
    const d = __deer(2, 0, cx, cz, 0); d.st = 'alert'; d.t = 0; const caps = g.deerCaps(d), mid = (c) => c.a.map((v, i) => (v + c.b[i]) / 2);
    const body = g.deerHitAt(d, mid(caps[0])), head = g.deerHitAt(d, mid(caps[1])), above = g.deerHitAt(d, [d.x, d.y + 1.9 * d.sc, d.z]), side = g.deerHitAt(d, [d.x + .7, d.y + .95, d.z]);
    g.deerHurt(d, 10, 'arrow', 0, [0, 1]); const a = g.DHLOG[g.DHLOG.length - 1];
    const e = __deer(2, 1, cx + 6, cz, 0); e.st = 'alert'; g.deerHurt(e, 10, 'arrow', 1, [0, 1]); const b = g.DHLOG[g.DHLOG.length - 1];
    return { body: body && !body.head, head: head && head.head, above: !above, side: !side, aware: a.dmg, awareSneak: a.sneak, headDmg: b.dmg }; }, spot);
  log('isabet bölgeleri: gövde ve baş tutar, sırtın 1 m üstü ve 0,7 m yanı ıska', zones.body && zones.head && zones.above && zones.side, JSON.stringify(zones));
  log('uyanık geyik normal hasar alır (10), başa isabet ×1,5 (15)', zones.aware === 10 && !zones.awareSneak && zones.headDmg === 15, JSON.stringify(zones));

  // 6) arrows: a real arrow at a deer's head hits the head; an arrow passing 1 m over the back flies on
  const arr = await G((S) => { const g = __G, [cx, cz] = S; __stage(cx, cz); g.DHLOG.length = 0; for (const a of g.ARROWS) a.on = false;
    const d = __deer(3, 0, cx, cz, Math.PI / 2); d.st = 'look'; d.dur = 999; const hc = g.deerCaps(d)[1], hp = hc.a.map((v, i) => (v + hc.b[i]) / 2);
    g.shootArrow([hp[0], hp[1] + .03, hp[2] - 20], [hp[0], hp[1], hp[2]], 40, 'hero', 10, null); __run(1, () => !g.ARROWS.some((a) => a.on && !a.stuck));
    const h = g.DHLOG.find((e) => e.ev === 'hit');
    const e = __deer(3, 1, cx + 8, cz, Math.PI / 2); e.st = 'graze'; const n0 = g.DHLOG.length;
    g.shootArrow([e.x, e.y + 2.3, e.z - 20], [e.x, e.y + 2.3, e.z + 20], 40, 'hero', 10, null); __run(1.2, () => !g.ARROWS.some((a) => a.on && !a.stuck));
    return { head: h && h.head, dmg: h && h.dmg, missed: g.DHLOG.length === n0 }; }, spot);
  log('gerçek ok: başa gelen ok baş isabeti (gizli ×3 × baş ×1,5 = 45), sırtın üstünden geçen ok ıskalar', arr.head && arr.dmg === 45 && arr.missed, JSON.stringify(arr));

  // 7) sword: a deer inside the swing's reach is hit (sneak ×3), one just outside reach only flees
  const sw = await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __stage(cx, cz); g.DHLOG.length = 0;
    const r = g.curStance().r, d = __deer(4, 0, cx, cz + r * .6, 0), e = __deer(4, 1, cx + .4, cz + r + 1.0, 0);
    P.x = cx; P.z = cz; P.y = g.hAt(cx, cz); P.yaw = 0; P.crouch = false; P.combo = 0; const hp = g.deerMaxHp(d);
    const any = g.doHit('light1'); const h = g.DHLOG.filter((x) => x.src === 'sword');
    return { r: +r.toFixed(2), any, hits: h.map((x) => x.deer), dID: d.id, eID: e.id, sneak: h[0] && h[0].sneak, eSt: e.st, eHp: e.life, dDead: !!d.dead, dHp: d.life, hp }; }, spot);
  log('kılıç: menzildeki geyiğe isabet (gizli), menzil dışındaki yalnız kaçar', sw.any && sw.hits.length === 1 && sw.hits[0] === sw.dID && sw.sneak && sw.eSt === 'flee' && sw.eHp === undefined, JSON.stringify(sw));

  // 8) wolf kills still leave no hide; DHUNT.on=0 -> deer can't be hurt; revive resets hp and wound
  const misc = await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __stage(cx, cz); g.DHLOG.length = 0;
    const d = __deer(0, 2, cx, cz, 0), w = g.wolves.find((o) => !o.tame); g.deerKill(d, w); const wolfHide = d.hide, wolfMeat = d.meat;
    g.DHUNT.on = 0; const e = __deer(0, 3, cx + 5, cz, 0); const k = g.deerHurt(e, 99, 'arrow', 0, [0, 1]); P.x = e.x; P.z = e.z - 1.5; P.yaw = 0; const n = g.deerSlash(3, 1); const off = { dead: !!e.dead, hp: e.life, n, log: g.DHLOG.length }; g.DHUNT.on = 1;
    const f = __deer(0, 2, cx, cz, 0); f.st = 'alert'; g.deerHurt(f, 5, 'arrow', 0, [0, 1]); const wound = f.wound > 0, hpW = f.life; g.deerRevive(f);
    __home(); return { wolfHide, wolfMeat, off, wound, hpW, revHp: f.life, revWound: f.wound }; }, spot);
  log('kurt avında post yok (et 2)', misc.wolfHide === 0 && misc.wolfMeat === 2, JSON.stringify(misc));
  log('DHUNT.on=0 → geyik incinmez', !misc.off.dead && misc.off.hp === undefined && misc.off.n === 0 && misc.off.log === 0, JSON.stringify(misc.off));
  log('yeniden doğan geyiğin canı ve yarası sıfırlanır', misc.wound && misc.revHp === undefined && misc.revWound === 0, JSON.stringify(misc));

  // 9) save: hides and deer kills survive a save/load
  const sv = await G(() => { const g = __G; g.SYS.hides = 3; g.SYS.dkills = 4; g.save(g.P); g.SYS.hides = 0; g.SYS.dkills = 0; g.load(); const r = { hides: g.SYS.hides, dkills: g.SYS.dkills }; g.SYS.hides = 0; g.save(g.P); return r; });
  log('kayıt: post ve av sayısı saklanır', sv.hides === 3 && sv.dkills === 4, JSON.stringify(sv));

  if (process.env.SHOTS) {
    await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __stage(cx, cz); g.BLOOD.length = 0; window.__gn = g.foxGrass(0);
      const d = __deer(1, 0, cx, cz, 0); P.x = cx - 30; P.z = cz; g.deerHurt(d, 12, 'arrow', 0, [0, 1]); __run(12, () => !!d.dead); __run(1.5);
      P.x = d.x - 3; P.z = d.z - 6; P.y = g.hAt(P.x, P.z); P.crouch = false; g.__lockCam = 1; const c = g.CAM; c.tx = d.x; c.tz = d.z - 4; c.ty = d.y + .3; c.yaw = Math.atan2(P.x - d.x, P.z - d.z) + .4; c.dist = 9; c.pitch = .55; }, spot);
    await page.waitForTimeout(1200); await shot('deerhunt-trail');
    await G(() => { __G.foxGrass(window.__gn); __G.__lockCam = 0; __home(); });
  }
};
scen.pauseAtStart = true;
module.exports = scen;
