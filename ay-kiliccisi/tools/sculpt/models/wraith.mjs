// Swamp wraith ("Bataklık Hortlağı"): a drowned soul of the Sisli Bataklık that hovers over the bog at night.
// A tall, gaunt figure in a hooded, rotted burial robe that tapers into tattered rags instead of legs; a pale skull
// face deep in the hood with two cold blue eyes; a ragged gash in the robe's chest shows a glowing soul core;
// long sleeves end in bony forearms and long hooked claws. The robe's hem glows faintly like marsh mist.
// One mesh on 9 bones: root(pelvis / hover point), chest, head, uarmL, farmL, uarmR, farmR, robe1, robe2.
// Bind pose = the game's hover pose with all rotations zero; WRAITH_RIG must match WRA in src/49u-wraiths.js
// (root H above the ground, +z forward, +x = the wraith's left).
import { v3, rot, sphere, cone, ellipsoid, box, U, Sub, shell, disp, symX, fbm, horn } from '../sdf.mjs';

export const WRAITH_RIG = {
  H: 1.05, CHEST: [0, 0.28, 0], HEAD: [0, 0.8, 0.1],
  SH: [[0.24, 0.62, 0], [-0.24, 0.62, 0]], EL: [[0.34, 0.28, 0.08], [-0.34, 0.28, 0.08]], WR: [[0.37, -0.04, 0.22], [-0.37, -0.04, 0.22]],
  R1: [0, -0.3, -0.03], R2: [0, -0.64, -0.09],
};

