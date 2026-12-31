// Renderer, daylight, lens (depth of field + contact shade), bloom and the camera spline. Not product specific.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { getInputProps } from 'remotion';
import { W, HT } from './config';
export const SS = Number((getInputProps() as any).ss ?? 1.5); // supersampling; tools/run.mjs sends 1 when there is no graphics card
const D = Math.PI / 180;
class Dof extends Pass { m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 1 }, far: { value: 100 }, focus: { value: 50 }, kB: { value: 10 }, maxR: { value: 26 }, texel: { value: new THREE.Vector2() }, pr: { value: new THREE.Vector2() }, ao: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `#include <packing>
uniform sampler2D tDiffuse,tDepth; uniform float near,far,focus,kB,maxR,ao; uniform vec2 texel,pr; varying vec2 vUv;
float z(vec2 u){ return -perspectiveDepthToViewZ(texture2D(tDepth,u).x,near,far); }
float coc(vec2 u){ float d=z(u); return min(maxR,kB*abs(d-focus)/max(d,0.01)); }
vec3 vp(vec2 u){ float d=z(u); return vec3((u*2.0-1.0)*pr*d,-d); }
// contact shade: how much of the space right above this point is filled by something else
float occ(vec2 u){ vec3 P=vp(u); vec3 n=normalize(cross(dFdx(P),dFdy(P))); float R=0.035*(-P.z)+1.5; float rp=R/(-P.z)/pr.y*0.5; float a=0.0; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*6.2832; for(int i=0;i<20;i++){ float f=float(i); float r=sqrt((f+0.5)/20.0)*rp; float an=f*2.39996+j; vec3 v=vp(u+vec2(cos(an)*pr.y/pr.x,sin(an))*r)-P; float l=length(v); a+=max(0.0,dot(v,n)/max(l,1e-3)-0.12)*smoothstep(R*1.6,R*0.4,l); } return clamp(1.0-ao*a/20.0*1.9,0.0,1.0); }
void main(){ vec4 c0=min(texture2D(tDiffuse,vUv),vec4(6.0)); float cc=coc(vUv), zc=z(vUv); vec3 a=c0.rgb; float w=1.0;
 float Rm=max(cc,1.5); for(int i=0;i<16;i++){ float f=float(i), an=f*2.39996323, r=sqrt((f+0.5)/16.0)*maxR; vec2 u=vUv+vec2(cos(an),sin(an))*r*texel; if(z(u)<zc){ float c=coc(u); if(c+2.0>r) Rm=max(Rm,c); } }
 for(int i=0;i<110;i++){ float f=float(i), an=f*2.39996323, r=sqrt((f+0.5)/110.0)*Rm; vec2 u=vUv+vec2(cos(an),sin(an))*r*texel; float c=coc(u); if(z(u)>zc) c=min(c,cc*1.5); float k=clamp(c-r+1.0,0.0,1.0); a+=min(texture2D(tDiffuse,u).rgb,vec3(6.0))*k; w+=k; }
 float o=zc<900.0?occ(vUv):1.0; gl_FragColor=vec4(max(vec3(0.0),a/w*mix(vec3(0.62,0.5,0.42)*o,vec3(1.0),o)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.004),1.0); }` }); q = new FullScreenQuad(this.m);
  render(r: THREE.WebGLRenderer, wr: THREE.WebGLRenderTarget, rd: THREE.WebGLRenderTarget) { this.m.uniforms.tDiffuse.value = rd.texture; this.m.uniforms.tDepth.value = rd.depthTexture; r.setRenderTarget(this.renderToScreen ? null : wr); this.q.render(r); } }
/** soft-box reflections of a bright room */
const day = (r: THREE.WebGLRenderer) => { const s = new THREE.Scene(), add = (w: number, h: number, c: string, k: number, p: number[]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0); s.add(m); }; s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshBasicMaterial({ color: ['#d8d0c4', '#c9c2b8', '#fffaf2', '#b99468', '#cfc8bd', '#d8d2c8'][i], side: THREE.BackSide })))); add(9, 14, '#fff6e6', 7, [15, 7, 9]); add(3, 16, '#eaf4ff', 6, [-15, 5, 5]); add(10, 8, '#f2f8ff', 4, [9, 5, -17]); add(12, 4, '#3a4a44', 0.6, [-3, -1, 17]); const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, 0.015).texture; g.dispose(); return t; };

