// A cartoon character with a real rig: bones in arms and legs, feet that stay where you put them, and a face.
// The look comes from design.json. Units = cm, feet at y = 0, facing +z. The character's own left is +x.
import * as THREE from 'three';
import { M, mk, lathe, tex, hash } from './kit3d';
import { CharacterDesign } from './design';
import { Pose, REST } from './acting';
const R = Math.PI / 180, sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/** One bending limb hanging down from its joint. `cut` (0-1) is where the cloth ends and the skin starts. */
const limb = (a: number, b: number, r0: number, r1: number, cut: number, cloth: THREE.Material, skin: THREE.Material) => {
  const N = 72, S = 28, L = a + b, P: number[] = [], SI: number[] = [], SW: number[] = [], I: number[] = [], cutRow = Math.round(cut * N);
  const ring = (y: number, r: number) => { const w = sm(-a + r0 * 1.3, -a - r0 * 1.3, y); for (let j = 0; j < S; j++) { const q = (j / S) * Math.PI * 2; P.push(Math.cos(q) * r, y, Math.sin(q) * r); SI.push(0, 1, 0, 0); SW.push(1 - w, w, 0, 0); } };
  const rad = (k: number) => { const u = k / N, y = u * L, r = r0 + (r1 - r0) * u; return r * Math.sqrt(Math.max(0, 1 - Math.max(0, (r0 - y) / r0) ** 2)) * (y > L - r1 ? Math.sqrt(Math.max(0.0004, 1 - ((y - L + r1) / r1) ** 2)) : 1); };
  for (let k = 0; k <= cutRow; k++) ring(-(k / N) * L, rad(k) + (cut > 0 ? 0.55 : 0));
  const clothRows = cutRow; for (let k = cutRow; k <= N; k++) ring(-(k / N) * L, rad(k));
  const rows = P.length / 3 / S; for (let k = 0; k < rows - 1; k++) for (let j = 0; j < S; j++) { const p = k * S + j, q = k * S + ((j + 1) % S); I.push(p, q, p + S, q, q + S, p + S); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.computeVertexNormals();
  const c = (clothRows + 1) * S * 6; g.addGroup(0, c, 0); g.addGroup(c, I.length - c, 1);
  const up = new THREE.Bone(), low = new THREE.Bone(), end = new THREE.Group(); low.position.y = -a; end.position.y = -b; up.add(low); low.add(end);
  const mesh = new THREE.SkinnedMesh(g, [cloth, skin]); mesh.add(up); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton([up, low])); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  return { mesh, up, low, end, a, b };
};

