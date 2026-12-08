// Giant forest spider «Orman Dokumacısı» (run 73, feature 4): the first dungeon-style creature of the open world.
// Hairy cephalothorax with a raised eye mound and eight glowing eyes, heavy chelicerae with curved black fangs,
// short pedipalps, a big abdomen with a pale bone-coloured chevron mark, and eight long jointed legs.
// One mesh on 18 bones: body, abdomen, then per leg li = 0..7 (0..3 left front->back, 4..7 right) femur 'f<li>' and
// tibia 't<li>' (tibia + metatarsus + tarsus as one lower segment). Bind pose = standing on flat ground, all bone
// rotations identity (the game builds bone matrices from world joint positions, like the raven).
// Body bone at the origin (SPIDER_RIG.H above the ground), +z forward, +y up, +x = the spider's left.
// The constants must match SPIDER in src/49r-spiders.js (the game recomputes the joints with spiderLegBind()).
import { v3, rot, sphere, cone, tube, ellipsoid, U, Sub, I, disp, symX, fbm, plane } from '../sdf.mjs';

export const SPIDER_RIG = {
  H: 0.42, AB: [0, 0.05, -0.17],
  HIPZ: [0.2, 0.09, -0.02, -0.12], HIPX: [0.13, 0.155, 0.155, 0.135], HIPY: -0.01,
  YAW: [0.55, 1.22, 1.92, 2.52], LEN: [1.12, 1.0, 0.95, 1.06], LF: 0.55, LT: 0.95, EL: 0.75,
};
// knee + foot of leg (side s = +1 left / -1 right, j = 0..3) in the bind pose
export function legBind(s, j) {
  const R = SPIDER_RIG, k = R.LEN[j], hip = [s * R.HIPX[j], R.HIPY, R.HIPZ[j]], a = R.YAW[j], out = [s * Math.sin(a), 0, Math.cos(a)];
  const Lf = R.LF * k, Lt = R.LT * k, knee = v3.add(hip, [out[0] * Lf * Math.cos(R.EL), Lf * Math.sin(R.EL), out[2] * Lf * Math.cos(R.EL)]);
  const drop = knee[1] + R.H, hz = Math.sqrt(Math.max(0.01, Lt * Lt - drop * drop)), foot = v3.add(knee, [out[0] * hz, -drop, out[2] * hz]);
  return { hip, knee, foot, out, Lf, Lt };
}