export type Look = { exposure: number; background: string; sun: string; sunPower: number; fill: number; sky: number; env: number; bloom: number };
/** bright day is the default; NIGHT is for products that glow */
export const DAY: Look = { exposure: 1.13, background: '#f4ede2', sun: '#ffedcf', sunPower: 2.9, fill: 0.3, sky: 0.72, env: 0.55, bloom: 0.16 };
export const NIGHT: Look = { exposure: 1.1, background: '#0b1220', sun: '#a9c4ff', sunPower: 0.7, fill: 0.12, sky: 0.22, env: 0.14, bloom: 0.45 };

export const createEngine = (look: Look = DAY) => {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(SS); renderer.setSize(W, HT); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = look.exposure; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.environment = day(renderer); scene.environmentIntensity = look.env; scene.background = new THREE.Color(look.background);
  const cam = new THREE.PerspectiveCamera(30, W / HT, 4, 1600);
  const sun = new THREE.DirectionalLight(look.sun, look.sunPower); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.near = 5; sun.shadow.camera.far = 900; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight('#e6f0ff', look.fill), sky = new THREE.HemisphereLight('#f3f8ff', '#e6cba8', look.sky); scene.add(sun, sun.target, fill, fill.target, sky);
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(sz.x, sz.y, THREE.UnsignedIntType);
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); const dof = new Dof(), u = dof.m.uniforms; u.texel.value.set(1 / sz.x, 1 / sz.y); u.near.value = cam.near; u.far.value = cam.far; u.maxR.value = 24 * SS;
  const bloom = new UnrealBloomPass(sz.clone().multiplyScalar(0.5), look.bloom, 0.7, 1.0); comp.addPass(new RenderPass(scene, cam)); comp.addPass(dof); comp.addPass(bloom); comp.addPass(new OutputPass());
  /** key = one camera row [t, az, el, dist, x, y, z, shift, blur] */
  const aim = ([, az, el, d, x, y, z, shift, blur]: number[]) => { const A = az * D, E = el * D, k = HT / 1350; cam.position.set(x + Math.sin(A) * Math.cos(E) * d, y + Math.sin(E) * d, z + Math.cos(A) * Math.cos(E) * d); cam.fov = 2 * Math.atan(Math.tan(15 * D) * Math.max(1, k)) / D; cam.lookAt(x, y, z); cam.setViewOffset(W, HT, 0, -shift * k, W, HT); cam.updateMatrixWorld(); const th = Math.tan((cam.fov / 2) * D); u.pr.value.set((th * W) / HT, th); u.kB.value = blur * 2.2; u.focus.value = d; };
  /** the sun's shadow only covers `radius` cm around `centre`: small radius = crisp shadows */
  const light = (cx: number, cy: number, cz: number, radius: number) => { sun.target.position.set(cx, cy, cz); sun.position.copy(sun.target.position).addScaledVector(new THREE.Vector3(0.82, 0.8, 0.72).normalize(), 420); const k = sun.shadow.camera; if (k.right !== radius) { k.left = k.bottom = -radius; k.right = k.top = radius; k.updateProjectionMatrix(); } fill.position.set(cx - 200, 120, cz + 260); fill.target.position.set(cx, cy, cz); };
  /** same buffers every frame, so any frame renders the same alone or in sequence */
  const render = () => { comp.readBuffer = comp.renderTarget2; comp.writeBuffer = comp.renderTarget1; comp.render(); };
  const toScreen = (v: THREE.Vector3): [number, number] => { const n = v.clone().project(cam); return [(n.x * 0.5 + 0.5) * W, (0.5 - n.y * 0.5) * HT]; };
  return { renderer, scene, cam, sun, fill, sky, dof, bloom, aim, light, render, toScreen };
};
/** smooth curve through camera rows: never overshoots a key, keeps moving at the first and last one */
export const spline = (K: number[][], t: number) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], s = (t - a[0]) / h, sl = (k: number, c: number) => (K[k + 1][c] - K[k][c]) / (K[k + 1][0] - K[k][0]), tg = (k: number, c: number) => { if (k === 0) return sl(0, c); if (k === K.length - 1) return sl(k - 1, c); const p0 = sl(k - 1, c), p1 = sl(k, c); return p0 * p1 <= 0 ? 0 : (2 * p0 * p1) / (p0 + p1); }; return a.map((v, c) => c === 0 ? t : (2 * s ** 3 - 3 * s ** 2 + 1) * v + (s ** 3 - 2 * s ** 2 + s) * h * tg(i, c) + (-2 * s ** 3 + 3 * s ** 2) * b[c] + (s ** 3 - s ** 2) * h * tg(i + 1, c)); };
