// The film: what moves in each scene. Everything is a pure function of t (seconds) - no clocks, no Math.random,
// because frames are rendered out of order by several browsers at once.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { createEngine, spline, DAY } from './engine';
import { buildRoom, blob, FY } from './room';
import { buildProduct } from './product';
import { buildCharacter } from './character';
import { act, alive, talk, walk } from './acting';
import { DESIGN } from './design';
import { BRAND, FPS, W, HT } from './config';
import { SCENES, Scene, CAMERA, TITLES, ORDER, END, WALK, ACT, SPEAK } from './timeline';
import { INK, HOT, RED, GRAD, WHITE, Y, p, lerp, io, oE, sm, spring, soft, f, Line, WhatsApp } from './ui';

const NAMES = Object.keys(SCENES) as Scene[], sceneAt = (t: number) => NAMES.filter((k) => t >= SCENES[k] - 1e-4).pop() ?? NAMES[0];

let S: any = null;
export const stage = () => { if (S) return S; const e = createEngine(DAY), room = buildRoom(), product = buildProduct(), hero = buildCharacter(DESIGN.character); room.bin.visible = false; e.scene.add(room.g, product.root, hero.root);
  const foot = blob(e.scene, 0, 0.1, 0, 20, 16, 0.75) as any, shade = blob(e.scene, 0, FY + 1.6, 0, 46, 34, 0.6) as any; return (S = { ...e, room, product, hero, foot, shade }); };

/** falls from above, two small bounces, rest. q = seconds since the fall began */
const drop = (q: number, H = 70) => { const a = 0.42, b = 0.26, c = 0.14; return q < 0 ? H : q < a ? H * (1 - (q / a) ** 2) : q < a + b ? 4 * 4.9 * ((q - a) * (a + b - q)) / (b * b) : q < a + b + c ? (4 * (q - a - b) * (a + b + c - q)) / (c * c) : 0; };

/** where the character is and what it does at time t. One function for the whole film keeps cuts continuous. */
const acting = (t: number) => { const { hero, shade } = S, dist = WALK.from - WALK.to, dur = dist / WALK.speed, q = Math.max(0, Math.min(dur, t - WALK.t0)), going = Math.min(1, (dur - q) / 0.25), x = WALK.from - WALK.speed * q;
  let f = talk(alive(act(ACT, t), t), t, SPEAK); if (going > 0) f = walk(f, q, WALK.speed, 26, going);
  hero.root.position.set(x, FY + 1.5, WALK.z); hero.root.rotation.y = lerp(-1.35, -0.3, io(p(t, WALK.t0 + dur - 0.15, 0.5))); hero.pose(f); shade.position.set(x, FY + 1.7, WALK.z); };

const draw = (t: number) => { const s = stage(), sc = sceneAt(t), { root, cover, light } = s.product;
  s.aim(spline(CAMERA[sc], t)); if (sc === 'end') s.light(0, 0, 0, 70); else s.light(60, 0, 10, 190);
  // rest pose first, then what this scene changes: no scene may depend on another one having run
  root.position.set(0, 0, 0); root.rotation.set(0, -0.2, 0); cover.position.set(0, 0, 0); cover.rotation.set(0, 0, 0); light.emissiveIntensity = 0; root.visible = s.foot.visible = sc !== 'enter';
  acting(t);
  if (sc === 'drop') { const h = drop(t - SCENES.drop); root.position.y = h; root.rotation.y = lerp(-5.4, -0.2, 1 - (1 - p(t, SCENES.drop, 1.4)) ** 3); s.foot.material.opacity = 0.75 * Math.exp(-h / 9); } else s.foot.material.opacity = 0.75;
  if (sc === 'end') { const o = io(p(t, 8.6, 0.7)) * (1 - io(p(t, 10, 0.5))); cover.position.set(0, 0.6 * o, 8 * o); light.emissiveIntensity = 1.4 * sm(p(t, 9, 0.5)); }
  s.render(); };

export const World: React.FC<{ t: number; onDone: () => void; paint?: (t: number) => void }> = ({ t, onDone, paint = draw }) => { const r = useRef<HTMLDivElement>(null); useLayoutEffect(() => { const cv = stage().renderer.domElement; cv.style.cssText = `position:absolute;inset:0;width:${W}px;height:${HT}px`; if (cv.parentNode !== r.current) r.current!.appendChild(cv); paint(t); onDone(); }, [t]); return <div ref={r} style={{ position: 'absolute', inset: 0 }} />; };

const Name: React.FC<{ z: number }> = ({ z }) => <><img src={staticFile(BRAND.logo)} style={{ height: z * 1.6 }} /><span style={{ ...f(z, INK), transform: `translateY(${z * 0.13}px)` }}>{BRAND.first}{BRAND.second && <> <span style={{ color: HOT }}>{BRAND.second}</span></>}</span></>;
const row = (top: number): React.CSSProperties => ({ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 });

