// Snake Priestess ("Yılan Rahibe"), the boss of the drowned swamp temple. Our own design; only the *structure* comes from the
// submitted rig `tools/rigs/rig_dark_sun_gwyndolin.json`: a robed caster whose lower body is a serpent chain and whose hips
// carry serpents with their own heads/jaws (that rig: 6 snake chains of 12–18 links, each ending in Head + Jaw, plus a
// rod bone). Here: a tall woman's torso in a scale bodice and a flaring cobra hood, a serpent-scale mask with green eye
// slits, bell sleeves, a serpent staff in the right hand; below the waist one thick serpent body that bends down to the
// ground and trails 2.8 m behind her; two vipers grow from her hips and strike on their own.
// One mesh on 17 bones (16 = the staff, pivoting at the right-hand grip PRIESTESS_RIG.GRIP, so the hands can grip it). Bind pose = rotations zero; PRIESTESS_RIG must match PRS in src/49v-priestess.js
// (root = waist, H above the ground; +z forward, +x = her left).
import { v3, rot, sphere, cone, ellipsoid, box, plane, torus, horn, U, Sub, I, shell, disp, symX, fbm } from '../sdf.mjs';

export const PRIESTESS_RIG = {
  H: 1.25, CHEST: [0, 0.3, 0], HEAD: [0, 0.78, 0.03],
  SH: [[0.2, 0.6, 0], [-0.2, 0.6, 0]], EL: [[0.3, 0.32, 0.04], [-0.3, 0.32, 0.04]], WR: [[0.33, 0.06, 0.22], [-0.33, 0.06, 0.22]],
  T: [[0, -0.5, -0.08], [0, -1.0, -0.36], [0, -1.08, -0.96], [0, -1.1, -1.58], [0, -1.12, -2.18]], TIP: [0, -1.15, -2.8],
  SN: [[[0.19, -0.14, 0.05], [0.4, 0.1, 0.42]], [[-0.19, -0.14, 0.05], [-0.4, 0.1, 0.42]]],
  GRIP: [-0.33, 0.04, 0.28],
};
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function priestess() {
  const { HEAD, CHEST, SH, EL, WR, T, TIP, SN } = PRIESTESS_RIG;
  const bones = ['root', 'chest', 'head', 'uarmL', 'farmL', 'uarmR', 'farmR', 't1', 't2', 't3', 't4', 't5', 'snL1', 'snL2', 'snR1', 'snR2', 'staff'];
  const P = [], add = (p) => { P.push(p); return p; }, Hd = (p) => v3.add(HEAD, p);
  const GROUND = -PRIESTESS_RIG.H;
  // ---------------------------------------------------------------- serpent body: a polyline from the waist to the tail tip
  const Q = [[0, 0.02, 0], ...T, TIP], QB = ['root', 't1', 't2', 't3', 't4', 't5'];
  const QR = [0.17, 0.21, 0.24, 0.2, 0.15, 0.09, 0.035];
  // closest point on the chain -> (segment, t); the weights blend the two bones round each joint (±0.13 m)
  const onChain = (p) => { let best = 1e9, bi = 0, bt = 0; for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], ab = v3.sub(Q[i + 1], a), L2 = v3.dot(ab, ab); const t = Math.max(0, Math.min(1, v3.dot(v3.sub(p, a), ab) / L2)); const d = v3.len(v3.sub(p, v3.add(a, v3.mul(ab, t)))); if (d < best) { best = d; bi = i; bt = t; } } return [bi, bt]; };
  const tailW = (x, y, z) => { const [i, t] = onChain([x, y, z]), L = v3.len(v3.sub(Q[i + 1], Q[i])), s = t * L, out = [];
    const prev = i > 0 ? sst(0.13, -0.13, s) * 0.5 : 0, next = i < QB.length - 1 ? sst(L - 0.13, L + 0.13, s) * 0.5 : 0;
    if (prev > 0.001) out.push([QB[i - 1], prev]); if (next > 0.001) out.push([QB[i + 1], next]); out.push([QB[i], 1 - prev - next]); return out; };
  // laterally flattened links along the chain, belly cut flat on the ground
  const links = []; for (let i = 0; i < Q.length - 1; i++) for (let k = 0; k < 4; k++) { const t = k / 4, c = v3.lerp(Q[i], Q[i + 1], t), r = QR[i] + (QR[i + 1] - QR[i]) * t; links.push(sphere(c, r)); }
  links.push(sphere(TIP, QR[6]));
  const scaleD = (a, amp = 0.005) => disp(a, (x, y, z) => amp * (Math.abs(Math.sin(x * 48 + z * 20)) * Math.abs(Math.sin(z * 44 - y * 18)) - 0.3) + amp * 0.6 * fbm(x * 28, y * 28, z * 28, 2), amp * 1.4);
  const serp = I(0.03, U(0.12, ...links), plane([0, GROUND + 0.04, 0], [0, -1, 0]));
  add({ name: 'serpent', mat: 'scale', boneFn: tailW, k: 0.05, tau: 0.08, sdf: scaleD(serp) });
  // pale belly plates along the underside of the ground-lying part, a ridge of dark dorsal scutes on top
  const plates = [], ridge = [];
  for (let k = 0; k < 26; k++) { const t = k / 25, i = Math.min(5, Math.floor(t * 6)), u = t * 6 - i, c = v3.lerp(Q[i], Q[i + 1], u), r = QR[i] + (QR[i + 1] - QR[i]) * u;
    if (c[1] < -1.02) plates.push(box([c[0], GROUND + 0.05, c[2]], [r * 0.72, 0.025, 0.05]));
    ridge.push(cone(v3.add(c, [0, r * 0.82, i < 2 ? -r * 0.3 : 0]), v3.add(c, [0, r * 0.82 + 0.06 * (1 - t), (i < 2 ? -r * 0.3 : 0) - 0.06]), 0.028 * (1 - t * 0.6), 0.004)); }
  add({ name: 'belly', mat: 'belly', boneFn: tailW, k: 0.01, sdf: U(0.01, ...plates) });
  add({ name: 'ridge', mat: 'scute', boneFn: tailW, k: 0.008, sdf: U(0.004, ...ridge) });
  // ---------------------------------------------------------------- torso: slim waist, scale bodice, gold collar
  const upW = (x, y) => (y > 0.24 ? [['chest', 1]] : y > 0.02 ? [['chest', (y - 0.02) / 0.22], ['root', 1 - (y - 0.02) / 0.22]] : [['root', 1]]);
  const torso = U(0.07, ellipsoid([0, 0.08, 0], [0.15, 0.17, 0.11]), ellipsoid([0, 0.34, 0], [0.17, 0.16, 0.12]), symX(sphere([0.075, 0.4, 0.08], 0.075)), ellipsoid([0, 0.55, -0.01], [0.2, 0.07, 0.1]));
  add({ name: 'bodice', mat: 'scale2', boneFn: upW, k: 0.03, tau: 0.04, sdf: scaleD(torso, 0.003) });
  add({ name: 'neck', mat: 'skin', boneFn: (x, y) => (y > 0.7 ? [['head', 1]] : [['chest', 1]]), k: 0.02, sdf: cone([0, 0.56, 0], Hd([0, -0.06, -0.01]), 0.06, 0.05) });
  add({ name: 'collar', mat: 'gold', bone: 'chest', k: 0.008, sdf: Sub(0.006, torus([0, 0.6, 0], 0.13, 0.022, rot.x(0.12)), box([0, 0.6, 0.2], [0.05, 0.05, 0.08])) });
  add({ name: 'belt', mat: 'gold', bone: 'root', k: 0.01, sdf: torus([0, 0.0, 0], 0.16, 0.025, rot.z(0.05)) });
  // a robe apron front and back over the waist (two long torn panels), sash ends
  const folds = (amp) => (x, y, z) => amp * Math.sin(x * 40 + y * 3) + amp * 0.5 * fbm(x * 9, y * 5, z * 9, 2);
  const apron = (zs) => Sub(0.01, disp(box([0, -0.32, zs * 0.14], [0.17, 0.32, 0.02], rot.x(zs * 0.18)), folds(0.008), 0.014), ...[-0.1, 0, 0.1].map((x, k) => box([x, -0.66 + 0.04 * k, zs * 0.21], [0.02, 0.06, 0.06], rot.z(0.3 * (k - 1)))));
  add({ name: 'apronF', mat: 'robe', boneFn: (x, y, z) => (y > -0.1 ? [['root', 1]] : [['root', 0.4], ['t1', 0.6]]), k: 0.02, sdf: apron(1) });
  add({ name: 'apronB', mat: 'robe', boneFn: (x, y, z) => (y > -0.1 ? [['root', 1]] : [['root', 0.4], ['t1', 0.6]]), k: 0.02, sdf: apron(-1) });
  // ---------------------------------------------------------------- head: serpent-scale mask, green eye slits, cobra hood behind
  add({ name: 'skull', mat: 'skin', bone: 'head', k: 0.02, sdf: ellipsoid(Hd([0, 0.02, -0.01]), [0.085, 0.11, 0.1]) });
  const mask = Sub(0.006, I(0.01, ellipsoid(Hd([0, 0.0, 0.03]), [0.093, 0.12, 0.1]), plane(Hd([0, 0, 0.0]), [0, 0, -1])), symX(ellipsoid(Hd([0.036, 0.02, 0.12]), [0.024, 0.008, 0.03], rot.z(-0.3))));
  const brow = U(0.01, symX(cone(Hd([0.012, 0.045, 0.1]), Hd([0.07, 0.04, 0.07]), 0.014, 0.008)), cone(Hd([0, 0.04, 0.105]), Hd([0, -0.03, 0.115]), 0.011, 0.014));
  add({ name: 'mask', mat: 'mask', bone: 'head', k: 0.006, sdf: disp(U(0.012, mask, brow), (x, y, z) => 0.0025 * Math.abs(Math.sin(x * 90)) * Math.abs(Math.sin(y * 80)), 0.003) });
  add({ name: 'eyes', mat: 'eye', bone: 'head', rigid: true, k: 0.002, sdf: symX(ellipsoid(Hd([0.036, 0.02, 0.105]), [0.02, 0.006, 0.012], rot.z(-0.3))) });
  add({ name: 'fangs', mat: 'mask', bone: 'head', rigid: true, k: 0.002, sdf: symX(horn([Hd([0.022, -0.07, 0.1]), Hd([0.02, -0.1, 0.105]), Hd([0.016, -0.125, 0.1])], 0.008, 0.002)) });
  // the hood: a thin flared shell from the shoulders up behind the head, painted eye-spots, ribbed
  const hoodS = I(0.02, shell(ellipsoid(Hd([0, -0.04, -0.05]), [0.26, 0.3, 0.11]), 0.014), plane(Hd([0, 0, -0.04]), [0, 0, 1]), plane(Hd([0, -0.3, 0]), [0, -1, 0]));
  add({ name: 'hood', mat: 'scale', boneFn: (x, y) => (y > 0.68 ? [['head', 0.75], ['chest', 0.25]] : [['chest', 1]]), k: 0.012, sdf: disp(hoodS, (x, y, z) => 0.004 * Math.sin(Math.atan2(x, y - HEAD[1] + 0.2) * 14), 0.005) });
  add({ name: 'hoodSpots', mat: 'gold', bone: 'head', k: 0.004, sdf: I(0.002, symX(ellipsoid(Hd([0.12, 0.02, -0.09]), [0.04, 0.05, 0.05])), shell(ellipsoid(Hd([0, -0.04, -0.05]), [0.26, 0.3, 0.11]), 0.017)) });
  add({ name: 'crown', mat: 'gold', bone: 'head', k: 0.006, sdf: U(0.006, torus(Hd([0, 0.06, 0.0]), 0.098, 0.012, rot.x(-0.25)), horn([Hd([0, 0.1, 0.09]), Hd([0, 0.16, 0.1]), Hd([0, 0.21, 0.08])], 0.02, 0.003)) });
  add({ name: 'gem', mat: 'gem', bone: 'head', rigid: true, k: 0.002, sdf: sphere(Hd([0, 0.085, 0.105]), 0.017) });
  // ---------------------------------------------------------------- arms: bell sleeves over slim forearms, clawed hands
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, sh = SH[i], el = EL[i], wr = WR[i], ua = i ? 'uarmR' : 'uarmL', fa = i ? 'farmR' : 'farmL';
    add({ name: 'pauldron' + i, mat: 'gold', boneFn: () => [[ua, 0.6], ['chest', 0.4]], k: 0.01, sdf: I(0.01, shell(ellipsoid(v3.add(sh, [s * 0.02, 0.01, 0]), [0.085, 0.07, 0.085]), 0.012), plane(v3.add(sh, [0, -0.02, 0]), [0, -1, 0])) });
    add({ name: 'uarm' + i, mat: 'robe', bone: ua, k: 0.02, sdf: disp(cone(sh, el, 0.055, 0.05), folds(0.004), 0.006) });
    const bell = Sub(0.01, shell(cone(v3.lerp(el, wr, -0.05), v3.lerp(el, wr, 0.75), 0.06, 0.12), 0.01), cone(v3.lerp(el, wr, 0.82), v3.lerp(el, wr, 1.4), 0.2, 0.2));
    add({ name: 'sleeve' + i, mat: 'robe', bone: fa, k: 0.015, sdf: disp(bell, folds(0.005), 0.008) });
    add({ name: 'farm' + i, mat: 'skin', bone: fa, k: 0.01, sdf: cone(v3.lerp(el, wr, 0.3), wr, 0.034, 0.026) });
    add({ name: 'cuff' + i, mat: 'gold', bone: fa, k: 0.005, sdf: torus(v3.lerp(el, wr, 0.78), 0.033, 0.009, rot.mul(rot.y(Math.atan2(wr[0] - el[0], wr[2] - el[2])), rot.x(Math.PI / 2 - 0.5))) });
    const dir = v3.norm(v3.sub(wr, el)), side = v3.norm(v3.cross(dir, [0, 1, 0])), down = v3.norm(v3.cross(side, dir)), palm = v3.add(wr, v3.mul(dir, 0.045));
    add({ name: 'palm' + i, mat: 'skin', bone: fa, k: 0.01, sdf: ellipsoid(palm, [0.035, 0.02, 0.05]) });
    const fingers = [-1.5, -0.5, 0.5, 1.5].map((k) => { const b = v3.add(palm, v3.add(v3.mul(side, k * 0.017), v3.mul(dir, 0.035))), m = v3.add(b, v3.add(v3.mul(dir, 0.05), v3.mul(down, 0.025))); return horn([b, m, v3.add(m, v3.add(v3.mul(dir, 0.02), v3.mul(down, 0.04)))], 0.011, 0.002); });
    add({ name: 'fingers' + i, mat: 'claw', bone: fa, rigid: true, k: 0.003, sdf: U(0.004, ...fingers) });
  });
  // ---------------------------------------------------------------- serpent staff in the right hand: shaft, coiled serpent crook, gem
  const g = PRIESTESS_RIG.GRIP, top = v3.add(g, [0.02, 0.95, 0.05]), bot = v3.add(g, [-0.01, -1.35, -0.035]);
  add({ name: 'shaft', mat: 'wood', bone: 'staff', rigid: true, k: 0.004, sdf: disp(cone(bot, top, 0.018, 0.022), (x, y, z) => 0.003 * Math.sin(y * 60), 0.004) });
  const coil = []; for (let k = 0; k < 22; k++) { const a = k * 0.62, y = 0.38 + k * 0.026; coil.push(sphere(v3.add(g, [0.02 * (y / 0.95) + Math.cos(a) * 0.03, y, 0.05 * (y / 0.95) + Math.sin(a) * 0.03]), 0.013)); }
  add({ name: 'coil', mat: 'gold', bone: 'staff', rigid: true, k: 0.003, sdf: U(0.012, ...coil) });
  const crook = horn([top, v3.add(top, [0, 0.1, 0.02]), v3.add(top, [0, 0.16, 0.1]), v3.add(top, [0, 0.12, 0.18]), v3.add(top, [0, 0.05, 0.2])], 0.028, 0.008);
  add({ name: 'crook', mat: 'gold', bone: 'staff', rigid: true, k: 0.004, sdf: crook });
  add({ name: 'staffGem', mat: 'gem', bone: 'staff', rigid: true, k: 0.002, sdf: sphere(v3.add(top, [0, 0.08, 0.1]), 0.032) });
  // ---------------------------------------------------------------- hip vipers: neck from the hip, wedge head with eyes and fangs
  SN.forEach(([a, h], i) => {
    const s = i ? -1 : 1, b1 = i ? 'snR1' : 'snL1', b2 = i ? 'snR2' : 'snL2';
    const mid = v3.add(v3.lerp(a, h, 0.5), [s * 0.06, -0.08, -0.04]);
    const neck = U(0.04, ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => { const p = t < 0.5 ? v3.lerp(a, mid, t * 2) : v3.lerp(mid, h, t * 2 - 1); return sphere(p, 0.07 - 0.03 * t); }));
    add({ name: 'viper' + i, mat: 'scale', boneFn: (x, y, z) => { const t = sst(0.1, 0.45, v3.dot(v3.sub([x, y, z], a), v3.norm(v3.sub(h, a))) / v3.len(v3.sub(h, a))); return [[b1, 1 - t * 0.4], [b2, t * 0.4]].concat(y < -0.1 && Math.abs(x) < 0.2 ? [['root', 0.3]] : []); }, k: 0.03, tau: 0.04, sdf: scaleD(neck, 0.003) });
    const fw = v3.norm(v3.sub(h, mid)), up = [0, 1, 0], sd = v3.norm(v3.cross(up, fw)), H2 = (f, u, l) => v3.add(h, v3.add(v3.mul(fw, f), v3.add(v3.mul(up, u), v3.mul(sd, l))));
    const head = U(0.03, ellipsoid(H2(0.02, 0.0, 0), [0.09, 0.055, 0.1]), cone(H2(0.02, 0, 0), H2(0.16, -0.01, 0), 0.065, 0.03));
    add({ name: 'vhead' + i, mat: 'scale', bone: b2, rigid: true, k: 0.01, sdf: scaleD(I(0.01, head, plane(H2(0, -0.03, 0), [0, -1, 0])), 0.002) });
    add({ name: 'vjaw' + i, mat: 'belly', bone: b2, rigid: true, k: 0.006, sdf: I(0.006, cone(H2(0.0, -0.035, 0), H2(0.12, -0.04, 0), 0.04, 0.018), plane(H2(0, -0.03, 0), [0, 1, 0])) });
    add({ name: 'veyes' + i, mat: 'eye', bone: b2, rigid: true, k: 0.002, sdf: U(0, sphere(H2(0.06, 0.03, 0.035), 0.011), sphere(H2(0.06, 0.03, -0.035), 0.011)) });
    add({ name: 'vfangs' + i, mat: 'mask', bone: b2, rigid: true, k: 0.002, sdf: U(0, horn([H2(0.1, -0.025, 0.015), H2(0.11, -0.06, 0.016)], 0.006, 0.001), horn([H2(0.1, -0.025, -0.015), H2(0.11, -0.06, -0.016)], 0.006, 0.001)) });
  });
  const lowN = (x, y, z) => 0.05 * fbm(x * 5, y * 5, z * 5, 2);
  return {
    name: 'priestess', voxel: 0.008, tris: 16000, err: 0.003, bones, parts: P,
    decals: [{ mat: 'mud', sdf: disp(box([0, GROUND + 0.08, -1.3], [0.6, 0.12, 1.8]), lowN, 0.06), on: ['scale', 'belly'] }],
    mats: {
      scale: { col: [0.13, 0.25, 0.16], col2: [0.05, 0.12, 0.08], freq2: 9, var: 0.35, freq: 70, gloss: 0.45, dirt: 0.6 },
      scale2: { col: [0.1, 0.2, 0.15], col2: [0.04, 0.09, 0.07], freq2: 12, var: 0.3, freq: 80, gloss: 0.55, metal: 0.2, dirt: 0.5 },
      belly: { col: [0.62, 0.58, 0.38], col2: [0.45, 0.4, 0.26], freq2: 10, var: 0.2, freq: 50, gloss: 0.3, dirt: 0.8 },
      scute: { col: [0.05, 0.09, 0.07], gloss: 0.5, dirt: 0.4 },
      robe: { col: [0.17, 0.1, 0.2], col2: [0.09, 0.05, 0.11], freq2: 8, var: 0.3, freq: 50, gloss: 0.12, dirt: 0.7 },
      skin: { col: [0.55, 0.6, 0.52], col2: [0.42, 0.47, 0.4], freq2: 10, var: 0.15, freq: 40, gloss: 0.25 },
      mask: { col: [0.82, 0.8, 0.7], col2: [0.62, 0.6, 0.5], freq2: 14, var: 0.2, freq: 60, gloss: 0.35, dirt: 0.8 },
      gold: { col: [0.85, 0.66, 0.3], gloss: 0.75, metal: 0.9, dirt: 0.6 },
      wood: { col: [0.24, 0.17, 0.11], col2: [0.15, 0.1, 0.06], freq2: 30, var: 0.3, freq: 40, gloss: 0.2, dirt: 0.6 },
      claw: { col: [0.12, 0.14, 0.12], gloss: 0.6 },
      mud: { col: [0.16, 0.15, 0.1], col2: [0.1, 0.1, 0.07], freq2: 9, var: 0.3, freq: 50, gloss: 0.15, dirt: 0.8 },
      eye: { col: [0.5, 1.4, 0.45], gloss: 0.95, em: 1.0 },
      gem: { col: [0.35, 1.3, 0.5], gloss: 0.95, em: 0.9 },
    },
  };
}
