// Loads a small real-world light map (Poly Haven, CC0) so shiny surfaces reflect a real room.
import { THREE, EXRLoader } from './vendor/vendor.js';
export async function loadEnv(renderer, name) {
  const uri = (await import(`./vendor/hdri-${name}.js`)).default;
  const bin = atob(uri.slice(uri.indexOf(',') + 1)), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const d = new EXRLoader().parse(buf.buffer);
  const tex = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.flipY = false; tex.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(tex).texture;
  pm.dispose(); tex.dispose();
  return env;
}
