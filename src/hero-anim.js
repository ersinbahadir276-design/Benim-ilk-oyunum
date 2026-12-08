// Kahraman için klip üstü prosedürel animasyon katmanı (mixer.update'ten SONRA çalışır):
//  1) Yay kemikleri (VRM0 secondaryAnimation): saç ve palto eteği ataletle sallanır, gövdeye çarpmaz.
//  2) Ayak IK'sı: eğimli/engebeli zeminde her ayak kendi altındaki zemine basar, kalça iner, ayak tabanı eğime yatar.
//  3) Baş takibi: boyun ve baş yakındaki hayvana/tehdide döner (sınırlı açı, yumuşak geçiş).
import * as THREE from 'three';

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------- yay kemikleri
class SpringJoint {
  constructor(bone, child, group) {
    this.bone = bone; this.g = group;
    this.rest = bone.quaternion.clone();
    bone.updateMatrixWorld(true);
    const s = bone.getWorldScale(_v1).x;
    const tailLocal = child ? child.position.clone() : bone.position.clone().normalize().multiplyScalar(0.07);
    if (tailLocal.lengthSq() < 1e-8) tailLocal.set(0, -0.07, 0);
    this.axis = tailLocal.clone().normalize();
    this.len = tailLocal.length() * s;
    this.tail = new THREE.Vector3(); this.prev = new THREE.Vector3(); // kök (karakter) uzayında
    this.tailLocal = tailLocal;
  }
}

export class SpringBones {
  constructor(root, vrmExt) {
    this.root = root; this.joints = []; this.colliders = []; this.inertia = 0.12; this.ready = false;
    const sa = vrmExt?.secondaryAnimation; if (!sa) return;
    const nodeName = (i) => vrmExt._nodeNames[i];
    const find = (i) => { const n = nodeName(i); return n ? root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)) || root.getObjectByName(n) : null; };
    this.groups = (sa.colliderGroups || []).map((cg) => {
      const node = find(cg.node); if (!node) return [];
      return cg.colliders.map((c) => { const col = { node, off: new THREE.Vector3(c.offset.x, c.offset.y, c.offset.z), r: c.radius, w: new THREE.Vector3() }; this.colliders.push(col); return col; });
    });
    for (const bg of sa.boneGroups || []) {
      const group = {
        // oyun için ayar: VRM örneğindeki sönümsüz (drag 0) etek koşuda takla atıyordu → en az 0.3 sönüm, en çok sapma açısı
        stiff: (bg.stiffiness ?? 1) * (/skirt|coat|upperarm/i.test(bg.comment || '') ? 4 : 1.6), drag: Math.max(0.3, bg.dragForce ?? 0.4), hit: bg.hitRadius ?? 0.02,
        maxAng: /skirt|coat|upperarm/i.test(bg.comment || '') ? 0.55 : 0.8,
        grav: new THREE.Vector3(bg.gravityDir?.x || 0, bg.gravityDir?.y ?? -1, bg.gravityDir?.z || 0).multiplyScalar(Math.max(bg.gravityPower || 0, 0.05)),
        cols: (bg.colliderGroups || []).flatMap((i) => this.groups[i] || []),
      };
      const walk = (b) => {
        const kids = b.children.filter((c) => c.isBone || c.type === 'Bone' || c.isObject3D);
        if (kids.length) for (const k of kids) { this.joints.push(new SpringJoint(b, k, group)); walk(k); }
        else if (!/_end$/.test(b.name)) this.joints.push(new SpringJoint(b, null, group));
      };
      for (const bi of bg.bones) { const b = find(bi); if (b) walk(b); }
    }
    // uç kemikleri (_end) zincirde ayrı eklem olmamalı: yalnızca kuyruk yönü verirler
    this.joints = this.joints.filter((j) => !/_end$/.test(j.bone.name));
  }
  reset() {
    this.root.updateMatrixWorld(true);
    _m.copy(this.root.matrixWorld).invert();
    for (const j of this.joints) {
      j.bone.quaternion.copy(j.rest); j.bone.updateMatrixWorld(true);
      j.tail.copy(j.tailLocal).applyMatrix4(j.bone.matrixWorld).applyMatrix4(_m); j.prev.copy(j.tail);
    }
    this.lastRoot = this.root.position.clone(); this.ready = true;
  }
  update(dt) {
    if (!this.joints.length) return;
    if (!this.ready) this.reset();
    dt = Math.min(dt, 1 / 20);
    const R = this.root; R.updateMatrixWorld(true);
    const toLocal = _m.copy(R.matrixWorld).invert();
    // karakterin dünyadaki hareketi: bir kısmı saç/eteğe geride kalma (atalet) olarak işlenir
    const move = _v4.subVectors(R.position, this.lastRoot); this.lastRoot.copy(R.position);
    if (move.lengthSq() > 4) move.set(0, 0, 0); // ışınlanma / yeniden doğma
    move.applyQuaternion(_q3.copy(R.quaternion).invert()).multiplyScalar(this.inertia);
    for (const c of this.colliders) c.w.copy(c.off).applyMatrix4(c.node.matrixWorld).applyMatrix4(toLocal);
    const rootInvQ = this._rq || (this._rq = new THREE.Quaternion()); rootInvQ.copy(R.quaternion).invert();
    for (const j of this.joints) {
      const b = j.bone, g = j.g;
      b.quaternion.copy(j.rest); b.updateMatrixWorld(false);
      const head = _v1.setFromMatrixPosition(b.matrixWorld).applyMatrix4(toLocal);
      // kök uzayında ebeveyn dönüşü × dinlenme dönüşü
      const pq = _q1.copy(rootInvQ).multiply(b.parent.getWorldQuaternion(_q2)).multiply(j.rest);
      j.tail.sub(move); j.prev.sub(move);
      const next = _v2.copy(j.tail).addScaledVector(_v3.subVectors(j.tail, j.prev), 1 - g.drag)
        .addScaledVector(_v3.copy(j.axis).applyQuaternion(pq), g.stiff * dt)
        .addScaledVector(g.grav, dt);
      next.sub(head).normalize().multiplyScalar(j.len).add(head);
      for (const c of g.cols) {
        const r = c.r + g.hit, d = next.distanceTo(c.w);
        if (d < r && d > 1e-6) { next.sub(c.w).multiplyScalar(r / d).add(c.w); next.sub(head).normalize().multiplyScalar(j.len).add(head); }
      }
      const pqInv = _q3.copy(pq).invert();
      const to = _v3.subVectors(next, head).applyQuaternion(pqInv).normalize();
      const swing = _q2.setFromUnitVectors(j.axis, to);
      const ang = j.axis.angleTo(to);
      if (ang > g.maxAng) { // sapmayı sınırla, kuyruğu da sınıra çek (durum tutarlı kalsın)
        swing.slerp(_q3.identity(), 1 - g.maxAng / ang);
        next.copy(j.axis).applyQuaternion(swing).applyQuaternion(pq).multiplyScalar(j.len).add(head);
      }
      j.prev.copy(j.tail); j.tail.copy(next);
      b.quaternion.copy(j.rest).multiply(swing);
      b.updateMatrixWorld(true);
    }
  }
}