export default function wraith() {
  const { HEAD, SH, EL, WR } = WRAITH_RIG;
  const bones = ['root', 'chest', 'head', 'uarmL', 'farmL', 'uarmR', 'farmR', 'robe1', 'robe2'];
  const P = [];
  const add = (p) => { P.push(p); return p; };
  const H = (p) => v3.add(HEAD, p);
  // vertical robe folds + rot
  const folds = (amp) => (x, y, z) => amp * Math.sin(Math.atan2(x, z + 0.04) * 9 + y * 2.5) * (0.6 + 0.4 * Math.min(1, Math.max(0, (0.5 - y) / 1.2))) + amp * 0.6 * fbm(x * 9, y * 4, z * 9, 2);
  // body weights by height: chest above the waist, the root at the waist, then the two robe bones down to the hem
  const robeW = (x, y) => {
    if (y > 0.22) return [['chest', 1]];
    if (y > 0) { const t = y / 0.22; return [['chest', t], ['root', 1 - t]]; }
    if (y > -0.3) { const t = -y / 0.3; return [['root', 1 - t], ['robe1', t]]; }
    if (y > -0.64) { const t = (-y - 0.3) / 0.34; return [['robe1', 1 - t], ['robe2', t]]; }
    return [['robe2', 1]];
  };
  // ---------------------------------------------------------------- robe: a long tapering cone, folds, torn hem, chest gash
  const robeSolid = U(0.08, cone([0, 0.56, -0.02], [0, -0.98, -0.16], 0.2, 0.42), ellipsoid([0, 0.56, -0.02], [0.3, 0.13, 0.2]));
  const tatters = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + 0.3 * Math.sin(i * 2.7), r = 0.44, len = 0.18 + 0.16 * ((i * 7) % 5) / 4;
    tatters.push(box([Math.sin(a) * r, -1.02 + len * 0.5, Math.cos(a) * r - 0.15], [0.035 + 0.02 * (i % 3), len, 0.2], rot.y(a)));
  }
  const gash = disp(ellipsoid([0, 0.33, 0.2], [0.06, 0.13, 0.12], rot.z(0.25)), (x, y, z) => 0.02 * fbm(x * 30, y * 30, z * 30, 2), 0.025);
  add({ name: 'robe', mat: 'cloth', boneFn: robeW, k: 0.02, tau: 0.05, sdf: Sub(0.015, disp(robeSolid, folds(0.018), 0.035), ...tatters, gash) });
  // the gaunt ribcage shows in the gash, the soul core glows inside it
  add({ name: 'ribs', mat: 'bone', bone: 'chest', rigid: true, k: 0.005, sdf: U(0.004, ...[0.26, 0.33, 0.4].map((y) => cone([-0.07, y, 0.13], [0.07, y + 0.02, 0.13], 0.012))) });
  add({ name: 'core', mat: 'soul', bone: 'chest', rigid: true, k: 0.004, sdf: sphere([0, 0.34, 0.09], 0.06) });
  // ---------------------------------------------------------------- hood with a drooping tip; skull face sunk inside; eyes
  const hoodOut = U(0.05, ellipsoid(H([0, 0.04, -0.03]), [0.17, 0.21, 0.2]), cone(H([0, 0.12, -0.1]), H([0, 0.02, -0.36]), 0.1, 0.015));
  add({ name: 'hood', mat: 'cloth', bone: 'head', k: 0.02, sdf: Sub(0.02, disp(shell(hoodOut, 0.018), folds(0.008), 0.012), ellipsoid(H([0, -0.02, 0.2]), [0.12, 0.16, 0.15])) });
  add({ name: 'cowl', mat: 'cloth', boneFn: (x, y) => (y > 0.66 ? [['head', 0.6], ['chest', 0.4]] : [['chest', 1]]), k: 0.03, sdf: disp(ellipsoid(H([0, -0.17, -0.02]), [0.22, 0.09, 0.2]), folds(0.01), 0.015) });
  const skull = U(0.03, ellipsoid(H([0, 0.0, 0.0]), [0.085, 0.11, 0.1]), ellipsoid(H([0, -0.08, 0.04]), [0.06, 0.05, 0.06]));
  add({ name: 'skull', mat: 'face', bone: 'head', k: 0.008, sdf: Sub(0.006, skull, symX(sphere(H([0.035, 0.005, 0.095]), 0.024)), box(H([0, -0.045, 0.1]), [0.012, 0.018, 0.03])) });
  add({ name: 'eyes', mat: 'eye', bone: 'head', rigid: true, k: 0.002, sdf: symX(sphere(H([0.035, 0.005, 0.085]), 0.014)) });
  // ---------------------------------------------------------------- arms: torn sleeves, bony forearms, hooked claws
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, sh = SH[i], el = EL[i], wr = WR[i], ua = i ? 'uarmR' : 'uarmL', fa = i ? 'farmR' : 'farmL';
    add({ name: 'sleeveU' + i, mat: 'cloth', bone: ua, k: 0.02, sdf: disp(cone(v3.lerp(sh, el, -0.05), v3.lerp(sh, el, 0.95), 0.065, 0.07), folds(0.006), 0.012) });
    const cuffA = v3.lerp(el, wr, -0.02), cuffB = v3.lerp(el, wr, 0.5);
    const cuff = Sub(0.01, shell(cone(cuffA, cuffB, 0.07, 0.105), 0.01), ...[0, 1, 2, 3].map((k) => box(v3.lerp(el, wr, 0.5), [0.02, 0.05, 0.2], rot.mul(rot.y(k * 1.57 + s * 0.3), rot.x(0.4)))));
    add({ name: 'sleeveL' + i, mat: 'cloth', bone: fa, k: 0.02, sdf: disp(cuff, folds(0.006), 0.01) });
    add({ name: 'ulna' + i, mat: 'bone', bone: fa, k: 0.008, sdf: U(0.01, cone(v3.lerp(el, wr, 0.25), wr, 0.028, 0.022), sphere(wr, 0.032)) });
    // hand: narrow palm and four long hooked claws (they curl down at the tips)
    const dir = v3.norm(v3.sub(wr, el)), side = v3.norm(v3.cross(dir, [0, 1, 0])), down = v3.norm(v3.cross(side, dir));
    const palm = v3.add(wr, v3.mul(dir, 0.05));
    add({ name: 'palm' + i, mat: 'bone', bone: fa, k: 0.01, sdf: ellipsoid(palm, [0.04, 0.022, 0.055]) });
    const claws = [-1.5, -0.5, 0.5, 1.5].map((k) => {
      const b = v3.add(palm, v3.add(v3.mul(side, k * 0.022), v3.mul(dir, 0.04)));
      const m1 = v3.add(b, v3.add(v3.mul(dir, 0.1 - Math.abs(k) * 0.015), v3.mul(side, k * 0.02)));
      const m2 = v3.add(m1, v3.add(v3.mul(dir, 0.08), v3.mul(down, 0.04)));
      const tip = v3.add(m2, v3.add(v3.mul(dir, 0.03), v3.mul(down, 0.07)));
      return horn([b, m1, m2, tip], 0.014, 0.002);
    });
    add({ name: 'claws' + i, mat: 'claw', bone: fa, rigid: true, k: 0.004, sdf: U(0.004, ...claws) });
  });
  // decals: the hem fades into faintly glowing marsh mist; mud stains low on the robe
  const hemN = (x, y, z) => 0.06 * fbm(x * 6, y * 6, z * 6, 2);
  return {
    name: 'wraith', voxel: 0.008, tris: 8000, err: 0.003, bones, parts: P,
    decals: [
      { mat: 'mud', sdf: disp(box([0, -0.55, -0.1], [0.6, 0.18, 0.6]), hemN, 0.07), on: ['cloth'] },
      { mat: 'mist', sdf: disp(box([0, -0.98, -0.1], [0.7, 0.2, 0.7]), hemN, 0.07), on: ['cloth'] },
    ],
    mats: {
      cloth: { col: [0.17, 0.19, 0.19], col2: [0.09, 0.1, 0.11], freq2: 8, var: 0.3, freq: 50, gloss: 0.05, dirt: 0.8 },
      mud: { col: [0.15, 0.15, 0.1], col2: [0.1, 0.1, 0.07], freq2: 9, var: 0.3, freq: 50, gloss: 0.12, dirt: 0.8 },
      mist: { col: [0.32, 0.5, 0.55], col2: [0.2, 0.3, 0.34], freq2: 8, var: 0.3, freq: 40, gloss: 0.1, em: 0.3 },
      bone: { col: [0.6, 0.58, 0.5], col2: [0.45, 0.43, 0.36], freq2: 12, var: 0.2, freq: 60, gloss: 0.2, dirt: 0.7 },
      face: { col: [0.36, 0.36, 0.33], col2: [0.24, 0.24, 0.22], freq2: 12, var: 0.2, freq: 60, gloss: 0.15, dirt: 1.0 },
      claw: { col: [0.2, 0.2, 0.21], gloss: 0.55, dirt: 0.3 },
      soul: { col: [0.45, 0.9, 1.35], gloss: 0.9, em: 0.95 },
      eye: { col: [0.35, 0.85, 1.45], gloss: 0.95, em: 1.0 },
    },
  };
}
