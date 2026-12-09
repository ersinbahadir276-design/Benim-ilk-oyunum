// Kael "Kara Zırh" — blackened plate with bronze trim, a beaked great helm with a burning T-slit and swept horns,
// wolf-fur mantle, layered pauldrons, mitten gauntlets and a tattered crimson cape. Built on the game's T-pose
// skeleton (proportions measured from berserk_armor's bones; every surface here is our own design).
import { v3, rot, sphere, cone, tube, ellipsoid, box, plane, horn, U, Sub, I, shell, grow, disp, mirrorX, symX, fbm, noise } from '../sdf.mjs';

export default function hero(ALL) {
  const SK = ALL.hero, B = {}; SK.bones.forEach((b) => { B[b.n] = b.r; });
  const bones = SK.bones.map((b) => b.n), P = [];
  const L = (part) => { part.side = 1; P.push(part); return part; }, C = (part) => { P.push(part); return part; };
  const slab = (y0, y1) => I(0, plane([0, y1, 0], [0, 1, 0]), plane([0, y0, 0], [0, -1, 0]));
  const zcut = (z0, dir) => plane([0, 0, z0], [0, 0, dir]); // dir=-1 keeps z>z0, dir=1 keeps z<z0
  const xcut = (x0, dir) => plane([x0, 0, 0], [dir, 0, 0]);
  const fingerW = (seg) => (x, y, z) => ['Index', 'Middle', 'Ring', 'Little'].map((f) => { const zf = B['left' + f + 'Proximal'][2]; return ['left' + f + seg, Math.exp(-Math.pow((z - zf) / 0.016, 2)) + 1e-4]; });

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
  const bodyE = ellipsoid([0, 1.48, -0.005], [0.27, 0.27, 0.2]);
  const taper = symX(plane([0.285, 1.66, 0], [0.36, -0.13, 0]));
  const neckHole = cone([0, 1.6, 0.02], [0, 1.9, 0.04], 0.098, 0.13), armHoles = symX(sphere([0.315, 1.645, 0], 0.1));
  const cuirSolid = I(0.012, lens, bodyE, taper, slab(1.3, 1.69));
  const engr = U(0, symX(tube([[0.02, 1.62, 0.2], [0.11, 1.52, 0.17], [0.15, 1.4, 0.13]], () => 0.0055)), symX(tube([[0.05, 1.36, 0.19], [0.13, 1.33, 0.15]], () => 0.005)));
  const cuirass = Sub(0.008, cuirSolid, neckHole, armHoles, engr);
  C({ name: 'cuirass', mat: 'plate', bone: 'UpperChest', rigid: true, k: 0.006, sdf: cuirass });
  C({ name: 'cuirRim', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.003, sdf: Sub(0.004, U(0, I(0.004, grow(cuirSolid, 0.006), slab(1.3, 1.322)), I(0.004, grow(cuirSolid, 0.006), shell(neckHole, 0.012))), neckHole, armHoles) });
  // surface point of a closed sdf at height y, heading a (0 = +z front, +x = left side), marched in from outside
  const surfAt = (s, y, a, out = 0, cz = 0) => { let r = 0.45; while (r > 0 && s.d(Math.sin(a) * r, y, cz + Math.cos(a) * r) > 0) r -= 0.001; r += out; return [Math.sin(a) * r, y, cz + Math.cos(a) * r]; };
  const zcyl = (x, y, r) => cone([x, y, -0.4], [x, y, 0.4], r, r);
  const skin = (s, h, d) => Sub(0, grow(s, h), grow(s, -d)); // thin layer hugging a surface (h above, d below)
  // arm-hole rims (trim) with a rolled plate bead just inside, so the trim colour stays on the band
  C({ name: 'cuirArmRim', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.003, sdf: Sub(0.003, I(0.004, grow(cuirSolid, 0.006), shell(armHoles, 0.012)), armHoles) });
  C({ name: 'cuirBead', mat: 'plate', bone: 'UpperChest', rigid: true, k: 0.002, sdf: U(0, I(0.002, shell(grow(cuirSolid, 0.0095), 0.0035), slab(1.334, 1.344)),
    Sub(0.002, I(0.002, skin(cuirSolid, 0.0125, 0), shell(grow(armHoles, 0.022), 0.0035)), armHoles), Sub(0.002, I(0.002, skin(cuirSolid, 0.0125, 0), shell(grow(neckHole, 0.022), 0.0035)), neckHole)) });
  // Ay Kılıççısı's sigil: a raised crescent moon cradling a small star on the sternum, above a short keel ridge down to the waist
  const moonC = [0, 1.47], moon = Sub(0.002, zcyl(moonC[0], moonC[1], 0.052), zcyl(0.019, 1.485, 0.044));
  C({ name: 'sigil', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.003, sdf: I(0.002, skin(cuirSolid, 0.0075, 0.004), moon) });
  const star = U(0, ...[0, 1, 2, 3].map((i) => box([0.012, 1.488, 0], [0.0035, 0.018, 0.4], rot.z(i * Math.PI / 4), 0.002)));
  C({ name: 'sigilStar', mat: 'trim', bone: 'UpperChest', rigid: true, k: 0.002, sdf: I(0.002, skin(cuirSolid, 0.0085, 0.004), star, sphere([0.012, 1.488, 0.19], 0.02)) });
  C({ name: 'keel', mat: 'plate', bone: 'UpperChest', rigid: true, k: 0.004, sdf: I(0.003, skin(cuirSolid, 0.006, 0.004), box([0, 1.37, 0.1], [0.0055, 0.045, 0.3], null, 0.004)) });
  C({ name: 'cuirRivets', mat: 'rivet', bone: 'UpperChest', rigid: true, k: 0, sdf: U(0, ...[-1.35, -0.95, -0.55, 0.55, 0.95, 1.35, 2.4, 2.9, -2.4, -2.9].map((a) => sphere(surfAt(cuirSolid, 1.311, a, 0.004), 0.0078))) });
  for (let i = 0; i < 3; i++) { const y1 = 1.315 - i * 0.05, lE = ellipsoid([0, 1.21, 0.005], [0.2 + i * 0.006, 0.23, 0.162 + i * 0.006]), lb = i < 2 ? 'Spine' : 'Hips';
    C({ name: 'lame' + i, mat: 'plate', bone: lb, rigid: true, k: 0.004, sdf: I(0.006, lE, slab(y1 - 0.056, y1)) });
    // each fauld lame: a narrow trim lip on its lower edge (plus bead) and a pair of hinge rivets at the flanks
    C({ name: 'lameTrim' + i, mat: 'trim', bone: lb, rigid: true, k: 0.002, sdf: I(0.003, skin(lE, 0.004, 0.006), slab(y1 - 0.056, y1 - 0.046)) });
    C({ name: 'lameBead' + i, mat: 'plate', bone: lb, rigid: true, k: 0.002, sdf: I(0.002, shell(grow(lE, 0.004), 0.003), slab(y1 - 0.041, y1 - 0.034)) });
    C({ name: 'lameRiv' + i, mat: 'rivet', bone: lb, rigid: true, k: 0, sdf: U(0, ...[-1.05, 1.05].map((a) => sphere(surfAt(lE, y1 - 0.022, a, 0.002, 0.005), 0.0068))) }); }
  const beltE = ellipsoid([0, 1.13, 0.005], [0.212, 0.12, 0.172]);
  C({ name: 'belt', mat: 'leather', bone: 'Hips', rigid: true, k: 0.004, sdf: I(0.004, beltE, slab(1.103, 1.153)) });
  C({ name: 'buckle', mat: 'trim', bone: 'Hips', rigid: true, k: 0.003, sdf: Sub(0.003, box([0, 1.128, 0.178], [0.046, 0.034, 0.014], null, 0.008), box([0, 1.128, 0.19], [0.026, 0.015, 0.02], null, 0.004)) });
  C({ name: 'beltRivets', mat: 'rivet', bone: 'Hips', rigid: true, k: 0, sdf: U(0, ...[-1.25, -0.8, 0.8, 1.25, 2.2, 2.6, 3.0, 3.4, 3.8].map((a) => sphere([Math.sin(a) * 0.214, 1.128, 0.005 + Math.cos(a) * 0.174], 0.0085))) });
  // rear mail skirt and front tassets (three lames over each thigh)
  C({ name: 'skirt', mat: 'mail', tau: 0.05, sdf: I(0.006, shell(ellipsoid([0, 1.0, 0], [0.205, 0.22, 0.17]), 0.008), slab(0.93, 1.11), zcut(0.0, 1)),
    boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (x + 0.06) / 0.12)), d = Math.max(0, Math.min(1, (1.08 - y) / 0.15)); return [['Hips', 1 - d * 0.75], ['leftUpperLeg', d * 0.75 * t], ['rightUpperLeg', d * 0.75 * (1 - t)]]; } });
  // tassets: three flared lames per thigh (cone shells widening downward, so each lame overlaps the next like shingles)
  for (let i = 0; i < 3; i++) { const y1 = 1.105 - i * 0.062, r0 = 0.1 + i * 0.006, rAt = (y) => r0 + (1.2 - y) * 0.35, e = cone([0.1, 1.2, 0.02], [0.1, 0.8, 0.02], r0, r0 + 0.14);
    const tFn = () => [['leftUpperLeg', 0.55 + i * 0.15], ['Hips', 0.45 - i * 0.15]];
    L({ name: 'tasset' + i, mat: i === 2 ? 'trim' : 'plate', tau: 0.02, k: 0.004, sdf: I(0.005, shell(e, 0.007), slab(y1 - 0.07, y1), zcut(-0.02, -1), xcut(0.012, -1)), boneFn: tFn });
    if (i < 2) L({ name: 'tassetRim' + i, mat: 'trim', tau: 0.02, k: 0.003, sdf: I(0.004, shell(e, 0.0095), slab(y1 - 0.07, y1 - 0.058), zcut(-0.02, -1), xcut(0.012, -1)), boneFn: tFn });
    L({ name: 'tassetRiv' + i, mat: 'rivet', k: 0, sdf: U(0, ...[-0.55, 0, 0.55].map((a) => sphere([0.1 + Math.sin(a) * (rAt(y1 - 0.022) + 0.006), y1 - 0.022, 0.02 + Math.cos(a) * (rAt(y1 - 0.022) + 0.006)], 0.0075))), boneFn: tFn }); }

  // ------------------------------------------------------------ gorget and wolf-fur mantle
  C({ name: 'gorget', mat: 'plate', tau: 0.03, k: 0.006, sdf: Sub(0.006, U(0.004, ...[0, 1].map((i) => I(0.004, shell(cone([0, 1.6, 0], [0, 1.79, 0.015], 0.125 - i * 0.022, 0.092 - i * 0.016), 0.007), slab(1.64 + i * 0.065, 1.7 + i * 0.065)))), cone([0, 1.6, 0.0], [0, 1.85, 0.03], 0.07, 0.066)),
    boneFn: (x, y) => { const t = Math.max(0, Math.min(1, (y - 1.65) / 0.12)); return [['Neck', t], ['UpperChest', 1 - t]]; } });
  const tufts = [];
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, cx = Math.sin(a) * 0.2, cz = Math.cos(a) * 0.165 - 0.025, back = Math.cos(a) < 0.2;
    tufts.push(ellipsoid([cx, 1.695 + 0.012 * Math.sin(i * 2.7), cz], [0.07, 0.05, 0.07], rot.y(a)));
    if (back || Math.abs(Math.sin(a)) > 0.7) { const o = [Math.sin(a) * 0.255, 1.66, Math.cos(a) * 0.21 - 0.03]; tufts.push(horn([o, v3.add(o, [Math.sin(a) * 0.04, -0.07, Math.cos(a) * 0.04]), v3.add(o, [Math.sin(a) * 0.05, -0.14 - (i % 3) * 0.02, Math.cos(a) * 0.06])], 0.034, 0.006)); } }
  const fur = disp(U(0.03, ...tufts, ellipsoid([0, 1.6, -0.19], [0.26, 0.13, 0.065])), (x, y, z) => 0.011 * fbm(x * 55, y * 12, z * 55, 3) + 0.005 * noise(x * 170, y * 25, z * 170), 0.018);
  C({ name: 'fur', mat: 'fur', bone: 'UpperChest', tau: 0.012, k: 0.02, sdf: Sub(0.01, fur, cone([0, 1.6, 0.0], [0, 1.85, 0.03], 0.082, 0.078)) });

  // ------------------------------------------------------------ pauldrons
  const shJ = [0.235, 1.665, 0], tilt = rot.z(-0.45);
  const pd = (s, dy, dx) => ellipsoid(v3.add(shJ, [0.035 + dx, dy, 0]), [0.135 * s, 0.11 * s, 0.14 * s], tilt);
  const cutDome = plane(v3.add(shJ, [0, -0.03, 0]), [-0.45, -1, 0]);
  const dome = I(0.006, shell(pd(1, 0.025, 0), 0.011), cutDome, xcut(0.135, -1), zcut(0.115, 1));
  const lame1 = I(0.006, shell(pd(1.08, -0.035, 0.02), 0.01), slab(1.54, 1.645), xcut(0.17, -1));
  const lame2 = I(0.006, shell(pd(1.15, -0.095, 0.04), 0.01), slab(1.48, 1.58), xcut(0.2, -1));
  const pFn = () => [['leftUpperArm', 0.62], ['leftShoulder', 0.38]];
  L({ name: 'pauldron', mat: 'plate', boneFn: pFn, rigid: true, k: 0.004, sdf: U(0.004, dome, lame1, lame2) });
  L({ name: 'pauldronTrim', mat: 'trim', boneFn: pFn, rigid: true, k: 0.003, sdf: U(0, I(0.004, shell(pd(1.0, 0.025, 0), 0.015), cutDome, plane(v3.add(shJ, [0, -0.008, 0]), [0.45, 1, 0]), xcut(0.135, -1)),
    I(0.004, shell(pd(1.15, -0.095, 0.04), 0.014), slab(1.48, 1.495), xcut(0.2, -1))) });
  // rolled bead just above the lower lame's trim band: keeps the simplifier from smearing bronze up the lame's long face
  L({ name: 'pauldronBead', mat: 'plate', boneFn: pFn, rigid: true, k: 0.002, sdf: I(0.002, shell(pd(1.15, -0.095, 0.04), 0.0135), slab(1.503, 1.51), xcut(0.2, -1)) });
  L({ name: 'pauldronSpikes', mat: 'plate', boneFn: pFn, rigid: true, k: 0.012, sdf: U(0.006, horn([[0.29, 1.76, -0.02], [0.33, 1.83, -0.05], [0.36, 1.9, -0.1]], 0.024), horn([[0.33, 1.73, 0.05], [0.38, 1.78, 0.07], [0.43, 1.82, 0.07]], 0.019)) });
  L({ name: 'pauldronRivets', mat: 'rivet', boneFn: pFn, rigid: true, k: 0, sdf: U(0, ...[0, 1, 2, 3, 4].map((i) => { const a = -1 + i * 0.5; return sphere(v3.add(shJ, [0.05 + 0.115 * Math.cos(a), 0.035, 0.12 * Math.sin(a)]), 0.0095); })) });

  // ------------------------------------------------------------ arms: rerebrace, couter + fan, vambrace, mitten gauntlet
  const el = B.leftLowerArm;
  // rerebrace: biceps swell toward the front, an overlapping top lame under the pauldron, trim band + bead at the elbow edge, rivets
  const xs = (x0, x1) => I(0, xcut(x0, -1), xcut(x1, 1));
  const rrB = U(0.04, cone([0.3, 1.652, 0], [0.475, 1.652, 0], 0.08, 0.07), ellipsoid([0.385, 1.656, 0.016], [0.085, 0.074, 0.078]));
  L({ name: 'rerebrace', mat: 'plate', bone: 'leftUpperArm', rigid: true, k: 0.006, sdf: I(0.004, shell(rrB, 0.0095), xs(0.33, 0.462)) });
  L({ name: 'rerebraceLame', mat: 'plate', bone: 'leftUpperArm', rigid: true, k: 0.004, sdf: I(0.004, shell(grow(rrB, 0.008), 0.009), xs(0.3, 0.345)) });
  L({ name: 'rerebraceTrim', mat: 'trim', bone: 'leftUpperArm', rigid: true, k: 0.003, sdf: I(0.003, shell(grow(rrB, 0.002), 0.011), xs(0.448, 0.466)) });
  L({ name: 'rerebraceBead', mat: 'plate', bone: 'leftUpperArm', rigid: true, k: 0.003, sdf: I(0.002, shell(grow(rrB, 0.0095), 0.0035), xs(0.432, 0.443)) });
  L({ name: 'rerebraceRiv', mat: 'rivet', bone: 'leftUpperArm', rigid: true, k: 0, sdf: U(0, ...[-0.9, 0, 0.9, 2.3].map((a) => sphere([0.36, 1.652 + Math.sin(a) * 0.087, Math.cos(a) * 0.087], 0.007))) });
  L({ name: 'couter', mat: 'plate', boneFn: () => [['leftLowerArm', 0.5], ['leftUpperArm', 0.5]], rigid: true, k: 0.005, sdf: U(0.008,
    I(0.004, shell(ellipsoid(el, [0.068, 0.072, 0.075]), 0.0095), zcut(-0.028, 1)), I(0.004, shell(ellipsoid(v3.add(el, [0, 0, -0.062]), [0.07, 0.07, 0.028], rot.x(0.2)), 0.008), zcut(-0.062, 1)),
    horn([v3.add(el, [0, 0, -0.08]), v3.add(el, [0.015, 0.008, -0.115]), v3.add(el, [0.04, 0.015, -0.14])], 0.016)) });
  // vambrace: forearm swell below the elbow tapering to a narrow wrist, keeled top ridge, trim + bead at the wrist, hinge rivets on the back seam
  const vbB = U(0.045, cone([0.545, 1.652, 0], [0.745, 1.652, 0], 0.062, 0.05), ellipsoid([0.6, 1.654, 0.004], [0.085, 0.07, 0.071]));
  L({ name: 'vambrace', mat: 'plate', bone: 'leftLowerArm', rigid: true, k: 0.005, sdf: U(0.006, I(0.004, shell(vbB, 0.0095), xs(0.555, 0.735)),
    I(0.003, cone([0.575, 1.72, 0], [0.71, 1.7, 0], 0.0105, 0.008), xs(0.57, 0.72), plane([0, 1.69, 0], [0, -1, 0]))) });
  L({ name: 'vambraceTrim', mat: 'trim', bone: 'leftLowerArm', rigid: true, k: 0.003, sdf: U(0, I(0.003, shell(grow(vbB, 0.002), 0.011), xs(0.72, 0.738)), I(0.003, shell(grow(vbB, 0.002), 0.011), xs(0.553, 0.566))) });
  L({ name: 'vambraceBead', mat: 'plate', bone: 'leftLowerArm', rigid: true, k: 0.003, sdf: U(0, ...[[0.705, 0.715], [0.573, 0.583]].map(([a, b]) => I(0.002, shell(grow(vbB, 0.0095), 0.0035), xs(a, b)))) });
  L({ name: 'vambraceRiv', mat: 'rivet', bone: 'leftLowerArm', rigid: true, k: 0, sdf: U(0, ...[0.6, 0.64, 0.68].map((x) => { const r = x < 0.62 ? 0.07 : 0.058 - (x - 0.64) * 0.1; return sphere([x, 1.652, -r - 0.004], 0.0068); })) });
  // gauntlet: bell cuff flaring back over the wrist (trim lip + bead), domed back-of-hand plate with a centre ridge, raised knuckle bosses
  const bell = cone([0.738, 1.652, 0], [0.8, 1.654, 0], 0.074, 0.058);
  L({ name: 'gCuff', mat: 'plate', bone: 'leftHand', rigid: true, k: 0.004, sdf: I(0.004, shell(bell, 0.008), xs(0.746, 0.798)) });
  L({ name: 'gCuffTrim', mat: 'trim', bone: 'leftHand', rigid: true, k: 0.003, sdf: I(0.003, shell(grow(bell, 0.002), 0.01), xs(0.736, 0.752)) });
  L({ name: 'gCuffBead', mat: 'plate', bone: 'leftHand', rigid: true, k: 0.002, sdf: I(0.002, shell(grow(bell, 0.009), 0.0032), xs(0.758, 0.767)) });
  L({ name: 'palm', mat: 'leather', bone: 'leftHand', rigid: true, k: 0.01, sdf: box([0.81, 1.646, 0.0], [0.052, 0.023, 0.047], null, 0.016) });
  L({ name: 'handPlate', mat: 'plate', bone: 'leftHand', rigid: true, k: 0.005, sdf: U(0.006, I(0.004, shell(ellipsoid([0.8, 1.64, 0], [0.07, 0.046, 0.058]), 0.008), slab(1.656, 1.7), xcut(0.79, -1)),
    I(0.003, tube([[0.8, 1.683, 0.0], [0.83, 1.688, 0.003], [0.852, 1.682, 0.006]], () => 0.0055), plane([0, 1.676, 0], [0, -1, 0]))) });
  L({ name: 'knuckles', mat: 'plate', bone: 'leftHand', rigid: true, k: 0.006, sdf: U(0.008, cone([0.855, 1.673, 0.05], [0.855, 1.673, -0.048], 0.0105, 0.0095),
    ...['Index', 'Middle', 'Ring', 'Little'].map((f) => ellipsoid([0.856, 1.678, B['left' + f + 'Proximal'][2]], [0.013, 0.012, 0.0125]))) });
  const kx = [B.leftMiddleProximal[0], B.leftMiddleIntermediate[0], B.leftMiddleDistal[0], B.leftMiddleDistal[0] + 0.028];
  ['Proximal', 'Intermediate', 'Distal'].forEach((seg, s) => {
    L({ name: 'mitt' + seg, mat: 'plate', boneFn: fingerW(seg), rigid: false, tau: 0.004, k: 0.004, sdf: U(0.004, box([(kx[s] + kx[s + 1]) / 2, 1.648, -0.001], [(kx[s + 1] - kx[s]) / 2 + 0.002, 0.016 - s * 0.001, 0.046 - s * 0.002], null, 0.013),
      I(0.003, box([(kx[s] + kx[s + 1]) / 2 - 0.004, 1.652, -0.001], [(kx[s + 1] - kx[s]) / 2 + 0.003, 0.018, 0.048 - s * 0.002], null, 0.014), slab(1.655, 1.7))) }); });
  const th = ['Proximal', 'Intermediate', 'Distal'].map((s) => B['leftThumb' + s]), tt = v3.add(th[2], v3.mul(v3.norm(v3.sub(th[2], th[1])), 0.03));
  [[th[0], th[1], 'Proximal'], [th[1], th[2], 'Intermediate'], [th[2], tt, 'Distal']].forEach(([a, b, s]) => L({ name: 'thumb' + s, mat: 'plate', bone: 'leftThumb' + s, rigid: true, k: 0.004, sdf: cone(a, b, 0.016, 0.014) }));

  // ------------------------------------------------------------ legs
  const kn = B.leftLowerLeg, an = B.leftFoot, toe = B.leftToes;
  // cuisse: anatomical front plate (quadriceps swell), a separate overlapping top lame, trim at the knee edge, rivets
  const cuisB = U(0.05, cone([0.099, 0.99, 0.005], [0.099, 0.71, 0.01], 0.108, 0.085), ellipsoid([0.104, 0.875, 0.035], [0.088, 0.125, 0.078]));
  L({ name: 'cuisse', mat: 'plate', bone: 'leftUpperLeg', rigid: true, k: 0.006, sdf: U(0.004, I(0.005, shell(cuisB, 0.0095), zcut(-0.035, -1), slab(0.725, 0.945)),
    I(0.003, tube([[0.099, 0.94, 0.122], [0.101, 0.86, 0.127], [0.099, 0.75, 0.1]], () => 0.0085), zcut(0.08, -1))) });
  L({ name: 'cuisseLame', mat: 'plate', bone: 'leftUpperLeg', rigid: true, k: 0.004, sdf: I(0.005, shell(grow(cuisB, 0.008), 0.009), zcut(-0.04, -1), slab(0.93, 0.995)) });
  L({ name: 'cuisseTrim', mat: 'trim', bone: 'leftUpperLeg', rigid: true, k: 0.003, sdf: I(0.003, shell(grow(cuisB, 0.002), 0.011), zcut(-0.035, -1), slab(0.712, 0.73)) });
  L({ name: 'cuisseRiv', mat: 'rivet', bone: 'leftUpperLeg', rigid: true, k: 0, sdf: U(0, ...[-1.1, -0.45, 0.45, 1.1].map((a) => sphere([0.099 + Math.sin(a) * 0.124, 0.962, 0.008 + Math.cos(a) * 0.12], 0.0075))) });
  L({ name: 'poleyn', mat: 'plate', boneFn: () => [['leftLowerLeg', 0.55], ['leftUpperLeg', 0.45]], rigid: true, k: 0.005, sdf: U(0.008,
    I(0.004, shell(ellipsoid(v3.add(kn, [0, 0, 0.03]), [0.077, 0.082, 0.072]), 0.0095), zcut(-0.01, -1)), I(0.004, shell(ellipsoid(v3.add(kn, [0.068, 0, 0.0]), [0.024, 0.072, 0.066]), 0.008), xcut(0.078, -1)),
    horn([v3.add(kn, [0, 0.0, 0.095]), v3.add(kn, [0, 0.02, 0.125]), v3.add(kn, [0, 0.045, 0.142])], 0.015)) });
  // greave: closed shell with a calf swell at the back and a narrow ankle, keeled shin ridge, trim at both ends, hinge rivets on the outer side
  const grvR = (y) => 0.058 + (y - 0.15) / 0.43 * 0.02;
  const grvB = U(0.045, cone([0.099, 0.58, 0.005], [0.099, 0.15, 0.01], 0.078, 0.056), ellipsoid([0.099, 0.44, -0.028], [0.068, 0.13, 0.07]));
  L({ name: 'greave', mat: 'plate', bone: 'leftLowerLeg', rigid: true, k: 0.006, sdf: U(0.006, I(0.004, shell(grvB, 0.0095), slab(0.15, 0.58)),
    I(0.003, cone([0.099, 0.57, 0.084], [0.099, 0.17, 0.068], 0.0105, 0.0085), zcut(0.06, -1))) });
  L({ name: 'greaveTrim', mat: 'trim', bone: 'leftLowerLeg', rigid: true, k: 0.003, sdf: U(0, I(0.003, shell(grow(grvB, 0.002), 0.011), slab(0.55, 0.568)), I(0.003, shell(grow(grvB, 0.002), 0.011), slab(0.15, 0.166))) });
  // rolled plate beads just inside each trim band: the simplifier keeps vertices there, so trim colour cannot smear down the long smooth plate faces
  L({ name: 'greaveBead', mat: 'plate', bone: 'leftLowerLeg', rigid: true, k: 0.003, sdf: U(0, ...[0.527, 0.185].map((y) => I(0.002, shell(grow(grvB, 0.0095), 0.0035), slab(y - 0.006, y + 0.006)))) });
  L({ name: 'cuisseBead', mat: 'plate', bone: 'leftUpperLeg', rigid: true, k: 0.003, sdf: I(0.002, shell(grow(cuisB, 0.0095), 0.0035), zcut(-0.035, -1), slab(0.742, 0.754)) });
  L({ name: 'greaveRiv', mat: 'rivet', bone: 'leftLowerLeg', rigid: true, k: 0, sdf: U(0, ...[0.52, 0.42, 0.32, 0.22].map((y) => sphere([0.099 + grvR(y) + 0.014, y, 0.0], 0.0075))) });
  const foot = U(0.03, ellipsoid([an[0], 0.075, 0.02], [0.063, 0.075, 0.105]), cone([an[0], 0.06, 0.05], [an[0], 0.04, toe[2] + 0.06], 0.058, 0.026));
  const footFn = (x, y, z) => { const t = Math.max(0, Math.min(1, (z - 0.08) / 0.06)); return [['leftFoot', 1 - t], ['leftToes', t]]; };
  L({ name: 'sabaton', mat: 'plate', tau: 0.02, k: 0.008, sdf: I(0.004, foot, plane([0, 0.0, 0], [0, -1, 0])), boneFn: footFn });
  L({ name: 'sabatonLames', mat: 'plate', tau: 0.02, k: 0.003, sdf: U(0, ...[0, 1, 2].map((i) => I(0.003, shell(grow(foot, 0.006 + i * 0.002), 0.004), I(0, plane([0, 0, 0.06 + i * 0.035], [0, 0, 1]), plane([0, 0, 0.035 + i * 0.035], [0, 0, -1])), plane([0, 0.035, 0], [0, -1, 0])))), boneFn: footFn });
  L({ name: 'sole', mat: 'leather', tau: 0.02, k: 0.006, sdf: I(0.004, grow(foot, 0.006), plane([0, 0.022, 0], [0, 1, 0]), plane([0, 0.0, 0], [0, -1, 0])), boneFn: footFn });

  // ------------------------------------------------------------ the great helm: flat-sided skull, beaked visor with a keel, T-slit, fin crest, swept horns
  const skull = I(0.03, ellipsoid([0, 1.935, -0.012], [0.128, 0.145, 0.152]), box([0, 1.93, 0], [0.114, 0.2, 0.2]));
  const prow = I(0.008, ellipsoid([0, 1.885, 0.035], [0.118, 0.12, 0.165]), symX(plane([0, 0, 0.205], [0.5, 0, 0.866])), slab(1.775, 2.0), box([0, 1.9, 0], [0.116, 0.2, 0.3]));
  const slitH = box([0, 1.905, 0.17], [0.062, 0.0065, 0.1], null, 0.002), slitV = box([0, 1.872, 0.18], [0.006, 0.026, 0.1], null, 0.002);
  const breaths = U(0, ...[-1, 1].map((s) => U(0, ...[0, 1, 2].map((i) => box([s * (0.045 + i * 0.016), 1.84 - i * 0.004, 0.17], [0.0045, 0.018, 0.08], rot.y(s * 0.5), 0.003)))));
  const helm = Sub(0.004, U(0.02, skull, prow), slitH, slitV, breaths, cone([0, 1.6, 0.0], [0, 1.8, 0.0], 0.07, 0.068), plane([0, 1.785, 0], [0, 1, -0.3]));
  C({ name: 'helm', mat: 'plate', bone: 'Head', rigid: true, k: 0.01, sdf: helm });
  C({ name: 'brow', mat: 'trim', bone: 'Head', rigid: true, k: 0.006, sdf: U(0.008, cone([0, 1.928, 0.19], [0.118, 1.945, 0.075], 0.011, 0.009), cone([0, 1.928, 0.19], [-0.118, 1.945, 0.075], 0.011, 0.009)) });
  C({ name: 'crest', mat: 'plate', bone: 'Head', rigid: true, k: 0.008, sdf: I(0.003, ellipsoid([0, 1.935, -0.02], [0.04, 0.163, 0.17]), box([0, 2.0, -0.02], [0.0085, 0.12, 0.2], null, 0.003), plane([0, 2.0, 0], [0, -1, 0.2])) });
  C({ name: 'bevor', mat: 'plate', bone: 'Head', rigid: true, k: 0.004, sdf: U(0.004, ...[0, 1].map((i) => I(0.004, shell(ellipsoid([0, 1.8 - i * 0.03, 0.02], [0.118 - i * 0.008, 0.08, 0.14 - i * 0.008]), 0.008), slab(1.77 - i * 0.032, 1.805 - i * 0.032), zcut(-0.03, -1)))) });
  C({ name: 'neckGuard', mat: 'plate', bone: 'Head', rigid: true, k: 0.004, sdf: U(0.004, ...[0, 1].map((i) => I(0.004, shell(ellipsoid([0, 1.86 - i * 0.04, -0.02], [0.13 + i * 0.008, 0.11, 0.155 + i * 0.008]), 0.008), zcut(-0.02, 1), slab(1.78 - i * 0.04, 1.84 - i * 0.04)))) });
  const hornPts = [[0.11, 1.97, 0.02], [0.165, 2.0, -0.03], [0.215, 2.06, -0.095], [0.235, 2.14, -0.17], [0.215, 2.2, -0.24]];
  C({ name: 'horns', mat: 'horn', bone: 'Head', rigid: true, k: 0.014, sdf: symX(disp(horn(hornPts, 0.037, 0.004), (x, y, z) => 0.0028 * Math.sin(Math.hypot(x - 0.11, y - 1.97, z - 0.02) * 115), 0.003)) });
  C({ name: 'helmRivets', mat: 'rivet', bone: 'Head', rigid: true, k: 0, sdf: symX(U(0, sphere([0.115, 1.925, 0.05], 0.0085), sphere([0.115, 1.89, -0.04], 0.0085), sphere([0.11, 1.97, -0.06], 0.0085))) });
  // helm detail: horn-root bosses (bronze rosette in a dark plate ring, bronze collar, rivets), a bronze frame round the burning slit,
  // a rolled lower rim with a bead above it, and the brow band carried round the back of the skull
  const helmS = U(0.02, skull, prow), hb = hornPts[0], hd = v3.norm(v3.sub(hornPts[1], hornPts[0]));
  const sideAt = (s, y, z) => { let x = 0.3; while (x > 0 && s.d(x, y, z) > 0) x -= 0.0005; return [x, y, z]; }; // march in from +x onto the surface
  C({ name: 'hornBoss', mat: 'trim', bone: 'Head', rigid: true, k: 0.004, sdf: symX(I(0.003, skin(skull, 0.007, 0.004), sphere(hb, 0.066))) });
  C({ name: 'hornBossRim', mat: 'plate', bone: 'Head', rigid: true, k: 0.003, sdf: symX(I(0.002, skin(skull, 0.0095, 0.004), shell(sphere(hb, 0.066), 0.0055))) });
  C({ name: 'hornBossBead', mat: 'plate', bone: 'Head', rigid: true, k: 0.002, sdf: symX(I(0.002, skin(skull, 0.0065, 0.004), shell(sphere(hb, 0.081), 0.003))) });
  C({ name: 'hornCollar', mat: 'trim', bone: 'Head', rigid: true, k: 0.004, sdf: symX(Sub(0.003, U(0.004, cone(v3.add(hb, v3.mul(hd, -0.01)), v3.add(hb, v3.mul(hd, 0.026)), 0.045, 0.042),
    cone(v3.add(hb, v3.mul(hd, 0.03)), v3.add(hb, v3.mul(hd, 0.04)), 0.041, 0.039)), grow(skull, -0.004))) });
  C({ name: 'hornBossRiv', mat: 'rivet', bone: 'Head', rigid: true, k: 0, sdf: symX(U(0, ...[0.6, 2.1, 3.7, 5.2].map((a) => sphere(v3.add(sideAt(skull, hb[1] + Math.sin(a) * 0.055, hb[2] + Math.cos(a) * 0.055), [0.006, 0, 0]), 0.0068)))) });
  const slits = U(0, slitH, slitV);
  C({ name: 'slitFrame', mat: 'trim', bone: 'Head', rigid: true, k: 0.002, sdf: Sub(0.002, I(0.002, skin(helmS, 0.0055, 0.004), grow(slits, 0.012)), grow(slits, 0.0025)) });
  C({ name: 'slitBead', mat: 'plate', bone: 'Head', rigid: true, k: 0.002, sdf: Sub(0.002, I(0.002, skin(helmS, 0.0045, 0.004), shell(grow(slits, 0.021), 0.003)), breaths) });
  const rimLo = plane([0, 1.785, 0], [0, -1, 0.3]), rimN = [0, 1, -0.3];
  C({ name: 'helmRim', mat: 'trim', bone: 'Head', rigid: true, k: 0.003, sdf: Sub(0.002, I(0.003, skin(helmS, 0.006, 0.004), rimLo, plane([0, 1.803, 0], rimN), zcut(0.06, 1)), breaths, grow(cone([0, 1.6, 0.0], [0, 1.8, 0.0], 0.07, 0.068), 0.002)) });
  C({ name: 'helmRimBead', mat: 'plate', bone: 'Head', rigid: true, k: 0.002, sdf: Sub(0.002, I(0.002, shell(grow(helmS, 0.0055), 0.0032), plane([0, 1.809, 0], [0, -1, 0.3]), plane([0, 1.817, 0], rimN), zcut(0.05, 1)), breaths) });
  // cheek ridge: a low plate crease between the horn boss and the lower rim. Without vertices here the simplifier spanned the cheek
  // with a few long triangles from boss to rim and the bronze colour bled diagonally across it
  C({ name: 'cheekRidge', mat: 'plate', bone: 'Head', rigid: true, k: 0.003, sdf: Sub(0.002, I(0.003, skin(skull, 0.0045, 0.004), slab(1.852, 1.86), zcut(0.07, 1)), breaths) });
  // rim stop: a short vertical plate ridge just in front of where the lower rim band ends on each cheek (the band's end vertices bled forward)
  C({ name: 'rimStop', mat: 'plate', bone: 'Head', rigid: true, k: 0.002, sdf: Sub(0.002, I(0.002, skin(helmS, 0.005, 0.004), box([0, 1.82, 0.074], [0.4, 0.045, 0.0035], null, 0.002), symX(xcut(0.05, -1))), breaths) });
  C({ name: 'cheekRidge2', mat: 'plate', bone: 'Head', rigid: true, k: 0.003, sdf: I(0.003, skin(skull, 0.0035, 0.004), slab(1.884, 1.889), zcut(0.05, 1), symX(xcut(0.07, -1))) });
  C({ name: 'browBand', mat: 'trim', bone: 'Head', rigid: true, k: 0.003, sdf: I(0.003, skin(skull, 0.0065, 0.004), slab(1.931, 1.947), zcut(0.07, 1)) });
  C({ name: 'browBandRiv', mat: 'rivet', bone: 'Head', rigid: true, k: 0, sdf: U(0, ...[2.15, 2.6, 3.0, 3.28, -2.15, -2.6, -3.0].map((a) => sphere(surfAt(skull, 1.939, a, 0.0065, -0.012), 0.0062))) });

  // ------------------------------------------------------------ tattered cape (folds shaped before the shell so the cloth never tears into strips)
  const y0 = 1.63, y1 = 0.5;
  const folds = (x, y, z) => { const t = Math.max(0, Math.min(1, (y0 - y) / (y0 - y1))), a = Math.atan2(x, -z); return t * (0.016 * Math.sin(a * 9 + 1.2 * fbm(x * 3, y * 2, 0, 2)) + 0.008 * fbm(x * 9, y * 4, z * 9, 2)); };
  const hemCut = { d: (x, y, z) => (y1 + 0.03 + 0.07 * Math.max(0, fbm(x * 9, 0.3, z * 9, 3)) + 0.045 * Math.max(0, noise(x * 26, 1.7, z * 26))) - y, bb: [-1, y1, -1, 1, 3, 1] };
  const capeS = disp(cone([0, y0, 0.03], [0, y1, 0.1], 0.232, 0.41), folds, 0.03), capeClip = [zcut(-0.13, 1), hemCut, slab(0, y0 + 0.02)];
  const capeD = I(0.004, shell(capeS, 0.0075), ...capeClip);
  const holes = U(0, ellipsoid([0.12, 0.66, -0.36], [0.03, 0.045, 0.1]), ellipsoid([-0.19, 0.76, -0.3], [0.022, 0.035, 0.1]));
  C({ name: 'cape', mat: 'cloth', k: 0.01, tau: 0.03, sdf: Sub(0.004, capeD, holes), boneFn: (x, y) => { const t = (y0 - y) / (y0 - y1);
    if (y > y0 - 0.08) return [['UpperChest', 1]]; return [['CapeA', Math.max(0, 1 - t * 2.2) + 1e-3], ['CapeB', Math.max(0, 1 - Math.abs(t - 0.5) * 2.2)], ['CapeC', Math.max(0, t * 2.2 - 1.2)]]; } });
  // embroidery stitched on the outer face only (a thin raised layer over the cloth): a double bronze band above the torn hem
  // and the Moon Swordsman's crescent and star between the shoulder blades; torn by the same holes, so it moves with the cloth
  const capeFn = P[P.length - 1].boneFn, outer = (sdf, h = 0.0145) => Sub(0.002, I(0.002, Sub(0, grow(capeS, h), grow(capeS, 0.005)), ...capeClip, sdf), holes);
  const zrod = (x, y, r) => cone([x, y, -0.75], [x, y, -0.05], r, r);
  const capeMoon = Sub(0.002, zrod(0, 1.2, 0.088), zrod(-0.034, 1.226, 0.075));
  const capeStar = U(0, ...[0, 1, 2, 3].map((i) => box([-0.024, 1.222, -0.4], [0.0055, 0.03, 0.35], rot.z(i * Math.PI / 4), 0.003)));
  C({ name: 'capeHem', mat: 'thread', k: 0.002, tau: 0.03, boneFn: capeFn, sdf: outer(U(0, slab(0.672, 0.704), slab(0.716, 0.728))) });
  C({ name: 'capeHemEdge', mat: 'cloth', k: 0.002, tau: 0.03, boneFn: capeFn, sdf: outer(U(0, slab(0.66, 0.666), slab(0.738, 0.744)), 0.0115) });
  C({ name: 'capeSigil', mat: 'thread', k: 0.002, tau: 0.03, boneFn: capeFn, sdf: outer(U(0, capeMoon, I(0, capeStar, sphere([-0.024, 1.222, -0.3], 0.034)))) });
  C({ name: 'capeSigilEdge', mat: 'cloth', k: 0.002, tau: 0.03, boneFn: capeFn, sdf: outer(shell(zrod(-0.01, 1.208, 0.112), 0.003), 0.0115) });

  // ------------------------------------------------------------ mirror the left side
  const swap = (n) => n.startsWith('left') ? 'right' + n.slice(4) : n.startsWith('right') ? 'left' + n.slice(5) : n;
  for (const p of P.slice()) if (p.side) P.push({ ...p, side: 0, name: p.name + 'R', sdf: mirrorX(p.sdf), bone: p.bone && swap(p.bone), boneFn: p.boneFn && ((x, y, z) => p.boneFn(-x, y, z).map(([b, w]) => [swap(b), w])) });

  return {
    name: 'hero', voxel: 0.005, tris: 21000, err: 0.0014, bones, parts: P,
    decals: [{ mat: 'glow', sdf: grow(U(0, slitH, slitV), 0.0012), onPart: ['helm'] }],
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
      thread: { col: [0.62, 0.45, 0.17], col2: [0.4, 0.28, 0.1], freq2: 40, var: 0.18, freq: 140, gloss: 0.4, metal: 0.45, dirt: 0.45, tint: 0 },
    },
  };
}
