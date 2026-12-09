// Giant forest spider (Kara Orman): a wolf-sized hunting spider. Low cephalothorax with a raised eye mound (8 eyes,
// two big glowing median eyes), heavy chelicerae with curved fangs, short pedipalps, a bulbous hairy abdomen with pale
// chevron markings, and eight long banded legs (femur rising to a high knee, tibia + metatarsus falling to the ground).
// One mesh on 20 bones: body, abd, fangL, fangR, fem0..7, tib0..7. Bind pose = the game's resting stance with all
// rotations zero; SPIDER_RIG must match SPID in src/49q-spiders.js (body bone at the origin, H above the ground, +z forward).
import { v3, rot, sphere, cone, tube, ellipsoid, plane, horn, U, Sub, I, disp, symX, fbm } from '../sdf.mjs';

export const SPIDER_RIG = (() => {
  const H = 0.5, hipA = [0.55, 1.15, 1.75, 2.35], outA = [0.42, 1.18, 1.95, 2.62], RF = [1.0, 0.86, 0.84, 0.98], kneeF = 0.42, kneeY = 0.28;
  const HIP = [], KNEE = [], FOOT = [];
  for (let l = 0; l < 8; l++) {
    const s = l < 4 ? 1 : -1, k = l % 4;
    const hip = [s * 0.155 * Math.sin(hipA[k]), -0.02, 0.05 + 0.18 * Math.cos(hipA[k])];
    const foot = [s * RF[k] * Math.sin(outA[k]), -H, 0.05 + RF[k] * Math.cos(outA[k])];
    const knee = [hip[0] + (foot[0] - hip[0]) * kneeF, kneeY, hip[2] + (foot[2] - hip[2]) * kneeF];
    HIP.push(hip.map((v) => +v.toFixed(4))); KNEE.push(knee.map((v) => +v.toFixed(4))); FOOT.push(foot.map((v) => +v.toFixed(4)));
  }
  return { H, ABD: [0, 0.04, -0.16], FANG: [[0.055, -0.03, 0.235], [-0.055, -0.03, 0.235]], HIP, KNEE, FOOT };
})();

