// Tilki GLB'sini (assets/models/fox.glb, Khronos örnek "Fox": model PixelMannen CC0, rig+animasyon @tomkranis CC-BY 4.0)
// oyunun CPU-deri biçimine çevirir -> data/fox.js (const FOX={...}). Bağımlılık yok: GLB'yi kendisi ayrıştırır.
// Kullanım: node tools/fox/export.mjs [../assets/models/fox.glb]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const src = process.argv[2] || path.resolve(root, '../assets/models/fox.glb');
const buf = fs.readFileSync(src), jl = buf.readUInt32LE(12), J = JSON.parse(buf.slice(20, 20 + jl).toString());
const binOff = 20 + jl + 8, BIN = buf.slice(binOff, binOff + buf.readUInt32LE(20 + jl));
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, CT = { 5126: [Float32Array, 4], 5123: [Uint16Array, 2], 5121: [Uint8Array, 1] };
function acc(i) { const a = J.accessors[i], bv = J.bufferViews[a.bufferView], [T, sz] = CT[a.componentType], nc = NC[a.type], stride = bv.byteStride || sz * nc;
  const out = new T(a.count * nc), o = (bv.byteOffset || 0) + (a.byteOffset || 0), dv = new DataView(BIN.buffer, BIN.byteOffset);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < nc; c++) { const p = o + k * stride + c * sz; out[k * nc + c] = sz === 4 ? dv.getFloat32(p, true) : sz === 2 ? dv.getUint16(p, true) : dv.getUint8(p); }
  if (a.normalized && a.componentType !== 5126) { const f = new Float32Array(out.length), m = a.componentType === 5121 ? 255 : 65535; for (let k = 0; k < out.length; k++) f[k] = out[k] / m; return f; }
  return out; }
const skin = J.skins[0], joints = skin.joints, jIdx = new Map(joints.map((n, i) => [n, i])), parentOf = new Map();
J.nodes.forEach((n, i) => (n.children || []).forEach(c => parentOf.set(c, i)));
const par = joints.map(n => jIdx.has(parentOf.get(n)) ? jIdx.get(parentOf.get(n)) : -1);
for (let i = 0; i < par.length; i++) if (par[i] >= i) throw new Error('joint order: parent after child');
// rest local TRS
const rest = joints.map(n => { const d = J.nodes[n]; return { t: d.translation || [0, 0, 0], r: d.rotation || [0, 0, 0, 1], s: d.scale || [1, 1, 1] }; });
for (let i = 0; i < par.length; i++) if (par[i] < 0) { let p = parentOf.get(joints[i]); while (p !== undefined) { const d = J.nodes[p]; if (d.translation || d.rotation || d.scale || d.matrix) throw new Error('non-identity skeleton parent'); p = parentOf.get(p); } }
const ibm = acc(skin.inverseBindMatrices);
// mesh (non-indexed, no normals): weld by position for smooth normals
const prim = J.meshes[0].primitives[0], Pp = acc(prim.attributes.POSITION), Uv = acc(prim.attributes.TEXCOORD_0), Jn = acc(prim.attributes.JOINTS_0), Wt = acc(prim.attributes.WEIGHTS_0);
const nv = Pp.length / 3, I = prim.indices !== undefined ? acc(prim.indices) : Uint16Array.from({ length: nv }, (_, i) => i);
const key = i => [0, 1, 2].map(k => Math.round(Pp[i * 3 + k] * 100)).join(','), grp = new Map(), gid = new Int32Array(nv);
for (let i = 0; i < nv; i++) { const k = key(i); if (!grp.has(k)) grp.set(k, grp.size); gid[i] = grp.get(k); }
const acN = new Float64Array(grp.size * 3);
for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2], v = k => [Pp[k * 3], Pp[k * 3 + 1], Pp[k * 3 + 2]], A = v(a), B = v(b), C = v(c);
  const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  for (const k of [a, b, c]) for (let q = 0; q < 3; q++) acN[gid[k] * 3 + q] += n[q]; }
const N8 = new Int8Array(nv * 4), J8 = new Uint8Array(nv * 4), W8 = new Uint8Array(nv * 4);
for (let i = 0; i < nv; i++) { const g = gid[i], l = Math.hypot(acN[g * 3], acN[g * 3 + 1], acN[g * 3 + 2]) || 1; for (let q = 0; q < 3; q++) N8[i * 4 + q] = Math.round(acN[g * 3 + q] / l * 127);
  const w = [0, 1, 2, 3].map(k => Wt[i * 4 + k]), s = w.reduce((a, b) => a + b, 0) || 1, qq = w.map(x => Math.round(x / s * 255)); qq[0] += 255 - qq.reduce((a, b) => a + b, 0);
  for (let k = 0; k < 4; k++) { J8[i * 4 + k] = Jn[i * 4 + k]; W8[i * 4 + k] = qq[k]; } }
