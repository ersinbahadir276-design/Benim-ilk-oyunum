// Red deer stag (doe.mjs = the same body without antlers): deep chest, slim waist, long neck with a throat mane,
// narrow head with big ears, white rump patch and a short tail, long slender legs on small split hooves.
// One mesh on 12 bones (body, neck, head, tail, 4 upper + 4 lower legs). Bind pose = the game's standing pose
// (all rotations zero); the constants below must match DEER in src/49c-deer.js.
// Body bone at the origin (0.88 m above the ground at scale 1), +z forward, +y up.
import { v3, rot, sphere, cone, tube, ellipsoid, plane, horn, U, Sub, I, disp, symX, fbm } from '../sdf.mjs';

export const DEER_RIG = {
  NK: [0, 0.1, 0.45], HD: [0, 0.72, 0.86], TL: [0, 0.13, -0.53],
  HIP: [[0.11, -0.06, 0.36, -1], [-0.11, -0.06, 0.36, -1], [0.11, -0.03, -0.4, 1], [-0.11, -0.03, -0.4, 1]],
  UP: 0.41, LO: 0.43,
};

export function makeDeer(antlers) {
  const { NK, HD, TL, HIP, UP, LO } = DEER_RIG;
  const bones = ['body', 'neck', 'head', 'tail', 'leg0', 'leg1', 'leg2', 'leg3', 'low0', 'low1', 'low2', 'low3'];
  const P = [];
  const coat = (a, amp = 0.004, fz = 8) => disp(a, (x, y, z) => amp * fbm(x * 20, y * 20, z * fz, 2), amp * 1.2);
  // body: deep chest, withers, slim waist, rounded haunches
  const body = U(0.08,
    ellipsoid([0, 0.02, 0.28], [0.155, 0.235, 0.23]),
    ellipsoid([0, 0.14, 0.3], [0.09, 0.1, 0.16]),
    ellipsoid([0, 0.03, 0.0], [0.15, 0.2, 0.3]),
    ellipsoid([0, 0.06, -0.33], [0.145, 0.19, 0.2]));
  P.push({ name: 'body', mat: 'coat', bone: 'body', tau: 0.06, sdf: coat(I(0.04, body, plane([0, -0.2, 0], [0, -1, 0]))) });
  // neck: long, leaning forward, thicker at the base; a shaggy throat mane on the stag
  const N = (p) => v3.add(NK, p);
  const neck = U(0.06, cone(N([0, -0.02, -0.02]), v3.add(HD, [0, -0.04, -0.03]), 0.135, 0.075), ellipsoid(N([0, 0.05, 0.05]), [0.12, 0.16, 0.14]));
  const nb = (x, y, z) => { const t = Math.max(0, Math.min(1, (y - NK[1] - 0.04) / 0.38)), b = Math.max(0, Math.min(1, (z - NK[2] + 0.06) / 0.14));
    const h = Math.max(0, Math.min(1, (y - HD[1] + 0.12) / 0.1)); return [['head', h * 0.8], ['neck', b * (1 - h * 0.8)], ['body', (1 - b) * (1 - h * 0.8)]].filter((q) => q[1] > 0); };
  P.push({ name: 'neck', mat: 'coat', tau: 0.05, k: 0.07, sdf: coat(neck, 0.004, 10), boneFn: nb });
  if (antlers) P.push({ name: 'mane', mat: 'coatD', tau: 0.04, k: 0.05, sdf: coat(ellipsoid(N([0, 0.12, 0.16]), [0.1, 0.18, 0.09], rot.x(-0.6)), 0.012, 14), boneFn: nb });
  // head: narrow skull, tapering muzzle, dark nose, eyes in shallow sockets, big ears
  const H = (p) => v3.add(HD, p);
  const skull = U(0.04, ellipsoid(H([0, 0.03, 0.04]), [0.072, 0.075, 0.1]), symX(ellipsoid(H([0.045, 0.0, 0.08]), [0.035, 0.05, 0.07])));
  const muzzle = U(0.035, cone(H([0, 0.0, 0.1]), H([0, -0.055, 0.29]), 0.06, 0.036), ellipsoid(H([0, -0.06, 0.25]), [0.04, 0.03, 0.06]));
  const sockets = symX(ellipsoid(H([0.06, 0.05, 0.07]), [0.025, 0.018, 0.022], rot.z(-0.35)));
  P.push({ name: 'head', mat: 'coat', bone: 'head', rigid: true, k: 0.02, sdf: Sub(0.006, coat(U(0.03, skull, muzzle), 0.002, 14), sockets) });
  P.push({ name: 'eyes', mat: 'eye', bone: 'head', rigid: true, k: 0.002, sdf: symX(ellipsoid(H([0.058, 0.05, 0.072]), [0.02, 0.016, 0.018], rot.z(-0.35))) });
  P.push({ name: 'nose', mat: 'nose', bone: 'head', rigid: true, k: 0.01, sdf: ellipsoid(H([0, -0.05, 0.305]), [0.032, 0.026, 0.024]) });
  const ear = Sub(0.004, ellipsoid(H([0.095, 0.12, -0.03]), [0.032, 0.085, 0.014], rot.z(-0.95)), ellipsoid(H([0.098, 0.124, -0.02]), [0.022, 0.065, 0.01], rot.z(-0.95)));
  P.push({ name: 'ears', mat: 'coat', bone: 'head', rigid: true, k: 0.012, sdf: symX(ear) });
  if (antlers) {
    // beam sweeps up, out and back; brow tine forward, two upper tines, a small crown
    const side = (s) => { const b = (p) => H([s * p[0], p[1], p[2]]);
      const beam = horn([b([0.04, 0.12, -0.01]), b([0.1, 0.24, -0.05]), b([0.16, 0.38, -0.09]), b([0.18, 0.52, -0.06]), b([0.16, 0.64, 0.0])], 0.022, 0.006);
      const brow = horn([b([0.07, 0.17, -0.03]), b([0.1, 0.2, 0.06]), b([0.11, 0.21, 0.14])], 0.013, 0.004);
      const t2 = horn([b([0.15, 0.36, -0.08]), b([0.17, 0.42, 0.0]), b([0.18, 0.46, 0.07])], 0.012, 0.004);
      const t3 = horn([b([0.18, 0.5, -0.06]), b([0.24, 0.58, -0.08]), b([0.27, 0.64, -0.06])], 0.011, 0.004);
      return U(0.01, beam, brow, t2, t3); };
    P.push({ name: 'antlers', mat: 'antler', bone: 'head', rigid: true, k: 0.008, sdf: U(0.005, side(1), side(-1)) });
    P.push({ name: 'pedicle', mat: 'coatD', bone: 'head', rigid: true, k: 0.015, sdf: symX(sphere(H([0.045, 0.12, -0.01]), 0.03)) });
  }
  // short tail over a white rump patch
  const T = (p) => v3.add(TL, p);
  P.push({ name: 'tail', mat: 'coatD', bone: 'tail', tau: 0.03, k: 0.03, sdf: coat(ellipsoid(T([0, -0.04, -0.03]), [0.045, 0.09, 0.04], rot.x(0.35)), 0.004, 12) });
  // legs: shoulder / haunch, slender cannon bones, small split hooves
  HIP.forEach((hp, l) => {
    const front = l < 2, s = Math.sign(hp[0]), top = [hp[0], hp[1], hp[2]], knee = v3.add(top, [0, -UP, 0]), hoof = v3.add(knee, [0, -LO, 0]);
    const thigh = front ? U(0.05, ellipsoid(v3.add(top, [s * 0.01, 0.08, 0.0]), [0.06, 0.17, 0.09]), cone(v3.add(top, [0, -0.02, 0.0]), knee, 0.06, 0.035))
      : U(0.05, ellipsoid(v3.add(top, [s * 0.008, 0.06, -0.03]), [0.075, 0.2, 0.12]), cone(v3.add(top, [0, -0.06, -0.04]), v3.add(knee, [0, 0, -0.01]), 0.07, 0.034));
    P.push({ name: 'up' + l, mat: 'coat', tau: 0.04, k: 0.05, sdf: coat(thigh, 0.003),
      boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (top[1] + 0.08 - y) / 0.18)); return [['leg' + l, t], ['body', 1 - t]]; } });
    P.push({ name: 'lo' + l, mat: 'coat', bone: 'low' + l, tau: 0.02, k: 0.02, sdf: U(0.02, sphere(knee, 0.038), cone(knee, v3.add(hoof, [0, 0.05, 0]), 0.034, 0.023)) });
    P.push({ name: 'hoof' + l, mat: 'hoof', bone: 'low' + l, rigid: true, k: 0.008, sdf: Sub(0.003, I(0.006, cone(v3.add(hoof, [0, 0.06, 0]), v3.add(hoof, [0, 0.0, 0.025]), 0.021, 0.03), plane(v3.add(hoof, [0, 0, 0]), [0, -1, 0])),
      ellipsoid(v3.add(hoof, [0, 0.0, 0.05]), [0.004, 0.03, 0.03])) });
  });
  return {
    name: antlers ? 'deer' : 'doe', voxel: 0.0065, tris: 7000, err: 0.0018, bones, parts: P,
    decals: [
      { mat: 'coatL', sdf: U(0.05, ellipsoid([0, -0.2, 0.05], [0.12, 0.08, 0.42]), ellipsoid(H([0, -0.08, 0.18]), [0.05, 0.04, 0.12]), ellipsoid(N([0, 0.0, 0.14]), [0.07, 0.1, 0.06])), on: ['coat'] },
      { mat: 'rump', sdf: U(0.03, ellipsoid([0, 0.08, -0.53], [0.11, 0.15, 0.06]), ellipsoid(T([0, -0.06, -0.06]), [0.035, 0.06, 0.02])), on: ['coat', 'coatD'] },
      { mat: 'coatD', sdf: U(0.04, ellipsoid([0, 0.24, 0.0], [0.05, 0.05, 0.5]), ellipsoid(H([0, 0.09, 0.12]), [0.03, 0.03, 0.12])), on: ['coat'] },
      { mat: 'coatL', sdf: symX(ellipsoid(H([0.06, 0.05, 0.07]), [0.03, 0.026, 0.03])), on: ['coat'] },
    ],
    mats: {
      coat: { col: [0.56, 0.35, 0.19], col2: [0.46, 0.28, 0.15], freq2: 8, var: 0.18, freq: 46, gloss: 0.06, dirt: 0.5 },
      coatD: { col: [0.32, 0.21, 0.12], col2: [0.24, 0.16, 0.09], freq2: 8, var: 0.2, freq: 46, gloss: 0.05, dirt: 0.5 },
      coatL: { col: [0.84, 0.74, 0.58], col2: [0.74, 0.64, 0.5], freq2: 8, var: 0.12, freq: 46, gloss: 0.05, dirt: 0.4 },
      rump: { col: [0.93, 0.9, 0.84], col2: [0.85, 0.82, 0.76], freq2: 8, var: 0.1, freq: 46, gloss: 0.05, dirt: 0.3 },
      antler: { col: [0.74, 0.66, 0.52], col2: [0.5, 0.42, 0.32], freq2: 14, var: 0.25, freq: 60, gloss: 0.25, dirt: 0.7 },
      hoof: { col: [0.1, 0.08, 0.07], gloss: 0.4 }, nose: { col: [0.06, 0.05, 0.05], gloss: 0.7 },
      eye: { col: [0.08, 0.05, 0.04], gloss: 0.9 },
    },
  };
}
export default function deer() { return makeDeer(true); }
