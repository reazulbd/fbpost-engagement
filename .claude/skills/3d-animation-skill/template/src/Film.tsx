// The film: what moves in each scene. Everything is a pure function of t (seconds) - no clocks, no Math.random,
// because frames are rendered out of order by several browsers at once.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { createEngine, spline, DAY, DUSK, MOON, SUN, GOLDEN, INDOOR, LAMP } from './engine';
import { handheld } from './camera';
import { wind } from './nature';
import { SETS } from './sets';
import { blob } from './room';
import { buildProduct } from './product';
import { buildCharacter } from './character';
import { chair, piri, mat } from './things';
import { act, alive, talk, walk } from './acting';
import { CAST, DESIGN, nameOf } from './design';
import { mk, M, hash } from './kit3d';
import * as THREE from 'three';
import { BRAND, FPS, W, HT } from './config';
import { SCENES, Actor, TITLES, COUNTS, ORDER, MOONFALL as MF } from './timeline';
import { INK, HOT, RED, GRAD, WHITE, Y, p, lerp, io, oE, sm, spring, soft, f, Line, WhatsApp } from './ui';

/** light and time of day. `day` is the soft product light, `sun` the open sky, `indoor` a room by day, `lamp` a room in the evening */
export const LOOKS = { moon: MOON, dusk: DUSK, day: DAY, sun: SUN, golden: GOLDEN, indoor: INDOOR, lamp: LAMP };
const DAYLIGHT = ['day', 'sun', 'golden', 'indoor'], sceneAt = (t: number) => SCENES.filter((k) => t >= k.from - 1e-4).pop() ?? SCENES[0];

let S: any = null;
/** engine plus everything that was built so far. People and places are built when first needed */
export const stage = () => { if (S) return S; const e = createEngine(), people: Record<string, any> = {}, places: Record<string, any> = {}; let prod: any; const hide = () => { for (const o of [...Object.values(people).map((a: any) => a.root), ...Object.values(places).map((p: any) => p.g), prod?.root]) if (o) o.visible = false; };
  return (S = { ...e, clear: hide, actor: (id: string) => { if (!people[id]) { if (!CAST[id]) throw new Error(`nobody called "${id}" in design.json`); people[id] = buildCharacter(CAST[id]); const c = people[id], sh = blob(c.root, 0, 0.6, 2, c.height * 0.42, c.height * 0.34, 0.6); sh.renderOrder = 2; e.scene.add(c.root); c.root.visible = false; } return people[id]; }, place: (n: keyof typeof SETS, look: keyof typeof LOOKS) => { const day = DAYLIGHT.includes(look), k = n + day; if (!places[k]) { places[k] = SETS[n](day); e.scene.add(places[k].g); } places[k].g.visible = true; return places[k]; }, product: () => { if (!prod) { prod = buildProduct(); e.scene.add(prod.root); } return prod; } }); };

/** falls from above, two small bounces, rest. q = seconds since the fall began */
export const drop = (q: number, H = 70) => { const a = 0.42, b = 0.26, c = 0.14; return q < 0 ? H : q < a ? H * (1 - (q / a) ** 2) : q < a + b ? 4 * 4.9 * ((q - a) * (a + b - q)) / (b * b) : q < a + b + c ? (4 * (q - a - b) * (a + b + c - q)) / (c * c) : 0; };

