// The film as data. Times are seconds from the start; with a voiceover, take them from words.json.
import { Key } from './acting';
export const SCENES = { enter: 0, drop: 3, close: 5.6, end: 7.8 };
export type Scene = keyof typeof SCENES;
export const END = 11;

// Camera: [time, azimuth, elevation, distance, target x, y, z, picture shift down (px), blur]. One smooth move per scene.
// Table top is y = 0, floor is y = -45. A 110 cm character fills the picture at about 260.
export const CAMERA: Record<Scene, number[][]> = {
  enter: [[0, -14, 5, 430, 70, 14, 30, 60, 5], [3, -4, 5, 380, 52, 10, 20, 60, 5]],
  drop: [[3, 4, 6, 330, 44, 6, 20, 70, 5], [5.6, 8, 6, 300, 44, 8, 20, 70, 5]],
  close: [[5.6, 14, 1, 150, 84, 40, 30, 40, 8], [7.8, 6, 1, 135, 84, 42, 30, 40, 8]],
  end: [[7.8, 18, 9, 92, 0, 7, 0, 60, 10], [11, -6, 9, 78, 0, 7, 0, 50, 10]],
};

// Acting. `x` is where the walk starts and ends; after that the keys take over.
export const WALK = { from: 180, to: 84, z: 30, t0: 0, speed: 58 };
export const ACT: Key[] = [
  { t: 0, pose: 'stand', face: 'neutral' },
  { t: 2.5, pose: 'think', face: 'thinking' },
  { t: 3.3, pose: 'shock', face: 'surprised', d: 0.35 },
  { t: 4.5, pose: 'cheer', face: 'happy' },
  { t: 5.6, pose: 'explain', face: 'happy' },
  { t: 6.8, pose: 'explain', face: 'laugh' },
];
export const SPEAK: number[][] = [[5.6, 7.8]]; // [from, to] when the character is the one talking

// Titles: s = words (* = highlighted), a / b = on / off, at = when each word is spoken, y = px at 1350 high, z = size
export type Title = { s: string; a: number; b: number; y: number; z: number; at?: number[]; red?: boolean };
export const TITLES: Title[] = [
  { s: 'আমার *গল্প', a: 0.4, b: 2.8, y: 60, z: 120 },
  { s: 'নতুন *পণ্য', a: 8.2, b: 99, y: 60, z: 120 },
];
export const ORDER = { logo: 8.6, button: 9.2, contact: 9.6 };
