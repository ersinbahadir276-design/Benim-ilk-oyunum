// node test/harness.js test/s-foxtame.js  -> fox taming (bait, back off, eat x2 -> tame), companion follow, chest sniffing,
// hit reaction (yelp + flee + trust reset), the ETKİLEŞ prompts, and the saved fox rejoining Kael after a reload.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });
  const sim = (sec, fn) => G(([sec, fn]) => { const g = __G, dt = 1 / 60; const f = new Function('g', 'i', fn); for (let i = 0; i < sec * 60; i++) { if (fn) f(g, i); g.updateFoxes(dt); } }, [sec, fn || '']);

  // fox 3: put Kael 8 m away, crouched, with 2 meat
  const setup = await G(() => {
    const g = __G, P = g.P, f = g.FOXES[3];
    Object.assign(f, { st: 'idle', t: 0, dur: 99, v: 0, scared: 0, trust: 0, tame: 0, bait: null });
    P.x = f.x + 8; P.z = f.z; P.yaw = -Math.PI / 2; P.crouch = true; P.spd = 0; g.SYS.meat = 2;
    return { meat: g.SYS.meat, foxes: (g.SYS.foxes || []).length };
  });

  // ETKİLEŞ prompts: standing -> no bait; crouched -> kneel and drop bait (handled by foxInteract)
  const prompt = await G(() => { const g = __G, P = g.P; P.crouch = false; P.st = 'move'; const r1 = g.foxInteract(), n1 = g.BAITS.length; P.crouch = true; P.st = 'move'; const r2 = g.foxInteract(); const st = P.st;
    if (P.useFx) { const fx = P.useFx; P.useFx = null; fx(); } P.st = 'move'; const cr = P.crouch; return { r1, n1, r2, st, n2: g.BAITS.length, meat: g.SYS.meat, cr }; });
  log('ETKİLEŞ ayakta: yem bırakılmaz, ama tuş tilki için kullanılır', prompt.r1 === true && prompt.n1 === 0, JSON.stringify(prompt));
  log('ETKİLEŞ eğilerek: diz çöküp yem bırakır, 1 et gider, eğik kalır', prompt.r2 === true && prompt.st === 'use' && prompt.n2 === 1 && prompt.meat === 1 && prompt.cr === true);

  // Kael stays next to the bait -> the fox does not come
  await sim(6);
  const near = await G(() => { const g = __G, f = g.FOXES[3], b = g.BAITS[0]; return { st: f.st, d: +Math.hypot(f.x - b.x, f.z - b.z).toFixed(1), trust: f.trust }; });
  log('Kael yemin dibinde: tilki yeme gelmez', near.trust === 0 && near.st !== 'eat', JSON.stringify(near));

  // Kael backs off 9 m (crouched) -> approach, eat, trust 50
  await G(() => { const g = __G, P = g.P, b = g.BAITS[0], f = g.FOXES[3]; const a = Math.atan2(P.x - b.x, P.z - b.z); P.x = b.x + Math.sin(a) * 9; P.z = b.z + Math.cos(a) * 9; f.st = 'idle'; f.t = 0; f.dur = 99; f.scared = 0; });
  let seen = await G(() => { const g = __G, f = g.FOXES[3]; const st = new Set(); let dipMax = 0; for (let i = 0; i < 60 * 25; i++) { g.updateFoxes(1 / 60); st.add(f.st); dipMax = Math.max(dipMax, f.dip); if (f.trust >= 50 && f.st === 'idle') break; }
    return { st: [...st], trust: f.trust, dip: +dipMax.toFixed(2), baits: g.BAITS.length }; });
  log('9 m geri çekilince tilki sokulur, yer (baş eğik), güven %50', seen.st.includes('approach') && seen.st.includes('eat') && seen.trust === 50 && seen.dip > .2 && seen.baits === 0, JSON.stringify(seen));

  // second bait, but Kael stands up and walks close -> the fox bolts mid-approach
  const scare = await G(() => { const g = __G, P = g.P, f = g.FOXES[3]; g.SYS.meat = 3; const b = g.dropBait(f.x + 3, f.z); P.x = b.x + 8; P.z = b.z; P.crouch = true;
    f.st = 'idle'; f.t = 0; f.dur = 99; f.scared = 0; let ap = false; for (let i = 0; i < 60 * 1.5; i++) { g.updateFoxes(1 / 60); if (f.st === 'approach') ap = true; }
    P.crouch = false; P.spd = 1.4; P.x = f.x + 4; P.z = f.z; for (let i = 0; i < 30; i++) g.updateFoxes(1 / 60); const st = f.st; P.spd = 0; P.crouch = true; return { ap, st, trust: f.trust }; });
  log('yaklaşırken Kael ayağa kalkıp yürürse kaçar (güven korunur)', scare.ap && scare.st === 'flee' && scare.trust === 50, JSON.stringify(scare));

  // calm down, then the second bait -> tamed
  const tame = await G(() => { const g = __G, P = g.P, f = g.FOXES[3], b = g.BAITS.find((q) => !q.gone); Object.assign(f, { st: 'idle', t: 0, dur: 99, scared: 0, v: 0, bait: null }); b.fox = null;
    P.x = b.x + 9; P.z = b.z + 1; P.crouch = true; let n = 0; for (; n < 60 * 20 && !f.tame; n++) g.updateFoxes(1 / 60);
    return { tame: f.tame, st: f.st, saved: g.SYS.foxes.slice(), sec: +(n / 60).toFixed(1), id: f.id }; });
  log('ikinci yemde tilki evcilleşir ve kayda yazılır', tame.tame === 1 && tame.st === 'pet' && tame.saved.includes(tame.id), JSON.stringify(tame));

  // follow: Kael walks 30 m at 1.6 m/s then sprints 30 m at 6 m/s; the fox keeps up
  const fol = await G(() => { const g = __G, P = g.P, f = g.FOXES[3]; P.crouch = false; P.yaw = 0.3; let worst = 0, endD = 0;
    const run = (v, sec) => { for (let i = 0; i < sec * 60; i++) { P.spd = v; P.x += Math.sin(P.yaw) * v / 60; P.z += Math.cos(P.yaw) * v / 60; g.updateFoxes(1 / 60); if (i > 120) worst = Math.max(worst, Math.hypot(f.x - P.x, f.z - P.z)); } };
    for (let i = 0; i < 180; i++) { P.spd = 0; g.updateFoxes(1 / 60); }
    run(1.6, 18); const walkWorst = worst; worst = 0; run(6, 5); const runWorst = worst; P.spd = 0; for (let i = 0; i < 120; i++) g.updateFoxes(1 / 60); endD = Math.hypot(f.x - P.x, f.z - P.z);
    return { walkWorst: +walkWorst.toFixed(1), runWorst: +runWorst.toFixed(1), endD: +endD.toFixed(1), clip: f.clip, water: g.depthAt(f.x, f.z) > .05 }; });
  log('yoldaş tilki yürüyüşte 4 m, koşuda 9 m içinde kalır; durunca 3,5 m içinde', fol.walkWorst < 4 && fol.runWorst < 9 && fol.endD < 3.5, JSON.stringify(fol));

  // sniff: Kael stands still 20 m from an unopened chest -> the fox runs to it and waits there
  const sn = await G(() => { const g = __G, P = g.P, f = g.FOXES[3]; let ci = -1; for (const [i, c] of g.CHESTS.entries()) if (!(g.SYS.chests && g.SYS.chests[i]) && g.depthAt(c.x + 20, c.z) <= 0) { ci = i; break; }
    if (ci < 0) return null; const c = g.CHESTS[ci]; P.x = c.x + 20; P.z = c.z; P.spd = 0; P.st = 'move'; g.foxNear(f); f.lastChest = -1;
    let st = new Set(); for (let i = 0; i < 60 * 14; i++) { g.updateFoxes(1 / 60); st.add(f.st); }
    const d = Math.hypot(f.x - c.x, f.z - c.z); const out = { ci, st: [...st], d: +d.toFixed(2), chest: f.chest };
    g.SYS.chests = g.SYS.chests || {}; const was = g.SYS.chests[ci]; g.SYS.chests[ci] = 1; for (let i = 0; i < 30; i++) g.updateFoxes(1 / 60); out.after = f.st; g.SYS.chests[ci] = was; return out; });
  log('Kael dururken tilki açılmamış sandığı koklar, yanına koşup bekler', sn && sn.st.includes('sniff') && sn.chest === sn.ci && sn.d < 1.6, JSON.stringify(sn));
  log('sandık açılınca tilki Kael\'in yanına döner', sn && sn.after === 'pet');
  // look-dev: fox waiting at the chest
  await G(() => { const g = __G, P = g.P, f = g.FOXES[3], c = g.CHESTS[f.chest]; g.foxGrass(0); P.x = c.x + 3; P.z = c.z + 1.5; f.st = 'sniff'; f.t = 5; g.GT.paused = false; g.CAM.tx = P.x; g.CAM.tz = P.z; });
  await page.waitForTimeout(1500); await shot('foxtame-sniff');
  await G(() => { __G.GT.paused = true; });

  // hit: a wild fox with trust 50 takes a swing -> yelps, flees, trust 0; the tamed fox is never hit
  const hit = await G(() => { const g = __G, P = g.P, w = g.FOXES[5], t = g.FOXES[3]; Object.assign(w, { trust: 50, st: 'idle', t: 0, dur: 99 }); P.x = w.x; P.z = w.z - 1.4; P.yaw = 0;
    t.x = P.x + .3; t.z = P.z + 1; const n = g.foxSwing(2.2, 1.0); return { n, st: w.st, trust: w.trust, tame: t.tame, tst: t.st }; });
  log('vurulan yabani tilki ciyaklayıp kaçar, güveni sıfırlanır; yoldaş tilki vurulmaz', hit.n === 1 && hit.st === 'flee' && hit.trust === 0 && hit.tame === 1 && hit.tst !== 'flee', JSON.stringify(hit));

  // save -> reload: the tamed fox rejoins Kael
  await G(() => { __G.save(__G.P); });
  await page.reload();
  await page.waitForFunction('window.__G', { timeout: 120000, polling: 500 });
  await page.waitForTimeout(1500);
  const rl = await G(() => { const g = __G, f = g.FOXES[3]; return { tame: f.tame, st: f.st, d: +Math.hypot(f.x - g.P.x, f.z - g.P.z).toFixed(1), saved: g.SYS.foxes }; });
  log('yeniden yüklemede evcil tilki Kael\'in yanında', rl.tame === 1 && rl.d < 8, JSON.stringify(rl));
  await G(() => { const g = __G; g.foxGrass(0); const f = g.FOXES[3]; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; });
  await page.waitForTimeout(1200); await shot('foxtame-follow');
};