/** where the actor is now, for a camera that follows */
const where = (a: Actor, t: number): [number, number] => { if (!a.walk) return [a.x, a.z]; const [tx, tz, t0, sp] = a.walk, k = Math.max(0, Math.min(1, ((t - t0) * sp) / Math.hypot(tx - a.x, tz - a.z))); return [a.x + (tx - a.x) * k, a.z + (tz - a.z) * k]; };
const pairs: Record<string, THREE.Object3D> = {}; // shoes that stand on the floor while their owner lies down
/** the shoes stay where the feet were when they came off */
const play = (a: Actor, t: number, i: number, floor: number) => { const now = act(a.act, t).barefoot > 0.05, pair = now || pairs[a.who] ? (pairs[a.who] ??= (() => { const o = stage().actor(a.who).shoes() ?? new THREE.Group(); stage().scene.add(o); return o; })()) : undefined; if (pair) { pair.visible = false; const off = now && a.shoes !== false ? [...a.act].reverse().find((k) => k.t <= t && act(a.act, k.t).barefoot <= 0.05) : undefined; if (now && (off || a.shoes)) { let at: number[][]; if (a.shoes) { const [x, z, d] = a.shoes, r = (d * Math.PI) / 180; at = [-1, 1].map((k) => [x + k * 7.5 * Math.cos(r), z - k * 7.5 * Math.sin(r), r]); } else { put(a, off!.t, i, floor); at = stage().actor(a.who).feetAt(); } pair.visible = true; pair.children.forEach((o, n) => { o.position.set(at[n][0], floor, at[n][1]); o.rotation.y = at[n][2]; }); } } put(a, t, i, floor); };
const put = (a: Actor, t: number, i: number, floor: number) => { const c = stage().actor(a.who), D = Math.PI / 180; const base = act(a.act, t), live = alive(base, t, i + 1); if (a.stare && t >= a.stare[0] && t <= a.stare[1]) { live.lidL = base.lidL; live.lidR = base.lidR; } let f = talk(live, t, a.speak ?? []), x = a.x, z = a.z, ry = a.turn * D;
  if (a.walk) { const [tx, tz, t0, sp] = a.walk, d = Math.hypot(tx - x, tz - z), dur = d / sp, q = Math.max(0, Math.min(dur, t - t0)), going = Math.min(1, (dur - q) / 0.28), k = (q * sp) / d, way = Math.atan2(tx - x, tz - z), e = io(p(t, t0 + dur - 0.2, 0.5)); if (going > 0) f = walk(f, q, sp, c.height * 0.25, going); x += (tx - x) * k; z += (tz - z) * k; ry = way + (((ry - way + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * e; }
  for (const k of a.act) if (k.to) { const u = io(p(t, k.t, k.d ?? 1.5)); x += (k.to[0] - x) * u; z += (k.to[1] - z) * u; ry += (k.to[2] * D - ry) * u; }
  c.root.visible = true; c.root.position.set(x, floor, z); c.root.rotation.y = ry; c.root.updateMatrixWorld(true); if (a.foot) f = { ...f, footR: a.foot(t) }; c.pose(f); c.root.updateMatrixWorld(true); for (const h of Object.values(c.held) as any[]) h.burn?.(t); };

/** the pebble: in the hand, through the air, into the reflected moon, and the drops it throws up */
let peb: any; const pebble = (t: number, a: Actor | undefined, i: number, floor: number) => { if (!MF) return; const s = stage(); if (!peb) { peb = { st: mk(new THREE.SphereGeometry(2.6, 18, 14), M('#a9a49c', 0.7), s.scene), dr: Array.from({ length: 34 }, () => mk(new THREE.SphereGeometry(1, 12, 10), M('#f4f8ff', 0.08, 0, { clearcoat: 1, emissive: '#dce8ff', emissiveIntensity: 0.8 }), s.scene)) }; peb.st.scale.set(1.2, 0.8, 1); }
  const hand = (x: number) => { play(a!, x, i, floor); const c = s.actor(a!.who); c.root.updateMatrixWorld(true); return c.handR.getWorldPosition(new THREE.Vector3()); }; const q = (t - MF.go) / (MF.hit - MF.go); peb.st.visible = !!a && t > MF.take && q < 1; if (peb.st.visible) { if (q <= 0) peb.st.position.copy(hand(t)); else { const h = hand(MF.go); play(a!, t, i, floor); peb.st.position.set(h.x + (MF.at[0] - h.x) * q, h.y * (1 - q) + 95 * 4 * q * (1 - q) * 0.62, h.z + (MF.at[1] - h.z) * q); peb.st.rotation.set(q * 9, q * 5, 0); } }
  const u = t - MF.hit; peb.dr.forEach((d: any, k: number) => { const an = hash(k * 3.1) * 6.283, v = 30 + 95 * hash(k * 5.7), up = 110 + 150 * hash(k * 2.3), y = up * u - 330 * u * u; d.visible = u > 0 && y > -1; const r = (0.6 + 1.3 * hash(k * 9.1)) * Math.max(0.3, 1 - u * 0.6); d.scale.set(r, r * 1.25, r); d.position.set(MF.at[0] + Math.cos(an) * v * u, y, MF.at[1] + Math.sin(an) * v * u); }); };
let furn: Record<string, THREE.Object3D> = {}; const furnish = (rows: [string, number, number, number][], floor: number) => { for (const k in furn) furn[k].visible = false; rows.forEach(([kind, x, z, turn], i) => { const o = (furn[kind + i] ??= (() => { const g = kind === 'chair' ? chair() : kind === 'piri' ? piri() : mat(); stage().scene.add(g); return g; })()); o.visible = true; o.position.set(x, floor, z); o.rotation.y = (turn * Math.PI) / 180; }); };
const draw = (t: number) => { const s = stage(), sc = sceneAt(t), last = sc.cam[sc.cam.length - 1]; s.clear(); for (const k in pairs) pairs[k].visible = false; s.setLook(LOOKS[sc.look]); const set = s.place(sc.set, sc.look); wind.value = t; set.traffic?.(sc.traffic ?? 'far'); set.ghat?.(sc.ghat ?? false); (sc.actors ?? []).forEach((a, i) => play(a, t, i, set.floor)); { const k = (sc.actors ?? []).findIndex((a) => a.who === MF?.who); pebble(t, sc.throws ? sc.actors![k] : undefined, k, set.floor); } furnish(sc.furniture ?? [], set.floor); if (sc.state) set.state?.(...(spline(sc.state, t).slice(1) as [number])); set.tick(t);
  if (sc.product) { const o = s.product().root; o.visible = true; o.position.set(0, drop(t - sc.from), 0); o.rotation.y = lerp(-5.4, -0.2, 1 - (1 - p(t, sc.from, 1.4)) ** 3); }
  let key = spline(sc.cam, t); const f = sc.follow && (sc.actors ?? []).find((a) => a.who === sc.follow); if (f) { const [fx, fz] = where(f, t); key[4] += fx; key[6] += fz; } if (sc.handheld) key = handheld(key, t, sc.handheld); set.far?.(key[3]); s.aim(key); const L = sc.light ?? (f || sc.look === 'sun' || sc.look === 'golden' ? [key[4], key[5] * 0.6, key[6] - 60, Math.max(260, Math.min(900, last[3]))] : [last[4], last[5] * 0.6, last[6], Math.min(700, last[3] * 0.75)]); s.light(L[0], L[1], L[2], L[3]); s.dof.m.uniforms.edge.value = DESIGN.look?.outline ?? 0; s.render(t); };
let loading: Promise<any>; /** fonts and logo, once */
export const loadAll = () => (loading ??= (() => { const font = (u: string, r: string) => new FontFace('Ad', `url(${staticFile('fonts/' + u)})`, { weight: '800', unicodeRange: r }).load().then((x) => document.fonts.add(x)), im = new Image(); im.src = staticFile(BRAND.logo); return Promise.all([im.decode(), font('baloo-da-2-bengali-800-normal.woff2', 'U+0964-0965,U+0980-09FF,U+200C-200D,U+25CC'), font('baloo-da-2-latin-800-normal.woff2', 'U+0020-007E,U+00A0-00FF,U+2010-2026')]); })());

export const World: React.FC<{ t: number; onDone: () => void; paint?: (t: number) => void }> = ({ t, onDone, paint = draw }) => { const r = useRef<HTMLDivElement>(null); useLayoutEffect(() => { const cv = stage().renderer.domElement; cv.style.cssText = `position:absolute;inset:0;width:${W}px;height:${HT}px`; if (cv.parentNode !== r.current) r.current!.appendChild(cv); paint(t); onDone(); }, [t]); return <div ref={r} style={{ position: 'absolute', inset: 0 }} />; };

const Name: React.FC<{ z: number }> = ({ z }) => <><img src={staticFile(BRAND.logo)} style={{ height: z * 1.6 }} /><span style={{ ...f(z, INK), transform: `translateY(${z * 0.13}px)` }}>{BRAND.first}{BRAND.second && <> <span style={{ color: HOT }}>{BRAND.second}</span></>}</span></>;
const row = (top: number): React.CSSProperties => ({ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 });

/** logo, order line (from TITLES), button with a tapping pointer, contact number typed in digit by digit */
const Order: React.FC<{ t: number }> = ({ t }) => { const tap = (a: number) => (t > a ? Math.max(0, Math.sin((t - a) * Math.PI * 2)) ** 3 : 0), B = ORDER.button, N = ORDER.contact, k = HT < 1350 ? 0.84 : 1;
  return <><div style={{ ...row(Y(28)), ...soft(t, ORDER.logo) }}><Name z={62 * k} /></div>
    {BRAND.button && t > B && <div style={row(Y(960))}><div style={{ position: 'relative', ...f(66 * k, WHITE), background: GRAD, border: '5px solid #fff', borderRadius: 999, padding: `${14 * k}px ${66 * k}px 0`, boxShadow: '0 12px 44px rgba(255,110,0,.45)', ...soft(t, B), transform: `scale(${1 - 0.05 * tap(B + 0.8)})` }}>{BRAND.button}<svg width={76} height={90} viewBox="0 0 24 28" style={{ position: 'absolute', right: -38, bottom: -66, opacity: p(t, B + 0.45, 0.2), transform: `translate(${lerp(120, 0, oE(p(t, B + 0.45, 0.4)))}px, ${lerp(120, 0, oE(p(t, B + 0.45, 0.4)))}px) scale(${1 - 0.14 * tap(B + 0.8)})` }}><path d="M4 2 L4 21 L9 16.5 L12.5 25 L16 23.5 L12.5 15.5 L19 15 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" /></svg></div></div>}
    {BRAND.contact && t > N && <div style={row(Y(1112))}><div style={{ display: 'flex', alignItems: 'center', gap: 28, background: '#25D366', borderRadius: 60, padding: `${14 * k}px 46px ${14 * k}px 28px`, boxShadow: '0 12px 44px rgba(20,140,70,.35)', ...soft(t, N) }}><WhatsApp z={116 * k} /><div><div style={{ ...f(40 * k, WHITE), lineHeight: 1.05 }}>{BRAND.contactLabel}</div><div style={{ ...f(88 * k, WHITE), lineHeight: 0.98, letterSpacing: 1 }}>{BRAND.contact.split('').map((c, i) => { const q = t - N - 0.13 - i * 0.05; return <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', transform: `translate3d(0,${(1 - spring(q)) * 46}px,0) scale(${lerp(0.4, 1, spring(q))})`, opacity: sm(q / 0.14) }}>{c}</span>; })}</div></div></div></div>}</>; };

export const Film: React.FC = () => {
  const t = useCurrentFrame() / FPS, [ready, setReady] = useState(false), [done, setDone] = useState(false), [hold] = useState(() => delayRender('load', { timeoutInMilliseconds: 600000 }));
  useEffect(() => { loadAll().then(() => setReady(true)); }, []);
  useEffect(() => { if (ready && done) continueRender(hold); }, [ready, done]);
  if (!ready) return null; const dark = !DAYLIGHT.includes(sceneAt(t).look), v = dark ? '6,9,20' : '255,250,240', E = ORDER.from, veil = dark ? 0 : Math.max(0, ...TITLES.map((q) => (q.white ? 0 : 1) * sm(p(t, q.a - 0.1, 0.3)) * (1 - sm(p(t, q.b - 0.25, 0.25)))));
  return <AbsoluteFill style={{ overflow: 'hidden' }}>
    <World t={t} onDone={() => setDone(true)} />
    {/* a soft veil behind the titles, only while there is one so they stay readable on any picture */}
    <div style={{ position: 'absolute', inset: 0, opacity: veil, background: `linear-gradient(180deg, rgba(${v},.66) 0%, rgba(${v},.42) 17%, rgba(${v},0) 34%, rgba(${v},0) 66%, rgba(${v},.6) 100%)` }} />
    {TITLES.map((q, i) => <Line key={i} t={t} {...q} s={q.s.replace(/\{(\w+)\}/g, (_, id) => nameOf(id).replace(/ /g, '\u00a0'))} hi={q.red ? RED : dark || q.white ? '#FFC93C' : HOT} c={dark || q.white ? WHITE : INK} />)}
    {COUNTS.map((q, i) => { if (t < q.a || t > q.c) return null; const u = p(t, q.a + 0.15, q.b - q.a - 0.15), k = 1 - (1 - u) ** 3, n = String(Math.round(q.from + (q.to - q.from) * k)).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]), o = sm(p(t, q.a, 0.2)) * (1 - sm(p(t, q.c - 0.25, 0.25))), hit = 1 + 0.16 * Math.exp(-Math.max(0, t - q.b) * 7) * (t >= q.b ? 1 : 0), sh = '0 6px 34px rgba(6,10,26,.9), 0 0 12px rgba(6,10,26,.8)'; return <div key={'c' + i} style={{ position: 'absolute', left: 0, right: 0, top: Y(q.y), textAlign: 'center', opacity: o }}>{q.note && <div style={{ ...f(54, WHITE), textShadow: sh, opacity: sm(p(t, q.b, 0.3)) }}>{q.note}</div>}<div style={{ ...f(q.z, '#FFC93C'), textShadow: sh, transform: `scale(${hit})`, lineHeight: 1.05, filter: t < q.b ? `blur(${3 * (1 - u)}px)` : undefined }}>{n}</div></div>; })}
    {t < E || !BRAND.order ? BRAND.first && <div style={{ ...row(0), top: undefined, bottom: Y(28) }}><Name z={36} /></div> : <Order t={t} />}
  </AbsoluteFill>; };