// ---------------------------------------------------------------- iki kemikli bacak IK'sı
function solveTwoBone(upper, lower, end, target, poleHint, weight) {
  const a = upper.getWorldPosition(new THREE.Vector3());
  const b = lower.getWorldPosition(new THREE.Vector3());
  const c = end.getWorldPosition(new THREE.Vector3());
  const lab = a.distanceTo(b), lcb = b.distanceTo(c);
  const lat = THREE.MathUtils.clamp(a.distanceTo(target), 0.01, (lab + lcb) * 0.999);
  // 1) diz açısı: kosinüs teoremiyle a-b-c üçgeni hedef uzunluğa getirilir
  const cur = Math.acos(THREE.MathUtils.clamp(_v1.subVectors(a, b).normalize().dot(_v2.subVectors(c, b).normalize()), -1, 1));
  const want = Math.acos(THREE.MathUtils.clamp((lab * lab + lcb * lcb - lat * lat) / (2 * lab * lcb), -1, 1));
  let axis = _v3.crossVectors(_v1.subVectors(c, a), _v2.subVectors(b, a));
  if (axis.lengthSq() < 1e-8) axis.copy(poleHint); axis.normalize();
  const rotKnee = _q1.setFromAxisAngle(axis, (want - cur) * weight);
  rotateWorld(lower, rotKnee);
  // 2) kalça: uyluk yeni ayak bileği konumunu hedefe çevirir
  upper.updateMatrixWorld(true);
  const c2 = end.getWorldPosition(new THREE.Vector3());
  const from = c2.sub(a).normalize(), to = _v1.subVectors(target, a).normalize();
  const rotHip = _q2.setFromUnitVectors(from, to);
  if (weight < 1) rotHip.slerp(_q3.identity(), 1 - weight);
  rotateWorld(upper, rotHip);
  upper.updateMatrixWorld(true);
}
// kemiği dünya uzayında q kadar döndür
function rotateWorld(bone, q) {
  const pw = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  const w = bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(q);
  bone.quaternion.copy(pw.invert().multiply(w));
  bone.updateMatrixWorld(true);
}

