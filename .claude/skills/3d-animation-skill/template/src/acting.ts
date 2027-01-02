// Poses, emotions, walking, blinking and talking. Everything is a pure function of time.
import mouthData from './mouth.json';
export type Arm = number[]; // [forward, sideways, twist, elbow, wrist, fist 0-1] in degrees
export type Foot = number[]; // [forward cm, up cm, outward cm, toe down degrees]
export type Leg = number[]; // used when sitting or lying, in leg lengths: [forward, up, outward], then degrees: [knee outward, foot outward, foot on its side, toe down]
export type Pose = {
  /** sitting and lying: seat 0-1 · seatH = height of what one sits or lies on in cm · chair 1 = add the height of the own knee · hang 1 = feet on the floor in front of the seat · back = hips behind the place of the feet, in leg lengths */
  seat: number; seatH: number; chair: number; hang: number; back: number; legL: Leg; legR: Leg;
  /** lay [0-1, roll: 0 on the back, 90 on the own left side, -90 on the right] · pillow in cm · rest [L, R] 0-1 = hand on the own knee · empty 1 = hands empty, hat off when lying · breath = chest */
  lay: number[]; pillow: number; rest: number[]; empty: number; breath: number; /** 1 = shoes off; lying and sitting with the feet on a bed do this by themselves */ barefoot: number;
  bodyY: number; hipTurn: number; lean: number; twist: number; sway: number; stretch: number; headPitch: number; headYaw: number; headTilt: number; armL: Arm; armR: Arm; footL: Foot; footR: Foot;
  smile: number; open: number; wide: number; brow: number; browTilt: number; lidL: number; lidR: number; squint: number; gazeX: number; gazeY: number };