// clips: sample local rotations (all bones) + translations at FPS; glTF LINEAR (nlerp-slerp) / STEP
const FPS = 30, nb = joints.length;
const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; }
  if (d > .9995) { const r = a.map((x, k) => x + (b[k] * s - x) * t), l = Math.hypot(...r); return r.map(x => x / l); }
  const th = Math.acos(d), sn = Math.sin(th), wa = Math.sin((1 - t) * th) / sn, wb = Math.sin(t * th) / sn * s; return a.map((x, k) => x * wa + b[k] * wb); };
function sample(sm, t, nc) { const T = acc(sm.input), V = acc(sm.output), n = T.length, at = k => Array.from(V.slice(k * nc, k * nc + nc));
  if (t <= T[0]) return at(0); if (t >= T[n - 1]) return at(n - 1); let k = 0; while (T[k + 1] < t) k++;
  const u = (t - T[k]) / (T[k + 1] - T[k]); if (sm.interpolation === 'STEP') return at(k); const a = at(k), b = at(k + 1);
  return nc === 4 ? slerp(a, b, u) : a.map((x, q) => x + (b[q] - x) * u); }
const tB = new Array(nb).fill(0), clips = [];
for (const an of J.animations) { let t0 = 1e9, t1 = 0; for (const s of an.samplers) { const a = J.accessors[s.input]; t0 = Math.min(t0, a.min[0]); t1 = Math.max(t1, a.max[0]); }
  const len = t1 - t0, nf = Math.max(2, Math.round(len * FPS) + 1), fr = [];
  for (let f = 0; f < nf; f++) { const t = t0 + Math.min(len, f / FPS), row = rest.map(r => ({ t: r.t.slice(), r: r.r.slice() }));
    for (const ch of an.channels) { const i = jIdx.get(ch.target.node); if (i === undefined) continue; const sm = an.samplers[ch.sampler];
      if (ch.target.path === 'rotation') row[i].r = sample(sm, t, 4); else if (ch.target.path === 'translation') row[i].t = sample(sm, t, 3); }
    fr.push(row); }
  for (let i = 0; i < nb; i++) if (fr.some(r => Math.hypot(r[i].t[0] - rest[i].t[0], r[i].t[1] - rest[i].t[1], r[i].t[2] - rest[i].t[2]) > 1e-3)) tB[i] = 1;
  clips.push({ name: an.name.toLowerCase(), len, nf, fr }); }
let tMax = 1e-6; for (const c of clips) for (const r of c.fr) for (let i = 0; i < nb; i++) if (tB[i]) for (const v of r[i].t) tMax = Math.max(tMax, Math.abs(v));
const tS = tMax / 32000, nT = tB.filter(x => x).length;
const b64 = ta => Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength).toString('base64');
const packed = clips.map(c => { const per = nb * 4 + nT * 3, a = new Int16Array(c.nf * per); let o = 0;
  for (const r of c.fr) { for (let i = 0; i < nb; i++) { let q = r[i].r; if (q[3] < 0) q = q.map(x => -x); for (let k = 0; k < 4; k++) a[o++] = Math.round(q[k] * 32767); }
    for (let i = 0; i < nb; i++) if (tB[i]) for (let k = 0; k < 3; k++) a[o++] = Math.round(r[i].t[k] / tS); }
  return { name: c.name, len: +c.len.toFixed(4), nf: c.nf, D: b64(a) }; });
const img = J.images[0], ib = J.bufferViews[img.bufferView], png = BIN.slice(ib.byteOffset || 0, (ib.byteOffset || 0) + ib.byteLength);
const r6 = x => +x.toFixed(6);
const out = { fps: FPS, names: joints.map(n => J.nodes[n].name), par, rest: rest.map(r => [...r.t.map(r6), ...r.r.map(r6)]), ibm: Array.from(ibm, r6), tB, tS,
  nv, P: b64(Pp), N: b64(N8), U: b64(Uv), J: b64(J8), W: b64(W8), I: b64(Uint16Array.from(I)), tex: 'data:' + img.mimeType + ';base64,' + png.toString('base64'), clips: packed,
  bbox: J.accessors[prim.attributes.POSITION].min.concat(J.accessors[prim.attributes.POSITION].max) };
const txt = '// Tilki: assets/models/fox.glb (Khronos glTF örnek modeli "Fox" — model PixelMannen CC0, rig ve animasyon @tomkranis CC-BY 4.0). tools/fox/export.mjs üretir.\nconst FOX=' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(root, 'data/fox.js'), txt);
console.log('data/fox.js', (txt.length / 1024).toFixed(1), 'KB; bones', nb, 'verts', nv, 'clips', clips.map(c => c.name + ':' + c.nf).join(' '), 'transBones', nT);
