// Rock golem (Kayalık Dağlar): an old mountain guardian, ~2.7 m tall at scale 1. A hunched boulder torso, a small
// head sunk between the shoulders with two glowing rune eyes, long gorilla arms ending in huge boulder fists, short
// stocky legs on slab feet. Every limb is a stack of separate rough stones joined by thin dark seams (each stone is
// rigid on one bone), moss on the shoulders and back, glowing rune cracks on the chest and forearms, and a glowing
// rune core set into the back between the shoulder blades (the weak point).
// One mesh on 11 bones: root(pelvis), chest, head, uarmL, farmL, uarmR, farmR, thighL, shinL, thighR, shinR.
// Bind pose = the game's idle stance with all rotations zero; GOLEM_RIG must match GOL in src/49t-golems.js
// (root at the pelvis, H above the ground, +z forward, +x = the golem's left).
import { v3, rot, sphere, cone, ellipsoid, box, U, Sub, disp, symX, fbm } from '../sdf.mjs';

export const GOLEM_RIG = {
  H: 1.0, CHEST: [0, 0.25, 0], HEAD: [0, 0.84, 0.36],
  SH: [[0.74, 0.66, 0.04], [-0.74, 0.66, 0.04]], EL: [[0.94, 0.08, 0.12], [-0.94, 0.08, 0.12]], WR: [[0.98, -0.5, 0.2], [-0.98, -0.5, 0.2]],
  HIP: [[0.3, -0.08, 0], [-0.3, -0.08, 0]], KN: [[0.36, -0.5, 0.07], [-0.36, -0.5, 0.07]], AN: [[0.38, -0.88, 0], [-0.38, -0.88, 0]],
};