export class FootIK {
  constructor(root, groundFn) {
    this.root = root; this.ground = groundFn; this.weight = 0; this.drop = 0;
    this.legs = ['L', 'R'].map((S) => ({
      up: root.getObjectByName(`J_Bip_${S}_UpperLeg`), lo: root.getObjectByName(`J_Bip_${S}_LowerLeg`), ft: root.getObjectByName(`J_Bip_${S}_Foot`),
      off: 0, tilt: new THREE.Quaternion(),
    })).filter((l) => l.up && l.lo && l.ft);
    this.ankle = 0.075; // ayak bileğinin tabandan yüksekliği (yaklaşık)
  }
  // baseY: karakterin bastığı zemin (kök) yüksekliği. on: IK açık mı (yerdeyken)
  update(dt, baseY, on) {
    if (this.legs.length < 2) return;
    this.weight += ((on ? 1 : 0) - this.weight) * Math.min(1, dt * 10);
    if (this.weight < 0.01) { this.drop = 0; for (const l of this.legs) l.off = 0; return; }
    const R = this.root; R.updateMatrixWorld(true);
    const k = Math.min(1, dt * 14);
    let minOff = 0;
    for (const l of this.legs) {
      const p = l.ft.getWorldPosition(_v4);
      const off = THREE.MathUtils.clamp(this.ground(p.x, p.z) - baseY, -0.45, 0.45);
      l.off += (off - l.off) * k; l.p = p.clone(); if (l.off < minOff) minOff = l.off;
      // zemin normali → ayak tabanı eğimi
      const e = 0.25, gx = this.ground(p.x + e, p.z) - this.ground(p.x - e, p.z), gz = this.ground(p.x, p.z + e) - this.ground(p.x, p.z - e);
      const n = _v1.set(-gx, 2 * e, -gz).normalize();
      l.tilt.slerp(_q1.setFromUnitVectors(UP, n), k);
    }
    // kalça: aşağıda kalan ayağa uzanabilmek için gövde iner
    this.drop += (minOff - this.drop) * k;
    const w = this.weight;
    R.position.y += this.drop * w; R.updateMatrixWorld(true);
    for (const l of this.legs) {
      // hedef: klipteki ayak konumu + o ayağın altındaki zemin farkı (kök inişinden bağımsız, dünya uzayında)
      const t = _v4.copy(l.p); t.y += l.off * w;
      const pole = _v2.set(1, 0, 0).applyQuaternion(R.quaternion);
      solveTwoBone(l.up, l.lo, l.ft, t.clone(), pole.clone(), w);
      // ayak tabanını eğime yatır
      rotateWorld(l.ft, _q2.identity().slerp(l.tilt, 0.7 * w));
    }
  }
}

// ---------------------------------------------------------------- baş takibi
export class HeadLook {
  constructor(root) {
    this.root = root; this.neck = root.getObjectByName('J_Bip_C_Neck'); this.head = root.getObjectByName('J_Bip_C_Head');
    this.yaw = 0; this.pitch = 0;
  }
  // target: dünya konumu ya da null. maxYaw rad
  update(dt, target, enabled = true) {
    if (!this.neck || !this.head) return;
    let ty = 0, tp = 0;
    if (target && enabled) {
      const R = this.root; R.updateMatrixWorld(true);
      const h = this.head.getWorldPosition(_v1);
      const d = _v2.subVectors(target, h);
      const local = d.applyQuaternion(_q1.copy(R.quaternion).invert());
      // karakter +Z'ye bakar
      ty = Math.atan2(local.x, local.z); tp = -Math.atan2(local.y, Math.hypot(local.x, local.z));
      if (Math.abs(ty) > 1.75) ty = tp = 0; // tam arkadaysa çevirme
      ty = THREE.MathUtils.clamp(ty, -1.2, 1.2); tp = THREE.MathUtils.clamp(tp, -0.45, 0.5);
    }
    const k = Math.min(1, dt * 5);
    this.yaw += (ty - this.yaw) * k; this.pitch += (tp - this.pitch) * k;
    if (Math.abs(this.yaw) + Math.abs(this.pitch) < 1e-3) return;
    // dönüşü boyun (%40) ve baş (%60) arasında paylaştır; eksenler karakterin dünya uzayında
    const R = this.root;
    const upW = _v3.set(0, 1, 0);
    const rightW = _v4.set(1, 0, 0).applyQuaternion(R.quaternion);
    for (const [bone, f] of [[this.neck, 0.4], [this.head, 0.6]]) {
      const q = _q2.setFromAxisAngle(upW, this.yaw * f).multiply(_q3.setFromAxisAngle(rightW, this.pitch * f));
      rotateWorld(bone, q);
    }
  }
}

export class HeroProcedural {
  constructor(hero, groundFn) {
    this.hero = hero;
    this.springs = new SpringBones(hero.root, hero.vrm);
    this.feet = new FootIK(hero.root, groundFn);
    this.look = new HeadLook(hero.root);
    this.enabled = { springs: true, feet: true, look: true };
  }
  // Player.update sonunda (kök konumu ayarlandıktan sonra) çağrılır.
  update(dt, { baseY, grounded, lookAt, lookOn }) {
    if (this.enabled.feet) this.feet.update(dt, baseY, grounded);
    if (this.enabled.look) this.look.update(dt, lookAt, lookOn);
    if (this.enabled.springs) this.springs.update(dt);
  }
  reset() { this.springs.ready = false; this.feet.weight = 0; this.feet.drop = 0; this.look.yaw = this.look.pitch = 0; }
}
