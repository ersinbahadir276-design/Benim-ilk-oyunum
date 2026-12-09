// node test/harness.js test/s-akkurt.js  -> Ak Kurt (the White Wolf): night-only presence, shy of a standing Kael,
// challenge when he creeps in crouched, chained pounce, yields instead of dying, betrayal, taming with meat (full
// strength), companion that fights any foe and goes down instead of dying, dawn fade, white tint, save + reload.
// SHOTS=1 also writes test/out/akkurt-watch.jpg, akkurt-yield.jpg, akkurt-follow.jpg.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });
  // put Kael d m in front of the wolf (the wolf at its den, facing him), crouched or not
  const place = (d, crouch) => G(([d, crouch]) => { const g = __G, w = g.AKURT.w, P = g.P, den = g.AKURT.den;
    const op = g.akOpen(den[0], den[1], 20), a = op.includes(0) ? 0 : op[0];
    Object.assign(w, { x: den[0], z: den[1], yaw: a, hyaw: 0, st: 'idle', t: 0, aware: 0, calm: 0, kx: 0, kz: 0, air: 0, pitch: 0, chain: 0, seeT: 0, hp: w.max, sees: false });
    w.y = g.hAt(w.x, w.z); P.x = w.x + Math.sin(a) * d; P.z = w.z + Math.cos(a) * d; P.y = g.hAt(P.x, P.z); P.yaw = a + Math.PI; P.crouch = crouch; P.sprinting = false; P.noise = 0; P.spd = 0; P.st = 'move'; P.alive = true; P.hp = g.maxHP(); P.pinBy = null; P.inv = 0;
  }, [d, crouch]);
  const run = (sec, until) => G(([sec, until]) => { const g = __G, w = g.AKURT.w, f = until ? new Function('w', 'g', 'return ' + until) : null; const seen = new Set(); let n = 0;
    for (; n < sec * 60; n++) { g.akTick(1 / 60); if (g.wolves.includes(w)) g.updateWolf(w, g.P, 1 / 60, g.GS); seen.add(w.st); if (f && f(w, g)) break; }
    return { st: w.st, seen: [...seen], sec: +(n / 60).toFixed(2), d: +Math.hypot(w.x - g.P.x, w.z - g.P.z).toFixed(1), hp: w.hp, max: w.max, inW: g.wolves.includes(w) }; }, [sec, until || '']);

  // look-dev framing: grass hidden, camera locked on the White Wolf from the side, game paused (render still runs)
  const frame = async (name, k) => { await G((k) => { const g = __G, w = g.AKURT.w; g.GT.paused = true; if (window.__gn === undefined) window.__gn = g.foxGrass(0); g.__lockCam = 1;
      const c = g.CAM; c.tx = w.x; c.tz = w.z; c.ty = g.hAt(w.x, w.z) + .7; c.yaw = w.yaw + (k || 1.3); c.dist = 6.5; c.pitch = .18; }, k); await page.waitForTimeout(900); await shot(name);
    await G(() => { const g = __G; g.foxGrass(window.__gn); window.__gn = undefined; g.__lockCam = 0; }); };
  const boot = await G(() => { const g = __G, A = g.AKURT, w = A.w, den = A.den, n = g.wolves.length;
    return { has: !!w, zone: g.zoneAt(den[0], den[1]), water: g.depthAt(den[0], den[1]) > 0, night: g.GT.night, inW: g.wolves.includes(w), sc: w.sc, max: w.max, lv: w.lv,
      wolfMax: Math.max(...g.wolves.filter((o) => !o.boss && !o.white).map((o) => o.max)), spider: Math.min(...g.SPIDERS.map((s) => Math.hypot(s.hx - den[0], s.hz - den[1]))) | 0 }; });
  log('Ak Kurt Kara Orman\'da bir inde, gündüz dünyada yok', boot.has && boot.zone === 'dense' && !boot.water && !boot.night && !boot.inW && boot.spider >= 70, JSON.stringify(boot));
  log('Ak Kurt sıradan kurtlardan iri ve güçlü (ölçek 1.32, can > her kurt)', boot.sc > 1.3 && boot.max > boot.wolfMax, JSON.stringify(boot));

  // night falls -> it appears at its den; one howl note per night
  const night = await G(() => { const g = __G, A = g.AKURT, w = A.w; g.GT.tod = .75; g.GT.night = true; g.P.x = A.den[0] + 200; g.P.z = A.den[1]; const n0 = document.querySelectorAll('#notes .note').length; g.akTick(1 / 60); g.akTick(1 / 60);
    const txt = [...document.querySelectorAll('#notes .note')].map((e) => e.textContent).join('|');
    return { inW: g.wolves.includes(w), atDen: Math.hypot(w.x - A.den[0], w.z - A.den[1]) < .5, howl: /uluma/.test(txt), once: (txt.match(/uluma/g) || []).length }; });
  log('gece olunca inde belirir, bir kez uluma notu', night.inW && night.atDen && night.howl && night.once === 1, JSON.stringify(night));

  // shy: a standing Kael at 15 m -> it bolts and keeps away
  await place(15, false);
  const shy = await run(3);
  log('ayakta 15 m: Ak Kurt kaçar (aflee), arayı açar', shy.seen.includes('aflee') && shy.d > 25, JSON.stringify(shy));
  // a sprinting Kael at 28 m, even unseen
  await place(28, false); await G(() => { const g = __G; g.P.sprinting = true; g.AKURT.w.yaw += Math.PI; });
  const shy2 = await run(.5);
  log('28 m\'de koşan Kael (arkası dönük olsa da): kaçar', shy2.st === 'aflee', JSON.stringify(shy2));

  // crouched at 15 m -> it watches him (no flight); ETKİLEŞ refused (no fight yet)
  await place(15, true);
  const watch = await run(1.5);
  const refuse = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; P.x = w.x; P.z = w.z + 3; P.st = 'move'; g.SYS.meat = 3; const r = g.akInteract(); return { r, use: P.st === 'use', tame: !!w.tame, meat: g.SYS.meat }; });
  log('eğik 15 m: Ak Kurt izler (awatch), kaçmaz', watch.st === 'awatch' && !watch.seen.includes('aflee'), JSON.stringify(watch));
  log('dövüşmeden et verilemez (yabani kurt yemi gibi beslenmez)', refuse.r === true && !refuse.use && !refuse.tame && refuse.meat === 3, JSON.stringify(refuse));
  if (process.env.SHOTS) await frame('akkurt-watch', 1.3);

  // crouched at 7 m -> challenge howl (1.6 s) -> fight
  await place(7, true);
  const chal = await run(2.5, "w.st==='chase'");
  log('eğik 7 m: meydan okuma ulumasıyla dövüş başlar', chal.seen.includes('achal') && chal.st === 'chase' && chal.sec > 1.5 && chal.sec < 2, JSON.stringify(chal));

  // chained second pounce: after a pounce's recovery a quicker windup follows (once per pounce)
  const chain = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; P.x = w.x; P.z = w.z + 4; Object.assign(w, { st: 'recover', t: 0, chain: 0, cd: 2 }); let n = 0, wt = -1;
    for (; n < 60; n++) { g.updateWolf(w, P, 1 / 60, g.GS); if (w.st === 'windup') { wt = w.t; break } }
    const first = { st: w.st, sec: +(n / 60).toFixed(2), t: +wt.toFixed(2), chain: w.chain };
    Object.assign(w, { st: 'recover', t: 0, cd: 2 }); let again = false; for (let i = 0; i < 40; i++) { g.updateWolf(w, P, 1 / 60, g.GS); if (w.st === 'windup') again = true; }
    return { first, again, dmgK: w.dmgK, spdK: w.spdK }; });
  log('zincir: toparlanmadan sonra kısa hazırlıklı ikinci atılış (yalnız bir kez)', chain.first.st === 'windup' && chain.first.t >= .5 && chain.first.sec < .5 && !chain.again && chain.dmgK > 1.5 && chain.spdK > 1, JSON.stringify(chain));

  // yields at 25 % instead of dying; grace for the next 1.2 s
  const yld = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; Object.assign(w, { st: 'chase', t: 0, hp: w.max }); const xp0 = g.SYS.xp + g.SYS.lv * 1e6;
    const dead = g.wolfHurt(w, w.max * 2, 0, 1, P); const r1 = { st: w.st, hp: w.hp, dead: !!w.dead, ret: dead, q: +(w.hp / w.max).toFixed(2) };
    g.wolfHurt(w, 30, 0, 1, P); const r2 = { st: w.st, hp: w.hp }; return { r1, r2, foe: g.foes().includes(w), xp: g.SYS.xp + g.SYS.lv * 1e6 > xp0, mark: (g.markFor(w, 'wolf') || [])[0] }; });
  log('%25 canda ölmez, boyun eğer (ayield), XP verir', yld.r1.st === 'ayield' && !yld.r1.dead && yld.r1.ret === false && yld.r1.q === .25 && yld.xp && yld.mark === '♥?', JSON.stringify(yld));
  log('boyun eğdikten hemen sonraki vuruş (1,2 sn) sayılmaz', yld.r2.st === 'ayield' && yld.r2.hp === yld.r1.hp, JSON.stringify(yld.r2));
  const lie = await run(1);
  log('boyun eğen kurt yatar, başı ve kuyruğu aşağıda, kalkmaz', lie.st === 'ayield' && await G(() => { const w = __G.AKURT.w; return w.crouch > .8 && w.hpit > .3 && w.tail < -.5; }), JSON.stringify(lie));
  if (process.env.SHOTS) await frame('akkurt-yield', 1.0);

  // betrayal: striking a yielded wolf after the grace -> it flees healed
  const bet = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; w.t = 2; g.wolfHurt(w, 10, 0, 1, P); return { st: w.st, hp: w.hp, max: w.max, n: g.AKURT.betray }; });
  log('boyun eğmiş kurda vurmak: güven gider, iyileşip kaçar', bet.st === 'aflee' && bet.hp === bet.max && bet.n === 1, JSON.stringify(bet));

  // fight again -> yield -> tame: standing is refused, crouched kneel + meat -> tamed at full strength, saved
  const tame = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; Object.assign(w, { st: 'chase', t: 0, hp: w.max }); g.wolfHurt(w, w.max, 0, 1, P); const y = w.st;
    P.x = w.x; P.z = w.z + 2.5; P.st = 'move'; P.crouch = false; g.SYS.meat = 2; const r0 = g.akInteract(); const st0 = P.st;
    P.crouch = true; const r1 = g.akInteract(); const st1 = P.st; if (P.useFx) { const fx = P.useFx; P.useFx = null; fx(); } P.st = 'move';
    return { y, r0, st0, r1, st1, tame: !!w.tame, hp: w.hp, max: w.max, meat: g.SYS.meat, saved: g.SYS.akKurt, mark: (g.markFor(w, 'wolf') || [])[0], foe: g.foes().includes(w) }; });
  log('ayakta et uzatılmaz; eğilince diz çöküp et verir', tame.y === 'ayield' && tame.r0 && tame.st0 === 'move' && tame.r1 && tame.st1 === 'use', JSON.stringify(tame));
  log('evcilleşir: tam can (%100), 1 et gider, SYS.akKurt kayıtlı, düşman değil', tame.tame && tame.hp === tame.max && tame.meat === 1 && tame.saved === 1 && tame.mark === '♥' && !tame.foe, JSON.stringify(tame));

  // companion: follows Kael
  const fol = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; P.crouch = false; P.yaw = .4; let worst = 0;
    for (let i = 0; i < 60 * 12; i++) { const v = i < 360 ? 1.6 : 6; P.spd = v; P.x += Math.sin(P.yaw) * v / 60; P.z += Math.cos(P.yaw) * v / 60; g.akTick(1 / 60); g.updateWolf(w, P, 1 / 60, g.GS); if (i > 120) worst = Math.max(worst, Math.hypot(w.x - P.x, w.z - P.z)); }
    P.spd = 0; for (let i = 0; i < 180; i++) g.updateWolf(w, P, 1 / 60, g.GS); return { worst: +worst.toFixed(1), end: +Math.hypot(w.x - P.x, w.z - P.z).toFixed(1) }; });
  log('yoldaş Ak Kurt yürüyüşte ve koşuda Kael\'e yetişir', fol.worst < 9 && fol.end < 4, JSON.stringify(fol));

  // companion fights any foe near Kael: a hostile wolf and a goblin
  const fight = await G(() => { const g = __G, w = g.AKURT.w, P = g.P, s0 = g.AKURT.bites || 0;
    const o = g.mkWolf(P.x + 6, P.z + 2); Object.assign(o, { st: 'circle', t: 0, dur: 99, aware: 1, cd: 99, hp: 400, max: 400 }); const h0 = o.hp;
    for (let i = 0; i < 60 * 4; i++) { g.updateWolf(w, P, 1 / 60, g.GS); o.x = P.x + 6; o.z = P.z + 2; }
    const r = { wolfDmg: h0 - o.hp }; g.wolves.splice(g.wolves.indexOf(o), 1);
    const gb = g.mkGob(P.x - 5, P.z + 3, false, 0, null); gb.hp = gb.max = 500; gb.aware = 1; const g0 = gb.hp;
    for (let i = 0; i < 60 * 4; i++) { g.updateWolf(w, P, 1 / 60, g.GS); gb.x = P.x - 5; gb.z = P.z + 3; }
    r.gobDmg = g0 - gb.hp; gb.dead = 1; g.GOBS.splice(g.GOBS.indexOf(gb), 1); r.bites = (g.AKURT.bites || 0) - s0; return r; });
  log('yoldaş Ak Kurt kurtlara ve goblinlere de saldırır', fight.wolfDmg > 30 && fight.gobDmg > 30, JSON.stringify(fight));

  // companion goes down at 0 HP instead of dying, gets up at half health
  const down = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; g.wolfHurt(w, w.max * 3, 0, 1, P); const r = { st: w.st, dead: !!w.dead, tame: !!w.tame };
    for (let i = 0; i < 60 * (g.AKURT.downT + .5); i++) g.updateWolf(w, P, 1 / 60, g.GS); return { ...r, after: w.st, q: +(w.hp / w.max).toFixed(2), roll: +w.roll.toFixed(2) }; });
  log('yoldaş yere düşer (ölmez), 20 sn sonra yarı canla kalkar', down.st === 'adown' && !down.dead && down.tame && down.after !== 'adown' && down.q === .5, JSON.stringify(down));

  // day: the tamed one stays; a wild one at dawn trots off and is gone
  const day = await G(() => { const g = __G, w = g.AKURT.w; g.GT.tod = .25; g.GT.night = false; for (let i = 0; i < 30; i++) g.akTick(1 / 60); return { inW: g.wolves.includes(w) }; });
  log('gündüz de evcil Ak Kurt yanında', day.inW, JSON.stringify(day));

  // white tint on the drawn wolf
  const tint = await G(() => { const g = __G, w = g.AKURT.w, P = g.P; w.x = P.x + 3; w.z = P.z; w.y = g.hAt(w.x, w.z); g.drawWolves(P, 1); const s = g.wslots.find((s) => s.w === w); const sk = s && (s.sk || s.body); return { col: sk && sk.col }; });
  log('Ak Kurt beyaz çizilir (renk çarpanı > 1.8)', tint.col && Math.min(...tint.col) > 1.8, JSON.stringify(tint));

  // save -> reload: rejoins Kael tamed; a fresh game's wild one fades at dawn
  await G(() => { __G.save(__G.P); });
  await page.reload();
  await page.waitForFunction('window.__G', { timeout: 120000, polling: 500 });
  await page.waitForTimeout(1500);
  const rl = await G(() => { const g = __G, w = g.AKURT.w; return { tame: !!w.tame, inW: g.wolves.includes(w), d: +Math.hypot(w.x - g.P.x, w.z - g.P.z).toFixed(1), saved: g.SYS.akKurt }; });
  log('yeniden yüklemede evcil Ak Kurt Kael\'in yanında', rl.tame && rl.inW && rl.d < 8, JSON.stringify(rl));
  if (process.env.SHOTS) { await G(() => { const g = __G; g.GT.tod = .3; }); await frame('akkurt-follow', 2.2); }
  await G(() => { __G.GT.paused = true; });
  const fade = await G(() => { const g = __G, A = g.AKURT, w = A.w; w.tame = false; g.SYS.akKurt = 0; g.wolves.splice(g.wolves.indexOf(w), 1); g.GT.tod = .75; g.GT.night = true; g.akTick(1 / 60); const shown = g.wolves.includes(w);
    g.P.x = w.x + 30; g.P.z = w.z; g.GT.tod = .25; g.GT.night = false; let n = 0; for (; n < 60 * 10 && g.wolves.includes(w); n++) { g.akTick(1 / 60); if (g.wolves.includes(w)) g.updateWolf(w, g.P, 1 / 60, g.GS); }
    return { shown, gone: !g.wolves.includes(w), sec: +(n / 60).toFixed(1) }; });
  log('yabani Ak Kurt şafakta çekip gider (dünyadan çıkar)', fade.shown && fade.gone && fade.sec < 9, JSON.stringify(fade));
  const cost = await G(() => { const g = __G, A = g.AKURT, w = A.w; g.GT.night = true; g.akTick(1 / 60); g.P.x = w.x; g.P.z = w.z + 15; g.P.crouch = true; const t0 = performance.now();
    for (let i = 0; i < 600; i++) { g.akTick(1 / 60); g.updateWolf(w, g.P, 1 / 60, g.GS); } return +((performance.now() - t0) / 600).toFixed(3); });
  log('maliyet: Ak Kurt beyni < 0,05 ms/kare', cost < .05, cost + ' ms');
};
