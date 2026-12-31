# Places, light and colour grading

## Ready places (`src/sets.ts`)
| Set | What is there | Suits | Floor for people |
|---|---|---|---|
| `river` | moon, stars, palms, waves with moon and lamp glitter, wooden boat with woven hood, lantern | night, mystery, travel | on the boat: x -20 to 200, z -20 to 20 |
| `yard` | mud house with straw roof, lit door and window, veranda, path, grass, banana plants, tree, haystack, fence, fireflies | village, family, ghost story | path: x -40 to 80, z -200 to 250 |
| `bazar` | six shops with shutters and awnings, signs from `signs` in `design.json`, bulbs, wires, bench, fruit crates, wet street | town, comedy, trade | x -400 to 400, z -100 to 200 |
| `room` | table and wall, for products | ads | product on the table at 0, 0, 0 |

## Building a new one
Write a `buildX(): Place` and add it to `SETS`. Units are cm, ground y = 0. Three depths are needed or it looks like a stage: something near (grass, a post), the place itself, something far (tree line, sky). Then:
- Nothing perfectly straight or evenly spaced: use `hash()` for angle, size and tone.
- Every big surface has a texture with bump, and wear: cracks, stains, planks of different tone. `mud()`, `planks()`, `bark()` are ready.
- Thousands of small things (grass, straw, leaves) go into one `InstancedMesh`.
- At least one source of light that can be seen: lantern, window, bulb, moon. It explains the light on the faces.
- Small life in `tick(t)`: flame, water, fireflies. Pure function of `t`.
- Names on signs are text: exactly as the person gave them. The demo signs are invented; replace them.

## Light and grading (`Look` in `src/engine.ts`)
| Look | Feeling | Recipe |
|---|---|---|
| `MOON` | night, mystery, tenderness | blue moon and rim, orange flames, shadows lifted to blue |
| `DUSK` | evening, busy, warm | low orange sun, violet shadows |
| `DAY` | product, happy | soft and neutral |
| `STUDIO` | design sheet only | no grading, so colours can be compared |

The grading runs last: `lift` (shadows), `gamma` (middle), `gain` (highlights) each as red, green, blue, then `sat`, `contrast`, `vignette`, `grain`. Change one at a time by 0.01 to 0.05 and compare stills side by side.
- One cold and one warm colour. Three make it a fairground.
- The face is the brightest thing that matters. Too dark? More `fillPower` or `rimPower`, not more exposure.
- Skin must stay skin: orange or red faces mean `sat` or a lamp is too strong.
- One look per scene, the same look for all shots of that scene.
- For a product, `sat` 1 and `gain` 1, 1, 1: grading must not change its colour.
- `look.outline` in `design.json`: 0 none, 1.5 to 2.5 a drawn dark outline for a comic style. It is part of the design, so ask first.
