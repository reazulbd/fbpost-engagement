// The film as data. Times are seconds from the start; with a voiceover, take them from words.json.
import { Key, } from './acting';
import { CAST } from './design';
import type { Moonfall } from './sets';
import type { SETS } from './sets';
import { dive } from './map';
import { tread } from './old';
import type { LOOKS } from './Film';
type Id = keyof typeof CAST;
/** x, z = place on the floor, turn = degrees (0 looks at +z, 90 looks to the right), walk = [to x, to z, start time, cm per second] */
export type Actor = { who: Id; x: number; z: number; turn: number; act: Key[]; walk?: [number, number, number, number]; /** no blinking between these seconds: for a big-eyed moment */ stare?: number[]; speak?: number[][]; /** where the shoes stand while the feet are bare: [x, z, turn]; false = nowhere. Left out = where the feet were */ shoes?: [number, number, number] | false; /** moves the right foot by time, e.g. tread from old.ts for the rice pounder */ foot?: (t: number) => number[] };
export type SceneRow = { id: string; from: number; set: keyof typeof SETS; look: keyof typeof LOOKS; cam: number[][]; /** the camera walks with this actor: write the rows as if they stood at 0, 0 */ follow?: Id; /** city only: 'far' (default), 'all' = vehicles also pass in front of the camera, 'none' */ traffic?: 'far' | 'all' | 'none'; /** 1 = calm hand, 3 = running */ handheld?: number; light?: number[]; actors?: Actor[]; product?: boolean; /** seats and mats put into the scene: [kind, x, z, turn]. Seat heights (`seatH`): chair 47, piri 11, mat 1 */ furniture?: ['chair' | 'piri' | 'mat', number, number, number][]; /** river: show the bamboo landing */ ghat?: boolean; /** map and work: rows [time, state 0..10], see map.ts and build.ts */ state?: number[][]; /** the pebble of MOONFALL is thrown in this scene */ throws?: boolean };
/** round moon in the river that a pebble breaks and that heals again, see references/places.md. undefined = plain river */
export const MOONFALL: Moonfall | undefined = undefined as Moonfall | undefined;
/** a big number that runs, e.g. a year: from a to b (seconds), stays until c; `note` = small line above it */
export const COUNTS: { a: number; b: number; c: number; from: number; to: number; y: number; z: number; note?: string }[] = [{ a: 21, b: 24.1, c: 25.2, from: 2027, to: 1520, y: 150, z: 200, note: 'আনুমানিক' }];
export const END = 117.4;
// cam: rows [time, azimuth, elevation, distance, target x, y, z, picture shift down (px), blur, lens zoom, roll], or a ready move from camera.ts:
//   cam: cam.zoomIn(4, 7, { at: [30, 60], h: 168, from: 'full', to: 'face' }). One move per scene. All rows of a scene have the same length.
const WOMAN: Actor = { who: 'jomila', x: 150, z: 9, turn: -90, foot: tread, act: [{ t: 0, pose: 'hold', face: 'neutral', more: { lean: 4, headPitch: 10 } }] };
const back = (who: Id, x: number, z: number, turn: number): Actor => ({ who, x, z, turn, act: [{ t: 0, pose: 'stand', face: 'neutral' }] });
const CROWD: Actor[] = [back('moti', -130, 300, 184), back('nuri', -50, 330, 176), back('jomila', 30, 290, 172), back('rahim', -230, 270, 170), back('bablu', -300, 330, 165), back('salma', 120, 320, 190)];
export const SCENES: SceneRow[] = [
  { id: 'hook', from: 0, set: 'work', look: 'moon', cam: [[0, -40, 9, 2500, 0, 330, -430, 0, 0.2], [2.9, -28, 12, 2150, 0, 340, -430, 0, 0.2], [4.75, -24, 14, 2000, 0, 350, -430, 0, 0.2]], state: [[0, 3.3, 0, 3], [2.55, 5.3, 0, 3], [2.95, 5.4, 0, 3], [4.75, 5.4, 0, 3]], light: [0, 250, -500, 1150] },
  { id: 'blank', from: 4.75, set: 'work', look: 'moon', cam: [[4.75, 10, 4, 1000, 150, 250, 0, 0, 0.5], [7.7, 2, 6, 720, 210, 290, 0, 0, 0.5]], state: [[4.75, 9.4, 2.5], [7.7, 9.4, 2.5]], light: [0, 250, -500, 1150] },
  { id: 'today', from: 7.7, set: 'shahi', look: 'sun', cam: [[7.7, -34, 5, 1700, -260, 330, -300, 0, 0.3], [11.15, -42, 11, 2700, -230, 330, -420, 0, 0.3]] },
  { id: 'recall', from: 11.15, set: 'dhenki', look: 'moon', cam: [[11.15, 40, 11, 1100, 10, 90, -60, 0, 0.8], [14.85, 31, 9, 800, 30, 62, -30, 0, 1]], state: [[11.15, 11.3], [14.85, 11.3]], light: [0, 80, -40, 620], actors: [WOMAN] },
  { id: 'says', from: 14.85, set: 'shahi', look: 'golden', cam: [[14.85, -20, 4, 2050, -60, 420, -330, 0, 0.3], [17.2, -30, 1, 1650, -140, 430, -330, 0, 0.3]] },
  { id: 'noplate', from: 17.2, set: 'finished', look: 'sun', cam: [[17.2, -10, 4, 1000, 0, 200, 0, 0, 0.5], [20.95, 6, 2, 680, 0, 380, 0, 0, 0.6]], state: [[17.2, 0], [20.95, 0]], light: [0, 250, -300, 900] },
  { id: 'years', from: 20.95, set: 'peel', look: 'moon', cam: [[20.95, -40, 7, 2900, 50, 330, -800, 0, 0.3], [25.2, -48, 9, 2500, 50, 330, -850, 0, 0.3]], state: [[20.95, 0], [21.3, 0], [24.1, 1], [25.2, 1]], light: [-150, 200, -930, 1200] },
  { id: 'sultan', from: 25.2, set: 'past', look: 'sun', cam: [[25.2, 31, 9, 1330, -903, 195, -710, 0, 0.4], [31.7, 24, 6, 800, -905, 180, -720, 0, 0.5]], state: [[25.2, 1], [31.7, 1]], light: [-850, 100, -600, 800] },
  { id: 'peel', from: 31.7, set: 'peel', look: 'sun', cam: [[31.7, -32, 7, 2500, 0, 330, -700, 0, 0.3], [36.15, -44, 10, 2750, 60, 330, -800, 0, 0.3]], state: [[31.7, 0], [33, 0], [35.6, 1], [36.15, 1]], light: [-150, 200, -930, 1200] },
  { id: 'brick', from: 36.15, set: 'finished', look: 'sun', cam: [[36.15, 24, 3, 520, 330, 240, 0, 0, 0.8], [38.9, 14, 5, 700, 220, 250, 0, 0, 0.6]], state: [[36.15, 0], [38.9, 0]], light: [0, 250, -500, 1150] },
  { id: 'thick', from: 38.9, set: 'finished', look: 'sun', cam: [[38.9, 52, 26, 1500, 180, 370, -80, 0, 0.4], [41.1, 44, 34, 950, 200, 380, -80, 0, 0.5]], state: [[38.9, 0, 0, 0, 0, 0], [39.7, 1900, 0, 0, 0, 0], [40, 1900, 0, 0, 0, 1], [41.1, 1900, 0, 0, 0, 1]], light: [0, 250, -500, 1150] },
  { id: 'towers', from: 41.1, set: 'finished', look: 'sun', cam: [[41.1, -52, 14, 2300, -250, 330, -350, 0, 0.3], [43.3, -36, 17, 2700, 0, 330, -450, 0, 0.3]], state: [[41.1, 0], [43.3, 0]], light: [0, 250, -500, 1150] },
  { id: 'inside', from: 43.3, set: 'finished', look: 'sun', cam: [[43.3, -20, 36, 2700, 0, 260, -480, 0, 0.3], [45.6, -12, 46, 2100, 0, 120, -500, 0, 0.4], [48.2, -2, 42, 1900, 0, 120, -500, 0, 0.4], [51.4, 14, 34, 2600, 0, 330, -480, 0, 0.3]], state: [[43.3, 0], [44.6, 1900], [48.4, 1900], [49.9, 0], [51.4, 0]], light: [0, 250, -500, 1150] },
  { id: 'mihrab', from: 51.4, set: 'finished', look: 'sun', cam: [[51.4, 16, 32, 1700, 0, 170, -800, 0, 0.4], [53.6, 4, 26, 1500, 0, 170, -850, 0, 0.4], [55.6, 0, 22, 900, 0, 170, -850, 0, 0.5]], state: [[51.4, 1900, 0], [51.9, 1900, 0], [53.5, 1900, 3], [55.6, 1900, 3]], light: [0, 250, -500, 1150] },
  { id: 'terra', from: 55.6, set: 'finished', look: 'sun', cam: [[55.6, -16, -4, 560, -60, 270, 0, 0, 0.9], [59.05, 6, 0, 430, 60, 320, 0, 0, 0.9]], state: [[55.6, 0], [59.05, 0]], light: [0, 200, -60, 700] },
  { id: 'museum', from: 59.05, set: 'museum', look: 'lamp', cam: [[59.05, -16, 7, 900, 0, 190, 0, 0, 0.6], [62, 5, 5, 730, 0, 175, 0, 0, 0.8]], light: [0, 120, 0, 420] },
  { id: 'mazar', from: 62, set: 'peel', look: 'sun', cam: [[62, -86, 9, 2480, -2125, 165, -1000, 0, 0.3], [68.9, -94, 13, 2100, -2150, 150, -1000, 0, 0.3]], state: [[62, 0], [68.9, 0]], light: [-2300, 100, -1000, 1100] },
  { id: 'land', from: 68.9, set: 'land', look: 'sun', cam: [[68.9, -32, 13, 1300, 0, 60, 75, 0, 0.2], [75.2, -12, 30, 2700, 0, 20, 75, 0, 0]], state: [[68.9, 0], [71.2, 0], [74, 1], [75.2, 1]], light: [0, 30, 0, 900] },
  { id: 'lost', from: 75.2, set: 'finished', look: 'sun', cam: [[75.2, -12, 6, 2700, 0, 330, -350, 0, 0.3], [81.1, -28, 9, 2450, 0, 330, -400, 0, 0.3]], state: [[75.2, 0, 0, 0], [75.7, 0, 0, 0], [80, 0, 0, 1], [81.1, 0, 0, 1]], light: [0, 250, -500, 1150] },
  { id: 'saved', from: 81.1, set: 'finished', look: 'sun', cam: [[81.1, -30, 7, 2000, -80, 150, -50, 0, 0.3], [87.4, -12, 9, 2400, 0, 190, -150, 0, 0.3]], state: [[81.1, 0, 0, 0.75, 1], [84.5, 0, 0, 0.28, 1], [87.4, 0, 0, 0, 1]], light: [0, 250, -500, 1150] },
  { id: 'paint', from: 87.4, set: 'peel', look: 'sun', cam: [[87.4, -46, 9, 2750, 60, 330, -800, 0, 0.3], [91.3, -36, 6, 2500, 0, 330, -700, 0, 0.3]], state: [[87.4, 1], [87.9, 1], [90.6, 0], [91.3, 0]], light: [-150, 200, -930, 1200] },
  { id: 'under', from: 91.3, set: 'peel', look: 'sun', cam: [[91.3, -14, 3, 1500, 180, 330, -300, 0, 0.4], [95.9, -26, 4, 1900, 60, 360, -450, 0, 0.4]], state: [[91.3, 0], [92.2, 0], [94.2, 0.62], [95.9, 0.62]], light: [-150, 200, -930, 1200] },
  { id: 'really', from: 95.9, set: 'shahi', look: 'moon', cam: [[95.9, -24, -2, 1700, -60, 430, -330, 0, 0.3], [101.3, -34, 2, 2100, -140, 410, -330, 0, 0.3]] },
  { id: 'jinn', from: 101.3, set: 'work', look: 'moon', cam: [[101.3, -34, 9, 2800, 0, 360, -450, 0, 0.3], [106.5, -22, 12, 2400, 0, 370, -450, 0, 0.3]], state: [[101.3, 7.6, 0], [104.6, 9.2, 0], [105.2, 9.25, 0], [106.5, 9.3, 1.3]], light: [0, 250, -500, 1150] },
  { id: 'people', from: 106.5, set: 'shahi', look: 'golden', cam: [[106.5, -6, 4, 1350, -90, 110, 100, 0, 0.3], [108.8, -14, 5, 1650, -100, 150, 50, 0, 0.3]], light: [-150, 150, 0, 900], actors: CROWD },
  { id: 'end', from: 108.8, set: 'shahi', look: 'golden', cam: [[108.8, -22, 4, 1900, -120, 200, 0, 0, 0.3], [117.4, -30, 7, 2350, -200, 300, -150, 0, 0.3]], light: [-150, 150, -150, 1000], actors: CROWD },
];
// Titles: s = words (* = highlighted), a / b = on / off, at = when each word is spoken, y = px at 1350 high, z = size. `{id}` becomes the character's name
export type Title = { s: string; a: number; b: number; y: number; z: number; at?: number[]; red?: boolean; /** white words in every light */ white?: boolean; /** soft dark cloud behind the line, for text on bright clothes or walls */ shade?: boolean };
export const TITLES: Title[] = [
  { s: "লোকে বলে,", a: 0.35, b: 1.33, y: 965, z: 62, white: true, shade: true },
  { s: "এক *রাতে তৈরি।", a: 1.35, b: 2.89, y: 965, z: 62, white: true, shade: true },
  { s: "কিন্তু কোন বছরের সেই রাত?", a: 2.91, b: 5.36, y: 965, z: 62, white: true, shade: true },
  { s: "মসজিদের গায়ে", a: 5.38, b: 6.06, y: 965, z: 62, white: true, shade: true },
  { s: "তার কোনো উত্তর নেই।", a: 6.08, b: 7.61, y: 965, z: 62, white: true, shade: true },
  { s: "ঝিনাইদহের", a: 8.06, b: 8.84, y: 965, z: 62, white: true, shade: true },
  { s: "*শৈলকূপা *শাহী *মসজিদ।", a: 8.86, b: 11.17, y: 965, z: 62, white: true, shade: true },
  { s: "গত পর্বে শুনেছেন", a: 11.19, b: 12.54, y: 965, z: 62, white: true, shade: true },
  { s: "ঢেঁকির শব্দের গল্প।", a: 12.56, b: 14.87, y: 965, z: 62, white: true, shade: true },
  { s: "আজ শুনুন", a: 14.89, b: 15.48, y: 965, z: 62, white: true, shade: true },
  { s: "*ইতিহাস কী বলে।", a: 15.50, b: 17.19, y: 965, z: 62, white: true, shade: true },
  { s: "এখানে নির্মাণের তারিখ লেখা", a: 17.49, b: 19.13, y: 965, z: 62, white: true, shade: true },
  { s: "কোনো *শিলালিপি নেই।", a: 19.15, b: 20.92, y: 965, z: 62, white: true, shade: true },
  { s: "তবু গবেষকদের ধারণা,", a: 20.94, b: 22.66, y: 965, z: 62, white: true, shade: true },
  { s: "এটি তৈরি হয়েছিল", a: 22.68, b: 23.45, y: 965, z: 62, white: true, shade: true },
  { s: "পনেরোশ কুড়ি সালের দিকে।", a: 23.47, b: 25.15, y: 965, z: 62, white: true, shade: true },
  { s: "তখন বাংলার সুলতান", a: 25.50, b: 26.76, y: 965, z: 62, white: true, shade: true },
  { s: "*নাসির *উদ্দিন *নুসরত *শাহ।", a: 26.78, b: 29.66, y: 965, z: 62, white: true, shade: true },
  { s: "আলাউদ্দিন হোসেন শাহের ছেলে।", a: 29.68, b: 31.54, y: 965, z: 62, white: true, shade: true },
  { s: "এবার চলুন,", a: 32.09, b: 33.14, y: 965, z: 62, white: true, shade: true },
  { s: "রঙের নিচে লুকানো", a: 33.16, b: 34.19, y: 965, z: 62, white: true, shade: true },
  { s: "*পুরোনো মসজিদটা দেখি।", a: 34.21, b: 36.10, y: 965, z: 62, white: true, shade: true },
  { s: "ছোট ছোট", a: 36.45, b: 36.93, y: 965, z: 62, white: true, shade: true },
  { s: "লাল ইটের গাঁথুনি।", a: 36.95, b: 38.97, y: 965, z: 62, white: true, shade: true },
  { s: "দেয়াল প্রায়", a: 38.99, b: 39.80, y: 965, z: 62, white: true, shade: true },
  { s: "*পাঁচ *ফুট পুরু!", a: 39.82, b: 41.09, y: 965, z: 62, white: true, shade: true },
  { s: "চার কোণে", a: 41.11, b: 41.58, y: 965, z: 62, white: true, shade: true },
  { s: "চারটি গোল মিনার।", a: 41.60, b: 43.14, y: 965, z: 62, white: true, shade: true },
  { s: "ভেতরে মাত্র", a: 43.44, b: 44.19, y: 965, z: 62, white: true, shade: true },
  { s: "*দুটি কালো পাথরের স্তম্ভ।", a: 44.21, b: 46.58, y: 965, z: 62, white: true, shade: true },
  { s: "সেই দুই স্তম্ভ আর", a: 46.60, b: 47.67, y: 965, z: 62, white: true, shade: true },
  { s: "চারপাশের দেয়ালের ওপর", a: 47.69, b: 49.03, y: 965, z: 62, white: true, shade: true },
  { s: "দাঁড়িয়ে আছে *ছয়টি গম্বুজ।", a: 49.05, b: 51.36, y: 965, z: 62, white: true, shade: true },
  { s: "পশ্চিমের দেয়ালে", a: 51.66, b: 52.62, y: 965, z: 62, white: true, shade: true },
  { s: "*তিনটি মেহরাব।", a: 52.64, b: 53.93, y: 965, z: 62, white: true, shade: true },
  { s: "মাঝেরটি সবচেয়ে বড়।", a: 53.95, b: 55.54, y: 965, z: 62, white: true, shade: true },
  { s: "একসময় বাইরের দেয়ালে", a: 55.84, b: 57.14, y: 965, z: 62, white: true, shade: true },
  { s: "ছিল *পোড়ামাটির নকশা।", a: 57.16, b: 59.08, y: 965, z: 62, white: true, shade: true },
  { s: "তার কয়েকটি টুকরো", a: 59.10, b: 60.01, y: 965, z: 62, white: true, shade: true },
  { s: "এখন আছে *জাতীয় *জাদুঘরে।", a: 60.03, b: 61.82, y: 965, z: 62, white: true, shade: true },
  { s: "মসজিদের পূর্ব পাশে", a: 62.47, b: 63.70, y: 965, z: 62, white: true, shade: true },
  { s: "একটি মাজার।", a: 63.72, b: 65.21, y: 965, z: 62, white: true, shade: true },
  { s: "স্থানীয়রা বলেন,", a: 65.23, b: 66.53, y: 965, z: 62, white: true, shade: true },
  { s: "এখানেই ঘুমিয়ে আছেন", a: 66.55, b: 67.63, y: 965, z: 62, white: true, shade: true },
  { s: "সেই *আরব *শাহ।", a: 67.65, b: 68.88, y: 965, z: 62, white: true, shade: true },
  { s: "বলা হয়,", a: 69.18, b: 70.34, y: 965, z: 62, white: true, shade: true },
  { s: "মসজিদের খরচ চালাতে", a: 70.36, b: 71.72, y: 965, z: 62, white: true, shade: true },
  { s: "সুলতান দান করেছিলেন", a: 71.74, b: 73.17, y: 965, z: 62, white: true, shade: true },
  { s: "*কয়েকশ *বিঘা জমি।", a: 73.19, b: 75.05, y: 965, z: 62, white: true, shade: true },
  { s: "তারপর কেটে গেল", a: 75.70, b: 76.67, y: 965, z: 62, white: true, shade: true },
  { s: "শত শত বছর।", a: 76.69, b: 78.45, y: 965, z: 62, white: true, shade: true },
  { s: "অযত্নে মসজিদটি", a: 78.47, b: 79.21, y: 965, z: 62, white: true, shade: true },
  { s: "প্রায় *হারিয়েই যাচ্ছিল।", a: 79.23, b: 81.04, y: 965, z: 62, white: true, shade: true },
  { s: "উনিশশো চল্লিশের দশকে", a: 81.39, b: 82.76, y: 965, z: 62, white: true, shade: true },
  { s: "এগিয়ে এলেন", a: 82.78, b: 83.52, y: 965, z: 62, white: true, shade: true },
  { s: "*এলাকার *মানুষ।", a: 83.54, b: 85.42, y: 965, z: 62, white: true, shade: true },
  { s: "নিজেরাই বাঁচালেন", a: 85.44, b: 86.23, y: 965, z: 62, white: true, shade: true },
  { s: "তাঁদের মসজিদ।", a: 86.25, b: 87.40, y: 965, z: 62, white: true, shade: true },
  { s: "পরে লাগলো পলেস্তারা,", a: 87.70, b: 89.34, y: 965, z: 62, white: true, shade: true },
  { s: "লাগলো রং।", a: 89.36, b: 90.69, y: 965, z: 62, white: true, shade: true },
  { s: "আজ যা দেখছেন,", a: 90.71, b: 92.09, y: 965, z: 62, white: true, shade: true },
  { s: "তার নিচেই আছে", a: 92.11, b: 93.05, y: 965, z: 62, white: true, shade: true },
  { s: "*পাঁচশ বছরের পুরোনো সেই ইট।", a: 93.07, b: 95.60, y: 965, z: 62, white: true, shade: true },
  { s: "তাহলে,", a: 96.35, b: 97.00, y: 965, z: 62, white: true, shade: true },
  { s: "সত্যিই কি এক রাতে তৈরি?", a: 97.02, b: 99.24, y: 965, z: 62, white: true, shade: true },
  { s: "ইতিহাসে তার", a: 99.26, b: 99.81, y: 965, z: 62, white: true, shade: true },
  { s: "কোনো *প্রমাণ নেই।", a: 99.83, b: 101.16, y: 965, z: 62, white: true, shade: true },
  { s: "তবে একটা কথা সত্যি।", a: 101.61, b: 103.58, y: 965, z: 62, white: true, shade: true },
  { s: "যে মসজিদ *জিনেরা", a: 103.60, b: 104.55, y: 965, z: 62, white: true, shade: true },
  { s: "গড়েছে বলে গল্প আছে,", a: 104.57, b: 106.54, y: 965, z: 62, white: true, shade: true },
  { s: "সেটাকে বাঁচিয়ে রেখেছে", a: 106.56, b: 107.64, y: 965, z: 62, white: true, shade: true },
  { s: "*মানুষ।", a: 107.66, b: 108.46, y: 965, z: 62, white: true, shade: true },
  { s: "আপনার এলাকায়ও কি", a: 109.01, b: 110.17, y: 965, z: 62, white: true, shade: true },
  { s: "এমন কোনো গল্প আছে?", a: 110.19, b: 111.98, y: 965, z: 62, white: true, shade: true },
  { s: "*কমেন্টে লিখুন।", a: 112.00, b: 113.52, y: 965, z: 62, white: true, shade: true },
  { s: "হয়তো পরের গল্পটা", a: 113.54, b: 114.44, y: 965, z: 62, white: true, shade: true },
  { s: "*আপনারই।", a: 114.46, b: 115.36, y: 965, z: 62, white: true, shade: true },
];
export const ORDER = { from: 1e9, logo: 0, button: 0, contact: 0 }; // order screen of an ad: set `from` to when it starts
