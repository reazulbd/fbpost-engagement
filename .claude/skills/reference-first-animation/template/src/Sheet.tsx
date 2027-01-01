// The design sheet: everybody from all sides, faces, emotions, poses, the whole cast and the places. This is what the person approves.
// Which part is drawn comes from tools/run.mjs: npm run sheet -- cast | smiles | <id> | faces <id> | poses <id> | lineup | sets | product
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { World, stage, loadAll } from './Film';
import { CAST, nameOf } from './design';
import { FACES, POSES, act } from './acting';
import { DUSK, MOON, STUDIO, spline } from './engine';
import { LOOKS } from './Film';
import { dive } from './map';
import { cam } from './camera';
import { wind } from './nature';
import { W } from './config';
type Shot = { label: string; draw: () => void };
const part: string = (getInputProps() as any).part ?? 'cast', who: string = (getInputProps() as any).who ?? Object.keys(CAST)[0], ids = Object.keys(CAST);
const still = (id: string, x: number, z: number, y: number, ry: number, pose: any, face: any) => { const a = stage().actor(id); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.y = ry; a.pose(act([{ t: 0, pose, face }], 1)); a.root.updateMatrixWorld(true); a.pose(act([{ t: 0, pose, face }], 1)); for (const h of Object.values(a.held) as any[]) if (h.light) h.light.visible = part === 'sets'; return a; };
const natural = (id: string) => (id === 'gofur' ? 'guard' : id === 'bhoba' ? 'sing' : id === 'moti' ? 'lean' : 'stand') as keyof typeof POSES;
const studio = (id: string, az: number, close: boolean, pose: any, face: any): Shot['draw'] => () => { const s = stage(); s.clear(); s.setLook(STUDIO); const a = still(id, 0, 0, 0, 0, pose, face), h = a.height; if (close) s.aim([0, az, 2, a.headH * 5.2, 0, a.headY - a.headH * 0.12, 0, 0, 0]); else s.aim([0, az, 3, h * 2.35, 0, h * 0.52, 0, 0, 0]); s.light(0, h / 2, 0, h * 0.95); s.render(); };
const views = (id: string): Shot[] => [['সামনে', 0], ['পাশ থেকে', 38], ['পাশ', 90], ['পেছন', 180]].map(([n, az]) => ({ label: `${nameOf(id)} · ${n}`, draw: studio(id, az as number, false, natural(id), 'neutral') }));
const place = (set: any, look: any, cam: number[], people: [string, number, number, number, any, any][], t = 1.3) => () => { const s = stage(); s.clear(); s.setLook(look); const p = s.place(set, look === MOON || look === DUSK || look === LOOKS.lamp ? 'moon' : 'sun'); wind.value = t; for (const [id, x, z, ry, pose, face] of people) still(id, x, z, p.floor, ry, pose, face); p.tick(t); s.aim([0, ...cam]); s.light(cam[3], 60, cam[5], cam[2] * 0.75); s.render(); };
const lineup = () => { const s = stage(); s.clear(); s.setLook(STUDIO); const order = [...ids].sort((a, b) => CAST[b].height - CAST[a].height), back = order.slice(0, 5), front = order.slice(5); back.forEach((id, i) => still(id, (i - 2) * 108 - 27, -70, 0, (2 - i) * 0.09, natural(id), 'neutral')); front.forEach((id, i) => still(id, (i - 2) * 96 + 24, 60, 0, (2 - i) * 0.09, natural(id), 'happy')); s.aim([0, 0, 7, W > 1500 ? 570 : 1050, 0, 84, 0, 0, 0]); s.light(0, 80, 0, 300); s.render(); };
const row = (r: number[][]) => r[0].slice(1);
type P = [string, number, number, number, any, any];
const L = LOOKS, SETS_DAY: Shot[] = ([
  ['হাট · দিন', 'haat', L.sun, [4, 7, 860, -10, 150, -160, 0, 1.2], [['jomila', -150, -70, 0.3, 'explain', 'happy'], ['tota', 60, -120, -0.5, 'stand', 'happy'], ['bablu', 140, 60, -0.5, 'wave', 'laugh']]],
  ['শহর · দিন', 'city', L.sun, [-34, 9, 1500, 60, 250, -160, 0, 0.8], [['salma', 60, -215, 0.2, 'stand', 'happy'], ['moti', -40, -225, 0.4, 'lean', 'neutral']]],
  ['ঘর · দিন', 'home', L.indoor, [0, 6, 600, 0, 112, -80, 0, 1.2], [['shiuli', 50, 10, -0.4, 'explain', 'happy'], ['nuri', -50, 30, 0.6, 'stand', 'happy']]],
  ['গ্রামের ঘর · দিন', 'hut', L.indoor, [2, 6, 560, 0, 108, -80, 0, 1.2], [['jomila', -20, -10, 0.2, 'stand', 'happy'], ['nuri', 70, 20, -0.5, 'stand', 'happy']]],
  ['রান্নাঘর · দিন', 'kitchen', L.indoor, [2, 6, 520, 0, 112, -90, 0, 1.2], [['shiuli', -50, -60, 0.3, 'stand', 'happy']]],
  ['উঠান · দিন', 'yard', L.sun, [10, 6, 860, -50, 160, -120, 0, 1.2], [['rahim', 50, 10, -0.2, 'wave', 'happy'], ['nuri', -60, 30, 0.4, 'cheer', 'laugh']]],
  ['নদী · দিন', 'river', L.sun, [18, 6, 900, 30, 140, 0, 0, 1], [['tota', 168, 0, -0.9, 'stand', 'happy'], ['nuri', 64, 14, 0.5, 'wave', 'laugh']]],
  ['বাজার · দিন', 'bazar', L.sun, [-8, 5, 700, 5, 130, -90, 0, 1.4], [['moti', -75, -40, 0.3, 'lean', 'neutral'], ['shiuli', 25, -40, -0.4, 'stand', 'happy']]],
  ['হাট · বিকেল', 'haat', L.golden, [-16, 6, 700, 20, 135, -140, 0, 1.6], [['bhoba', -20, -60, 0.1, 'sing', 'happy']]],
  ['ঘর · সন্ধ্যা', 'home', L.lamp, [10, 5, 520, -20, 110, -90, 0, 1.4], [['moti', 10, -10, -0.2, 'explain', 'happy'], ['nuri', -80, 10, 0.8, 'stand', 'surprised']]],
  ['গ্রামের ঘর · রাত', 'hut', L.lamp, [-8, 5, 500, 0, 108, -90, 0, 1.4], [['jomila', -20, -20, 0.2, 'explain', 'happy'], ['bablu', 66, 0, -0.7, 'stand', 'surprised']]],
  ['শহর · সন্ধ্যা', 'city', DUSK, [12, 6, 1000, -20, 180, -200, 0, 1.2], [['salma', -30, -215, 0.1, 'stand', 'neutral']]],
] as [string, string, any, number[], P[]][]).map(([label, set, look, c, people]) => ({ label, draw: place(set, look, c, people) }));
/** every camera move at its start, middle and end */
const O = { at: [0, -60], h: 163, az: 6 }, MOVES: [string, number[][]][] = [['zoomIn', cam.zoomIn(0, 2, { ...O, from: 'full', to: 'face' })], ['zoomOut', cam.zoomOut(0, 2, { ...O, from: 'face', to: 'place' })], ['lens', cam.lens(0, 2, { ...O, size: 'group', zoom: 2.6 })], ['dollyZoom', cam.dollyZoom(0, 2, O)], ['pan', cam.pan(0, 2, { ...O, from: [-260, -120] })], ['tiltUp', cam.tiltUp(0, 2, O)], ['orbit', cam.orbit(0, 2, { ...O, turn: 80 })], ['crane', cam.crane(0, 2, O)], ['slide', cam.slide(0, 2, { ...O, by: 260 })], ['crashZoom', cam.crashZoom(0, 0.35, O)]];
const moves = (): Shot[] => MOVES.flatMap(([n, r]) => ['শুরু', 'মাঝে', 'শেষ'].map((w, i) => ({ label: `${n} · ${w}`, draw: place('haat', L.sun, row([spline(r, (r[r.length - 1][0] * i) / 2)]), [['shiuli', 0, -60, 0.1, 'stand', 'happy'], ['tota', -260, -120, 0.3, 'stand', 'neutral']], i) })));
/** Shailkupa Shahi Mosque from all sides; the first two stand where the photos were taken */
const SHAHI: Shot[] = ([
  ['ছবির দিক', L.sun, [-27, -3.5, 1830, -170, 400, -420, 0, 0.3], []], ['পাশ থেকে সোজা', L.sun, [0, 1, 2350, 20, 400, -300, 0, 0.3], []],
  ['সামনের দিক', L.sun, [-62, 7, 2700, -450, 360, -800, 0, 0.3], []], ['ওপর থেকে', L.sun, [-34, 30, 3200, -100, 220, -800, 0, 0.3], []],
  ['গেট, চরিত্রসহ', L.sun, [-10, 3, 900, -640, 190, -120, 0, 0.8], [['moti', -560, 110, 0.2, 'explain', 'happy'], ['nuri', -470, 130, -0.5, 'stand', 'surprised']]], ['বিকেল', L.golden, [-38, 2, 2200, -250, 380, -500, 0, 0.3], []],
  ['রাত', MOON, [-27, 0, 1900, -170, 380, -330, 0, 0.3], []], ['নকশা কাছ থেকে', L.sun, [-16, 4, 620, -190, 330, -260, 0, 0.5], []],
] as [string, any, number[], P[]][]).map(([label, look, c, people]) => ({ label, draw: place('shahi', look, c, people) }));
/** the map at five moments, the building work at twelve */
const at = (set: 'map' | 'work', look: any, s: number, c: number[], t = 3): (() => void) => () => { const e = stage(); e.clear(); e.setLook(look); const p = e.place(set, look === MOON ? 'moon' : 'sun'); wind.value = t; p.state(s, s === 9.5 ? 1.5 : 0); p.tick(t); p.far?.(c[2]); e.aim([0, ...c]); e.light(c[3], c[4] * 0.6, c[5], Math.min(1100, c[2] * 0.75)); e.render(); };
const MAPS: Shot[] = [[0, 1.5], [3.1, 3.2], [4.2, 4.6], [5.6, 6.3], [8, 9]].map(([t, s]) => ({ label: '', draw: at('map', L.sun, s, spline(dive(0, 5, 8), t).slice(1)) }));
const V0 = [-22, 9, 2500, 0, 260, -420, 0, 0.3], IN = [14, 24, 1500, 0, 200, -460, 0, 0.5], UP = [-24, 32, 2100, 0, 420, -500, 0, 0.3];
const WORK: Shot[] = ([['মাপজোখ', 0.5, V0], ['ভিত ও দেয়াল শুরু', 1.7, V0], ['পাথরের পিলার', 2.5, IN], ['দেয়াল', 4, V0], ['খিলান', 5.9, [10, 34, 1700, 0, 300, -480, 0, 0.5]], ['ছাদ', 6.75, UP], ['গম্বুজ', 8.1, UP], ['থেমে গেছে', 9.5, UP], ['থেমে গেছে, সামনে', 9.5, V0], ['গেট', 9.5, [-10, 3, 900, 0, 200, 0, 0, 0.6]]] as [string, number, number[]][]).map(([label, s, c]) => ({ label, draw: at('work', MOON, s, c) })).concat([{ label: 'সকাল, কাজ অসম্পূর্ণ', draw: at('work', L.golden, 9.5, UP) }, { label: 'সম্পূর্ণ', draw: at('work', L.sun, 10, V0) }]);
export const SHOTS: Shot[] = part === 'moves' ? moves() : part === 'cast' ? ids.flatMap((id) => [{ label: nameOf(id), draw: studio(id, 24, false, natural(id), 'neutral') }, { label: `${nameOf(id)} · মুখ`, draw: studio(id, 24, true, natural(id), 'neutral') }])
  : part === 'faces' ? (Object.keys(FACES) as any[]).map((f) => ({ label: f, draw: studio(who, 14, true, 'stand', f) })) : part === 'poses' ? (Object.keys(POSES) as any[]).map((p) => ({ label: p, draw: studio(who, 18, false, p, 'neutral') })) : part === 'smiles' ? /* everybody smiling: the face to compare with a reference */ ids.map((id) => ({ label: nameOf(id), draw: studio(id, 14, true, natural(id), 'happy') })) : part === 'lineup' ? [{ label: '', draw: lineup }]
  : part === 'map' ? MAPS : part === 'work' ? WORK : part === 'shahi' ? SHAHI : part === 'sets' ? [...SETS_DAY, { label: '', draw: place('river', MOON, [18, 4, 900, 40, 150, 0, 0, 1.2], [['tota', 168, 0, -0.9, 'stand', 'neutral'], ['nuri', 64, 14, 0.5, 'stand', 'neutral']]) }, { label: '', draw: place('yard', MOON, [10, 5, 800, -60, 150, -120, 0, 2], [['gofur', 60, 20, -0.3, 'guard', 'worried'], ['jomila', -110, -30, 0.7, 'stand', 'neutral']]) }, { label: '', draw: place('bazar', DUSK, [-8, 4, 640, 5, 118, -90, 0, 2], [['moti', -75, -40, 0.3, 'lean', 'neutral'], ['shiuli', 25, -40, -0.4, 'stand', 'happy'], ['bablu', 95, 70, -0.5, 'stand', 'happy']]) }]
  : part === 'product' ? [0, 35, 90, 180].map((az) => ({ label: `product ${az}`, draw: () => { const s = stage(); s.clear(); s.setLook(STUDIO); const p = s.product().root; p.visible = true; p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); const b = new THREE.Box3().setFromObject(p), m = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length(); s.aim([0, az, 3, r * 2.7, m.x, m.y, m.z, 0, 0]); s.light(m.x, m.y, m.z, r); s.render(); } })) : views(part);