/** logo, order line (from TITLES), button with a tapping pointer, contact number typed in digit by digit */
const Order: React.FC<{ t: number }> = ({ t }) => { const tap = (a: number) => (t > a ? Math.max(0, Math.sin((t - a) * Math.PI * 2)) ** 3 : 0), B = ORDER.button, N = ORDER.contact, k = HT < 1350 ? 0.84 : 1;
  return <><div style={{ ...row(Y(28)), ...soft(t, ORDER.logo) }}><Name z={62 * k} /></div>
    {BRAND.button && t > B && <div style={row(Y(960))}><div style={{ position: 'relative', ...f(66 * k, WHITE), background: GRAD, border: '5px solid #fff', borderRadius: 999, padding: `${14 * k}px ${66 * k}px 0`, boxShadow: '0 12px 44px rgba(255,110,0,.45)', ...soft(t, B), transform: `scale(${1 - 0.05 * tap(B + 0.8)})` }}>{BRAND.button}<svg width={76} height={90} viewBox="0 0 24 28" style={{ position: 'absolute', right: -38, bottom: -66, opacity: p(t, B + 0.45, 0.2), transform: `translate(${lerp(120, 0, oE(p(t, B + 0.45, 0.4)))}px, ${lerp(120, 0, oE(p(t, B + 0.45, 0.4)))}px) scale(${1 - 0.14 * tap(B + 0.8)})` }}><path d="M4 2 L4 21 L9 16.5 L12.5 25 L16 23.5 L12.5 15.5 L19 15 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" /></svg></div></div>}
    {BRAND.contact && t > N && <div style={row(Y(1112))}><div style={{ display: 'flex', alignItems: 'center', gap: 28, background: '#25D366', borderRadius: 60, padding: `${14 * k}px 46px ${14 * k}px 28px`, boxShadow: '0 12px 44px rgba(20,140,70,.35)', ...soft(t, N) }}><WhatsApp z={116 * k} /><div><div style={{ ...f(40 * k, WHITE), lineHeight: 1.05 }}>{BRAND.contactLabel}</div><div style={{ ...f(88 * k, WHITE), lineHeight: 0.98, letterSpacing: 1 }}>{BRAND.contact.split('').map((c, i) => { const q = t - N - 0.13 - i * 0.05; return <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', transform: `translate3d(0,${(1 - spring(q)) * 46}px,0) scale(${lerp(0.4, 1, spring(q))})`, opacity: sm(q / 0.14) }}>{c}</span>; })}</div></div></div></div>}</>; };

export const Film: React.FC = () => {
  const t = useCurrentFrame() / FPS, [ready, setReady] = useState(false), [done, setDone] = useState(false), [hold] = useState(() => delayRender('load', { timeoutInMilliseconds: 240000 }));
  useEffect(() => { const font = (u: string, r: string) => new FontFace('Ad', `url(${staticFile('fonts/' + u)})`, { weight: '800', unicodeRange: r }).load().then((x) => document.fonts.add(x)), im = new Image(); im.src = staticFile(BRAND.logo);
    Promise.all([im.decode(), font('baloo-da-2-bengali-800-normal.woff2', 'U+0964-0965,U+0980-09FF,U+200C-200D,U+25CC'), font('baloo-da-2-latin-800-normal.woff2', 'U+0020-007E,U+00A0-00FF,U+2010-2026')]).then(() => setReady(true)); }, []);
  useEffect(() => { if (ready && done) continueRender(hold); }, [ready, done]);
  if (!ready) return null; const v = BRAND.darkScene ? '10,12,20' : '255,250,240', E = SCENES.end, veil = Math.max(0, ...TITLES.map((q) => sm(p(t, q.a - 0.1, 0.3)) * (1 - sm(p(t, q.b - 0.25, 0.25)))));
  return <AbsoluteFill style={{ overflow: 'hidden' }}>
    <World t={t} onDone={() => setDone(true)} />
    {/* a soft veil behind the titles, only while there is one so they stay readable on any picture */}
    <div style={{ position: 'absolute', inset: 0, opacity: veil, background: `linear-gradient(180deg, rgba(${v},.66) 0%, rgba(${v},.42) 17%, rgba(${v},0) 34%, rgba(${v},0) 86%, rgba(${v},.55) 100%)` }} />
    {TITLES.map((q, i) => <Line key={i} t={t} {...q} hi={q.red ? RED : HOT} />)}
    {t < E || !BRAND.order ? BRAND.first && <div style={{ ...row(0), top: undefined, bottom: Y(28) }}><Name z={36} /></div> : <Order t={t} />}
  </AbsoluteFill>; };