export default function golem() {
  const { CHEST, HEAD, SH, EL, WR, HIP, KN, AN } = GOLEM_RIG;
  const bones = ['root', 'chest', 'head', 'uarmL', 'farmL', 'uarmR', 'farmR', 'thighL', 'shinL', 'thighR', 'shinR'];
  const P = [];
  // rough stone: low-frequency lumps + fine grit
  const rock = (a, amp = 0.03, f = 3.2) => disp(a, (x, y, z) => amp * fbm(x * f, y * f, z * f, 3) + amp * 0.25 * fbm(x * f * 6, y * f * 6, z * f * 6, 2), amp * 1.4);
  const C = (p) => v3.add(CHEST, p);
  const stone = (name, bone, sdf, mat = 'rock', k = 0.02) => P.push({ name, mat, bone, rigid: true, k, sdf });
  // pelvis block + belly stone
  stone('pelvis', 'root', rock(ellipsoid([0, 0.0, 0], [0.3, 0.15, 0.22]), 0.025));
  stone('belly', 'chest', rock(ellipsoid(C([0, 0.08, 0.1]), [0.38, 0.22, 0.3]), 0.03));
  // torso: one great hunched boulder (chest forward), plus a back slab and two shoulder stones
  const torso = U(0.06, ellipsoid(C([0, 0.52, 0.06]), [0.62, 0.46, 0.44], rot.x(0.28)), ellipsoid(C([0, 0.72, 0.18]), [0.5, 0.3, 0.32]));
  stone('torso', 'chest', Sub(0.02, rock(torso, 0.045, 2.6),
    // a few deep cracks across the chest (filled later by the glowing rune decal)
    box(C([0.12, 0.5, 0.5]), [0.012, 0.22, 0.12], rot.z(0.5)), box(C([-0.2, 0.6, 0.48]), [0.01, 0.16, 0.12], rot.z(-0.7))), 'rock', 0.04);
  stone('back', 'chest', rock(box(C([0, 0.62, -0.28]), [0.42, 0.3, 0.12], rot.x(-0.3), 0.08), 0.03), 'rockD');
  [0, 1].forEach((i) => { const s = SH[i]; stone('shoulder' + i, 'chest', rock(ellipsoid(v3.add(s, [0, 0.12, -0.02]), [0.3, 0.24, 0.28]), 0.035), 'rock', 0.05); });
  // rune core in the back: a glowing crystal in a stone socket ring
  const coreC = C([0, 0.6, -0.4]);
  stone('socket', 'chest', Sub(0.01, rock(ellipsoid(coreC, [0.2, 0.2, 0.1], rot.x(-0.3)), 0.015, 5), ellipsoid(v3.add(coreC, [0, 0, -0.05]), [0.13, 0.13, 0.1], rot.x(-0.3))), 'rockD', 0.01);
  stone('core', 'chest', U(0.01, ellipsoid(v3.add(coreC, [0, 0, -0.03]), [0.1, 0.12, 0.08], rot.x(-0.3)), cone(v3.add(coreC, [0, 0.02, -0.05]), v3.add(coreC, [0, 0.02, -0.16]), 0.06, 0.012)), 'core', 0.005);
  // head: small blocky stone with a heavy brow, sunk forward between the shoulders; two rune eyes
  const H = HEAD;
  stone('head', 'head', Sub(0.015, rock(U(0.04, box(v3.add(H, [0, 0.05, 0.02]), [0.17, 0.15, 0.17], rot.x(0.1), 0.06), box(v3.add(H, [0, 0.13, 0.12]), [0.19, 0.05, 0.08], null, 0.03)), 0.02, 5),
    symX(sphere(v3.add(H, [0.075, 0.06, 0.19]), 0.045))), 'rock', 0.02);
  stone('jaw', 'head', rock(box(v3.add(H, [0, -0.08, 0.06]), [0.14, 0.06, 0.13], rot.x(-0.15), 0.04), 0.015, 6), 'rockD', 0.02);
  stone('eyes', 'head', symX(sphere(v3.add(H, [0.075, 0.06, 0.175]), 0.035)), 'eye', 0.004);
  // arms: upper arm stone, elbow stone, forearm stone, a huge boulder fist with knuckle lumps
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, sh = SH[i], el = EL[i], wr = WR[i], ua = i ? 'uarmR' : 'uarmL', fa = i ? 'farmR' : 'farmL';
    stone('ua' + i, ua, rock(cone(v3.lerp(sh, el, 0.12), v3.lerp(sh, el, 0.85), 0.2, 0.16), 0.03), 'rock', 0.03);
    stone('elbow' + i, fa, rock(sphere(el, 0.16), 0.025, 5), 'rockD', 0.02);
    stone('fa' + i, fa, Sub(0.01, rock(cone(v3.lerp(el, wr, 0.15), v3.lerp(el, wr, 0.82), 0.18, 0.21), 0.03),
      box(v3.lerp(el, wr, 0.5), [0.01, 0.2, 0.25], rot.mul(rot.z(-s * 0.1), rot.y(s * 0.4)))), 'rock', 0.03);
    const fc = v3.add(wr, [s * 0.02, -0.16, 0.04]);
    stone('fist' + i, fa, rock(U(0.05, ellipsoid(fc, [0.25, 0.27, 0.26]),
      ...[-0.12, 0, 0.12].map((dx) => sphere(v3.add(fc, [dx * s, -0.1, 0.2]), 0.1)), sphere(v3.add(fc, [s * 0.2, 0.0, 0.12]), 0.1)), 0.035, 3.6), 'rock', 0.03);
  });
  // legs: thigh stone, knee stone, shin stone, slab foot
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, hp = HIP[i], kn = KN[i], an = AN[i], th = i ? 'thighR' : 'thighL', sn = i ? 'shinR' : 'shinL';
    stone('th' + i, th, rock(cone(v3.lerp(hp, kn, 0.05), v3.lerp(hp, kn, 0.85), 0.19, 0.16), 0.03), 'rock', 0.03);
    stone('knee' + i, sn, rock(sphere(v3.add(kn, [0, 0, 0.05]), 0.15), 0.02, 5), 'rockD', 0.02);
    stone('sh' + i, sn, rock(cone(v3.lerp(kn, an, 0.12), v3.lerp(kn, an, 0.9), 0.17, 0.19), 0.03), 'rock', 0.03);
    stone('foot' + i, sn, rock(box(v3.add(an, [s * 0.02, -0.07, 0.1]), [0.18, 0.07, 0.25], null, 0.05), 0.02, 5), 'rockD', 0.02);
  });
  // decals: glowing rune cracks (chest cracks + forearm grooves), moss on the shoulders/back/head, darker underside
  const runes = [box(C([0.12, 0.5, 0.5]), [0.03, 0.24, 0.14], rot.z(0.5)), box(C([-0.2, 0.6, 0.48]), [0.03, 0.18, 0.14], rot.z(-0.7))];
  [0, 1].forEach((i) => { const s = i ? -1 : 1; runes.push(box(v3.lerp(EL[i], WR[i], 0.5), [0.03, 0.22, 0.27], rot.mul(rot.z(-s * 0.1), rot.y(s * 0.4)))); });
  const moss = [ellipsoid(C([0, 1.0, -0.15]), [0.62, 0.22, 0.45]), ...SH.map((s) => ellipsoid(v3.add(s, [0, 0.4, -0.05]), [0.3, 0.16, 0.3])), ellipsoid(v3.add(HEAD, [0, 0.26, 0]), [0.18, 0.08, 0.18])];
  const mossN = (x, y, z) => fbm(x * 7, y * 7, z * 7, 2);
  return {
    name: 'golem', voxel: 0.011, tris: 9000, err: 0.003, bones, parts: P,
    decals: [
      { mat: 'rockU', sdf: box([0, -1.2, 0], [2, 0.75, 2]), on: ['rock', 'rockD'] },
      { mat: 'moss', sdf: disp(U(0.05, ...moss), mossN, 0.08), on: ['rock', 'rockD'] },
      { mat: 'rune', sdf: U(0.01, ...runes), on: ['rock', 'rockD'] },
    ],
    mats: {
      rock: { col: [0.42, 0.4, 0.37], col2: [0.3, 0.29, 0.27], freq2: 6, var: 0.25, freq: 40, gloss: 0.08, dirt: 0.8 },
      rockD: { col: [0.27, 0.26, 0.24], col2: [0.2, 0.19, 0.18], freq2: 6, var: 0.25, freq: 40, gloss: 0.06, dirt: 0.8 },
      rockU: { col: [0.3, 0.28, 0.26], col2: [0.24, 0.22, 0.2], freq2: 6, var: 0.25, freq: 40, gloss: 0.05, dirt: 0.9 },
      moss: { col: [0.24, 0.33, 0.13], col2: [0.16, 0.23, 0.09], freq2: 10, var: 0.3, freq: 60, gloss: 0.03, dirt: 0.5 },
      rune: { col: [0.35, 0.85, 1.25], gloss: 0.4, em: 0.75 },
      core: { col: [0.45, 0.95, 1.35], gloss: 0.9, em: 0.95 },
      eye: { col: [0.5, 1.0, 1.4], gloss: 0.95, em: 1.0 },
    },
  };
}
