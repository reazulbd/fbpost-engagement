// The film as data. Times are seconds from the start; with a voiceover, take them from words.json.
import { Key, } from './acting';
import { CAST } from './design';
import type { Moonfall } from './sets';
import type { SETS } from './sets';
import type { LOOKS } from './Film';
type Id = keyof typeof CAST;
/** x, z = place on the floor, turn = degrees (0 looks at +z, 90 looks to the right), walk = [to x, to z, start time, cm per second] */
export type Actor = { who: Id; x: number; z: number; turn: number; act: Key[]; walk?: [number, number, number, number]; /** no blinking between these seconds: for a big-eyed moment */ stare?: number[]; speak?: number[][]; /** where the shoes stand while the feet are bare: [x, z, turn]; false = nowhere. Left out = where the feet were */ shoes?: [number, number, number] | false; /** moves the right foot by time, e.g. `tread` from old.ts for the rice pounder */ foot?: (t: number) => number[] };
export type SceneRow = { id: string; from: number; set: keyof typeof SETS; look: keyof typeof LOOKS; cam: number[][]; /** the camera walks with this actor: write the rows as if they stood at 0, 0 */ follow?: Id; /** city only: 'far' (default), 'all' = vehicles also pass in front of the camera, 'none' */ traffic?: 'far' | 'all' | 'none'; /** 1 = calm hand, 3 = running */ handheld?: number; light?: number[]; actors?: Actor[]; product?: boolean; /** seats and mats put into the scene: [kind, x, z, turn]. Seat heights (`seatH`): chair 47, piri 11, mat 1 */ furniture?: ['chair' | 'piri' | 'mat', number, number, number][]; /** river: show the bamboo landing */ ghat?: boolean; /** map and work: rows [time, state 0..10], see map.ts and build.ts */ state?: number[][]; /** the pebble of MOONFALL is thrown in this scene */ throws?: boolean };
/** round moon in the river that a pebble breaks and that heals again, see references/places.md. undefined = plain river */
export const MOONFALL: Moonfall | undefined = undefined as Moonfall | undefined;
/** a big number that runs, e.g. a year: from a to b (seconds), stays until c; `note` = small line above it. Example: { a: 21, b: 24.1, c: 25.2, from: 2027, to: 1520, y: 150, z: 200, note: 'আনুমানিক' } */
export const COUNTS: { a: number; b: number; c: number; from: number; to: number; y: number; z: number; note?: string }[] = [];
export const END = 14;
// cam: rows [time, azimuth, elevation, distance, target x, y, z, picture shift down (px), blur, lens zoom, roll], or a ready move from camera.ts:
//   cam: cam.zoomIn(4, 7, { at: [30, 60], h: 168, from: 'full', to: 'face' }). One move per scene. All rows of a scene have the same length.
export const SCENES: SceneRow[] = [
  { id: 'river', from: 0, set: 'river', look: 'moon', cam: [[0, 20, 6, 1250, 20, 190, 0, 0, 1], [3.6, 12, 6, 920, 70, 130, 0, 0, 1.2]], actors: [{ who: 'tota', x: 172, z: 0, turn: -70, act: [{ t: 0, pose: 'stand', face: 'neutral' }] }, { who: 'nuri', x: 60, z: 14, turn: 30, act: [{ t: 0, pose: 'stand', face: 'neutral' }] }] },
  { id: 'yard', from: 3.6, set: 'yard', look: 'moon', cam: [[3.6, 6, 7, 700, 20, 115, -60, 0, 2], [8, 2, 5, 540, 20, 105, 0, 0, 2.5]], actors: [{ who: 'gofur', x: 78, z: -170, turn: 4, walk: [30, 60, 3.6, 76], act: [{ t: 3.6, pose: 'guard', face: 'neutral' }, { t: 7.1, pose: 'guardShock', face: 'surprised', d: 0.35 }] }] },
  { id: 'close', from: 8, set: 'yard', look: 'moon', cam: [[8, 16, 1, 175, 32, 150, 60, 40, 5], [10.6, 8, 1, 150, 30, 151, 60, 40, 5]], actors: [{ who: 'gofur', x: 30, z: 60, turn: 4, speak: [[8.4, 10.4]], act: [{ t: 8, pose: 'guard', face: 'surprised' }, { t: 9.1, pose: 'guard', face: 'happy' }] }] },
  { id: 'bazar', from: 10.6, set: 'bazar', look: 'dusk', cam: [[10.6, -10, 5, 700, 0, 120, -60, 0, 2], [14, 0, 5, 620, 4, 115, -50, 0, 2]], actors: [{ who: 'shiuli', x: 6, z: -20, turn: -30, act: [{ t: 10.6, pose: 'explain', face: 'happy' }] }, { who: 'moti', x: -88, z: -30, turn: 25, act: [{ t: 10.6, pose: 'lean', face: 'neutral' }] }, { who: 'bablu', x: 330, z: 40, turn: -80, walk: [92, 30, 10.6, 130], act: [{ t: 10.6, pose: 'stand', face: 'happy' }, { t: 12.6, pose: 'cheer', face: 'laugh' }] }] },
];
// Titles: s = words (* = highlighted), a / b = on / off, at = when each word is spoken, y = px at 1350 high, z = size. `{id}` becomes the character's name
export type Title = { s: string; a: number; b: number; y: number; z: number; at?: number[]; red?: boolean; /** white words in every light */ white?: boolean; /** soft dark cloud behind the line, for text on bright clothes or walls */ shade?: boolean };
export const TITLES: Title[] = [
  { s: '*{tota}', a: 1.2, b: 3.4, y: 1040, z: 64 }, { s: '*{gofur}', a: 5, b: 7.8, y: 1040, z: 64 }, { s: '*{shiuli}, *{moti}', a: 11, b: 13.8, y: 1040, z: 60 },
];
export const ORDER = { from: 1e9, logo: 0, button: 0, contact: 0 }; // order screen of an ad: set `from` to when it starts
