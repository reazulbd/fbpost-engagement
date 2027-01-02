// Line icons drawn on a canvas, 1 unit = half the size.
export const icon = (g: CanvasRenderingContext2D, k: string, x: number, y: number, s: number, col: string) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.13; const L = (...a: number[]) => { g.beginPath(); for (let i = 0; i < a.length; i += 2) i ? g.lineTo(a[i], a[i + 1]) : g.moveTo(a[i], a[i + 1]); };
  if (k === 'bulb') { g.beginPath(); g.arc(0, -0.2, 0.56, 0.72 * Math.PI, 0.28 * Math.PI); g.lineTo(0.26, 0.48); g.lineTo(-0.26, 0.48); g.closePath(); g.stroke(); L(-0.22, 0.7, 0.22, 0.7); g.stroke(); L(-0.1, 0.9, 0.1, 0.9); g.stroke(); L(-0.2, -0.12, 0, 0.06, 0.2, -0.12); g.stroke(); }
  if (k === 'note') { for (const [a, b] of [[-0.45, 0.55], [0.45, 0.4]]) { g.beginPath(); g.ellipse(a, b, 0.25, 0.19, -0.3, 0, 7); g.fill(); } L(-0.23, 0.52, -0.23, -0.6, 0.67, -0.78, 0.67, 0.36); g.stroke(); L(-0.23, -0.36, 0.67, -0.54); g.lineWidth = 0.2; g.stroke(); }
  if (k === 'clock') { g.beginPath(); g.arc(0, 0.06, 0.62, 0, 7); g.stroke(); L(0, -0.28, 0, 0.08, 0.24, 0.22); g.stroke(); for (const q of [-1, 1]) { L(q * 0.82, -0.42, q * 0.48, -0.74); g.stroke(); L(q * 0.44, 0.6, q * 0.6, 0.8); g.stroke(); } }
  if (k === 'bolt') { L(0.14, -0.9, -0.5, 0.14, -0.08, 0.14, -0.2, 0.9, 0.5, -0.2, 0.06, -0.2); g.closePath(); g.fill(); g.stroke(); }
  if (k === 'prev' || k === 'next') { const q = k === 'next' ? 1 : -1; for (const o of [-0.45, 0.2]) { L(q * o, -0.5, q * (o + 0.6), 0, q * o, 0.5); g.closePath(); g.fill(); } }
  if (k === 'M') { L(-0.5, 0.6, -0.5, -0.6, 0, 0.2, 0.5, -0.6, 0.5, 0.6); g.lineWidth = 0.18; g.stroke(); }
  if (k === 'sun') { g.beginPath(); g.arc(0, 0, 0.34, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI; L(Math.cos(a) * 0.6, Math.sin(a) * 0.6, Math.cos(a) * 0.85, Math.sin(a) * 0.85); g.stroke(); } }
  if (k === 'pow') { g.beginPath(); g.arc(0, 0.05, 0.6, -0.3 * Math.PI, 1.3 * Math.PI); g.stroke(); L(0, -0.75, 0, -0.1); g.stroke(); }
  g.restore(); };
const SEG: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
