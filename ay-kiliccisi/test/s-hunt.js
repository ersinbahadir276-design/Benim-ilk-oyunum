// node test/harness.js test/s-hunt.js  -> wolves hunt deer (49d-hunt.js): pack forms, stalks crouched, charges, catches a
// deer that reacts late, fails a long chase, feeds round the carcass, deer flee from wolves, Kael scavenges the meat.
// SHOTS=1 adds look-dev shots (hunt-stalk, hunt-feed).
const scen = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(600);
  await G(() => {
    const g = __G, P = g.P;
    window.__GS = new Proxy({}, { get: () => () => {} });
    // Kael stays 150 m off the stage: deer and wolves only think near him, but far enough to be ignored
    window.__home = () => { const s = window.__spot || [1200, 1200]; P.x = s[0]; P.z = s[1] + 150; P.crouch = false; P.spd = 0; };
    window.__flat = (cx, cz) => { for (let r = 0; r < 600; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || Math.hypot(x, z) < 200) continue; let ok = true; for (let k = -40; k <= 40 && ok; k += 8) for (let j = -40; j <= 40 && ok; j += 8) if (g.depthAt(x + k, z + j) > 0 || Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > 2.5) ok = false;
      if (ok && g.los(x - 30, z, x + 30, z, 1)) return [x, z]; } return null; };
    // clear the stage: park all wolves and deer far away, freeze them
    window.__stage = (cx, cz) => { for (const w of g.wolves) { if (Math.hypot(w.x - cx, w.z - cz) < 260) { w.x = w.hx = -1500; w.z = w.hz = -1500; } w.prey = null; if (w.st !== 'dead') { w.st = 'idle'; w.t = 0; } }
      for (const d of g.DEERS) if (Math.hypot(d.x - cx, d.z - cz) < 260) { d.x = 1400; d.z = -1400; d.y = g.hAt(d.x, d.z); } };
    window.__deer = (i, x, z, yaw) => { const d = g.DHERDS[0].m[i]; g.deerRevive(d); Object.assign(d, { x, z, y: g.hAt(x, z), yaw, st: 'graze', t: 0, dur: 999, v: 0, thr: null }); return d; };
    window.__wolf = (x, z, yaw) => { const w = g.wolves.find((o) => !o.tame && !o.alpha && o.st !== 'dead' && o.x < -1400 && !o.__used) || g.wolves.find((o) => !o.tame && o.x < -1400);
      w.__used = 1; Object.assign(w, { x, z, hx: x, hz: z, y: g.hAt(x, z), yaw, st: 'idle', t: 0, aware: 0, calm: 0, fed: 0, prey: null, hsT: 0, cd: 1, kx: 0, kz: 0, dead: 0, hp: w.max, crouch: 0, hpit: 0 }); return w; };
    window.__sim = (sec, ws, cb) => { const dt = 1 / 60; for (let i = 0; i < sec * 60; i++) { g.GT.clock += dt; for (const w of ws) g.updateWolf(w, P, dt, __GS); g.updateDeer(dt); if (cb && cb(i * dt)) return i * dt; } return null; };
    window.__reset = () => { for (const w of g.wolves) w.__used = 0; };
  });
  const spot = await G(() => { __home(); const g = __G, herd = g.DHERDS[0]; const f = __flat(herd.hx, herd.hz); if (f) { window.__spot = f; __stage(f[0], f[1]); __home(); } return f; });
  log('test alanı bulundu (düz, kuru, görüş açık)', !!spot, JSON.stringify(spot));
  if (!spot) return;

  // 1) pack forms: a hungry idle wolf 30 m from a grazing doe picks it, packmates within 22 m join, all stalk crouched
  const pack = await G((S) => { const g = __G, [cx, cz] = S; __reset(); __home();
    const d = __deer(1, cx, cz, 0); for (const m of g.DHERDS[0].m) if (m !== d) { m.x = 1400; m.z = -1400; }
    const ws = [__wolf(cx - 30, cz, Math.PI / 2), __wolf(cx - 33, cz + 6, Math.PI / 2), __wolf(cx - 32, cz - 7, Math.PI / 2)];
    g.HUNTLOG.length = 0; const st0 = d.st; __sim(1.5, ws);
    const a = { st: ws.map((w) => w.st).join(','), prey: ws.every((w) => w.prey === d), hang: ws.map((w) => +w.hang.toFixed(2)), deer: d.st, crouch: +Math.min(...ws.map((w) => w.crouch)).toFixed(2) };
    let minSpd = 9, maxSpd = 0; __sim(2.5, ws, () => { for (const w of ws) if (w.st === 'stalk') { maxSpd = Math.max(maxSpd, w.spd); } });
    a.stalkV = +maxSpd.toFixed(2); a.deer2 = d.st; a.dist = +Math.min(...ws.map((w) => Math.hypot(w.x - d.x, w.z - d.z))).toFixed(1); a.st0 = st0;
    a.see = { stalk: g.wolfDeerR(ws[0]) }; return a; }, spot);
  log('aç kurt 30 m\'deki geyiği seçer, 22 m içindeki sürü arkadaşları katılır, ayrı kanat açıları', pack.prey && /^stalk,stalk,stalk$/.test(pack.st) && new Set(pack.hang).size === 3, JSON.stringify(pack));
  log('sinsice yaklaşma: eğik (≥ 0,3), ≤ 1,5 m/s, geyik 13 m dışında fark etmez', pack.crouch >= .3 && pack.stalkV <= 1.5 && pack.deer2 === 'graze' && pack.see.stalk === 13, JSON.stringify({ c: pack.crouch, v: pack.stalkV, deer: pack.deer2, d: pack.dist }));

  // 2) charge from the stalk + catch: continue until the pack charges, then the deer flees; a close charge catches it
  const hunt = await G(() => { const g = __G, ws = g.wolves.filter((w) => w.__used), d = ws[0].prey; let chargeAt = null, fleeAt = null, killAt = null, top = 0;
    __sim(40, ws, (t) => { if (chargeAt === null && ws.some((w) => w.st === 'hchase')) chargeAt = t; if (fleeAt === null && d.st === 'flee') fleeAt = t; for (const w of ws) if (w.st === 'hchase') top = Math.max(top, w.spd);
      if (d.dead) { killAt = t; return true; } return false; });
    const log = g.HUNTLOG.map((e) => e.ev).join(','); return { chargeAt, fleeAt, killAt, top: +top.toFixed(1), log, dead: !!d.dead, wst: ws.map((w) => w.st).join(','), meat: d.meat }; });
  log('sürü birlikte saldırır, geyik kaçar, kurtlar 8,5 m/s üstüne çıkar', hunt.chargeAt !== null && hunt.fleeAt !== null && hunt.fleeAt >= hunt.chargeAt - .05 && hunt.top > 8.5, JSON.stringify(hunt));
  log('geç tepki veren geyik yakalanır: leş, kurtlar beslenmeye geçer', hunt.dead && hunt.log.includes('kill') && /^feed,feed,feed$/.test(hunt.wst) && hunt.meat === 2, JSON.stringify(hunt));

  // 3) feeding: wolves ring the carcass, crouched, heads down; carcass lies on its side on the ground; they see Kael less
  const feed = await G(() => { const g = __G, ws = g.wolves.filter((w) => w.__used), d = ws[0].prey; __sim(8, ws);
    const parts = g.deerDeadPose(d), body = g.mpt(parts[0], [0, 0, 0]), hooves = parts.slice(8, 12).map((M) => g.mpt(M, [0, -g.DEER.LO, 0]));
    const ring = ws.map((w) => +Math.hypot(w.x - d.x, w.z - d.z).toFixed(2)), face = ws.map((w) => +Math.abs(g.angd(Math.atan2(d.x - w.x, d.z - w.z), w.yaw)).toFixed(2));
    const gap = Math.min(...ws.flatMap((a, i) => ws.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.z - b.z))));
    // a deer grazing 12 m away notices the feeding wolves and runs; one 30 m away keeps grazing
    const mates = g.DHERDS[0].m.filter((m) => m !== d), n1 = __deer(g.DHERDS[0].m.indexOf(mates[0]), d.x + 10, d.z + 6, 0), n2 = g.DHERDS[1].m[0]; g.deerRevive(n2); Object.assign(n2, { x: d.x - 25, z: d.z + 18, y: g.hAt(d.x - 25, d.z + 18), st: 'graze', t: 0, dur: 999, thr: null }); // another herd
    __sim(2.5, ws); const r = { ring, face, gap: +gap.toFixed(2), crouch: ws.map((w) => +w.crouch.toFixed(2)), hpit: ws.map((w) => +w.hpit.toFixed(2)), st: ws.map((w) => w.st).join(','),
      bodyH: +(body[1] - g.hAt(body[0], body[2])).toFixed(2), hoofMin: +Math.min(...hooves.map((p) => p[1] - g.hAt(p[0], p[2]))).toFixed(2), near: n1.st, far: n2.st, nearThr: n1.thr === g.P ? 'kael' : n1.thr && n1.thr.prey !== undefined ? 'wolf' : '?' };
    return r; });
  log('kurtlar leşin çevresinde (≤ 2 m), ona dönük, eğik, başlar aşağıda, birbirine girmez', feed.st === 'feed,feed,feed' && feed.ring.every((k) => k < 2) && feed.face.every((a) => a < .5) && feed.crouch.every((c) => c > .5) && feed.hpit.every((h) => h > .3) && feed.gap > .6, JSON.stringify(feed));
  log('leş yan yatar, gövde yerde (0,1–0,4 m), toynaklar zemine gömülmez', feed.bodyH > .1 && feed.bodyH < .4 && feed.hoofMin > -.12, JSON.stringify({ b: feed.bodyH, h: feed.hoofMin }));
  log('12 m\'deki geyik beslenen kurtları görür ve 1,5 sn içinde uzaklaşır, 30 m\'deki otlamaya devam eder', feed.near === 'flee' && feed.nearThr === 'wolf' && feed.far === 'graze', JSON.stringify({ near: feed.near, thr: feed.nearThr, far: feed.far }));

  // 4) Kael: feeding wolves see him at 55 % range; ETKİLEŞ at the carcass is refused while they feed
  const kael = await G(() => { const g = __G, P = g.P, ws = g.wolves.filter((w) => w.__used), d = ws[0].prey, w = ws[0];
    const sv = { yaw: w.yaw }; P.crouch = false; let seeFeed = null, seeIdle = false; // stand 20 m in front of a feeding wolf, where nothing blocks the view
    for (let a = 0; a < 6.28 && !seeIdle; a += .3) { P.x = w.x + Math.sin(a) * 20; P.z = w.z + Math.cos(a) * 20; w.yaw = a; w.hyaw = 0; w.calm = 0;
      w.st = 'idle'; seeIdle = g.wolfSees(w, P); w.st = 'feed'; if (seeIdle) seeFeed = g.wolfSees(w, P); } w.yaw = sv.yaw;
    P.x = d.x + 1.2; P.z = d.z; const n0 = g.SYS.meat; const handled = g.carcassInteract(); const n1 = g.SYS.meat; __home(); return { seeFeed, seeIdle, handled, gain: n1 - n0 }; });
  log('beslenen kurt Kael\'i daha kısa menzilde görür (20 m: beslenirken hayır, boştayken evet)', !kael.seeFeed && kael.seeIdle, JSON.stringify(kael));
  log('kurtlar beslenirken leşten et alınamaz', kael.handled && kael.gain === 0, JSON.stringify(kael));

  // 5) after 45 s the wolves go home sated (no new hunt), then Kael kneels at the carcass and gets 2 meat, once
  const after = await G(() => { const g = __G, P = g.P, ws = g.wolves.filter((w) => w.__used), d = ws[0].prey || g.DEERS.find((x) => x.dead && x.meat > 0); const dRef = d;
    __sim(42, ws); const st = ws.map((w) => w.st).join(','), fed = Math.min(...ws.map((w) => w.fed)); __sim(30, ws);
    const home = ws.map((w) => w.st).join(','), started = g.HUNTLOG.filter((e) => e.ev === 'start').length;
    P.x = dRef.x + 1.5; P.z = dRef.z; P.yaw = Math.atan2(dRef.x - P.x, dRef.z - P.z); const n0 = g.SYS.meat; g.carcassInteract();
    return { st, fed: +fed.toFixed(0), home, started, n0, x: dRef.x, z: dRef.z, id: dRef.id }; });
  await page.evaluate(() => { __G.GT.paused = false; }); await page.waitForTimeout(2600); await page.evaluate(() => { __G.GT.paused = true; });
  const harvest = await G((A) => { const g = __G, d = g.DEERS[A.id], n1 = g.SYS.meat; const again = g.carcassInteract(); const n2 = g.SYS.meat; __home(); return { gain: n1 - A.n0, meatLeft: d.meat, again, n2: n2 - n1 }; }, after);
  log('45 sn sonra tok kurtlar evine döner ve yeni av başlatmaz', /^return,return,return$|^(return|idle|wander)(,(return|idle|wander)){2}$/.test(after.home) && after.fed > 200 && after.started === 1, JSON.stringify(after));
  log('Kael leşin başında diz çöker: +2 çiğ et, ikinci kez alınamaz', harvest.gain === 2 && harvest.meatLeft === 0 && harvest.n2 === 0, JSON.stringify(harvest));

  // 6) a long chase fails: one wolf charging from 34 m at a deer that bolts at once gives up tired
  const fail = await G((S) => { const g = __G, [cx, cz] = S; __reset(); __home(); __stage(cx, cz); g.HUNTLOG.length = 0;
    const d = __deer(2, cx + 10, cz, Math.PI / 2), w = __wolf(cx - 24, cz, Math.PI / 2); w.prey = d; w.hang = 0; w.st = 'stalk'; w.t = 0; g.huntCharge(d);
    g.deerFlee(d); d.thr = w; d.v = 4; let end = null; end = __sim(14, [w], () => w.st !== 'hchase');
    const r = { end: end && +end.toFixed(1), st: w.st, dead: !!d.dead, log: g.HUNTLOG.map((e) => e.ev + (e.dist ? ':' + e.dist : '')).join(','), fed: +w.fed.toFixed(0), gap: +Math.hypot(w.x - d.x, w.z - d.z).toFixed(1) };
    __sim(1.5, [w]); r.hunts = g.HUNTLOG.filter((e) => e.ev === 'start').length; return r; }, spot);
  log('uzaktan kovalama başarısız: kurt yorulup döner (≤ 12 sn), 70 sn av yok, geyik sağ', !fail.dead && fail.st === 'return' && fail.log.startsWith('fail') && fail.fed > 60 && fail.hunts === 0, JSON.stringify(fail));

  // 7) Kael is noticed during a stalk -> the wolf drops the hunt and switches to the normal AI
  const notice = await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __reset(); __home(); __stage(cx, cz);
    const d = __deer(3, cx + 20, cz, 0), w = __wolf(cx - 10, cz, Math.PI / 2); __sim(1.5, [w]); const was = w.st;
    w.aware = .6; __sim(.1, [w]); return { was, now: w.st, prey: w.prey === null, hpit: +w.hpit.toFixed(2) }; }, spot);
  log('Kael fark edilince kurt avı bırakır, normal yapay zekâya döner', notice.was === 'stalk' && notice.now === 'alert' && notice.prey, JSON.stringify(notice));

  // 8) WHUNT.on=0 -> no hunt; the dead deer respawns at its herd 5 min later when Kael is far
  const off = await G((S) => { const g = __G, [cx, cz] = S; __reset(); __home(); __stage(cx, cz); g.WHUNT.on = 0; g.HUNTLOG.length = 0;
    const d = __deer(4, cx + 15, cz, 0), w = __wolf(cx - 10, cz, Math.PI / 2); __sim(5, [w]); const r = { st: w.st, hunts: g.HUNTLOG.length }; g.WHUNT.on = 1;
    const dd = g.DEERS.find((x) => x.dead); if (dd) { dd.dead = g.DEER.respawn + 1; __home(); g.updateDeer(1 / 60); r.revived = !dd.dead; r.revSt = dd.st; r.home = +Math.hypot(dd.x - dd.herd.hx, dd.z - dd.herd.hz).toFixed(1); } return r; }, spot);
  log('WHUNT.on=0 → av yok', off.hunts === 0 && off.st !== 'stalk', JSON.stringify(off));
  log('leş 5 dk sonra, Kael uzaktayken sürünün yanında yeniden doğar', off.revived && off.revSt === 'graze' && off.home < 9, JSON.stringify(off));

  // 9) cost: 60 wolves + all deer with deer threat scans
  const cost = await G(() => { const g = __G, P = g.P, t0 = performance.now(); for (let i = 0; i < 60; i++) g.updateDeer(1 / 60); const a = (performance.now() - t0) / 60;
    const t1 = performance.now(); for (let i = 0; i < 60; i++) for (const w of g.wolves) g.wolfDeerR(w); return { deer: +a.toFixed(3), n: g.wolves.length, scan: +((performance.now() - t1) / 60).toFixed(3) }; });
  log('geyik tehdit taraması dahil güncelleme < 1,2 ms / kare', cost.deer < 1.2, JSON.stringify(cost));

  if (process.env.SHOTS) {
    const S = spot;
    await G((S) => { const g = __G, P = g.P, [cx, cz] = S; __reset(); __stage(cx, cz); window.__gn = g.foxGrass(0);
      const d = __deer(1, cx, cz, 0.4), ws = [__wolf(cx - 14, cz + 2, Math.PI / 2), __wolf(cx - 15, cz - 4, Math.PI / 2)]; g.huntStart(ws[0], d); for (const w of ws) { w.st = 'stalk'; w.prey = d; }
      __sim(.6, ws); P.x = cx - 20; P.z = cz + 9; P.crouch = true; g.__lockCam = 1; const c = g.CAM; c.tx = cx - 8; c.tz = cz; c.ty = g.hAt(cx - 8, cz) + .7; c.yaw = -1.9; c.dist = 11; c.pitch = .15; window.__ws = ws; window.__d = d; }, S);
    await page.waitForTimeout(1200); await shot('hunt-stalk');
    await G(() => { const g = __G, d = __d; g.deerKill(d, __ws[0]); __sim(9, __ws); const c = g.CAM; c.tx = d.x; c.tz = d.z; c.ty = d.y + .4; c.yaw = d.yaw + 2.2; c.dist = 5.5; c.pitch = .35; });
    await page.waitForTimeout(1200); await shot('hunt-feed');
    await G(() => { __G.foxGrass(window.__gn); __G.__lockCam = 0; __home(); });
  }
};
scen.pauseAtStart = true;
module.exports = scen;
