// node tools/run.mjs sheet cast|smiles|lineup|sets|moves|shahi|map|work|product|<id>    design sheet for approval -> sheet_*.jpg, stills in sheet/
// node tools/run.mjs sheet faces|poses|resting <id>        all emotions or poses of one character; resting = sitting and lying
// node tools/run.mjs stills 0.5,3.2,8 [scale 0.5]           moments of the film      -> sheet_*.jpg, stills in stills/
// node tools/run.mjs preview [from] [to]                    small quick draft        -> preview.mp4
// node tools/run.mjs render                                 the film, silent         -> raw.mp4
// Finds a browser and graphics mode by itself. Override with BROWSER=/path/to/chrome, GL=angle|swangle, SS=1.5
import { bundle } from '@remotion/bundler'; import { selectComposition, renderStill, renderMedia, openBrowser } from '@remotion/renderer';
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawnSync } from 'child_process';
// RANGE=0-329 OUT=part0.mp4 with `render` makes one stretch of frames; join the parts with ffmpeg concat. Without a graphics card
// one browser draws on one core: three of these at once with WORKERS=1 are much faster than one with three workers
const [mode, a, b] = process.argv.slice(2), linux = process.platform === 'linux', gpu = !linux || fs.existsSync('/dev/dri');
const found = [process.env.BROWSER, linux && '/opt/pw-browsers/chromium', linux && '/usr/bin/google-chrome', linux && '/usr/bin/chromium'].find((f) => f && fs.existsSync(f));
const chromiumOptions = { gl: process.env.GL || (gpu ? 'angle' : 'swangle') }, base = { chromiumOptions, timeoutInMilliseconds: 600000, logLevel: 'error', ...(found ? { browserExecutable: found, chromeMode: 'chrome-for-testing' } : {}) };
const format = process.env.FORMAT || (mode === 'sheet' ? (a === 'lineup' ? '16:9' : a === 'sets' || a === 'moves' ? undefined : '4:5') : undefined);
const inputProps = { ...(format ? { format } : {}), ...(mode === 'sheet' ? { part: a || 'cast', who: b } : {}), ss: Number(process.env.SS || (mode === 'preview' ? 0.5 : gpu ? 1.5 : 1)) }, py = process.env.PYTHON || 'python3';
if (!['sheet', 'stills', 'preview', 'render'].includes(mode)) { console.log('use: sheet | stills | preview | render'); process.exit(1); }
console.log(`${mode}: ${gpu ? 'graphics card' : 'no graphics card, this is slow'}, browser ${found || 'from Remotion'}`);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }), workers = process.env.WORKERS ? +process.env.WORKERS : gpu ? Math.max(2, Math.floor(os.cpus().length / 2)) : Math.max(1, Math.min(3, os.cpus().length - 1)), start = Date.now();
if (mode === 'sheet' || mode === 'stills') { const puppeteerInstance = await openBrowser('chrome', base), id = mode === 'sheet' ? 'Sheet' : 'Film', c = await selectComposition({ ...base, serveUrl, id, inputProps, puppeteerInstance }), out = mode; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  const n = c.durationInFrames;
  const frames = mode === 'sheet' ? Array.from({ length: n }, (_, i) => i) : a.split(',').map((t) => Math.min(n - 1, Math.round(+t * c.fps))); let i = 0; if (process.env.ONLY) { const k = process.env.ONLY.split(',').map(Number); frames.splice(0, frames.length, ...k); }
  await Promise.all(Array.from({ length: workers }).map(async () => { while (i < frames.length) { const frame = frames[i++]; await renderStill({ ...base, composition: c, serveUrl, frame, inputProps, puppeteerInstance, output: `${out}/${String(Math.round((frame / c.fps) * 100)).padStart(6, '0')}.jpeg`, imageFormat: 'jpeg', jpegQuality: 92, scale: Number(process.env.SCALE || (mode === 'stills' && b) || (a === 'lineup' ? 1 : 0.5)), onBrowserLog: (l) => l.type === 'error' && console.log(frame, l.text) }); } }));
  await puppeteerInstance.close({ silent: true }); const r = spawnSync(py, ['tools/sheet.py', out], { stdio: 'inherit' }); process.exit(r.status ?? 1); }
const c = await selectComposition({ ...base, serveUrl, id: 'Film', inputProps }), small = mode === 'preview', from = small ? Math.round((+a || 0) * c.fps) : 0, to = small && b ? Math.min(c.durationInFrames - 1, Math.round(+b * c.fps)) : c.durationInFrames - 1; let said = -1;
await renderMedia({ ...base, composition: c, serveUrl, inputProps, codec: 'h264', muted: true, pixelFormat: 'yuv420p', colorSpace: 'bt709', crf: small ? 26 : 16, scale: small ? 0.4 : 1, everyNthFrame: small && c.fps > 24 ? 2 : 1, frameRange: process.env.RANGE ? process.env.RANGE.split('-').map(Number) : [from, to], concurrency: workers, outputLocation: small ? 'preview.mp4' : process.env.OUT || 'raw.mp4', onProgress: ({ progress }) => { const q = Math.floor(progress * 10); if (q !== said) { said = q; console.log(`${q * 10}% after ${Math.round((Date.now() - start) / 1000)} s`); } } });
process.exit(0);
