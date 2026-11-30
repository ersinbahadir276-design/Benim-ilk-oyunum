// Kael "Kara Zırh" — blackened plate with bronze trim, a beaked great helm with a burning T-slit and swept horns,
// wolf-fur mantle, layered pauldrons, articulated gauntlets and a tattered crimson cape. Built on the game's T-pose
// skeleton (proportions measured from berserk_armor's bones; every surface here is our own design).
import { v3, rot, sphere, cone, tube, ellipsoid, box, plane, horn, U, Sub, I, shell, grow, disp, mirrorX, symX, fbm, noise } from '../sdf.mjs';

export default function hero(ALL) {
  const SK = ALL.hero, B = {}; SK.bones.forEach((b) => { B[b.n] = b.r; });
  const bones = SK.bones.map((b) => b.n), P = [];
  const L = (part) => { part.side = 1; P.push(part); return part; }, C = (part) => { P.push(part); return part; };
  const slab = (y0, y1) => I(0, plane([0, y1, 0], [0, 1, 0]), plane([0, y0, 0], [0, -1, 0]));
  const zcut = (z0, dir) => plane([0, 0, z0], [0, 0, dir]); // dir=-1 keeps z>z0, dir=1 keeps z<z0
  const xcut = (x0, dir) => plane([x0, 0, 0], [dir, 0, 0]);

  // ------------------------------------------------------------ under-layer (only seen at the joints)
  C({ name: 'torso', mat: 'mail', bone: 'Chest', tau: 0.05, sdf: U(0.06, ellipsoid([0, 1.42, 0], [0.19, 0.27, 0.135]), ellipsoid([0, 1.57, 0], [0.23, 0.12, 0.145])) });
  C({ name: 'pelvis', mat: 'leather', bone: 'Hips', tau: 0.04, sdf: ellipsoid([0, 1.1, 0], [0.175, 0.13, 0.13]) });
  C({ name: 'neck', mat: 'leather', bone: 'Neck', sdf: cone([0, 1.64, 0], [0, 1.83, 0.01], 0.068, 0.062) });
  L({ name: 'uarm', mat: 'mail', bone: 'leftUpperArm', sdf: cone([0.19, 1.652, 0], B.leftLowerArm, 0.07, 0.056) });
  L({ name: 'farm', mat: 'leather', bone: 'leftLowerArm', sdf: cone(B.leftLowerArm, B.leftHand, 0.054, 0.044) });
  L({ name: 'thigh', mat: 'mail', bone: 'leftUpperLeg', tau: 0.035, sdf: cone([0.099, 1.08, 0], B.leftLowerLeg, 0.095, 0.068) });
  L({ name: 'shin', mat: 'leather', bone: 'leftLowerLeg', sdf: cone(B.leftLowerLeg, [0.099, 0.12, 0], 0.064, 0.05) });

  // ------------------------------------------------------------ cuirass: keeled breastplate (two-sphere lens), V-taper, back plate
  const lens = I(0.03, sphere([0.14, 1.47, -0.31], 0.52), sphere([-0.14, 1.47, -0.31], 0.52));
  const bodyE = ellipsoid([0, 1.48, -0.005], [0.285, 0.28, 0.205]);
  const taper = symX(plane([0.298, 1.66, 0], [0.36, -0.13, 0]));
  const neckHole = cone([0, 1.6, 0.02], [0, 1.9, 0.04], 0.098, 0.13), armHoles = symX(sphere([0.315, 1.645, 0], 0.1));
  const cuirSolid = I(0.012, lens, bodyE, taper, slab(1.3, 1.69));
  const engr = U(0, symX(tube([[0.05, 1.36, 0.19], [0.13, 1.33, 0.15]], () => 0.005)), symX(tube([[0.17, 1.44, 0.11], [0.2, 1.36, 0.06]], () => 0.0045)));
  const cuirass = Sub(0.008, cuirSolid, neckHole, armHoles, engr);
  C({ name: 'cuirass', mat: 'plate', bone: 'UpperChest', rigid: true, k: 0.006, sdf: cuirass });
  C({ name: 'cuirRim', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.003, sdf: Sub(0.004, U(0, I(0.004, grow(cuirSolid, 0.006), slab(1.3, 1.322)), I(0.004, grow(cuirSolid, 0.006), shell(neckHole, 0.012))), neckHole, armHoles) });
  // sculpted pectorals: a raised plate over each breast, rimmed in bronze, with a bronze keel down the centre
  const pecE = symX(box([0.112, 1.512, 0.17], [0.1, 0.062, 0.12], rot.z(0.26), 0.022));
  C({ name: 'pecs', mat: 'plate', bone: 'UpperChest', rigid: true, k: 0.005, sdf: Sub(0.004, I(0.004, grow(cuirSolid, 0.0065), pecE), neckHole, armHoles) });
  C({ name: 'pecRim', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.003, sdf: Sub(0.003, I(0.004, grow(cuirSolid, 0.0105), shell(pecE, 0.0065), plane([0, 1.5, 0], [0, 1, 0])), neckHole, armHoles) });
  C({ name: 'keel', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.004, sdf: Sub(0.004, I(0.006, grow(cuirSolid, 0.009), box([0, 1.47, 0.2], [0.0075, 0.165, 0.1], null, 0.004)), neckHole) });
  // bronze crescent-moon crest of the Moon Swordsman on the keel
  const moon = Sub(0.002, cone([0, 1.425, 0.15], [0, 1.425, 0.24], 0.046, 0.046), cone([0.022, 1.44, 0.14], [0.022, 1.44, 0.25], 0.038, 0.038));
  C({ name: 'moonCrest', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.002, sdf: I(0.002, moon, grow(cuirSolid, 0.014)) });
  // rivets are pulled onto the plate surface (gradient steps on its distance field), so they never float off the curved plate
  const snap = (f, q, lift = 0) => { q = q.slice(); for (let it = 0; it < 8; it++) { const e = 1e-4, d = f.d(...q) - lift, g = [0, 1, 2].map((a) => { const u = q.slice(), w = q.slice(); u[a] += e; w[a] -= e; return f.d(...u) - f.d(...w); }), n = Math.hypot(...g) || 1; q = q.map((v, a) => v - d * g[a] / n); } return q; };
  const pecPlate = I(0.004, grow(cuirSolid, 0.0065), pecE);
  C({ name: 'pecRivets', mat: 'rivet', bone: 'UpperChest', rigid: true, k: 0, sdf: symX(U(0, ...[[0.2, 1.47, 0.135], [0.165, 1.425, 0.16], [0.045, 1.585, 0.185]].map((q) => sphere(snap(pecPlate, q, 0.002), 0.0085)))) });
  // faulds: thin overlapping lames that flare a little toward the hem, each lower one tucked under the one above
  for (let i = 0; i < 3; i++) { const y1 = 1.322 - i * 0.05, f = ellipsoid([0, y1 - 0.2, 0.005], [0.212 + i * 0.011, 0.5, 0.175 + i * 0.011]);
    C({ name: 'lame' + i, mat: 'plate', bone: i < 2 ? 'Spine' : 'Hips', rigid: true, k: 0.004, sdf: I(0.004, shell(f, 0.0075, -0.0075), slab(y1 - 0.06, y1)) });
    C({ name: 'lameRivets' + i, mat: 'rivet', bone: i < 2 ? 'Spine' : 'Hips', rigid: true, k: 0, sdf: U(0, ...[-1.15, -0.45, 0.45, 1.15].map((a) => { const r = 0.94 * (0.212 + i * 0.011), rz = 0.94 * (0.175 + i * 0.011); return sphere([Math.sin(a) * r, y1 - 0.03, 0.005 + Math.cos(a) * rz], 0.008); })) }); }
  const beltE = ellipsoid([0, 1.13, 0.005], [0.212, 0.12, 0.172]);
  C({ name: 'belt', mat: 'leather', bone: 'Hips', rigid: true, k: 0.004, sdf: I(0.004, beltE, slab(1.103, 1.153)) });
  C({ name: 'buckle', mat: 'trim', bone: 'Hips', rigid: true, k: 0.003, sdf: Sub(0.003, box([0, 1.128, 0.178], [0.046, 0.034, 0.014], null, 0.008), box([0, 1.128, 0.19], [0.026, 0.015, 0.02], null, 0.004)) });
  C({ name: 'beltRivets', mat: 'rivet', bone: 'Hips', rigid: true, k: 0, sdf: U(0, ...[-1.25, -0.8, 0.8, 1.25, 2.2, 2.6, 3.0, 3.4, 3.8].map((a) => sphere([Math.sin(a) * 0.214, 1.128, 0.005 + Math.cos(a) * 0.174], 0.0085))) });
  // rear mail skirt and front tassets (three lames over each thigh)
  C({ name: 'skirt', mat: 'mail', tau: 0.05, sdf: I(0.006, shell(ellipsoid([0, 1.0, 0], [0.205, 0.22, 0.17]), 0.008), slab(0.93, 1.11), zcut(0.0, 1)),
    boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (x + 0.06) / 0.12)), d = Math.max(0, Math.min(1, (1.08 - y) / 0.15)); return [['Hips', 1 - d * 0.75], ['leftUpperLeg', d * 0.75 * t], ['rightUpperLeg', d * 0.75 * (1 - t)]]; } });
  for (let i = 0; i < 3; i++) { const y1 = 1.105 - i * 0.062, e = ellipsoid([0.1, 1.0, 0.02], [0.15 + i * 0.006, 0.3, 0.16 + i * 0.006]);
    L({ name: 'tasset' + i, mat: i === 2 ? 'trim' : 'plate', tau: 0.02, k: 0.004, sdf: I(0.005, shell(e, 0.007), slab(y1 - 0.07, y1), zcut(-0.02, -1), xcut(0.012, -1)), boneFn: () => [['leftUpperLeg', 0.55 + i * 0.15], ['Hips', 0.45 - i * 0.15]] }); }

  // front tabard: crimson cloth from the belt to mid-thigh, frayed hem, follows the legs as they swing
  const tabHem = { d: (x, y, z) => (0.74 + 0.035 * Math.max(0, fbm(x * 14, 0.6, 2.1, 3)) + 0.02 * Math.max(0, noise(x * 40, 3.3, 0))) - y, bb: [-1, 0.7, -1, 1, 3, 1] };
  const tabFold = (x, y) => { const t = Math.max(0, Math.min(1, (1.1 - y) / 0.36)); return t * 0.006 * Math.sin(x * 70 + 0.8); };
  C({ name: 'tabard', mat: 'cloth', tau: 0.03, k: 0.006, sdf: I(0.004, shell(disp(ellipsoid([0, 1.0, 0.012], [0.235, 0.4, 0.2]), tabFold, 0.008), 0.0065), box([0, 0.9, 0.2], [0.082, 0.3, 0.2], null, 0.01), slab(0.6, 1.108), zcut(0.06, -1), tabHem),
    boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (x + 0.08) / 0.16)), d = Math.max(0, Math.min(1, (1.09 - y) / 0.3)); return [['Hips', 1 - d * 0.7], ['leftUpperLeg', d * 0.7 * t + 1e-4], ['rightUpperLeg', d * 0.7 * (1 - t) + 1e-4]]; } });
  C({ name: 'tabardTrim', mat: 'trim', tau: 0.03, k: 0.003, sdf: I(0.003, shell(disp(ellipsoid([0, 1.0, 0.012], [0.235, 0.4, 0.2]), tabFold, 0.008), 0.0085), symX(box([0.074, 0.94, 0.2], [0.006, 0.17, 0.2], null, 0.003)), slab(0.78, 1.1), zcut(0.06, -1)),
    boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (x + 0.08) / 0.16)), d = Math.max(0, Math.min(1, (1.09 - y) / 0.3)); return [['Hips', 1 - d * 0.7], ['leftUpperLeg', d * 0.7 * t + 1e-4], ['rightUpperLeg', d * 0.7 * (1 - t) + 1e-4]]; } });

  // ------------------------------------------------------------ gorget and wolf-fur mantle
  C({ name: 'gorget', mat: 'plate', tau: 0.03, k: 0.006, sdf: Sub(0.006, U(0.004, ...[0, 1].map((i) => I(0.004, shell(cone([0, 1.6, 0], [0, 1.79, 0.015], 0.125 - i * 0.022, 0.092 - i * 0.016), 0.007), slab(1.64 + i * 0.065, 1.7 + i * 0.065)))), cone([0, 1.6, 0.0], [0, 1.85, 0.03], 0.07, 0.066)),
    boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (y - 1.65) / 0.12)); return [['Neck', t], ['UpperChest', 1 - t]]; } });
  const tufts = [];
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, cx = Math.sin(a) * 0.2, cz = Math.cos(a) * 0.165 - 0.025, back = Math.cos(a) < 0.2;
    tufts.push(ellipsoid([cx, 1.695 + 0.012 * Math.sin(i * 2.7), cz], [0.07, 0.05, 0.07], rot.y(a)));
    if (back || Math.abs(Math.sin(a)) > 0.7) { const o = [Math.sin(a) * 0.255, 1.66, Math.cos(a) * 0.21 - 0.03]; tufts.push(horn([o, v3.add(o, [Math.sin(a) * 0.04, -0.07, Math.cos(a) * 0.04]), v3.add(o, [Math.sin(a) * 0.05, -0.14 - (i % 3) * 0.02, Math.cos(a) * 0.06])], 0.034, 0.006)); } }
  const fur = disp(U(0.035, ...tufts, ellipsoid([0, 1.6, -0.19], [0.26, 0.13, 0.065])), (x, y, z) => 0.012 * fbm(x * 38, y * 10, z * 38, 3) + 0.0035 * Math.abs(Math.sin(Math.atan2(x, z) * 46 + 4 * fbm(x * 20, y * 20, z * 20, 2))), 0.016);
  C({ name: 'fur', mat: 'fur', bone: 'UpperChest', tau: 0.012, k: 0.02, sdf: Sub(0.01, fur, cone([0, 1.6, 0.0], [0, 1.85, 0.03], 0.082, 0.078)) });

  // ------------------------------------------------------------ pauldrons
  // a domed cop over the shoulder with a raised medial ridge, three lames stepping down and out over the upper arm (each with a
  // rolled lower edge, the last one bronze), a low upright haute-piece on the neck side and one small swept spike at the back.
  const shJ = [0.235, 1.665, 0], tilt = rot.z(-0.45);
  const pd = (s, dy, dx) => ellipsoid(v3.add(shJ, [0.035 + dx, dy, 0]), [0.128 * s, 0.104 * s, 0.135 * s], tilt);
  const cutDome = plane(v3.add(shJ, [0, -0.03, 0]), [-0.45, -1, 0]), inner = xcut(0.135, -1);
  const dome = I(0.006, shell(pd(1, 0.025, 0), 0.0105), cutDome, inner);
  // lames: lame i is a band of a slightly larger, lower ellipsoid; its bottom edge carries a rolled bead (a fat rim, rounded by the shell)
  const LM = [[1.07, -0.03, 0.018, 1.575, 1.65], [1.14, -0.085, 0.036, 1.52, 1.595], [1.21, -0.14, 0.054, 1.468, 1.54]];
  const lameN = LM.map(([sc, dy, dx, y0, y1], i) => I(0.005, shell(pd(sc, dy, dx), 0.0095), slab(y0, y1), xcut(0.17 + i * 0.02, -1)));
  const bead = ([sc, dy, dx, y0], i) => I(0.004, shell(pd(sc, dy, dx), 0.0135), slab(y0, y0 + 0.014), xcut(0.17 + i * 0.02, -1));
  const medial = I(0.004, grow(pd(1, 0.025, 0), 0.026), box(v3.add(shJ, [0.06, 0.07, -0.005]), [0.11, 0.07, 0.0055], tilt, 0.004), cutDome, inner);
  const haute = I(0.004, shell(cone(v3.add(shJ, [0.008, 0.03, 0.0]), v3.add(shJ, [0.0, 0.12, -0.01]), 0.115, 0.1), 0.006), xcut(0.205, 1), xcut(0.188, -1), slab(1.7, 1.775), zcut(0.085, 1), zcut(-0.1, -1));
  const pFn = () => [['leftUpperArm', 0.62], ['leftShoulder', 0.38]];
  L({ name: 'pauldron', mat: 'plate', boneFn: pFn, rigid: true, k: 0.004, sdf: U(0.004, dome, medial, ...lameN, bead(LM[0], 0), bead(LM[1], 1)) });
  L({ name: 'haute', mat: 'plate', boneFn: () => [['leftShoulder', 0.75], ['leftUpperArm', 0.25]], rigid: true, k: 0.004, sdf: haute });
  L({ name: 'pauldronTrim', mat: 'trim', boneFn: pFn, rigid: true, k: 0.003, sdf: U(0, I(0.004, shell(pd(1.0, 0.025, 0), 0.0145), cutDome, plane(v3.add(shJ, [0, -0.008, 0]), [0.45, 1, 0]), inner),
    bead(LM[2], 2), I(0.003, shell(cone(v3.add(shJ, [0.008, 0.03, 0.0]), v3.add(shJ, [0.0, 0.12, -0.01]), 0.115, 0.1), 0.0085), xcut(0.207, 1), xcut(0.186, -1), slab(1.763, 1.777), zcut(0.085, 1), zcut(-0.1, -1))) });
  L({ name: 'pauldronSpike', mat: 'plate', boneFn: pFn, rigid: true, k: 0.008, sdf: horn([[0.3, 1.755, -0.055], [0.33, 1.8, -0.08], [0.345, 1.84, -0.115]], 0.015, 0.002) });
  L({ name: 'pauldronRivets', mat: 'rivet', boneFn: pFn, rigid: true, k: 0, sdf: U(0, ...[0, 1, 2, 3, 4].map((i) => { const a = -1 + i * 0.5; return sphere(snap(dome, v3.add(shJ, [0.05 + 0.108 * Math.cos(a), 0.035, 0.112 * Math.sin(a)]), 0.002), 0.0088); }),
    ...[0, 1].map((i) => sphere(snap(lameN[i], v3.add(shJ, [0.125 + i * 0.025, -0.045 - i * 0.055, 0.0]), 0.002), 0.0075))) });

  // ------------------------------------------------------------ arms: rerebrace, couter + fan, vambrace, mitten gauntlet
  const el = B.leftLowerArm;
  // rerebrace: two overlapping lames, each flaring at its lower edge, the lower one bronze-rimmed, rivets on the outer face
  const rb = (x0, x1, r0, r1) => I(0.004, shell(cone([x0 - 0.02, 1.652, 0], [x1 + 0.01, 1.652, 0], r0, r1), 0.0095), xcut(x0, -1), xcut(x1, 1));
  L({ name: 'rerebrace', mat: 'plate', bone: 'leftUpperArm', rigid: true, k: 0.005, sdf: U(0.003, rb(0.3, 0.39, 0.078, 0.084), rb(0.375, 0.465, 0.072, 0.079)) });
  L({ name: 'rerebraceTrim', mat: 'trim', bone: 'leftUpperArm', rigid: true, k: 0.003, sdf: I(0.003, shell(cone([0.355, 1.652, 0], [0.475, 1.652, 0], 0.077, 0.084), 0.011), xcut(0.452, -1), xcut(0.466, 1)) });
  L({ name: 'rerebraceRivets', mat: 'rivet', bone: 'leftUpperArm', rigid: true, k: 0, sdf: U(0, ...[0.33, 0.405].map((x) => U(0, sphere([x, 1.652 + 0.086, 0.0], 0.0075), sphere([x, 1.652, 0.087], 0.0075)))) });
  L({ name: 'couter', mat: 'plate', boneFn: () => [['leftLowerArm', 0.5], ['leftUpperArm', 0.5]], rigid: true, k: 0.005, sdf: U(0.008,
    I(0.004, shell(ellipsoid(el, [0.068, 0.072, 0.075]), 0.0095), zcut(-0.028, 1)), I(0.004, shell(ellipsoid(v3.add(el, [0, 0, -0.062]), [0.07, 0.07, 0.028], rot.x(0.2)), 0.008), zcut(-0.062, 1)),
    horn([v3.add(el, [0, 0, -0.08]), v3.add(el, [0.015, 0.008, -0.115]), v3.add(el, [0.04, 0.015, -0.14])], 0.016)) });
  // vambrace: swells over the forearm muscle and narrows at the wrist; raised spine on the outer face, bronze band at the elbow end, hinge rivets
  const vam = disp(cone([0.55, 1.652, 0], [0.735, 1.652, 0], 0.064, 0.054), (x) => -0.008 * Math.sin(Math.max(0, Math.min(1, (x - 0.55) / 0.185)) * Math.PI), 0.009);
  L({ name: 'vambrace', mat: 'plate', bone: 'leftLowerArm', rigid: true, k: 0.005, sdf: U(0.006, I(0.004, shell(vam, 0.0095), xcut(0.56, -1), xcut(0.73, 1)),
    I(0.003, cone([0.58, 1.725, 0], [0.71, 1.71, 0], 0.0105, 0.0085), slab(1.7, 1.74))) });
  L({ name: 'vambraceTrim', mat: 'trim', bone: 'leftLowerArm', rigid: true, k: 0.003, sdf: I(0.003, shell(grow(vam, 0.004), 0.008), xcut(0.562, -1), xcut(0.578, 1)) });
  L({ name: 'vambraceRivets', mat: 'rivet', bone: 'leftLowerArm', rigid: true, k: 0, sdf: U(0, ...[0.6, 0.66, 0.715].map((x) => sphere([x, 1.652 - 0.004, 0.069 - (x - 0.6) * 0.06], 0.0068))) });
  L({ name: 'cuff', mat: 'trim', bone: 'leftLowerArm', rigid: true, k: 0.004, sdf: I(0.004, shell(cone([0.705, 1.652, 0], [0.77, 1.652, 0], 0.06, 0.07), 0.0075), xcut(0.712, -1), xcut(0.765, 1)) });
  L({ name: 'palm', mat: 'leather', bone: 'leftHand', rigid: true, k: 0.01, sdf: box([0.81, 1.646, 0.0], [0.052, 0.023, 0.047], null, 0.016) });
  L({ name: 'handPlate', mat: 'plate', bone: 'leftHand', rigid: true, k: 0.005, sdf: U(0.006, I(0.004, shell(ellipsoid([0.8, 1.64, 0], [0.07, 0.046, 0.058]), 0.008), slab(1.656, 1.7)),
    cone([0.855, 1.672, 0.046], [0.855, 1.672, -0.046], 0.011, 0.011)) });
  // articulated gauntlet fingers: every finger segment is its own rigid piece on its own bone (leather core, a steel lame over the
  // back, a knuckle boss on the proximal lame, a short talon past the fingertip), so a curled grip bends at each joint instead of
  // smearing one mitten across four fingers. Radii leave >= one voxel between neighbouring fingers so they never fuse.
  const FING = { Index: [0.0092, 0.024], Middle: [0.0095, 0.026], Ring: [0.009, 0.024], Little: [0.0081, 0.02], Thumb: [0.0108, 0.026] };
  for (const [F, [r0, tipL]] of Object.entries(FING)) {
    const J = ['Proximal', 'Intermediate', 'Distal'].map((s) => B['left' + F + s]), dir = v3.norm(v3.sub(J[2], J[1])), tip = v3.add(J[2], v3.mul(dir, tipL));
    [[J[0], J[1]], [J[1], J[2]], [J[2], tip]].forEach(([a, b], s) => {
      const bone = 'left' + F + ['Proximal', 'Intermediate', 'Distal'][s], ra = r0 * (1 - s * 0.07), rb = ra * 0.93, d = v3.norm(v3.sub(b, a)), len = v3.len(v3.sub(b, a)), lat = v3.norm(v3.cross(d, [0, 1, 0]));
      // the core starts a little behind the joint so the knuckle stays closed when the segment bends
      const a0 = v3.sub(a, v3.mul(d, s ? 0.004 : 0.006)), core = cone(a0, b, ra, rb);
      L({ name: 'fing' + F + s, mat: 'leather', bone, rigid: true, k: 0.002, sdf: core });
      // steel lame: the upper skin of the finger, its back edge rolled up and tucked under the lame before it
      const lame = I(0.002, shell(cone(v3.add(a, v3.mul(d, 0.002)), v3.sub(b, v3.mul(d, s === 2 ? 0 : 0.003)), ra + 0.0022, rb + 0.0022), 0.0026), plane(v3.add(a, [0, -0.0035, 0]), [0, -1, 0]),
        plane(v3.add(a, v3.mul(lat, ra * 0.8)), lat), plane(v3.sub(a, v3.mul(lat, ra * 0.8)), v3.mul(lat, -1))); // no wider than the finger
      const parts = [lame];
      if (s === 0) parts.push(ellipsoid(v3.add(a, v3.add(v3.mul(d, 0.008), [0, ra + 0.0035, 0])), [0.0075, 0.0045, 0.0062], rot.frameY([0, 1, 0], d)));
      if (s === 2) parts.push(horn([v3.sub(b, v3.mul(d, 0.008)), v3.add(b, v3.add(v3.mul(d, 0.006), [0, -0.002, 0])), v3.add(b, v3.add(v3.mul(d, 0.014), [0, -0.006, 0]))], rb * 0.9, 0.0015));
      L({ name: 'fingPlate' + F + s, mat: 'plate', bone, rigid: true, k: 0.002, sdf: U(0.003, ...parts) });
      if (len < 0.01) console.warn('short finger segment', F, s);
    });
  }
  // ------------------------------------------------------------ legs
  const kn = B.leftLowerLeg, an = B.leftFoot, toe = B.leftToes;
  L({ name: 'cuisse', mat: 'plate', bone: 'leftUpperLeg', rigid: true, k: 0.006, sdf: U(0.004, I(0.005, shell(cone([0.099, 0.99, 0.005], [0.099, 0.71, 0.01], 0.112, 0.088), 0.0095), zcut(-0.035, -1), slab(0.71, 0.99)),
    I(0.003, cone([0.099, 0.97, 0.118], [0.099, 0.74, 0.096], 0.0095, 0.008), zcut(0.08, -1))) });
  L({ name: 'cuisseLame', mat: 'plate', boneFn: () => [['leftUpperLeg', 0.75], ['leftLowerLeg', 0.25]], rigid: true, k: 0.004, sdf: I(0.004, shell(cone([0.099, 0.74, 0.012], [0.099, 0.64, 0.02], 0.09, 0.082), 0.009), zcut(-0.02, -1), slab(0.655, 0.72)) });
  L({ name: 'cuisseTrim', mat: 'trim', bone: 'leftUpperLeg', rigid: true, k: 0.003, sdf: I(0.003, shell(cone([0.099, 0.99, 0.005], [0.099, 0.71, 0.01], 0.115, 0.091), 0.011), zcut(-0.03, -1), slab(0.965, 0.98)) });
  L({ name: 'cuisseRivets', mat: 'rivet', bone: 'leftUpperLeg', rigid: true, k: 0, sdf: U(0, ...[-0.9, -0.45, 0.45, 0.9].map((a) => sphere([0.099 + Math.sin(a) * 0.112, 0.94, 0.005 + Math.cos(a) * 0.112], 0.0075))) });
  L({ name: 'poleyn', mat: 'plate', boneFn: () => [['leftLowerLeg', 0.55], ['leftUpperLeg', 0.45]], rigid: true, k: 0.005, sdf: U(0.008,
    I(0.004, shell(ellipsoid(v3.add(kn, [0, 0, 0.03]), [0.077, 0.082, 0.072]), 0.0095), zcut(-0.01, -1)), I(0.004, shell(ellipsoid(v3.add(kn, [0.068, 0, 0.0]), [0.024, 0.072, 0.066]), 0.008), xcut(0.078, -1)),
    horn([v3.add(kn, [0, 0.0, 0.095]), v3.add(kn, [0, 0.02, 0.125]), v3.add(kn, [0, 0.045, 0.142])], 0.015)) });
  L({ name: 'greave', mat: 'plate', bone: 'leftLowerLeg', rigid: true, k: 0.006, sdf: U(0.006, I(0.004, shell(cone([0.099, 0.58, 0.005], [0.099, 0.15, 0.01], 0.08, 0.062), 0.0095), slab(0.15, 0.58)),
    I(0.003, cone([0.099, 0.57, 0.084], [0.099, 0.17, 0.068], 0.0105, 0.0085), zcut(0.06, -1))) });
  L({ name: 'greaveTrim', mat: 'trim', bone: 'leftLowerLeg', rigid: true, k: 0.003, sdf: I(0.003, shell(cone([0.099, 0.58, 0.005], [0.099, 0.15, 0.01], 0.083, 0.065), 0.011), slab(0.55, 0.568)) });
  const foot = U(0.03, ellipsoid([an[0], 0.075, 0.02], [0.063, 0.075, 0.105]), cone([an[0], 0.06, 0.05], [an[0], 0.04, toe[2] + 0.06], 0.058, 0.026));
  const footFn = (x, y, z) => { const t = Math.max(0, Math.min(1, (z - 0.08) / 0.06)); return [['leftFoot', 1 - t], ['leftToes', t]]; };
  L({ name: 'sabaton', mat: 'plate', tau: 0.02, k: 0.008, sdf: I(0.004, foot, plane([0, 0.0, 0], [0, -1, 0])), boneFn: footFn });
  L({ name: 'sabatonLames', mat: 'plate', tau: 0.02, k: 0.003, sdf: U(0, ...[0, 1, 2].map((i) => I(0.003, shell(grow(foot, 0.006 + i * 0.002), 0.004), I(0, plane([0, 0, 0.06 + i * 0.035], [0, 0, 1]), plane([0, 0, 0.035 + i * 0.035], [0, 0, -1])), plane([0, 0.035, 0], [0, -1, 0])))), boneFn: footFn });
  L({ name: 'sole', mat: 'leather', tau: 0.02, k: 0.006, sdf: I(0.004, grow(foot, 0.006), plane([0, 0.022, 0], [0, 1, 0]), plane([0, 0.0, 0], [0, -1, 0])), boneFn: footFn });

  // ------------------------------------------------------------ the great helm: flat-sided skull, beaked visor with a keel, T-slit, fin crest, swept horns
  const skull = I(0.026, ellipsoid([0, 1.94, -0.012], [0.126, 0.148, 0.152]), box([0, 1.93, 0], [0.112, 0.2, 0.2]));
  // visor: a beaked prow with a centre keel and a jutting brow ledge over two angled eye slits
  const prow = I(0.006, ellipsoid([0, 1.885, 0.035], [0.118, 0.122, 0.168]), symX(plane([0, 0, 0.198], [0.55, 0, 0.835])), slab(1.775, 1.99), box([0, 1.9, 0], [0.116, 0.2, 0.3]));
  const browLedge = I(0.004, ellipsoid([0, 1.93, 0.03], [0.124, 0.05, 0.178]), symX(plane([0, 0, 0.212], [0.5, 0, 0.866])), plane([0, 1.922, 0], [0, -1, 0.35]));
  const slitH = symX(box([0.05, 1.909, 0.17], [0.04, 0.0078, 0.12], rot.z(0.2), 0.002));
  const breaths = U(0, ...[-1, 1].map((s) => U(0, ...[0, 1, 2, 3].map((i) => sphere([s * (0.04 + i * 0.017), 1.842 - i * 0.006, 0.19 - i * 0.012], 0.0068)))));
  const helm = Sub(0.003, U(0.012, skull, prow, browLedge), slitH, breaths, cone([0, 1.6, 0.0], [0, 1.8, 0.0], 0.07, 0.068), plane([0, 1.785, 0], [0, 1, -0.3]));
  // the burning eyes sit inside the helm: the slits cut down onto this core, so the glow has crisp edges at any triangle budget
  C({ name: 'eyeGlow', mat: 'glow', bone: 'Head', rigid: true, k: 0, sdf: symX(ellipsoid([0.048, 1.909, 0.118], [0.042, 0.02, 0.02], rot.z(0.2))) });
  C({ name: 'helm', mat: 'plate', bone: 'Head', rigid: true, k: 0.01, sdf: helm });
  C({ name: 'crest', mat: 'plate', bone: 'Head', rigid: true, k: 0.008, sdf: I(0.003, ellipsoid([0, 1.935, -0.02], [0.04, 0.163, 0.17]), box([0, 2.0, -0.02], [0.0085, 0.12, 0.2], null, 0.003), plane([0, 2.0, 0], [0, -1, 0.2])) });
  C({ name: 'bevor', mat: 'plate', bone: 'Head', rigid: true, k: 0.004, sdf: U(0.004, ...[0, 1].map((i) => I(0.004, shell(ellipsoid([0, 1.8 - i * 0.03, 0.02], [0.118 - i * 0.008, 0.08, 0.14 - i * 0.008]), 0.008), slab(1.77 - i * 0.032, 1.805 - i * 0.032), zcut(-0.03, -1)))) });
  C({ name: 'neckGuard', mat: 'plate', bone: 'Head', rigid: true, k: 0.004, sdf: U(0.004, ...[0, 1].map((i) => I(0.004, shell(ellipsoid([0, 1.86 - i * 0.04, -0.02], [0.13 + i * 0.008, 0.11, 0.155 + i * 0.008]), 0.008), zcut(-0.02, 1), slab(1.78 - i * 0.04, 1.84 - i * 0.04)))) });
  const hornPts = [[0.11, 1.97, 0.02], [0.165, 2.0, -0.03], [0.215, 2.06, -0.095], [0.235, 2.14, -0.17], [0.215, 2.2, -0.24]];
  C({ name: 'horns', mat: 'horn', bone: 'Head', rigid: true, k: 0.014, sdf: symX(disp(horn(hornPts, 0.037, 0.004), (x, y, z) => 0.0028 * Math.sin(Math.hypot(x - 0.11, y - 1.97, z - 0.02) * 115), 0.003)) });
  C({ name: 'helmRivets', mat: 'rivet', bone: 'Head', rigid: true, k: 0, sdf: symX(U(0, sphere([0.115, 1.925, 0.05], 0.0085), sphere([0.115, 1.89, -0.04], 0.0085), sphere([0.11, 1.97, -0.06], 0.0085))) });

  // ------------------------------------------------------------ tattered cape (folds shaped before the shell so the cloth never tears into strips)
  const y0 = 1.63, y1 = 0.5;
  const folds = (x, y, z) => { const t = Math.max(0, Math.min(1, (y0 - y) / (y0 - y1))), a = Math.atan2(x, -z); return t * (0.016 * Math.sin(a * 9 + 1.2 * fbm(x * 3, y * 2, 0, 2)) + 0.008 * fbm(x * 9, y * 4, z * 9, 2)); };
  const hemCut = { d: (x, y, z) => (y1 + 0.03 + 0.07 * Math.max(0, fbm(x * 9, 0.3, z * 9, 3)) + 0.045 * Math.max(0, noise(x * 26, 1.7, z * 26))) - y, bb: [-1, y1, -1, 1, 3, 1] };
  const capeD = I(0.004, shell(disp(cone([0, y0, 0.03], [0, y1, 0.1], 0.232, 0.41), folds, 0.03), 0.0075), zcut(-0.13, 1), hemCut, slab(0, y0 + 0.02));
  const holes = U(0, ellipsoid([0.12, 0.66, -0.36], [0.03, 0.045, 0.1]), ellipsoid([-0.19, 0.76, -0.3], [0.022, 0.035, 0.1]));
  C({ name: 'cape', mat: 'cloth', k: 0.01, tau: 0.03, sdf: Sub(0.004, capeD, holes), boneFn: (x, y) => { const t = (y0 - y) / (y0 - y1);
    if (y > y0 - 0.08) return [['UpperChest', 1]]; return [['CapeA', Math.max(0, 1 - t * 2.2) + 1e-3], ['CapeB', Math.max(0, 1 - Math.abs(t - 0.5) * 2.2)], ['CapeC', Math.max(0, t * 2.2 - 1.2)]]; } });

  // ------------------------------------------------------------ mirror the left side
  const swap = (n) => n.startsWith('left') ? 'right' + n.slice(4) : n.startsWith('right') ? 'left' + n.slice(5) : n;
  for (const p of P.slice()) if (p.side) P.push({ ...p, side: 0, name: p.name + 'R', sdf: mirrorX(p.sdf), bone: p.bone && swap(p.bone), boneFn: p.boneFn && ((x, y, z) => p.boneFn(-x, y, z).map(([b, w]) => [swap(b), w])) });

  return {
    name: 'hero', voxel: 0.005, tris: 21000, err: 0.0014, bones, parts: P,
    decals: [],
    mats: {
      plate: { col: [0.2, 0.205, 0.235], gloss: 0.62, metal: 1, wear: 0.55, edge: [0.7, 0.72, 0.78], dirt: 0.45, var: 0.1, freq: 22 },
      trim: { col: [0.42, 0.3, 0.13], gloss: 0.72, metal: 1, wear: 0.55, edge: [1.0, 0.82, 0.45], var: 0.12, freq: 30, tint: 0 },
      rivet: { col: [0.5, 0.47, 0.42], gloss: 0.8, metal: 1, wear: 0.4, tint: 0 },
      mail: { col: [0.24, 0.24, 0.26], gloss: 0.5, metal: 0.85, var: 0.45, freq: 180, dirt: 0.5 },
      leather: { col: [0.24, 0.155, 0.095], gloss: 0.28, var: 0.22, freq: 45, dirt: 0.5 },
      fur: { col: [0.3, 0.27, 0.24], col2: [0.12, 0.11, 0.1], freq: 40, freq2: 14, var: 0.32, gloss: 0.04, dirt: 0.6 },
      cloth: { col: [0.42, 0.06, 0.07], col2: [0.24, 0.035, 0.04], freq2: 5, var: 0.15, freq: 30, gloss: 0.12, dirt: 0.55, grad: [0.5, 1.2, [0.5, 0.5, 0.5]] },
      horn: { col: [0.36, 0.32, 0.28], col2: [0.6, 0.55, 0.46], freq2: 9, var: 0.18, freq: 60, gloss: 0.45, dirt: 0.5 },
      glow: { col: [1.0, 0.34, 0.12], em: 1, gloss: 0 },
    },
  };
}