export default function spider() {
  const { ABD, FANG, HIP, KNEE, FOOT } = SPIDER_RIG;
  const bones = ['body', 'abd', 'fangL', 'fangR', ...[0, 1, 2, 3, 4, 5, 6, 7].map((l) => 'fem' + l), ...[0, 1, 2, 3, 4, 5, 6, 7].map((l) => 'tib' + l)];
  const P = [];
  const hair = (a, amp = 0.004, f = 26) => disp(a, (x, y, z) => amp * fbm(x * f, y * f, z * f, 2), amp * 1.3);
  const sat = (t) => Math.max(0, Math.min(1, t));
  // cephalothorax: low shield, raised head region in front, radial grooves, flat sternum below
  const ceph = U(0.05,
    ellipsoid([0, 0.0, 0.04], [0.17, 0.095, 0.2]),
    ellipsoid([0, 0.045, 0.14], [0.11, 0.08, 0.11]));
  const grooves = U(0, ...[0.6, 1.2, 1.9, 2.5].map((a) => symX(ellipsoid([0.09 * Math.sin(a), 0.085, 0.04 + 0.1 * Math.cos(a)], [0.012, 0.012, 0.06], rot.y(a)))));
  P.push({ name: 'ceph', mat: 'chit', bone: 'body', tau: 0.05, k: 0.03, sdf: Sub(0.01, hair(I(0.03, ceph, plane([0, -0.06, 0], [0, -1, 0])), 0.003, 30), grooves) });
  P.push({ name: 'sternum', mat: 'chitD', bone: 'body', tau: 0.05, k: 0.03, sdf: ellipsoid([0, -0.055, 0.04], [0.11, 0.035, 0.15]) });
  // eyes: two big median eyes, two anterior laterals, four on top of the mound
  const eyes = U(0, symX(sphere([0.028, 0.085, 0.235], 0.022)), symX(sphere([0.066, 0.068, 0.215], 0.014)), symX(sphere([0.045, 0.112, 0.19], 0.013)), symX(sphere([0.075, 0.092, 0.165], 0.012)));
  P.push({ name: 'eyes', mat: 'eye', bone: 'body', rigid: true, k: 0.002, sdf: eyes });
  // pedicel + abdomen: big hairy bulb, slightly raised, spinnerets at the back
  const A = (p) => v3.add(ABD, p);
  P.push({ name: 'pedicel', mat: 'chitD', tau: 0.04, k: 0.03, sdf: cone([0, 0.01, -0.12], A([0, 0.03, -0.06]), 0.05, 0.06),
    boneFn: (x, y, z) => { const t = sat((ABD[2] + 0.02 - z) / 0.08); return [['abd', t], ['body', 1 - t]]; } });
  const abd = U(0.08, ellipsoid(A([0, 0.08, -0.28]), [0.25, 0.21, 0.31]), ellipsoid(A([0, 0.05, -0.08]), [0.14, 0.12, 0.12]));
  P.push({ name: 'abd', mat: 'hair', bone: 'abd', tau: 0.06, k: 0.04, sdf: hair(abd, 0.007, 22) });
  P.push({ name: 'spin', mat: 'chitD', bone: 'abd', rigid: true, k: 0.02, sdf: symX(horn([A([0.02, 0.0, -0.57]), A([0.03, -0.03, -0.62])], 0.022)) });
  // chelicerae: heavy hairy bases hanging below the eyes, curved shiny fangs folded inward
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, b = FANG[i], F = (p) => v3.add(b, [s * p[0], p[1], p[2]]), name = i ? 'fangR' : 'fangL';
    P.push({ name: 'chel' + i, mat: 'hair', bone: name, tau: 0.03, k: 0.02, sdf: hair(U(0.02, ellipsoid(F([0.0, -0.02, 0.0]), [0.045, 0.05, 0.045]), cone(F([0, -0.02, 0.01]), F([-0.005, -0.1, 0.05]), 0.042, 0.032)), 0.004, 34) });
    P.push({ name: 'fang' + i, mat: 'fang', bone: name, rigid: true, k: 0.004, sdf: horn([F([0.0, -0.11, 0.055]), F([-0.02, -0.15, 0.07]), F([-0.05, -0.17, 0.05]), F([-0.07, -0.165, 0.025])], 0.018, 0.003) });
    // pedipalp: short leg-like feeler beside the chelicera
    const pb = F([0.065, 0.0, -0.01]);
    P.push({ name: 'palp' + i, mat: 'leg', bone: name, tau: 0.02, k: 0.012, sdf: hair(tube([pb, v3.add(pb, [s * 0.05, 0.06, 0.07]), v3.add(pb, [s * 0.07, -0.02, 0.16]), v3.add(pb, [s * 0.065, -0.1, 0.2])], (t) => 0.024 - 0.008 * t, 0.012), 0.003, 40) });
  });
  // legs: coxa at the shield edge, femur rising to a high knee, patella, tibia, metatarsus falling to a small tarsal claw
  for (let l = 0; l < 8; l++) {
    const k = l % 4, hip = HIP[l], knee = KNEE[l], foot = FOOT[l], thick = k === 0 || k === 3 ? 1 : 0.9;
    const mid = v3.lerp(knee, foot, 0.48), out = v3.norm([foot[0] - hip[0], 0, foot[2] - hip[2]]);
    const meta = v3.add(mid, v3.mul(out, 0.025));
    const femL = v3.len(v3.sub(knee, hip));
    P.push({ name: 'coxa' + l, mat: 'chitD', bone: 'body', tau: 0.03, k: 0.02, sdf: ellipsoid(v3.add(hip, v3.mul(out, 0.02)), [0.045, 0.04, 0.045]) });
    P.push({ name: 'fem' + l, mat: 'leg', tau: 0.03, k: 0.02, sdf: hair(cone(v3.add(hip, v3.mul(out, 0.03)), knee, 0.04 * thick, 0.033 * thick), 0.004, 36),
      boneFn: (x, y, z) => { const d = Math.hypot(x - hip[0], y - hip[1], z - hip[2]) / femL, t = sat((d - 0.08) / 0.12); return [['fem' + l, t], ['body', 1 - t]]; } });
    P.push({ name: 'pat' + l, mat: 'leg', bone: 'tib' + l, rigid: true, k: 0.015, sdf: sphere(knee, 0.037 * thick) });
    P.push({ name: 'tib' + l, mat: 'leg', bone: 'tib' + l, tau: 0.02, k: 0.018, sdf: hair(U(0.015, cone(knee, meta, 0.032 * thick, 0.025 * thick), cone(meta, v3.add(foot, [0, 0.02, 0]), 0.022 * thick, 0.014)), 0.003, 40) });
    P.push({ name: 'tar' + l, mat: 'fang', bone: 'tib' + l, rigid: true, k: 0.006, sdf: horn([v3.add(foot, [0, 0.025, 0]), v3.add(foot, v3.add(v3.mul(out, 0.02), [0, 0.0, 0]))], 0.013, 0.004) });
  }
  // decal: pale bands round each leg joint
  const bands = [];
  for (let l = 0; l < 8; l++) { const knee = KNEE[l], foot = FOOT[l], mid = v3.lerp(knee, foot, 0.48); bands.push(sphere(v3.lerp(HIP[l], knee, 0.82), 0.045), sphere(mid, 0.035), sphere(v3.lerp(knee, foot, 0.12), 0.04)); }
  // chevrons + a pale median stripe on the abdomen, a pale rim on the shield
  const chev = []; for (let i = 0; i < 4; i++) { const z = -0.08 - i * 0.11, w = 0.12 - i * 0.02; chev.push(symX(ellipsoid(A([w * 0.55, 0.27 - i * 0.012, z - 0.12]), [w * 0.55, 0.03, 0.025], rot.y(0.5)))); }
  return {
    name: 'spider', voxel: 0.0058, tris: 9000, err: 0.0016, bones, parts: P,
    decals: [
      { mat: 'band', sdf: U(0.005, ...bands), on: ['leg'] },
      { mat: 'mark', sdf: U(0.01, ...chev, ellipsoid(A([0, 0.27, -0.1]), [0.03, 0.04, 0.12])), on: ['hair'] },
      { mat: 'chitL', sdf: Sub(0, ellipsoid([0, 0.0, 0.04], [0.18, 0.2, 0.21]), ellipsoid([0, 0.0, 0.04], [0.14, 0.3, 0.17])), on: ['chit'] },
      { mat: 'hairD', sdf: ellipsoid(A([0, -0.08, -0.28]), [0.22, 0.12, 0.28]), on: ['hair'] },
    ],
    mats: {
      chit: { col: [0.17, 0.12, 0.09], col2: [0.1, 0.07, 0.05], freq2: 10, var: 0.2, freq: 60, gloss: 0.45, dirt: 0.5 },
      chitD: { col: [0.08, 0.06, 0.05], col2: [0.05, 0.04, 0.03], freq2: 10, var: 0.2, freq: 60, gloss: 0.4, dirt: 0.4 },
      chitL: { col: [0.42, 0.31, 0.2], col2: [0.3, 0.22, 0.14], freq2: 10, var: 0.2, freq: 60, gloss: 0.35, dirt: 0.4 },
      hair: { col: [0.2, 0.15, 0.11], col2: [0.12, 0.09, 0.07], freq2: 12, var: 0.25, freq: 70, gloss: 0.08, dirt: 0.6 },
      hairD: { col: [0.09, 0.07, 0.06], col2: [0.06, 0.05, 0.04], freq2: 12, var: 0.2, freq: 70, gloss: 0.06, dirt: 0.5 },
      leg: { col: [0.16, 0.12, 0.09], col2: [0.09, 0.07, 0.05], freq2: 14, var: 0.22, freq: 80, gloss: 0.15, dirt: 0.5 },
      band: { col: [0.46, 0.36, 0.24], col2: [0.36, 0.28, 0.18], freq2: 14, var: 0.15, freq: 80, gloss: 0.15, dirt: 0.4 },
      mark: { col: [0.78, 0.66, 0.46], col2: [0.62, 0.5, 0.34], freq2: 12, var: 0.15, freq: 70, gloss: 0.08, dirt: 0.4 },
      fang: { col: [0.05, 0.03, 0.03], gloss: 0.85 },
      eye: { col: [1.2, 0.15, 0.08], gloss: 0.95, em: 0.6 },
    },
  };
}
