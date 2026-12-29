import { THREE } from './shared/vendor/vendor.js';
/** A bucket of colour: a small water simulation on a disc. */
export class Bucket {
  constructor(shadowTint) {
    this.R = 1.12; this.level = 0; const G = this.G = 72; this.h = new Float32Array(G * G); this.v = new Float32Array(G * G); this.group = new THREE.Group();
    const RI = 44, SE = 96, pos = [], idx = []; for (let i = 0; i <= RI; i++) for (let j = 0; j <= SE; j++) { const r = this.R * i / RI, a = j / SE * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
    for (let i = 0; i < RI; i++) for (let j = 0; j < SE; j++) { const a = i * (SE + 1) + j, b = a + SE + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = this.geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(idx);
    this.mat = new THREE.MeshPhysicalMaterial({ color: '#1f49d6', roughness: .22, clearcoat: 1, clearcoatRoughness: .04 }); this.face = new THREE.Mesh(geo, this.mat); this.face.receiveShadow = true;
    const L = (a) => a.map((p) => new THREE.Vector2(...p)), enamel = new THREE.MeshPhysicalMaterial({ color: '#fff6ea', roughness: .3, clearcoat: 1, clearcoatRoughness: .08, side: THREE.DoubleSide });
    const can = new THREE.Mesh(new THREE.LatheGeometry(L([[0, -1.25], [.93, -1.25], [.97, -1.22], [1.20, .16], [1.19, .16], [1.14, -.12], [1.12, -.3]]), 96), enamel);
    this.rim = new THREE.Mesh(new THREE.TorusGeometry(1.205, .042, 20, 120), new THREE.MeshPhysicalMaterial({ color: '#1f49d6', roughness: .3, clearcoat: 1 })); this.rim.rotation.x = Math.PI / 2; this.rim.position.y = .17;
    // old runs of colour down the outside
    this.runs = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = i * 2.399 + .4, l = .22 + (i * 37 % 10) / 16; const m = new THREE.Mesh(new THREE.CapsuleGeometry(.045 + (i % 3) * .014, l, 8, 16), this.mat); m.scale.z = .45; const y = .1 - l / 2, r = 1.19 + (y - .16) * .167; m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.set(0, -a + Math.PI / 2, 0); m.castShadow = true; this.runs.add(m); }
    can.castShadow = can.receiveShadow = this.rim.castShadow = true; this.group.add(can, this.rim, this.face, this.runs);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), this.shade = new THREE.ShadowMaterial({ opacity: .28, color: shadowTint })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.25; floor.receiveShadow = true; this.floor = floor;
  }
  poke(x, z, r, f) { const G = this.G, c = (v) => (v / this.R * .5 + .5) * (G - 1), cx = c(x), cz = c(z), cr = r / this.R * .5 * G; for (let j = Math.max(1, cz - cr * 2 | 0); j < Math.min(G - 1, cz + cr * 2); j++) for (let i = Math.max(1, cx - cr * 2 | 0); i < Math.min(G - 1, cx + cr * 2); i++) { const d = Math.hypot(i - cx, j - cz) / cr; this.v[j * G + i] += f * Math.exp(-d * d); } }
  step(dt) {
    const { G, h, v } = this, n = 3, k = .22; for (let s = 0; s < n; s++) {
      for (let j = 1; j < G - 1; j++) for (let i = 1; i < G - 1; i++) { const q = j * G + i; v[q] += (h[q - 1] + h[q + 1] + h[q - G] + h[q + G] - 4 * h[q]) * k; v[q] *= .982; }
      for (let q = 0; q < h.length; q++) h[q] = Math.max(-.16, Math.min(.16, (h[q] + v[q]) * .996));
      const c = (G - 1) / 2; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (Math.hypot(i - c, j - c) > c) { h[j * G + i] *= .8; v[j * G + i] *= .6; }
    }
    const p = this.geo.attributes.position, m = this.geo.attributes.normal, at = (x, z) => { const a = Math.min(G - 2, Math.max(0, (x / this.R * .5 + .5) * (G - 1))), b = Math.min(G - 2, Math.max(0, (z / this.R * .5 + .5) * (G - 1))), i = a | 0, j = b | 0, u = a - i, w = b - j, q = j * G + i; return (h[q] * (1 - u) + h[q + 1] * u) * (1 - w) + (h[q + G] * (1 - u) + h[q + G + 1] * u) * w; };
    const e = this.R / G * 2; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = at(x, z); p.setY(i, y); const nx = (at(x - e, z) - at(x + e, z)) / (2 * e), nz = (at(x, z - e) - at(x, z + e)) / (2 * e), l = 1 / Math.hypot(nx, 1, nz); m.setXYZ(i, nx * l, l, nz * l); }
    p.needsUpdate = m.needsUpdate = true;
  }
}