export default function spider() {
  const R = SPIDER_RIG, AB = R.AB;
  const bones = ['body', 'abdomen']; for (let li = 0; li < 8; li++) bones.push('f' + li, 't' + li);
  const P = [];
  const hair = (a, amp = 0.006, f = 22) => disp(a, (x, y, z) => amp * Math.max(-0.3, fbm(x * f, y * f * 1.3, z * f, 2)), amp * 1.3);
  const clamp01 = (t) => Math.max(0, Math.min(1, t));
  // cephalothorax: flat, broad, with a raised eye mound at the front and a fovea groove
  const ceph = Sub(0.02, U(0.05,
    ellipsoid([0, 0.0, 0.05], [0.19, 0.105, 0.25]),
    ellipsoid([0, 0.06, 0.2], [0.1, 0.07, 0.1])),
  ellipsoid([0, 0.11, 0.0], [0.012, 0.02, 0.06]));
  P.push({ name: 'ceph', mat: 'chi', bone: 'body', rigid: true, k: 0.04, sdf: hair(ceph, 0.004, 26) });
  // pedicel (narrow waist) blending body -> abdomen
  P.push({ name: 'pedicel', mat: 'chi', k: 0.02, sdf: ellipsoid([0, 0.03, -0.18], [0.07, 0.06, 0.07]),
    boneFn: (x, y, z) => { const t = clamp01((-0.15 - z) / 0.06); return [['abdomen', t], ['body', 1 - t]].filter((q) => q[1] > 0); } });
  // abdomen: big, egg-shaped, hairy, tilted up a little
  const A = (p) => v3.add(AB, p);
  const abd = U(0.06, ellipsoid(A([0, 0.07, -0.32]), [0.29, 0.24, 0.37], rot.x(-0.18)), ellipsoid(A([0, 0.02, -0.08]), [0.15, 0.13, 0.12]));
  P.push({ name: 'abdomen', mat: 'fur', bone: 'abdomen', k: 0.03, sdf: hair(abd, 0.008, 18) });
  // spinnerets at the tip
  P.push({ name: 'spin', mat: 'chi', bone: 'abdomen', rigid: true, k: 0.01, sdf: U(0.01, cone(A([0, -0.02, -0.66]), A([0, -0.06, -0.72]), 0.035, 0.015), symX(cone(A([0.03, -0.03, -0.65]), A([0.05, -0.07, -0.69]), 0.02, 0.01))) });
  // chelicerae + fangs
  for (const s of [-1, 1]) {
    const c0 = [s * 0.045, 0.0, 0.27], c1 = [s * 0.05, -0.1, 0.33];
    P.push({ name: 'chel', mat: 'chi', bone: 'body', rigid: true, k: 0.02, sdf: hair(U(0.03, ellipsoid(c0, [0.045, 0.05, 0.05]), cone(c0, c1, 0.042, 0.03)), 0.003, 40) });
    P.push({ name: 'fang', mat: 'fang', bone: 'body', rigid: true, k: 0.006,
      sdf: tube([c1, [s * 0.04, -0.15, 0.335], [s * 0.022, -0.18, 0.31], [s * 0.012, -0.19, 0.285]], (t) => 0.018 * (1 - t) + 0.003, 0.004) });
    // pedipalps: short legs beside the chelicerae
    const p0 = [s * 0.09, -0.02, 0.24], p1 = [s * 0.16, 0.04, 0.36], p2 = [s * 0.15, -0.12, 0.44];
    P.push({ name: 'palp', mat: 'chi', bone: 'body', rigid: true, k: 0.01, sdf: hair(U(0.012, cone(p0, p1, 0.026, 0.022), cone(p1, p2, 0.022, 0.017), sphere(p1, 0.026)), 0.003, 40) });
  }
  // eyes: two big front eyes, two smaller beside them, a row of four on top of the mound
  const eyes = [[0.035, 0.085, 0.285, 0.026], [0.085, 0.07, 0.26, 0.017], [0.05, 0.13, 0.22, 0.015], [0.11, 0.105, 0.2, 0.013]];
  P.push({ name: 'eyes', mat: 'eye', bone: 'body', rigid: true, k: 0.002, sdf: U(0.002, ...eyes.map(([x, y, z, r]) => symX(sphere([x, y, z], r)))) });
  // legs: coxa (on the body), femur (own bone), patella knob, tibia/metatarsus/tarsus (own bone) with a dark claw tip
  for (let li = 0; li < 8; li++) {
    const s = li < 4 ? 1 : -1, j = li % 4, L = legBind(s, j), k = R.LEN[j], fB = 'f' + li, tB = 't' + li;
    P.push({ name: 'coxa', mat: 'chi', bone: 'body', rigid: true, k: 0.015, sdf: ellipsoid(v3.add(L.hip, [-s * 0.02, 0, 0]), [0.05, 0.045, 0.045]) });
    const kn = L.knee, ft = L.foot, mid = v3.add(kn, v3.mul(v3.sub(ft, kn), 0.45)), lw = v3.add(mid, [0, 0.02, 0]);
    const femW = (x, y, z) => { const d = v3.sub(kn, L.hip), t = clamp01(v3.dot(v3.sub([x, y, z], L.hip), d) / v3.dot(d, d)), w = clamp01((t - 0.9) / 0.15);
      const wb = clamp01(1 - t / 0.08); return [[tB, w], [fB, Math.max(0, 1 - w - wb)], ['body', wb]].filter((q) => q[1] > 0); };
    P.push({ name: 'femur', mat: 'fur', k: 0.015, boneFn: femW,
      sdf: hair(U(0.02, cone(L.hip, kn, 0.048 * k, 0.036 * k), sphere(kn, 0.042 * k)), 0.006, 30) });
    P.push({ name: 'tibia', mat: 'fur', bone: tB, k: 0.012,
      sdf: hair(U(0.012, cone(kn, lw, 0.036 * k, 0.026 * k), cone(lw, ft, 0.026 * k, 0.014), sphere(lw, 0.028 * k)), 0.005, 34) });
    P.push({ name: 'claw', mat: 'fang', bone: tB, rigid: true, k: 0.004, sdf: cone(v3.add(ft, [0, 0.03, 0]), v3.add(ft, [L.out[0] * 0.04, -0.005, L.out[2] * 0.04]), 0.014, 0.005) });
  }
  return {
    name: 'spider', voxel: 0.0075, tris: 9000, err: 0.0025, bones, parts: P,
    decals: [
      // pale bone-coloured chevrons + a skull-like blotch on the top of the abdomen
      { mat: 'mark', sdf: U(0.02,
        ellipsoid(A([0, 0.3, -0.18]), [0.07, 0.06, 0.08]),
        symX(ellipsoid(A([0.07, 0.29, -0.34]), [0.1, 0.05, 0.025], rot.y(0.55))),
        symX(ellipsoid(A([0.06, 0.25, -0.5]), [0.08, 0.05, 0.022], rot.y(0.6)))), on: ['fur'] },
      // banded legs: a pale ring near every knee
      { mat: 'band', sdf: U(0.01, ...[0, 1, 2, 3].flatMap((j) => [1, -1].map((s) => sphere(legBind(s, j).knee, 0.05)))), on: ['fur'] },
    ],
    mats: {
      chi: { col: [0.09, 0.065, 0.05], col2: [0.14, 0.1, 0.07], freq2: 18, var: 0.25, freq: 60, gloss: 0.5, dirt: 0.35 },
      fur: { col: [0.075, 0.058, 0.045], col2: [0.16, 0.115, 0.08], freq2: 26, var: 0.35, freq: 80, gloss: 0.18, dirt: 0.4 },
      mark: { col: [0.62, 0.55, 0.42], col2: [0.42, 0.36, 0.27], freq2: 20, var: 0.25, freq: 60, gloss: 0.2, dirt: 0.5 },
      band: { col: [0.3, 0.22, 0.14], col2: [0.22, 0.16, 0.1], freq2: 20, var: 0.2, freq: 60, gloss: 0.2, dirt: 0.4 },
      fang: { col: [0.03, 0.02, 0.02], gloss: 0.8 },
      eye: { col: [1.5, 0.28, 0.08], em: 1, gloss: 0.9 },
    },
  };
}