export const REST: Pose = { seat: 0, seatH: 0, chair: 0, hang: 0, back: 0, legL: [0, 0, 0, 0, 0, 0, 0], legR: [0, 0, 0, 0, 0, 0, 0], lay: [0, 0], pillow: 0, rest: [0, 0], empty: 0, breath: 0, barefoot: 0, bodyY: -0.1, hipTurn: 0, lean: 0, twist: 0, sway: 0, stretch: 1, headPitch: 0, headYaw: 0, headTilt: 0, armL: [4, 14, 0, 12, 0, 0.25], armR: [4, 14, 0, 12, 0, 0.25], footL: [0, 0, 1, 0], footR: [0, 0, 1, 0], smile: 0.25, open: 0, wide: 0, brow: 0, browTilt: 0, lidL: 0.06, lidR: 0.06, squint: 0, gazeX: 0, gazeY: 0 };
type Part = Partial<Pose>;
/** body only. Add your own; `armL` is the character's own left, which is on the right of the picture */
export const POSES = {
  stand: {}, 
  wave: { armR: [6, 72, -84, 82, 0, -0.05], sway: 3, headTilt: -6 },
  point: { armL: [78, 24, 0, 6, 0, 0.35], lean: 4, headYaw: 14 },
  think: { armR: [48, 6, 38, 118, 10, 0.6], armL: [22, 4, 40, 78, 0, 0.4], headTilt: 9, headPitch: -6 },
  cheer: { armL: [8, 152, 0, 18, 0, 0.8], armR: [8, 152, 0, 18, 0, 0.8], lean: -5, headPitch: -9, stretch: 1.03 },
  shock: { armL: [30, 42, 0, 88, 0, -0.05], armR: [30, 42, 0, 88, 0, -0.05], lean: -9, bodyY: -1.5, headPitch: -4 },
  slump: { lean: 13, headPitch: 17, armL: [14, 5, 0, 8, 0, 0.1], armR: [14, 5, 0, 8, 0, 0.1], stretch: 0.97, bodyY: -1 },
  hips: { armL: [-14, 48, 74, 96, 0, 0.8], armR: [-14, 48, 74, 96, 0, 0.8], lean: -3 },
  guard: { armL: [24, 26, 0, 40, 0, 0.8], armR: [4, 4, -20, 84, 0, 0.8] },
  guardShock: { armL: [58, 34, 0, 62, 0, 0.8], armR: [14, 6, -20, 92, 0, 0.8], lean: -8, bodyY: -2, headPitch: -3 },
  sing: { armR: [6, 40, 12, 96, 0, 0.8], armL: [30, 78, -70, 88, 0, -0.05], headPitch: -8, headTilt: 7, sway: 2 },
  lean: { armR: [14, 14, 0, 14, 0, 0.8], armL: [6, 12, 0, 16, 0, 0.3], sway: -1.5 },
  hold: { armL: [36, 8, 22, 74, 0, 0.35], armR: [36, 8, 22, 74, 0, 0.35] },
  /* throwing something with the right hand: lift, wind up, let go */ beckon: { armR: [82, 12, 0, 46, -10, 0], armL: [12, 16, 0, 24, 0, 0.2], lean: 5, headPitch: 9 },
  windup: { armR: [148, 34, 0, 82, 0, 0.8], armL: [34, 22, 0, 30, 0, 0.2], lean: -7, twist: -20, headPitch: 6 },
  toss: { armR: [92, 8, 0, 12, 0, 0], armL: [-14, 18, 0, 20, 0, 0.2], lean: 13, twist: 16, headPitch: 6 },
  pointUp: { armR: [138, 16, 0, 8, 0, 0.35], lean: -5, headPitch: -20 },
  explain: { armL: [34, 26, -25, 72, -10, 0], armR: [30, 20, -10, 60, 0, 0.1], headTilt: 4 },
  // ---- sitting. `more: { chair: 0, seatH: 48 }` for a real bench or bed of 48 cm; `seatH` alone for a floor that is raised
  sit: { seat: 1, chair: 1, hang: 1, back: 0.5, legL: [0.04, 0, 0.02, 7, 8, 0, 0], legR: [0, 0, 0.01, 5, 6, 0, 0], rest: [1, 1], lean: 3, empty: 1 },
  sitTalk: { seat: 1, chair: 1, hang: 1, back: 0.5, legL: [0.04, 0, 0.02, 7, 8, 0, 0], legR: [0, 0, 0.01, 5, 6, 0, 0], rest: [1, 0], armR: [34, 20, -10, 64, 0, 0.1], lean: 6, headTilt: 4, empty: 1 },
  sitCross: { seat: 1, back: 0.2, legL: [0.16, 0, -0.25, 78, -82, 50, 0], legR: [0.27, 0, -0.2, 78, -78, 50, 0], rest: [1, 1], lean: 4, empty: 1 },
  sitFloor: { seat: 1, back: 0.5, legL: [0.47, 0.02, 0.03, 10, 14, 0, -22], legR: [0.43, 0.018, 0.02, 10, 10, 0, -18], rest: [1, 1], lean: 12, empty: 1 },
  squat: { seat: 1, seatH: 11, back: 0.24, legL: [0.16, 0, 0.05, 16, 14, 0, 0], legR: [0.12, 0, 0.05, 16, 12, 0, 0], rest: [1, 1], lean: 15, headPitch: -6, empty: 1 },
  // ---- lying: feet towards +z, head towards -z
  lieBack: { seat: 1, lay: [1, 0], back: 0.5, legL: [0.47, 0, 0.05, 8, 14, 0, 28], legR: [0.45, 0, 0.03, 8, 10, 0, 30], armL: [-7, 20, 0, 12, 0, 0.3], armR: [9, 16, 63, 82, 0, 0.1], empty: 1, barefoot: 1 },
  lieSide: { seat: 1, lay: [1, 90], back: 0.5, legL: [0.22, 0, 0, 0, 0, 0, 30], legR: [0.1, 0, 0, 0, 0, 0, 30], armL: [78, 6, 0, 96, 0, 0.3], armR: [20, -14, 0, 46, 0, 0.3], lean: 10, headPitch: 8, empty: 1, barefoot: 1 },
} satisfies Record<string, Part>;
/** face only */
export const FACES = {
  neutral: { smile: 0.6 },
  happy: { smile: 0.95, open: 0.42, brow: 0.35, squint: 0.35 },
  laugh: { smile: 1, open: 0.8, brow: 0.5, lidL: 0.95, lidR: 0.95, squint: 0.7 },
  sad: { smile: -0.8, brow: 0.05, browTilt: -0.85, lidL: 0.32, lidR: 0.32, gazeY: -0.45 },
  angry: { smile: -0.65, brow: -0.55, browTilt: 0.95, squint: 0.55, lidL: 0.22, lidR: 0.22, wide: 0.1 },
  surprised: { smile: 0, open: 0.72, wide: -0.75, brow: 1, lidL: -0.1, lidR: -0.1 },
  worried: { smile: -0.4, open: 0.08, brow: 0.45, browTilt: -0.7 },
  thinking: { smile: -0.12, wide: -0.35, brow: 0.35, browTilt: 0.15, gazeX: 0.5, gazeY: 0.65 },
  sleepy: { smile: 0, lidL: 0.66, lidR: 0.66, brow: -0.1, gazeY: -0.3 },
  asleep: { smile: 0.25, lidL: 1, lidR: 1, brow: -0.1 },
  wink: { smile: 0.9, open: 0.15, lidL: 1, brow: 0.3 },
} satisfies Record<string, Part>;
const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: Pose, b: Pose, x: number): Pose => { const o: any = {}; for (const k of Object.keys(a) as (keyof Pose)[]) { const p = a[k] as any, q = b[k] as any; o[k] = Array.isArray(p) ? p.map((v: number, i: number) => v + (q[i] - v) * x) : p + (q - p) * x; } return o; };

