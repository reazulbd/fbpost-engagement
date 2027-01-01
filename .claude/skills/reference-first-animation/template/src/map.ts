// Map of Bangladesh in relief, for "where is this place": country -> Jhenaidah -> Shailkupa -> the mosque rises out of the map.
// Real boundaries in bdmap.ts. state 0..10 is set by the film: 0-3 country, 3-5 Jhenaidah, 5-7 Shailkupa lifts, 7-9 mosque rises.
import * as THREE from 'three';
import { M, mk, tex, px, fbm, hash } from './kit3d';
import { sky, rep } from './nature';
import { glow } from './props';
import { MAP } from './bdmap';
import { buildShahi } from './shahi';
import type { Place } from './sets';
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const u = c01(x); return u * u * (3 - 2 * u); }, out = (x: number) => { const u = c01(x) - 1; return 1 + 2.2 * u * u * u + 1.2 * u * u; };
const [CX, CZ] = MAP.centre;
/** camera rows from the whole country down to the mosque: t0 start, t1 = over the upazila, t2 = at the mosque */
export const dive = (t0: number, t1: number, t2: number): number[][] => { const R: number[][] = [], N = 14, d0 = 4150, d1 = 175; for (let i = 0; i <= N; i++) { const u = i / N, e = u * u * (3 - 2 * u), d = d0 * (d1 / d0) ** e, k = (d - d1) / (d0 - d1); R.push([t0 + (t1 - t0) * u, -6 * u, 74 - 26 * e, d, CX * (1 - k) + 110 * k, 6 * u, CZ * (1 - k) + 150 * k, 0, 0]); } R.push([t2, -26, 25, 112, CX - 1, 14, CZ, 0, 0.3]); return R; };
export const buildMap = (): Place => {
  const g = new THREE.Group(), zoom = { value: 1 };
  const shapes = (P: number[][][]) => P.map((p) => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))));
  const slab = (P: number[][][], h: number, top: THREE.Material, side: THREE.Material, p: THREE.Object3D, y: number) => { const o = mk(new THREE.ExtrudeGeometry(shapes(P), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), [top, side] as any, p, 0, y, 0); return o; };
  const land = (a: number[], sc: number, k: number) => { const t = px(1024, 1024, (x, y) => { const n = 0.74 + 0.42 * fbm(x / 46 + a[0], y / 46) + 0.1 * (fbm(x / 7, y / 7 + a[1]) - 0.5); return [a[0] * n, a[1] * n, a[2] * n]; }), q = rep(t, 1 / sc); q.offset.set(0.5 - (k ? CX / sc : 0), 0.5 + (k ? CZ / sc : 0)); return M('#ffffff', 0.9, 0, { map: q, fog: false }); };
  // ---- lines with the same width on screen at every zoom
  const ribbon = (P: number[][][], col: string, w: number, p: THREE.Object3D, y: number, glowK = 1) => { const pos: number[] = [], nor: number[] = [], ix: number[] = []; for (const q of P) { const n = q.length, base = pos.length / 3; for (let i = 0; i <= n; i++) { const a = q[(i - 1 + n) % n], b = q[i % n], c = q[(i + 1) % n], dir = (u: number[], v: number[]) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; }, d1 = dir(a, b), d2 = dir(b, c); let nx = -(d1[1] + d2[1]), nz = d1[0] + d2[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; for (const s of [-1, 1]) { pos.push(b[0], 0, b[1]); nor.push(nx * s, 0, nz * s); } if (i < n) { const k = base + i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); ge.setIndex(ix);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { w: { value: w }, z: zoom, col: { value: new THREE.Color(col).multiplyScalar(glowK) }, o: { value: 1 } }, vertexShader: 'uniform float w,z; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * w * z, 1.0); }', fragmentShader: 'uniform vec3 col; uniform float o; void main(){ gl_FragColor = vec4(col, o); }' });
    const o = new THREE.Mesh(ge, m); o.position.y = y; o.frustumCulled = false; o.renderOrder = 3; p.add(o); return m.uniforms.o; };
  // ---- dark water all around
  const wt = tex(1024, 1024, (c) => { const q = c.createRadialGradient(512, 512, 60, 512, 512, 512); q.addColorStop(0, '#2a7f97'); q.addColorStop(0.45, '#14506e'); q.addColorStop(1, '#071a33'); c.fillStyle = q; c.fillRect(0, 0, 1024, 1024); }); const sea = mk(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), M('#ffffff', 0.5, 0, { map: wt, fog: false }), g, 0, -32, 0); sea.castShadow = false; sky(g, '#071a33', '#030a1c', { stars: 300 });
  const grass = land([92, 124, 84], 2300, 0), cliff = M('#a98652', 0.85, 0, { fog: false }); slab(MAP.country, 30, grass, cliff, g, -30);
  const dl = ribbon(MAP.districts, '#e9f2cf', 0.9, g, 0.5), cl = ribbon(MAP.country, '#ffd66b', 2.6, g, 0.7, 1.5);
  // ---- Jhenaidah with its six upazilas, then Shailkupa alone
  const jh = new THREE.Group(), sh = new THREE.Group(); g.add(jh); jh.add(sh); const jm = land([176, 160, 104], 420, 1); slab(MAP.jhenaidah, 4, jm, cliff, jh, -4); const ul = ribbon(MAP.upazilas, '#fff6d8', 0.8, jh, 0.12), jl = ribbon(MAP.jhenaidah, '#ffe08a', 2, jh, 0.16, 1.6);
  const sm1 = land([104, 136, 78], 130, 1); slab(MAP.shailkupa, 5, sm1, M('#c9973f', 0.7, 0, { fog: false }), sh, -5); const sl = ribbon(MAP.shailkupa, '#ffcf4a', 2.4, sh, 0.15, 2.2);
  // small trees and huts on the upazila, so it reads as a real place when the camera is close
  const inside = (x: number, z: number) => { const p = MAP.shailkupa[0]; let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const tr: number[][] = []; for (let i = 0; i < 9000 && tr.length < 900; i++) { const x = CX + (hash(i * 1.7) - 0.5) * 92, z = CZ + (hash(i * 3.1) - 0.5) * 74; if (inside(x, z) && Math.hypot((x - CX) / 27, (z - CZ) / 20) > 1 && fbm(x / 9 + 4, z / 9) > 0.44) tr.push([x, z, 0.35 + 0.45 * hash(i * 7)]); }
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), M('#ffffff', 0.95, 0, { fog: false }), tr.length), ob = new THREE.Object3D(); tr.forEach(([x, z, r], i) => { ob.position.set(x, r * 0.9, z); ob.scale.set(r, r * 1.1, r); ob.updateMatrix(); crown.setMatrixAt(i, ob.matrix); crown.setColorAt(i, new THREE.Color().setHSL(0.26 + 0.06 * hash(i), 0.5, 0.11 + 0.08 * hash(i * 3))); }); crown.castShadow = crown.receiveShadow = true; crown.frustumCulled = false; sh.add(crown);
  // ---- the mosque, 0.024 of its size
  const mo = new THREE.Group(), b = buildShahi(true, true).g; mo.position.set(CX, 0, CZ); mo.scale.setScalar(0.024); b.position.set(-143 + 150, 0, 670 + 260); mo.add(b); sh.add(mo);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: '#ffcf70', depthTest: false, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); halo.position.set(CX, 10, CZ); sh.add(halo);
  // ---- names
  const label = (s: string, x: number, y: number, z: number, h: number, c = '#ffffff') => { const t = tex(1024, 256, (k) => { k.font = '800 150px Ad'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 26; k.strokeStyle = 'rgba(6,26,40,.92)'; k.strokeText(s, 512, 140); k.fillStyle = c; k.fillText(s, 512, 140); }); const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })); q.scale.set(h * 4, h, 1); q.position.set(x, y, z); q.renderOrder = 9; g.add(q); return q; };
  const n0 = label('বাংলাদেশ', 60, 40, -120, 330), n1 = label('ঝিনাইদহ', CX - 22, 8, CZ + 62, 30, '#fff0b8'), n2 = label('শৈলকূপা', CX, 12, CZ + 24, 14, '#ffe27a');
  const state = (s: number) => { const cut = (a: number, b: number) => sm(s - a) * (1 - sm(s - b)), J = sm((s - 3.4) / 0.9), S = out((s - 5) / 1.1), T = out((s - 6.9) / 1.3); jh.position.y = 1.2 + 2.6 * J; sh.position.y = 0.2 + 5.5 * S; mo.visible = s > 6.9; mo.scale.set(0.024, 0.024 * Math.max(0.001, T), 0.024); halo.scale.setScalar(90 * cut(5.6, 8)); halo.visible = s > 5.6 && s < 9;
    dl.value = 0.75 * (1 - 0.5 * J); cl.value = 1; jl.value = 0.25 + 0.75 * sm((s - 1.6) / 1); ul.value = 0.8 * J; sl.value = 0.2 + 0.8 * sm((s - 4) / 1); n0.material.opacity = sm(s / 0.6) * (1 - sm((s - 2.2) / 0.7)); n1.material.opacity = sm((s - 3.5) / 0.6) * (1 - sm((s - 5.1) / 0.5)); n2.material.opacity = sm((s - 5.2) / 0.6) * (1 - sm((s - 8.4) / 0.6)); for (const n of [n0, n1, n2]) n.visible = n.material.opacity > 0.01; };
  state(0); return { g, floor: 0, state, /** the film gives the camera distance so that the lines keep their width */ far: (d: number) => { zoom.value = d / 1900; n1.scale.set(d * 0.3, d * 0.075, 1); n1.position.set(CX - d * 0.02, 8, CZ + Math.min(62, 26 + d * 0.06)); }, tick: () => {} };
};
