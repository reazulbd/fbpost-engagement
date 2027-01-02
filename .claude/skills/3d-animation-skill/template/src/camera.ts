// Camera moves. Every function returns camera rows for `cam` in timeline.ts:
//   [time, azimuth, elevation, distance, target x, y, z, picture shift, blur, lens zoom, roll]
// Example: cam: cam.zoomIn(4, 7, { at: [30, 60], h: 168, from: 'full', to: 'face', az: 12 })
// Moves start and stop softly. Several moves in one scene: [...cam.hold(...), ...cam.zoomIn(...)], times must go up.
import { HT, W } from './config';
import { fbm } from './kit3d';
export type Size = 'place' | 'group' | 'full' | 'half' | 'face' | 'eyes';
/** at = [x, z] of the person on the floor, h = their height, floor = height of the floor, az = from which side (0 front), el = from how high */
export type Aim = { at?: number[]; h?: number; floor?: number; az?: number; el?: number; blur?: number; size?: Size };
const wideF = Math.max(1, (W / HT) / (9 / 16)), ease = (x: number) => x * x * x * (x * (6 * x - 15) + 10), mix = (a: number, b: number, x: number) => a + (b - a) * x;
/** distance and target height for a shot size. Portrait and landscape both fit */
export const shot = (size: Size, o: Aim = {}): number[] => { const h = o.h ?? 160, [d, y, b] = ({ place: [h * 6.2, h * 0.85, 0.8], group: [h * 4.2, h * 0.68, 1.6], full: [h * 2.9, h * 0.52, 2.4], half: [h * 1.65, h * 0.74, 4], face: [h * 0.98, h * 0.87, 6], eyes: [h * 0.56, h * 0.885, 7] } as Record<Size, number[]>)[size], [x, z] = o.at ?? [0, 0]; return [0, o.az ?? 0, o.el ?? (size === 'place' ? 6 : 3), d / (size === 'place' || size === 'group' ? wideF : 1), x, (o.floor ?? 0) + y, z, 0, o.blur ?? b, 1, 0]; };
/** rows along a soft curve from one camera to the other; distance and lens change in proportion, so a zoom feels even */
const go = (t0: number, t1: number, a: number[], b: number[], n = 10): number[][] => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = ease(u); return a.map((v, c) => (c === 0 ? mix(t0, t1, u) : c === 3 || c === 9 ? v * (b[c] / v) ** e : mix(v, b[c], e))); });
const with_ = (r: number[], i: Record<number, number>) => r.map((v, k) => i[k] ?? v);
type Z = Aim & { from?: Size; to?: Size };
export const cam = {
  /** stands still, with a breath of movement */
  hold: (t0: number, t1: number, o: Aim) => { const a = shot(o.size ?? 'full', o); return go(t0, t1, a, with_(a, { 3: a[3] * 0.985 }), 3); },
  /** walks towards the person */
  zoomIn: (t0: number, t1: number, o: Z) => go(t0, t1, shot(o.from ?? 'full', o), shot(o.to ?? 'face', o)),
  /** walks away and shows where we are */
  zoomOut: (t0: number, t1: number, o: Z) => go(t0, t1, shot(o.from ?? 'face', o), shot(o.to ?? 'place', o)),
  /** quick comic zoom on the face; keep it under 0.4 s */
  crashZoom: (t0: number, t1: number, o: Z) => go(t0, t1, shot(o.from ?? 'half', o), shot(o.to ?? 'eyes', o), 6),
  /** only the lens zooms, the camera stands still: background comes closer too */
  lens: (t0: number, t1: number, o: Aim & { zoom?: number }) => { const a = shot(o.size ?? 'full', o), f = shot(o.size ?? 'full', o); f[9] = o.zoom ?? 2; f[5] = (o.floor ?? 0) + (o.h ?? 160) * mix(0.52, 0.87, Math.min(1, (f[9] - 1) / 1.6)); return go(t0, t1, a, f); },
  /** the person stays the same size while the world behind stretches: fear, sudden insight */
  dollyZoom: (t0: number, t1: number, o: Aim & { by?: number }) => { const a = shot(o.size ?? 'half', o), k = o.by ?? 2.2; a[3] *= k; a[9] = k; return go(t0, t1, a, with_(a, { 3: a[3] / k, 9: 1 })); },
  /** turns from one point to another: from = [x, z], at = where it ends */
  pan: (t0: number, t1: number, o: Aim & { from: number[] }) => { const s = o.size ?? 'group'; return go(t0, t1, shot(s, { ...o, at: o.from }), shot(s, o)); },
  /** looks from the ground or feet up to the face */
  tiltUp: (t0: number, t1: number, o: Aim) => { const a = shot(o.size ?? 'half', o); return go(t0, t1, with_(a, { 5: (o.floor ?? 0) + (o.h ?? 160) * 0.08 }), a); },
  tiltDown: (t0: number, t1: number, o: Aim) => cam.tiltUp(t0, t1, o).map((r, i, l) => [r[0], ...l[l.length - 1 - i].slice(1)]),
  /** half or full circle around the person: turn = degrees */
  orbit: (t0: number, t1: number, o: Aim & { turn?: number }) => { const a = shot(o.size ?? 'full', o), k = (o.turn ?? 60) / 2; return go(t0, t1, with_(a, { 1: a[1] - k }), with_(a, { 1: a[1] + k }), 14); },
  /** like a crane: starts high over the place, comes down to the person. up = degrees */
  crane: (t0: number, t1: number, o: Z & { up?: number }) => go(t0, t1, with_(shot(o.from ?? 'place', o), { 2: o.up ?? 32 }), shot(o.to ?? 'full', o)),
  craneUp: (t0: number, t1: number, o: Z & { up?: number }) => go(t0, t1, shot(o.from ?? 'full', o), with_(shot(o.to ?? 'place', o), { 2: o.up ?? 32 })),
  /** slides sideways past the place. by = cm to the right */
  slide: (t0: number, t1: number, o: Aim & { by?: number }) => { const a = shot(o.size ?? 'group', o), k = (o.by ?? 160) / 2, A = ((o.az ?? 0) * Math.PI) / 180; return go(t0, t1, with_(a, { 4: a[4] - k * Math.cos(A), 6: a[6] + k * Math.sin(A) }), with_(a, { 4: a[4] + k * Math.cos(A), 6: a[6] - k * Math.sin(A) })); },
};
/** held by hand: small wandering of the picture. amount 1 = calm, 3 = running. Pure function of t */
export const handheld = (r: number[], t: number, amount: number) => { const n = (k: number, s: number) => (fbm(t * s + k * 31.7, k * 7.3) - 0.5) * 2 * amount, q = [...r]; q[1] += n(1, 0.7) * 0.5; q[2] += n(2, 0.8) * 0.35; q[5] += n(3, 1.1) * r[3] * 0.005; q[4] += n(4, 0.9) * r[3] * 0.005; q[10] = (q[10] ?? 0) + n(5, 0.6) * 0.45; return q; };
