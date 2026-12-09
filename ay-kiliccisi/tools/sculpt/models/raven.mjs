// Common raven (run 72, feature 4): heavy arched bill with nasal bristles, shaggy throat hackles, flat crown, long
// wedge-shaped tail, broad two-part wings with five separated "fingered" primaries, scaly black legs and toes.
// One mesh on 7 bones: body, head, tail, wing0 (left arm), hand0 (left hand), wing1 (right arm), hand1 (right hand).
// Bind pose = wings spread for gliding (flight is the hard pose to fake; the ground pose folds them back along the body).
// Body bone at the origin (RAVEN_RIG.H above the ground when standing), +z forward, +y up, +x = the bird's left.
// The constants must match RAVEN in src/49q-ravens.js.
import { v3, rot, sphere, cone, tube, ellipsoid, U, Sub, I, disp, symX, fbm, plane } from '../sdf.mjs';

export const RAVEN_RIG = { H: 0.165, HD: [0, 0.06, 0.15], TL: [0, 0.01, -0.12], SH: [0.055, 0.035, 0.05], ARM: 0.24 };

export default function raven() {
  const { HD, TL, SH, ARM } = RAVEN_RIG;
  const bones = ['body', 'head', 'tail', 'wing0', 'hand0', 'wing1', 'hand1'];
  const P = [];
  const fea = (a, amp = 0.0025, f = 34) => disp(a, (x, y, z) => amp * fbm(x * f, y * f, z * f * 0.5, 2), amp * 1.2);
  // body: deep keel, broad back, tapering to the tail
  const body = U(0.04,
    ellipsoid([0, 0.0, 0.02], [0.068, 0.072, 0.13]),
    ellipsoid([0, -0.018, 0.07], [0.062, 0.066, 0.075]),
    ellipsoid([0, 0.012, -0.08], [0.052, 0.045, 0.08]));
  P.push({ name: 'body', mat: 'fea', bone: 'body', tau: 0.03, k: 0.02, sdf: fea(body) });
  // head + neck: flat crown, thick neck blending into the body
  const H = (p) => v3.add(HD, p);
  const hb = (x, y, z) => { const t = Math.max(0, Math.min(1, (z - 0.1) / 0.06)); return [['head', t], ['body', 1 - t]].filter((q) => q[1] > 0); };
  P.push({ name: 'neck', mat: 'fea', tau: 0.025, k: 0.03, sdf: fea(ellipsoid([0, 0.035, 0.12], [0.048, 0.055, 0.06], rot.x(-0.5))), boneFn: hb });
  const skull = U(0.02, ellipsoid(H([0, 0.012, 0.012]), [0.04, 0.038, 0.052]), ellipsoid(H([0, 0.03, 0.0]), [0.034, 0.018, 0.045]));
  P.push({ name: 'head', mat: 'fea', bone: 'head', rigid: true, k: 0.012, sdf: Sub(0.004, fea(skull, 0.0015, 50), symX(sphere(H([0.034, 0.02, 0.035]), 0.009))) });
  // throat hackles: a shaggy beard of pointed feathers under the bill
  P.push({ name: 'hackles', mat: 'fea', bone: 'head', k: 0.012, tau: 0.02,
    sdf: disp(ellipsoid(H([0, -0.022, 0.03]), [0.03, 0.028, 0.045], rot.x(0.3)), (x, y, z) => 0.006 * Math.max(0, fbm(x * 90, y * 30, z * 90, 2)), 0.007) });
  // bill: deep, arched culmen, slightly hooked tip; nasal bristles over the base
  const bill = U(0.008,
    tube([H([0, 0.02, 0.05]), H([0, 0.019, 0.09]), H([0, 0.01, 0.125]), H([0, -0.004, 0.148])], (t) => 0.019 * (1 - t) + 0.003, 0.006),
    tube([H([0, -0.004, 0.05]), H([0, -0.006, 0.1]), H([0, -0.004, 0.138])], (t) => 0.016 * (1 - t) + 0.003, 0.006));
  P.push({ name: 'bill', mat: 'bill', bone: 'head', rigid: true, k: 0.006, sdf: I(0.002, bill, plane(H([0, 0, 0]), [0, 0, -1])) });
  P.push({ name: 'bristle', mat: 'fea', bone: 'head', rigid: true, k: 0.006, sdf: ellipsoid(H([0, 0.022, 0.068]), [0.018, 0.012, 0.026]) });
  P.push({ name: 'eyes', mat: 'eye', bone: 'head', rigid: true, k: 0.002, sdf: symX(sphere(H([0.032, 0.02, 0.035]), 0.0085)) });
  // wedge tail: long central feathers, shorter outer ones (a diamond tip)
  const T = (p) => v3.add(TL, p);
  const tail = U(0.012,
    ellipsoid(T([0, -0.004, -0.1]), [0.05, 0.01, 0.12]),
    ellipsoid(T([0, -0.004, -0.15]), [0.03, 0.008, 0.1]),
    symX(ellipsoid(T([0.03, -0.004, -0.1]), [0.022, 0.008, 0.1], rot.y(0.18))));
  P.push({ name: 'tail', mat: 'fea', bone: 'tail', tau: 0.02, k: 0.015, sdf: fea(tail, 0.0015, 60),
    boneFn: (x, y, z) => { const t = Math.max(0, Math.min(1, (TL[2] + 0.02 - z) / 0.05)); return [['tail', t], ['body', 1 - t]].filter((q) => q[1] > 0); } });
  // legs + toes (rigid on the body): three forward toes and a hind toe with dark claws
  for (const s of [-1, 1]) {
    const hip = [s * 0.028, -0.05, 0.0], ank = [s * 0.03, -0.152, 0.008], ft = [s * 0.03, -0.162, 0.012];
    P.push({ name: 'leg', mat: 'bill', bone: 'body', rigid: true, k: 0.006,
      sdf: U(0.006, cone(hip, ank, 0.012, 0.0065), ellipsoid(v3.add(hip, [0, 0.02, 0]), [0.02, 0.03, 0.025])) });
    const toes = [[-0.35, 0.05], [0, 0.055], [0.35, 0.05], [3.14, 0.035]].map(([a, l]) => {
      const e = v3.add(ft, [s * Math.sin(a) * l, -0.002, Math.cos(a) * l]); return cone(ft, e, 0.0055, 0.0022); });
    P.push({ name: 'toes', mat: 'bill', bone: 'body', rigid: true, k: 0.004, sdf: U(0.003, ...toes) });
  }
  // wings: arm (shoulder -> wrist) with coverts and secondaries, hand with five separated primaries
  [1, -1].forEach((s, w) => {
    const sh = [s * SH[0], SH[1], SH[2]], wr = v3.add(sh, [s * ARM, 0.0, -0.01]);
    const armB = 'wing' + w, handB = 'hand' + w;
    const armW = (x) => { const u = (Math.abs(x) - SH[0]) / ARM; return [[handB, Math.max(0, Math.min(1, (u - 0.88) / 0.12))], [armB, Math.max(0, Math.min(1, u / 0.15)) * (1 - Math.max(0, Math.min(1, (u - 0.88) / 0.12)))], ['body', 1 - Math.max(0, Math.min(1, u / 0.15))]].filter((q) => q[1] > 0); };
    // leading edge (patagium) + covert bulk + secondaries fan (trailing edge slightly scalloped)
    const lead = tube([v3.add(sh, [0, 0.0, 0.02]), v3.add(sh, [s * ARM * 0.5, 0.008, 0.045]), v3.add(wr, [0, 0.004, 0.02])], (t) => 0.016 - t * 0.006, 0.008);
    const cov = ellipsoid(v3.add(sh, [s * ARM * 0.5, 0.004, -0.01]), [ARM * 0.55, 0.012, 0.06]);
    const secs = [];
    for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, c = v3.add(sh, [s * ARM * (0.1 + u * 0.85), -0.002, -0.085]);
      secs.push(ellipsoid(c, [0.026, 0.0055, 0.085], rot.y(s * 0.08))); }
    P.push({ name: 'arm' + w, mat: 'fea', tau: 0.03, k: 0.012, sdf: fea(U(0.012, lead, cov, ...secs), 0.0012, 70), boneFn: armW });
    // hand: carpal covert block, then five primaries fanning out and back, separated at the tips ("fingers")
    const prim = [], Ls = [0.3, 0.335, 0.33, 0.3, 0.26];
    for (let i = 0; i < 5; i++) { const a = 0.02 + i * 0.105, L = Ls[i], d = [s * Math.cos(a), -0.01, -Math.sin(a)];
      const o = v3.add(wr, [s * 0.03, -0.001 * i, 0.02 - i * 0.04]), c = v3.add(o, v3.mul(d, L * 0.5));
      prim.push(ellipsoid(c, [0.024, 0.0042, L * 0.5], rot.y(Math.atan2(d[0], d[2])))); }
    const hcov = ellipsoid(v3.add(wr, [s * 0.07, 0.002, -0.05]), [0.09, 0.0085, 0.085]);
    P.push({ name: 'hand' + w, mat: 'fea', bone: handB, tau: 0.03, k: 0.008, sdf: fea(U(0.006, hcov, ...prim), 0.001, 80) });
  });
  return {
    name: 'raven', voxel: 0.0034, tris: 3600, err: 0.0012, bones, parts: P,
    decals: [
      // glossy blue-violet sheen on the back, wing coverts and crown; matt brown-black on the flight feathers' undersides
      { mat: 'sheen', sdf: U(0.03, ellipsoid([0, 0.07, 0.0], [0.06, 0.03, 0.14]), ellipsoid(H([0, 0.04, 0.0]), [0.035, 0.02, 0.05])), on: ['fea'] },
      { mat: 'under', sdf: ellipsoid([0, -0.06, 0.0], [0.9, 0.05, 0.4]), on: ['fea'] },
    ],
    mats: {
      fea: { col: [0.045, 0.045, 0.055], col2: [0.07, 0.07, 0.1], freq2: 30, var: 0.25, freq: 90, gloss: 0.42, dirt: 0.25 },
      sheen: { col: [0.06, 0.06, 0.11], col2: [0.09, 0.08, 0.16], freq2: 30, var: 0.25, freq: 90, gloss: 0.6, dirt: 0.15 },
      under: { col: [0.06, 0.055, 0.055], col2: [0.08, 0.075, 0.07], freq2: 30, var: 0.2, freq: 90, gloss: 0.2, dirt: 0.3 },
      bill: { col: [0.035, 0.035, 0.04], gloss: 0.55 },
      eye: { col: [0.08, 0.05, 0.035], gloss: 0.95 },
    },
  };
}
