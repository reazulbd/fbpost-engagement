// The design sheet: every view and every emotion on a plain background. This is what the person approves.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { World, stage } from './Film';
import { FY } from './room';
import { FACES, POSES, REST, act } from './acting';
const VIEWS: [string, number, number][] = [['front', 0, 3], ['three-quarter', 35, 5], ['side', 90, 3], ['back', 180, 3]], faces = Object.keys(FACES) as (keyof typeof FACES)[], poses = Object.keys(POSES).filter((k) => k !== 'stand') as (keyof typeof POSES)[];
type Shot = { name: string; who: 'character' | 'product'; az: number; el: number; face?: keyof typeof FACES; pose?: keyof typeof POSES };
export const SHOTS: Shot[] = [
  ...VIEWS.map(([n, az, el]) => ({ name: `character ${n}`, who: 'character' as const, az, el })),
  ...faces.map((face) => ({ name: `face ${face}`, who: 'character' as const, az: 12, el: 2, face })),
  ...poses.map((pose) => ({ name: `pose ${pose}`, who: 'character' as const, az: 12, el: 3, pose })),
  ...VIEWS.map(([n, az, el]) => ({ name: `product ${n}`, who: 'product' as const, az, el })), { name: 'product top', who: 'product', az: 20, el: 55 },
];
const plain = new THREE.Color('#dfe3e6'), paint = (i: number) => { const s = stage(), q = SHOTS[i], c = q.who === 'character'; s.room.g.visible = s.foot.visible = s.shade.visible = false; s.scene.background = plain; s.hero.root.visible = c; s.product.root.visible = !c; s.bloom.enabled = false;
  // neutral light, so a colour on the sheet can be compared with the hex in design.json
  s.sun.color.set('#ffffff'); s.sun.intensity = 1.9; s.sky.color.set('#ffffff'); s.sky.groundColor.set('#ffffff'); s.sky.intensity = 0.9; s.fill.color.set('#ffffff'); s.fill.intensity = 0.4; s.scene.environmentIntensity = 0.3; s.renderer.toneMapping = THREE.LinearToneMapping; s.renderer.toneMappingExposure = 1;
  if (c) { const h = s.hero.height; s.hero.root.position.set(0, FY, 0); s.hero.root.rotation.y = 0; s.hero.pose(q.face || q.pose ? act([{ t: 0, pose: q.pose ?? 'stand', face: q.face ?? 'neutral' }], 1) : REST); if (q.face) s.aim([0, q.az, q.el, h * 1.15, 0, FY + s.hero.headY, 0, 0, 0]); else s.aim([0, q.az, q.el, h * 2.7, 0, FY + h * 0.52, 0, 0, 0]); s.light(0, FY + h / 2, 0, h); }
  else { const b = new THREE.Box3().setFromObject(s.product.root), m = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length(); s.aim([0, q.az, q.el, r * 2.7, m.x, m.y, m.z, 0, 0]); s.light(m.x, m.y, m.z, r); }
  s.render(); };
export const Sheet: React.FC = () => { const i = useCurrentFrame(), [done, setDone] = useState(false), [hold] = useState(() => delayRender('sheet', { timeoutInMilliseconds: 240000 })); useEffect(() => { if (done) continueRender(hold); }, [done]);
  return <AbsoluteFill><World t={i} paint={paint} onDone={() => setDone(true)} /><div style={{ position: 'absolute', left: 30, top: 24, font: '600 44px sans-serif', color: '#333' }}>{SHOTS[i].name}</div></AbsoluteFill>; };
