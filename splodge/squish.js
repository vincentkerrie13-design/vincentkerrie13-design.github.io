// Squishy toys: soft bodies that squash, stretch, dent where you press, and take colour from the bucket.
import { THREE } from './shared/vendor/vendor.js';
import MODELS from './models.js';
export const NAMES = Object.keys(MODELS), MAX = 4;
const raw = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const cache = {};
function geometry(name) {
  if (cache[name]) return cache[name]; const m = MODELS[name], q = new Int16Array(raw(m.p).buffer), pos = new Float32Array(q.length); for (let i = 0; i < q.length; i++) pos[i] = q[i] / 16000;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('skin4', new THREE.BufferAttribute(raw(m.c), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(m.i).buffer), 1)); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.H = m.H; return cache[name] = g;
}
const BEND = `uniform float uS,uH,uPd; uniform vec2 uLean; uniform vec3 uPk,uPn;
vec3 bend(vec3 p){ float t=clamp(p.y/uH,0.,1.); p.xz*=max(.62,1.+uS*(.34+2.3*t*(1.-t))); p.y*=1.-uS; p.xz+=uLean*t*t;
  vec3 d=p-uPk; float r=length(d); p+=uPn*(-uPd*exp(-r*r/.13)); p+=d/(r+.05)*uPd*.30*exp(-pow((r-.48)/.20,2.)); return p; }`;
export class Toy {
  constructor() {
    this.group = new THREE.Group(); this.dips = []; this.sq = 0; this.sv = 0; this.want = 0; this.pd = 0; this.pv = 0; this.press = 0; this.lx = 0; this.lv = 0; this.lt = 0;
    const u = this.u = { uS: { value: 0 }, uH: { value: 1 }, uPd: { value: 0 }, uLean: { value: new THREE.Vector2() }, uPk: { value: new THREE.Vector3(0, .8, .8) }, uPn: { value: new THREE.Vector3(0, 0, 1) }, uN: { value: Array.from({ length: MAX }, () => new THREE.Vector4(0, 1, 0, -9)) }, uC: { value: Array.from({ length: MAX }, () => new THREE.Color('#fff')) }, uCount: { value: 0 } };
    const m = this.mat = new THREE.MeshPhysicalMaterial({ roughness: .46, clearcoat: .35, clearcoatRoughness: .3 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 skin4; varying vec4 vK; varying vec3 vP; ${BEND}`)
        .replace('#include <beginnormal_vertex>', 'vec3 tn=normalize(abs(normal.y)<.9?cross(normal,vec3(0.,1.,0.)):cross(normal,vec3(1.,0.,0.))),bn=cross(normal,tn),P0=bend(position); vec3 objectNormal=normalize(cross(bend(position+tn*.006)-P0,bend(position+bn*.006)-P0));')
        .replace('#include <begin_vertex>', 'vec3 transformed=P0; vP=position; vK=skin4;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vK; varying vec3 vP; uniform vec4 uN[${MAX}]; uniform vec3 uC[${MAX}]; uniform int uCount; float face=0.,wet=0.;`)
        .replace('#include <color_fragment>', `vec3 k0=vK.rgb; diffuseColor.rgb=mix(k0/12.92,pow((k0+.055)/1.055,vec3(2.4)),step(.04045,k0)); face=step(.5,vK.a);
          for(int i=0;i<${MAX};i++){ if(i>=uCount)break; float a=atan(vP.z,vP.x); float d=dot(vP,uN[i].xyz)-uN[i].w+.045*sin(a*5.+float(i)*2.)+.03*sin(a*11.+1.); float k=(1.-smoothstep(-.006,.010,d))*(1.-face); diffuseColor.rgb=mix(diffuseColor.rgb,uC[i],k); wet=max(wet,k); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.46,.30,wet),.18,face);')
        .replace('#include <opaque_fragment>', '{float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.4); outgoingLight+=diffuseColor.rgb*rim*.42*(1.-face);}\n#include <opaque_fragment>');
    };
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.group.add(this.mesh);
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${BEND}`).replace('#include <begin_vertex>', 'vec3 transformed=bend(position);'); }; this.mesh.customDepthMaterial = dm;
  }
  build(name) { this.name = name; this.mesh.geometry = geometry(name); this.H = this.mesh.geometry.userData.H; this.u.uH.value = this.H; this.clean(); return this; }
  clean() { this.dips = []; this.u.uCount.value = 0; }
  begin(name, hex) { if (this.dips.length === MAX) this.dips.shift(); this.dips.push({ name, hex, w: -9, n: new THREE.Vector3(0, 1, 0) }); this.sync(); }
  /** Follow the liquid: the line only ever climbs. */
  soak(level) { const d = this.dips.at(-1), q = this.group.quaternion.clone().invert(), n = new THREE.Vector3(0, 1, 0).applyQuaternion(q), w = (level - this.group.position.y) / this.group.scale.y; if (w > d.w) { d.w = w; d.n.copy(n); this.sync(); } }
  sync() { this.dips.forEach((d, i) => { this.u.uN.value[i].set(d.n.x, d.n.y, d.n.z, d.w); this.u.uC.value[i].set(d.hex); }); this.u.uCount.value = this.dips.length; }
  /** Dent the toy at a point on its skin (in world space). */
  poke(p, n) { this.group.updateMatrixWorld(); const q = this.group.quaternion.clone().invert(); this.u.uPk.value.copy(this.group.worldToLocal(p.clone())); this.u.uPn.value.copy(n).applyQuaternion(q).normalize(); }
  kick(v) { this.sv += v; }
  /** Two springs: the whole body, and the dent under your finger. */
  step(dt, still) {
    if (still) { this.sq = this.want; this.pd = this.press; } else for (let i = 0; i < 3; i++) { const h = dt / 3; this.sv += ((this.want - this.sq) * 190 - this.sv * 8.5) * h; this.sq = Math.min(.74, Math.max(-.38, this.sq + this.sv * h)); this.pv += ((this.press - this.pd) * 260 - this.pv * 11) * h; this.pd += this.pv * h; this.lv += ((this.lt - this.lx) * 120 - this.lv * 6) * h; this.lx = Math.min(.6, Math.max(-.6, this.lx + this.lv * h)); }
    this.u.uS.value = this.sq; this.u.uPd.value = this.pd; this.u.uLean.value.set(this.lx, 0);
  }
}
