// node test/harness.js test/s-savefull.js -> progression that lives outside SYS's default keys survives a reload:
// inventory + equipment, main quest step, side quests (Lena's pelts, Mira's legacy), flasks, shards, Lena's hide crafts.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(1200);
  const before = await G(() => { const g = __G, S = g.SYS;
    const it = { id: 9001, base: 'iron', slot: 'weapon', name: 'Test Kılıcı', rar: 2, lv: 4, dmg: 30, def: 0, mods: { str: 2 }, up: 1, look: null };
    S.inv.push(it); S.eq.weapon = it.id; S.main = 3; S.q_pelts = 1; S.pelts = 2; S.q_legacy = 1; S.seals = { a: 1 }; S.flaskMax = 5; S.flasks = 4; S.shards = 17; S.metSmith = 1;
    S.craft = { bag: 1 }; g.save(g.P);
    return { inv: S.inv.length, eq: S.eq.weapon };
  });
  await page.reload(); await page.waitForFunction('window.__G', { timeout: 120000 }); await page.waitForTimeout(800);
  const after = await G(() => { const S = __G.SYS; return { inv: S.inv.length, eq: S.eq.weapon, has: S.inv.some((i) => i.id === 9001), main: S.main, q_pelts: S.q_pelts, pelts: S.pelts, q_legacy: S.q_legacy, seals: Object.keys(S.seals || {}).length, flaskMax: S.flaskMax, flasks: S.flasks, shards: S.shards, metSmith: S.metSmith, craft: S.craft }; });
  log('inventory and equipped weapon survive a reload', after.has && after.eq === 9001 && after.inv === before.inv, JSON.stringify(after));
  log('main quest step survives a reload', after.main === 3, after.main);
  log("side quests survive (Lena's pelts 2/3, Mira's seals)", after.q_pelts === 1 && after.pelts === 2 && after.q_legacy === 1 && after.seals === 1, JSON.stringify(after));
  log('flasks, shards, smith met survive', after.flaskMax === 5 && after.flasks === 4 && after.shards === 17 && after.metSmith === 1, JSON.stringify(after));
  log("Lena's hide crafts survive", after.craft && after.craft.bag === 1, JSON.stringify(after.craft));
  const ids = await G(() => { const S = __G.SYS; const it = __G.makeItem ? __G.makeItem('iron', 1, 0) : null; return it ? it.id : -1; });
  log('new items get ids above the restored ones (no id clash)', ids === -1 || ids > 9001, ids);
};