export const Sheet: React.FC = () => { const i = useCurrentFrame(), [ready, setReady] = useState(false), [done, setDone] = useState(false), [hold] = useState(() => delayRender('sheet', { timeoutInMilliseconds: 600000 })); useEffect(() => { loadAll().then(() => setReady(true)); }, []); useEffect(() => { if (done) continueRender(hold); }, [done]); if (!ready) return null;
  return <AbsoluteFill><World t={i} paint={(k) => SHOTS[k].draw()} onDone={() => setDone(true)} />{part === 'lineup' ? <Names /> : <div style={{ position: 'absolute', left: 34, top: 26, font: '800 52px Ad', color: '#2b2f33' }}>{SHOTS[i].label}</div>}</AbsoluteFill>; };
const Names: React.FC = () => <>{ids.map((id) => { const s = stage(), a = s.actor(id), [x, y] = s.toScreen(new THREE.Vector3(a.root.position.x, -7, a.root.position.z + 10)), back = a.root.position.z < 0; return back ? <Tag key={id} x={s.toScreen(new THREE.Vector3(a.root.position.x, a.height + 16, a.root.position.z))[0]} y={s.toScreen(new THREE.Vector3(a.root.position.x, a.height + (id === 'gofur' ? 16 : 14), a.root.position.z))[1]} n={nameOf(id)} /> : <Tag key={id} x={x} y={y + 16} n={nameOf(id)} />; })}</>;
const Tag: React.FC<{ x: number; y: number; n: string }> = ({ x, y, n }) => <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', font: '800 27px Ad', color: '#fff', background: '#2b2f33', borderRadius: 30, padding: '5px 18px 0', whiteSpace: 'nowrap' }}>{n}</div>;