/** One line of acting: at `t` go to this pose and this face, taking `d` seconds (default 0.45). `more` changes single joints. */
export type Key = { t: number; pose?: keyof typeof POSES; face?: keyof typeof FACES; more?: Part; d?: number; /** move there during this key: [x, z, turn], e.g. from the edge of a bed to the middle of it */ to?: [number, number, number] };
/** reads the keys: a small wind-up the other way, then past the pose, then settles */
export const act = (keys: Key[], t: number): Pose => { let cur = REST, last = REST, body: Part = {}, face: Part = FACES.neutral, seat: Part = {}; keys.forEach((k, i) => { if (k.pose) { body = POSES[k.pose]; seat = {}; } for (const n of ['seatH', 'chair', 'pillow'] as const) if (k.more?.[n] !== undefined) seat[n] = k.more[n]; /* a key that only changes the face stays on the same seat */ if (k.face) face = FACES[k.face]; const to: Pose = { ...REST, ...face, ...body, ...seat, ...k.more }; if (to.seat > 0 && to.hang < 0.5 && to.seatH > 20 && k.more?.barefoot === undefined) to.barefoot = 1; /* feet on a bed: shoes off first */ const was = last; last = to; if (!i) { cur = to; return; }
  // sitting down, lying down, getting up: slow and without a spring; the upper body leans forward while the hips go down or up
  const sits = Math.abs(to.seat - was.seat) > 0.5, lies = Math.abs(to.lay[0] - was.lay[0]) > 0.5 || Math.abs(to.lay[1] - was.lay[1]) > 20 || (to.seat > 0 && to.legL[3] !== was.legL[3]);
  if (sits || lies) { const x = c01((t - k.t) / (k.d ?? (lies ? 1.7 : 1.15))), e = x * x * x * (x * (x * 6 - 15) + 10); if (x <= 0) return; const m = mix(cur, to, e), arc = Math.sin(e * Math.PI); cur = { ...m, lean: m.lean + (sits && !lies ? 30 : 0) * arc, headPitch: m.headPitch - (sits && !lies ? 12 : 0) * arc, rest: m.rest.map((v) => v * v) }; return; }
  const x = (t - k.t) / (k.d ?? 0.45); if (x <= 0) return; const e = x < 0.18 ? -0.07 * Math.sin((x / 0.18) * Math.PI) : 1 - Math.exp(-6 * (x - 0.18)) * Math.cos(7.2 * (x - 0.18)); const m = mix(cur, to, e), calm = mix(cur, to, c01(e)); cur = { ...m, open: calm.open, lidL: calm.lidL, lidR: calm.lidR, squint: calm.squint, footL: calm.footL, footR: calm.footR, seat: calm.seat, seatH: calm.seatH, chair: calm.chair, hang: calm.hang, back: calm.back, legL: calm.legL, legR: calm.legR, lay: calm.lay, pillow: calm.pillow, rest: calm.rest, empty: calm.empty, barefoot: calm.barefoot }; }); return cur; };
