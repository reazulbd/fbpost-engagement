# Modelling a product from its references

Colours, names and label text go into `design.json` and are read as `DESIGN.product...`; a colour typed straight into `product.ts` is easy to change by accident and hard to see in the lock report. The placeholder keeps three colours there as an example: replace the whole block with what the real product needs.

If the person has a 3D file, load it with `src/load.ts` instead of modelling.


Work in centimetres, feet at y = 0, front towards +z. Get the proportions from the photos (measure in pixels, compare with a known part such as a USB port: USB-C is 0.9 cm wide, USB-A 1.2 cm). Silhouette first, then big parts, then details.

## Tools in `kit3d.ts`
| Need | Use |
|---|---|
| Round things: bottles, lamps, knobs, cones | `lathe([[radius, height], ...])`, or `latheZ` when the round face looks at the camera |
| Rounded boxes, plates, buttons | `ext(rr(width, height, corner), depth, bevel)`; `smooth()` for pillowy shapes |
| Holes, grilles, mesh | a `Shape` with circles pushed to `shape.holes`, then `ExtrudeGeometry` |
| Cables, handles, tubes | `TubeGeometry` along a `CatmullRomCurve3`; `plug(true)` = USB-C, `plug(false)` = USB-A |
| Labels, screens, printed boxes | `tex(w, h, draw)` paints a canvas; photos of the real box can be used as a texture |
| Grain on plastic, brushed metal | `px(w, h, fn, false)` as `bumpMap`, `bumpScale` 0.2 to 0.5 |
| Knitwear and folded clothes | `knitMat`, `folded` |
| Any soft flat shape (garment, cushion) | `puff(distanceFunction, ...)` |
| Lint, tufts | `pillGeo` in an `InstancedMesh` |
| Shadow where something touches | `blob` from `room.ts` |

`M(colour, roughness, metalness, extras)`: matte plastic 0.5 / 0, satin plastic 0.35 / 0 with `clearcoat: 0.4`, steel 0.28 / 1, copper 0.32 / 0.75, glass 0.08 / 0 with `transparent, opacity: 0.35`, glowing parts `emissive` plus `emissiveIntensity`.

## Why something looks fake, and the cure
- **Sharp edges.** Real edges are rounded and catch light. Bevel everything, at least 0.05.
- **Floating.** Add `blob` under it and lower it until it touches.
- **Flat metal.** Metal shows its surroundings: raise `envMapIntensity` to 1.3 to 1.7.
- **Washed out.** Too much light. Lower the sun before lowering exposure, and use darker base colours: bright scenes lift everything.
- **Too regular.** Vary size, angle, colour and spacing with `hash(i)`. Put things in loose groups, not evenly.
- **Plastic-looking cloth.** Lower the bump, add `sheen`, add thin fibres.
- **Unsure how it looks in real life.** Ask for a photo of the effect or the material. One photo saves several rounds.

## Parts that move
Return them from `buildProduct()` as groups whose own origin is where they turn or slide (`cover`, `wheel`, `lid`). In `Film.tsx` reset every part to its rest pose first and then change what the scene needs.

## Actions worth showing
- **Cleaning or removing:** give every speck the time the tool passes it, then shrink it and pull it towards the tool.
- **Charging:** cable flies in, click, small lights run along it, battery number climbs.
- **Light:** raise `emissiveIntensity` and a point light together, lower the room light at the same moment.
- **Opening:** part lifts straight out, turns a little, holds one second, snaps back with a click sound.
- **Several places or uses:** one long camera path; the product is over each thing as its word is spoken.
- **Smoke, spray:** 20 to 40 soft round sprites that grow and fade.

Watch the path of anything that travels: take stills every 0.2 s and look for objects passing through furniture or plants.

## Speed
Use `InstancedMesh` for more than about 30 equal things. Build geometry once, outside the draw function. Keep textures at 1024 or below unless they fill the screen.

## Logos, labels and text
Load the person's own file as a texture on a plane or on the label surface: `new THREE.TextureLoader().loadAsync(staticFile('label.png'))` next to the fonts in `Film.tsx`, `colorSpace = THREE.SRGBColorSpace`. Keep its width / height ratio. Check it on the sheet at full size: not mirrored, not stretched, no letter changed. List the file under `files` in `design.json` so that the lock covers it.
