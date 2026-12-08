// node test/harness.js test/s-hidecraft.js -> Lena's hide craft (run 62): Lena says what the next piece needs, crafts the
// bag (2 hides), cloak (3) and quiver (4) in order, the quest marker / quest-tab line, the merchant keeping back Lena's
// hides, and each piece's effect (carcass meat +1, berry pouch 30, deer/fox notice range ×0.7, crouched foe sight ×0.85,
// bow 0.5 s / 7 stamina). HCRAFT.on=0 restores run 61.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });
  const r0 = await G(() => { const g = __G, S = g.SYS, L = g.ROLES.hunter, P = g.P;
    window.__lena = () => { P.x = L.x + 1.2; P.z = L.z; P.st = 'move'; return g.roleNear() === L; };
    window.__talk = () => { const notes = []; const n0 = document.querySelectorAll('#notes *, #log *').length; __lena(); const r = g.storyInteract(); return r; };
    S.q_pelts = 2; S.hides = 0; S.dkills = 0; S.craft = undefined; S.craftMet = undefined;
    const near = __lena(); const xp0 = S.xp; g.storyInteract();
    return { near, craftMet: !!S.craftMet, line: g.hcQuestLine(), marker: g.questFor(L) };
  });
  log('before any deer hunt Lena says nothing about hides (no craft talk, no quest line, no marker)', r0.near && !r0.craftMet && r0.line === '' && !r0.marker, JSON.stringify(r0));
  const r1 = await G(() => { const g = __G, S = g.SYS, L = g.ROLES.hunter; S.dkills = 1; S.hides = 1; __lena(); g.storyInteract();
    return { craftMet: !!S.craftMet, hides: S.hides, craft: S.craft, line: g.hcQuestLine(), marker: g.questFor(L), next: g.hcNext() }; });
  log('after a deer kill with 1 hide: Lena names the next piece (Av Torbası, 1/2), nothing crafted, no marker', r1.craftMet && r1.hides === 1 && !r1.craft && /Av Torbası — geyik postu 1\/2/.test(r1.line) && !r1.marker && r1.next === 'bag', JSON.stringify(r1));
  const r2 = await G(() => { const g = __G, S = g.SYS, L = g.ROLES.hunter; S.hides = 2; const marker = g.questFor(L), carry0 = g.berryCarry(); __lena(); g.storyInteract();
    return { marker, carry0, carry1: g.berryCarry(), hides: S.hides, bag: g.hcHas('bag'), next: g.hcNext(), line: g.hcQuestLine() }; });
  log('2 hides: quest marker on Lena, talk crafts Av Torbası (hides 2 → 0), next is the cloak', r2.marker && r2.hides === 0 && r2.bag && r2.next === 'cloak' && /Avcı Pelerini — geyik postu 0\/3 \(yapıldı: Av Torbası\)/.test(r2.line), JSON.stringify(r2));
  log('Av Torbası: berry pouch 20 → 30', r2.carry0 === 20 && r2.carry1 === 30, r2.carry0 + ' → ' + r2.carry1);
  // carcass meat +1 with the bag
  const meat = await G(() => { const g = __G, S = g.SYS, P = g.P, d = g.DEERS.find((q) => !q.tame && !q.dead);
    const run = () => { Object.assign(d, { dead: 5, meat: 3, hide: 1, st: 'dead' }); P.x = d.x + 1; P.z = d.z; P.st = 'move'; P.air = false; const m0 = S.meat, h0 = S.hides;
      g.carcassInteract(); if (P.useFx) { const fx = P.useFx; P.useFx = null; fx(); } P.st = 'move'; return [S.meat - m0, S.hides - h0]; };
    const withBag = run(); g.HCRAFT.on = 0; const without = run(); g.HCRAFT.on = 1; S.hides = 0; return { withBag, without }; });
  log('Av Torbası: a carcass gives +1 raw meat (3 → 4), hide still +1', meat.withBag[0] === 4 && meat.withBag[1] === 1 && meat.without[0] === 3, JSON.stringify(meat));
  // merchant keeps Lena's hides
  const sell = await G(() => { const g = __G, S = g.SYS; S.hides = 5; const gold0 = S.gold || 0; g.sellHides(); const a = { left: S.hides, gold: (S.gold || 0) - gold0 };
    const again = g.sellHides(); S.hides = 2; const b = g.sellHides(); return { a, again, b, left2: S.hides }; });
  log('merchant sells only the hides Lena does not need (5 → sells 2, keeps 3 for the cloak; then nothing to sell)', sell.a.left === 3 && sell.a.gold === 16 && sell.again === false && sell.b === false && sell.left2 === 2, JSON.stringify(sell));
  // cloak
  const cl = await G(() => { const g = __G, S = g.SYS, P = g.P; S.hides = 3; __lena(); g.storyInteract(); const hides = S.hides;
    P.crouch = false; P.spd = 1; P.atk = 0; P.heavy = 0; P.rage = 0; P.st = 'move';
    const dWalk = g.deerAlertR(), fWalk = g.foxAlertR(); g.HCRAFT.on = 0; const dWalk0 = g.deerAlertR(), fWalk0 = g.foxAlertR(); g.HCRAFT.on = 1;
    // a foe 9 m in front of a crouched Kael with sight range 20: crouched R = 10 m (sees), with the cloak 8.5 m (doesn't)
    P.crouch = true; P.spd = 0; const a = { x: P.x, z: P.z + 9, yaw: Math.PI, eye: 1.2 }; P.alive = true;
    const pos = [[0, 9], [9, 0], [0, -9], [-9, 0], [6.4, 6.4]]; let see1 = null, see0 = null;
    for (const [ox, oz] of pos) { a.x = P.x + ox; a.z = P.z + oz; a.yaw = Math.atan2(P.x - a.x, P.z - a.z); g.HCRAFT.on = 0; const s0 = g.canSee(a, P, 20); g.HCRAFT.on = 1; if (s0) { see0 = s0; see1 = g.canSee(a, P, 20); break; } }
    P.crouch = false; const standing = g.hcSeeMul();
    return { hides, cloak: g.hcHas('cloak'), dWalk, dWalk0, fWalk, fWalk0, see0, see1, standing }; });
  log('3 hides: Avcı Pelerini crafted', cl.cloak && cl.hides === 0, JSON.stringify(cl));
  log('Avcı Pelerini: deer and fox notice range ×0.7', Math.abs(cl.dWalk / cl.dWalk0 - .7) < 1e-6 && Math.abs(cl.fWalk / cl.fWalk0 - .7) < 1e-6, cl.dWalk0.toFixed(1) + ' → ' + cl.dWalk.toFixed(1) + ' / ' + cl.fWalk0 + ' → ' + cl.fWalk.toFixed(1));
  log('Avcı Pelerini: a foe 9 m away sees a crouched Kael without it, not with it; no effect standing', cl.see0 === true && cl.see1 === false && cl.standing === 1, JSON.stringify(cl));
  // quiver
  const q = await G(() => { const g = __G, S = g.SYS, P = g.P, GT = g.GT; const shot = () => { P.st = 'move'; P.alive = true; P.sta = 100; P.bowCd = 0; P.lock = null; g.useBow(); return { cd: +(P.bowCd - GT.clock).toFixed(3), sta: +(100 - P.sta).toFixed(2) }; };
    const before = shot(); P.st = 'move'; S.hides = 4; __lena(); g.storyInteract(); const after = shot(); P.st = 'move';
    return { before, after, quiver: g.hcHas('quiver'), next: g.hcNext(), line: g.hcQuestLine(), marker: g.questFor(g.ROLES.hunter) }; });
  log('4 hides: Geyik Derisi Sadak crafted; all three done (quest line ✔, no marker)', q.quiver && q.next === null && /✔ Avcı Lena: geyik postu zanaatı \(Av Torbası, Avcı Pelerini, Geyik Derisi Sadak\)/.test(q.line) && !q.marker, JSON.stringify(q));
  log('Geyik Derisi Sadak: bow 0.75 → 0.5 s, stamina 12 → 7 per shot', q.before.cd === .75 && q.after.cd === .5 && q.before.sta === 12 && q.after.sta === 7, JSON.stringify(q));
  const done = await G(() => { const g = __G, S = g.SYS; S.hides = 6; const gold0 = S.gold || 0; g.sellHides(); return { left: S.hides, gold: S.gold - gold0, reserve: g.hcReserve() }; });
  log('with every piece made the merchant buys all hides again', done.left === 0 && done.gold === 48 && done.reserve === 0, JSON.stringify(done));
};
