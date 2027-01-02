// PLACEHOLDER PRODUCT: a small round gadget. Replace it with a model of the real product, built from its photos.
// Keep the shape of what is returned: root (whole product, feet at y = 0) and the parts the film moves.
import * as THREE from 'three';
import { DESIGN } from './design';
import { M, mk, rr, ext, smooth, lathe, latheZ, px, hash, plug } from './kit3d';
export const buildProduct = () => { const root = new THREE.Group();
  const grain = px(256, 256, (x, y) => { const v = 128 + 26 * (hash(x * 3.1 + y * 91.7) - 0.5); return [v, v, v]; }, false);
  const body = M(DESIGN.product.body, 0.36, 0.05, { bumpMap: grain, bumpScale: 0.25, clearcoat: 0.4, clearcoatRoughness: 0.35 }), dark = M(DESIGN.product.base, 0.5), steel = M(DESIGN.product.metal, 0.28, 1, { envMapIntensity: 1.5 }), light = M('#fff3dc', 0.6, 0, { emissive: '#ffd08a', emissiveIntensity: 0 });
  mk(lathe([[0, 0], [5.6, 0], [6, 0.35], [6, 0.8], [5.7, 1.1], [0, 1.1]]), dark, root);
  mk(smooth(ext(rr(13, 13, 4), 6, 1.4, 12)), body, root, 0, 7.8, -3);
  mk(latheZ([[4.6, 0], [4.9, 0.5], [4.5, 0.8], [4.2, 0.5]]), steel, root, 0, 7.8, 2.9);
  mk(new THREE.CylinderGeometry(4.3, 4.3, 0.4, 80).rotateX(Math.PI / 2), light, root, 0, 7.8, 3.0);
  mk(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 40), steel, root, 3, 14.4, 0);
  // a part that lifts off for the feature shot
  const cover = new THREE.Group(); root.add(cover); const s = new THREE.Shape(); s.absarc(0, 0, 4.35, 0, Math.PI * 2, false); for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { const x = (i + (j & 1) / 2) * 0.55, y = j * 0.48; if (Math.hypot(x, y) < 3.9) { const h = new THREE.Path(); h.absarc(x, y, 0.17, 0, Math.PI * 2, true); s.holes.push(h); } }
  mk(new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: false, curveSegments: 10 }), steel, cover, 0, 7.8, 3.4);
  return { root, cover, light }; };
/** what is in the box: each item pops in beside the product */
export const buildKit = () => { const g = new THREE.Group(), o = new THREE.Group(), q: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 12) * Math.PI * 2; q.push(new THREE.Vector3(Math.cos(a) * 2.7, 0.25 + i * 0.02, Math.sin(a) * 2.4)); } q.push(new THREE.Vector3(-1, 0.4, 4.2)); mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 300, 0.21, 12), M('#f7f7f4', 0.4), o); const p = plug(true); p.position.set(-1.2, 0.4, 4.8); o.add(p); o.position.set(-11, 0, 5); g.add(o); return { g, items: [o] }; };