export const buildCharacter = (d: CharacterDesign) => {
  const root = new THREE.Group(), skin = M(d.skin, 0.62, 0, { sheen: 0.35, sheenColor: new THREE.Color(d.skin).lerp(new THREE.Color('#ffb090'), 0.5) }), hairM = M(d.hair, 0.55, 0, {}), pants = M(d.pants, 0.9, 0, { sheen: 0.3 }), shoeM = M(d.shoes, 0.55), dark = M('#24140f', 0.6);
  const stripe = d.shirtStripe ? tex(16, 256, (g) => { g.fillStyle = d.shirt; g.fillRect(0, 0, 16, 256); g.fillStyle = d.shirtStripe; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64, 16, 30); }) : null;
  const shirt = M(d.shirt, 0.92, 0, { sheen: 0.4, side: THREE.DoubleSide }), shirtBody = stripe ? M('#ffffff', 0.92, 0, { map: stripe, side: THREE.DoubleSide }) : shirt;
  const H = d.height, headH = H * d.headRatio, body = H - headH * 0.96, sole = 2.2, leg = body * d.legRatio, torso = body - leg, t = d.limbThickness;
  const ankle = sole + t * 0.55, thigh = (leg - ankle) * 0.52, shin = (leg - ankle) * 0.5, hipX = d.waistWidth * 0.23;

  // body: hips carry the legs, the spine carries everything above
  const hips = new THREE.Group(); root.add(hips);
  const seat = mk(new THREE.SphereGeometry(1, 48, 32), pants, hips, 0, 0.5, 0); seat.scale.set(d.waistWidth * 0.49, torso * 0.24, d.waistWidth * 0.4);
  const spine = new THREE.Group(); hips.add(spine);
  const w = d.waistWidth / 2, s = d.shoulderWidth / 2, hem = -torso * 0.1 - d.shirtLength * leg;
  const flare = 1 + 0.35 * d.shirtLength, prof = [[w * 1.0 * flare, hem], [w * 1.04 * flare, hem + 0.4], [w * 1.03, 0], [w * 1.02, torso * 0.3], [(w + s) * 0.5, torso * 0.6], [s * 0.86, torso * 0.8], [s * 0.6, torso * 0.93], [t * 0.95, torso * 1.0], [0.01, torso * 1.02]];
  const curve = new THREE.SplineCurve(prof.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(70); const tr = mk(lathe(curve.map((q) => [Math.max(0.01, q.x), q.y]), 72), shirtBody, spine); tr.scale.z = 0.8; { const a = tr.geometry.attributes.position, uv = tr.geometry.attributes.uv; for (let i = 0; i < a.count; i++) uv.setY(i, (a.getY(i) - hem) / (torso * 1.02)); } // stripes equally wide all the way down
  const chest = new THREE.Group(); chest.position.y = torso * 0.62; spine.add(chest); // put badges, bags, scarves here
  const neck = new THREE.Group(); neck.position.y = torso * 0.97; spine.add(neck); mk(new THREE.CylinderGeometry(t * 0.8, t * 0.95, headH * 0.2, 28), skin, neck, 0, headH * 0.04, 0);

  // head: an egg with fuller cheeks. surf() gives the skin depth at a point, so the face always sits on it
  const head = new THREE.Group(); head.position.y = headH * 0.5 - torso * 0.0; neck.add(head); const B = headH / 2, A = B * d.headWidth, C = B * d.headDepth, wide = (y: number) => 1 + d.cheeks * Math.exp(-(((y / B + 0.32) / 0.34) ** 2));
  const surf = (x: number, y: number) => C * Math.sqrt(Math.max(0.02, 1 - (x / (A * wide(y))) ** 2 - (y / B) ** 2));
  const hg = new THREE.SphereGeometry(1, 72, 56), ha = hg.attributes.position; for (let i = 0; i < ha.count; i++) { const y = ha.getY(i) * B; ha.setXYZ(i, ha.getX(i) * A * wide(y), y, ha.getZ(i) * C); } hg.computeVertexNormals(); mk(hg, skin, head);
  for (const k of [-1, 1]) { const e = mk(new THREE.SphereGeometry(1, 28, 20), skin, head, k * A * 1.0, -B * 0.08, -C * 0.05); e.scale.set(B * 0.09, B * 0.19, B * 0.13); e.rotation.z = -k * 0.15; }
  const nose = mk(new THREE.SphereGeometry(1, 28, 20), skin, head, 0, -B * 0.17, surf(0, -B * 0.17)); nose.scale.set(B * 0.1, B * 0.085, B * 0.1);

  // eyes: ball, iris, two lids that close
  const es = B * d.eyeSize, white = M('#ffffff', 0.22, 0, { clearcoat: 0.6 }), iris = M(d.iris, 0.3), black = M('#0d0908', 0.2), glint = new THREE.MeshBasicMaterial({ color: '#ffffff' }), cap = (r: number, a: number) => new THREE.SphereGeometry(r, 40, 16, 0, Math.PI * 2, 0, a).rotateX(Math.PI / 2);
  const eyes = [-1, 1].map((k) => { const x = k * A * d.eyeSpacing, y = B * 0.04, g = new THREE.Group(); g.position.set(x, y, surf(x, y) - es * 0.42); g.rotation.y = k * 0.2; g.scale.set(es, es * 1.22, es * 0.72); head.add(g); const add = (q: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D = g) => { const o = mk(q, m, p); o.castShadow = false; return o; };
    add(new THREE.SphereGeometry(1, 40, 30), white); const ball = new THREE.Group(); g.add(ball); add(cap(1.012, 0.66), iris, ball); add(cap(1.024, 0.4), black, ball); const gl = add(cap(1.036, 0.14), glint, ball); gl.rotation.set(-0.32, 0.3, 0);
    const up = add(new THREE.SphereGeometry(1.09, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), skin), lo = add(new THREE.SphereGeometry(1.07, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin); add(new THREE.TorusGeometry(1.09, 0.055, 10, 60, Math.PI).rotateX(Math.PI / 2), dark, up); return { ball, up, lo }; });
  const brows = [-1, 1].map((k) => { const g = new THREE.Group(), c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-es * 1.0, 0, -es * 0.12), new THREE.Vector3(0, es * 0.42, es * 0.2), new THREE.Vector3(es * 1.0, 0, -es * 0.12)), r = es * 0.17; mk(new THREE.TubeGeometry(c, 24, r, 12), hairM, g).castShadow = false; for (const q of [0, 1]) { const v = c.getPoint(q); mk(new THREE.SphereGeometry(r, 14, 10), hairM, g, v.x, v.y, v.z).castShadow = false; } head.add(g); return g; });

  // mouth: a patch on the skin, rebuilt for every frame from four numbers
  const patch = (m: THREE.Material) => { const nx = 36, ny = 8, g = new THREE.PlaneGeometry(1, 1, nx, ny), o = mk(g, m, head); o.castShadow = false; o.frustumCulled = false; return { set: (f: (u: number, v: number) => [number, number], lift: number) => { const a = g.attributes.position; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, y] = f((i / nx) * 2 - 1, j / ny); a.setXYZ(j * (nx + 1) + i, x, y, surf(x, y) + lift); } a.needsUpdate = true; g.computeVertexNormals(); }, o }; };
  const inside = patch(new THREE.MeshBasicMaterial({ color: '#4a1414' })), tongue = patch(M('#e2696b', 0.5)), teeth = patch(M('#fffdf6', 0.35)), my = -B * 0.45;
  const mouth = (f: Pose) => { const hw = A * 0.25 * (1 + 0.5 * f.wide + 0.18 * Math.max(0, f.smile)), op = B * 0.34 * f.open, line = B * 0.02, bend = B * 0.17 * f.smile, up = 0.22 + 0.28 * Math.max(0, -f.wide); const mid = (u: number) => my + bend * (u * u - 0.45), arch = (u: number) => Math.sqrt(Math.max(0, 1 - u * u)), top = (u: number) => mid(u) + line * (0.35 + 0.65 * arch(u)) + op * up * arch(u), bot = (u: number) => mid(u) - line * (0.35 + 0.65 * arch(u)) - op * (1 - up) * arch(u), y = (u: number, v: number) => top(u) + (bot(u) - top(u)) * v;
    inside.set((u, v) => [u * hw, y(u, v)], B * 0.012); teeth.o.visible = f.open > 0.16; teeth.set((u, v) => [u * hw * 0.86, y(u * 0.86, 0.05 + v * 0.2 * (0.4 + 0.6 * arch(u)))], B * 0.02); tongue.o.visible = f.open > 0.25; tongue.set((u, v) => [u * hw * 0.62, y(u * 0.62, 0.6 + v * 0.35)], B * 0.018); };

  // hair: a shell with a hairline, plus what the style adds. Replace or extend it to match the reference
  if (d.hairStyle !== 'none') { const hs = d.hairStyle, long = hs === 'bob', g = new THREE.SphereGeometry(1, 120, 90), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), front = sm(-0.05, 0.45, z), line = long ? 0.6 * front + (1 - front) * -0.9 : 0.58 * front + (1 - front) * (-0.42 + 0.16 * Math.abs(x)), fringe = 0.05 * Math.sin(x * 13 + 1), on = sm(line - 0.05 + fringe * front, line + 0.05 + fringe * front, y), r = 0.93 + on * (0.16 + 0.05 * y + (long ? 0.05 * (1 - y) * (1 - front) : 0) + 0.012 * Math.sin(Math.atan2(x, z) * 22)); a.setXYZ(i, x * A * r * (long ? 1.02 : 1), y * B * r, z * C * r - B * 0.02); } g.computeVertexNormals(); mk(g, hairM, head);
    const ball = (x: number, y: number, z: number, r: number, q = 1) => { const o = mk(new THREE.SphereGeometry(r, 36, 26), hairM, head, x, y, z); o.scale.y = q; return o; };
    if (hs === 'bun') ball(0, B * 1.12, -C * 0.35, B * 0.34, 0.9); if (hs === 'pigtails') for (const k of [-1, 1]) { ball(k * A * 1.2, B * 0.2, -C * 0.2, B * 0.24); ball(k * A * 1.3, -B * 0.18, -C * 0.22, B * 0.2, 1.5); }
    if (hs === 'short') for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, o = mk(new THREE.ConeGeometry(B * 0.13, B * 0.36, 20).translate(0, B * 0.14, 0), hairM, head, u * A * 0.56, B * (0.98 - 0.2 * u * u), C * (0.3 - 0.25 * hash(i))); o.rotation.set(0.5, 0, -u * 0.8 - 0.35); } }

  // arms and hands
  const armL = body * d.armRatio, arms = [-1, 1].map((k) => { const q = limb(armL * 0.45, armL * 0.4, t, t * 0.72, d.sleeve, shirt, skin); q.mesh.position.set(k * (s * 0.76), torso * 0.82, 0); spine.add(q.mesh); const hand = new THREE.Group(); q.end.add(hand); const z = t * 1.05, palm = mk(new THREE.SphereGeometry(z, 30, 22), skin, hand, 0, -z * 0.55, 0); palm.scale.set(0.62, 1.05, 0.95); const fingers = [-1, 0, 1].map((i) => { const f = new THREE.Group(); f.position.set(0, -z * 1.25, i * z * 0.56); hand.add(f); mk(new THREE.CapsuleGeometry(z * 0.3, z * 0.62, 8, 16), skin, f, 0, -z * 0.3, 0); return f; }); const th = mk(new THREE.CapsuleGeometry(z * 0.28, z * 0.5, 8, 16), skin, hand, -k * z * 0.15, -z * 0.55, z * 0.95); th.rotation.x = -0.75; const grip = new THREE.Group(); grip.position.set(-k * z * 0.9, -z * 1.1, 0); hand.add(grip); return { ...q, hand, fingers, grip, k }; });
  // legs
  const legs = [-1, 1].map((k) => { const q = limb(thigh, shin, t * 1.25, t * 0.95, d.pantsLength, pants, skin); q.mesh.position.set(k * hipX, 0, 0); hips.add(q.mesh); const foot = new THREE.Group(); q.end.add(foot); const sh = mk(new THREE.SphereGeometry(1, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.62), shoeM, foot, 0, -t * 0.3, t * 0.75); sh.scale.set(t * 1.12, t * 1.25, t * 2.05); const so = mk(new THREE.CylinderGeometry(1, 1, 1, 40), dark, foot, 0, -t * 0.3 - t * 0.42, t * 0.75); so.scale.set(t * 1.1, t * 0.3, t * 2.0); return { ...q, foot, k }; });
  const footUp = t * 0.87, stand = footUp + (thigh + shin) * 0.999;

  /** Sets every joint. Nothing is remembered from an earlier frame. */
  const pose = (f: Pose) => {
    hips.position.set(0, stand + f.bodyY, 0); hips.rotation.set(0, f.hipTurn * R, 0); spine.rotation.set(f.lean * R, f.twist * R, f.sway * R); spine.scale.setScalar(1); spine.scale.y = f.stretch; neck.scale.y = 1 / f.stretch;
    neck.rotation.set(f.headPitch * 0.35 * R, f.headYaw * 0.35 * R, f.headTilt * 0.4 * R); head.rotation.set(f.headPitch * 0.65 * R, f.headYaw * 0.65 * R, f.headTilt * 0.6 * R);
    arms.forEach((q) => { const v = q.k < 0 ? f.armR : f.armL; q.up.rotation.set(-v[0] * R, 0, q.k * v[1] * R, 'ZXY'); q.up.rotateY(-q.k * v[2] * R); q.low.rotation.x = -v[3] * R; q.hand.rotation.set(-v[4] * R, 0, 0); q.fingers.forEach((g) => { g.rotation.z = -q.k * (10 + 95 * v[5] ) * R; }); });
    // two-bone solve: knee and hip follow from where the foot has to be
    legs.forEach((q) => { const v = q.k < 0 ? f.footR : f.footL, c = Math.cos(-f.hipTurn * R), sn = Math.sin(-f.hipTurn * R), wx = q.k * hipX + v[2] * q.k, lx = wx * c + v[0] * sn - q.k * hipX, z = -wx * sn + v[0] * c, y = footUp + v[1] - (stand + f.bodyY), D = Math.min(q.a + q.b - 0.02, Math.max(Math.abs(q.a - q.b) + 0.1, Math.hypot(lx, y, z))), out = Math.asin(Math.max(-1, Math.min(1, lx / D))), fwd = Math.atan2(z, -y), bendA = Math.acos((q.a ** 2 + D * D - q.b ** 2) / (2 * q.a * D)), knee = Math.PI - Math.acos((q.a ** 2 + q.b ** 2 - D * D) / (2 * q.a * q.b)); q.up.rotation.set(-(fwd + bendA), 0, out, 'ZXY'); q.low.rotation.x = knee; q.foot.rotation.set(fwd + bendA - knee + v[3] * R, 0, 0); });
    // face
    eyes.forEach((e, i) => { const lid = Math.min(1, Math.max(i ? f.lidL : f.lidR, 0)); e.ball.rotation.set(-f.gazeY * 0.42, f.gazeX * 0.5, 0); e.up.rotation.x = (-54 + 72 * lid) * R; e.lo.rotation.x = (60 - 44 * Math.max(lid ** 2, f.squint)) * R; });
    brows.forEach((g, i) => { const k = i ? 1 : -1, x = k * A * d.eyeSpacing, y = B * 0.04 + es * (1.72 + 0.36 * f.brow - 0.22 * Math.abs(f.browTilt)); g.position.set(x, y, surf(x, y) + es * 0.05); g.rotation.set(-0.25, k * 0.38, k * f.browTilt * 0.5); });
    mouth(f);
  };
  pose(REST);
  return { root, pose, head, chest, handR: arms[0].grip, handL: arms[1].grip, height: H, headY: H - headH / 2 };
};
export type Character = ReturnType<typeof buildCharacter>;