/** swings a raised right arm (pose 'wave') from the elbow while `on` is 1 */
export const waving = (f: Pose, t: number, on = 1): Pose => ({ ...f, armR: [f.armR[0], f.armR[1], f.armR[2], f.armR[3] + on * 20 * Math.sin(t * 11), ...f.armR.slice(4)] });
/** breathing, tiny weight shifts and blinks: put it on last, so nobody ever stands frozen. `seed` keeps two characters out of step */
export const alive = (f: Pose, t: number, seed = 0): Pose => { const cyc = 3.1, q = t + seed * 1.37, n = Math.floor(q / cyc), at = 0.6 + 1.9 * Math.abs(Math.sin(n * 12.9 + seed)), u = q - n * cyc - at, b = u > 0 && u < 0.2 ? Math.sin((u / 0.2) * Math.PI) ** 0.6 : 0; if (f.lay[0] > 0.5) return { ...f, breath: 0.035 * Math.sin(q * 1.7), lidL: Math.max(f.lidL, b), lidR: Math.max(f.lidR, b) }; return { ...f, stretch: f.stretch * (1 + 0.006 * Math.sin(q * 2.1)), sway: f.sway + 0.9 * Math.sin(q * 0.8), headTilt: f.headTilt + 1.1 * Math.sin(q * 0.63 + 1), headPitch: f.headPitch + 0.8 * Math.sin(q * 1.07), lidL: Math.max(f.lidL, b), lidR: Math.max(f.lidR, b) }; };
/** mouth from the voice (src/mouth.json, written by tools/mouth.py). `turns` = [[from, to], ...] when this character speaks */
export const talk = (f: Pose, t: number, turns: number[][]): Pose => { const d = mouthData as { fps: number; open: number[]; wide: number[] }; if (!d.open.length || !turns.some(([a, b]) => t >= a && t <= b)) return f; const x = Math.max(0, Math.min(d.open.length - 1.001, t * d.fps)), i = Math.floor(x), v = (a: number[]) => a[i] + ((a[i + 1] ?? a[i]) - a[i]) * (x - i), o = v(d.open); return { ...f, open: Math.max(f.open * 0.35, o * 0.75), wide: f.wide * 0.5 + v(d.wide) * 0.6 * Math.min(1, o * 3), headPitch: f.headPitch + 2.5 * (o - 0.3), brow: f.brow + 0.25 * Math.max(0, o - 0.6) }; };
/** Walking without sliding feet. Move the character `speed` cm per second along its own forward direction while you use it.
 *  amount 0-1 fades it in and out. Returns the body on top of `f`; the face stays as it was. */
export const walk = (f: Pose, t: number, speed: number, stride = 26, amount = 1): Pose => { const ph = (speed * t) / (stride * 2), foot = (o: number, base: Foot): Foot => { const u = (((ph + o) % 1) + 1) % 1; let z: number, y = 0, toe = 0; if (u < 0.5) z = stride / 2 - u * 2 * stride; else { const v = (u - 0.5) * 2, e = v * v * (3 - 2 * v); z = -stride / 2 + e * stride; y = Math.sin(v * Math.PI) * stride * 0.24; toe = 32 * Math.sin(v * Math.PI) * (1 - v) - 12 * Math.sin(v * Math.PI) * v; } return [z * amount + base[0] * (1 - amount), y * amount, base[2], toe * amount]; }, s = Math.sin((ph + 0.25) * Math.PI * 2), L = f.armL, Q = f.armR; return { ...f, footL: foot(0, f.footL), footR: foot(0.5, f.footR), bodyY: f.bodyY - amount * (1.5 + 0.9 * Math.cos(ph * Math.PI * 4)), hipTurn: f.hipTurn - amount * 6 * s, twist: f.twist + amount * 10 * s, lean: f.lean + amount * 4, sway: f.sway + amount * 2 * Math.cos(ph * Math.PI * 2), armL: [L[0] - amount * 30 * s, ...L.slice(1, 3), L[3] + amount * 18, ...L.slice(4)], armR: [Q[0] + amount * 30 * s, ...Q.slice(1, 3), Q[3] + amount * 18, ...Q.slice(4)] }; };
