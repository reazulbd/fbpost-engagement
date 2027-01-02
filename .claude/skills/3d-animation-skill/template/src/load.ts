// When the reference is itself a 3D file, use that file: rebuilding it by hand could only make it less exact.
// Put it in public/ and list it in design.json "files". In Film.tsx, load it next to the fonts, before stage() first runs:
//   Promise.all([ ..., loadModel('shoe.glb', 12).then((g) => { MODEL.root = g; }) ])     and use MODEL.root in buildProduct()
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { staticFile } from 'remotion';
export const MODEL: { root?: THREE.Group } = {};
/** glb/gltf keeps its own colours; obj and stl have none, so give the colour from the reference. Result: `height` cm tall, standing on y = 0, centred */
export const loadModel = async (file: string, height: number, color = '#cccccc') => {
  const url = staticFile(file), kind = file.split('.').pop()!.toLowerCase(), plain = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5 });
  let o: THREE.Object3D;
  if (kind === 'glb' || kind === 'gltf') o = (await new GLTFLoader().loadAsync(url)).scene;
  else if (kind === 'obj') { o = await new OBJLoader().loadAsync(url); o.traverse((m: any) => { if (m.isMesh) m.material = plain; }); }
  else if (kind === 'stl') { o = new THREE.Mesh(await new STLLoader().loadAsync(url), plain); o.rotation.x = -Math.PI / 2; } // stl files are usually z-up
  else throw new Error(`cannot read .${kind}: ask for glb, obj or stl`);
  o.traverse((m: any) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  const g = new THREE.Group(); g.add(o); const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = height / s.y;
  o.position.set((o.position.x - c.x) * k, (o.position.y - b.min.y) * k, (o.position.z - c.z) * k); o.scale.multiplyScalar(k); return g;
};
