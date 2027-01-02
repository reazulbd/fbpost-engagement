# Places, light and colour grading

## Ready places
`set` in a scene picks the place, `look` the time of day. Every place has a day and a night version; the look decides which one is built.

| Set | What is there | Suits | Free floor for people (x, z) |
|---|---|---|---|
| `haat` | village market: banyan with a round seat, stalls under cloth, vegetables, spices, fish, cloth, clay pots, tea stall, van cart, palms, bamboo | trade, gossip, comedy, village life | -250 to 250, -120 to 250 |
| `yard` | mud house with straw roof, veranda, path, grass, banana, flowers, haystack, fence; fireflies at night | village, family, ghost story | -40 to 80, -200 to 250 |
| `shahi` | Shailkupa Shahi Mosque (Jhenaidah) as it looks today, from the person's photos; day, late afternoon, night. Cameras: `npm run sheet -- shahi` with `FORMAT=16:9` | history, documentary | -400 to 700, -100 to 400 |
| `river` | boat with woven hood, palms, water; moon and lantern at night | travel, mystery, fishing | on the boat: -20 to 200, -20 to 20 |
| `city` | flats with balconies and washing, shops, pavement, flame trees, wires, rickshaw; cars, auto rickshaws and a bus drive by | town, work, getting lost | pavement: any x, -290 to -185; the floor is 16 cm up. The road is traffic: nobody stands there. `traffic: 'none'` in the scene empties the road for dialogue, `'all'` adds the lane in front of the camera |
| `bazar` | six shops with shutters and awnings, bulbs, bench, fruit | small town, comedy, trade | -400 to 400, -100 to 200 |
| `home` | family home: bed, clothes stand, sofa, cupboard, table, fan, clock, rug, window | family, everyday | -120 to 150, -80 to 160 |
| `hut` | village room: mud walls with painted pattern, cot with stitched quilt, trunk, hanging pots, mat, lantern | village family, bedtime story | -110 to 170, -90 to 160 |
| `kitchen` | stove with flame and steam, sink, spices, fridge, sacks | cooking, talk | -190 to 170, -140 to 160 |
| `room` | table and wall | products | product on the table at 0, 0, 0 |

| Look | When | For |
|---|---|---|
| `sun` | bright day | all outdoor places |
| `golden` | late afternoon | outdoor, tender or ending |
| `dusk` | evening, bulbs on | `bazar`, `city`, `haat` |
| `moon` | night | `river`, `yard` |
| `indoor` / `lamp` | room by day / in the evening | `home`, `hut`, `kitchen` |
| `day` | soft neutral light | `room`, products |

Shop signs come from `signs` in `design.json`. Leaves, grass, washing, curtains, fan, steam, water and traffic move by themselves.

Another corner of the same place looks like a new place: turn the camera (`az` -40 to 40) before building something new. In rooms stay within `az` ±35, or the open side shows.

## Trees and things to add
`src/nature.ts`: `tree` (leaf tone, optional blossom such as the red flame tree), `palm`, `banana`, `bambooClump`, `bush` (optional flower colour), `grass`, `pot`, `sky` (clouds 0 to 1), `treeline`. `windy(material, cm)` makes anything sway.
`src/things.ts`: `rickshaw`, `autoRickshaw`, `car`, `bus`, `vanCart`, `basket`, `veg`, `fishTray`, `sack`, `scale`, `kettle`, `stool`, `bed`, `alna`, `almirah`, `chair`, `diningTable`, `sofa`, `showcase`, `fan`, `clock`, `jugSet`. Each returns an object to place with `position` and `rotation`.

## Building a new one
Write a `buildX(day): Place` and add it to `SETS`; `day` is true for the daylight version. Units are cm, ground y = 0. Three depths are needed or it looks like a stage: something near (grass, a post), the place itself, something far (tree line, sky). Then:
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
| `SUN` | open, cheerful | strong warm sun, blue shadows, haze far away |
| `GOLDEN` | tender, farewell | low honey sun, strong rim |
| `INDOOR` | calm, everyday | soft light from the front right |
| `LAMP` | cosy, story time | warm lamps against a blue window |
| `DAY` | product, happy | soft and neutral |
| `STUDIO` | design sheet only | no grading, so colours can be compared |

The grading runs last: `lift` (shadows), `gamma` (middle), `gain` (highlights) each as red, green, blue, then `sat`, `contrast`, `vignette`, `grain`. Change one at a time by 0.01 to 0.05 and compare stills side by side.
- One cold and one warm colour. Three make it a fairground.
- The face is the brightest thing that matters. Too dark? More `fillPower` or `rimPower`, not more exposure.
- Skin must stay skin: orange or red faces mean `sat` or a lamp is too strong.
- One look per scene, the same look for all shots of that scene.
- For a product, `sat` 1 and `gain` 1, 1, 1: grading must not change its colour.
- `look.outline` in `design.json`: 0 none, 1.5 to 2.5 a drawn dark outline for a comic style. It is part of the design, so ask first.

## River extras
- `ghat: true` in a scene shows a bamboo landing behind the bow, with the boat tied to it.
- `MOONFALL` in `timeline.ts` puts a round moon on the water that a pebble breaks and that heals again: `{ who: 'nuri', at: [-6, 200], r: 30, take: 11, go: 12.6, hit: 13.3, heal: [19.5, 24.3] }`. Give the scenes of the throw `throws: true`. The thrower acts `windup`, then `toss` 0.15 s before `go`. The moon always turns its round face to the camera; keep it out of the subtitle area (y above 1050) and look down at it with 30 to 35 degrees for a close shot. Night only.
- Sounds for it: `plop` at `hit`, `ripple` under the quiet moment, `ektara` when Bhoba plucks. Stop the music about a second before the pebble hits: the silence makes the moment.

## Map and building work
`set: 'map'` (look `sun`): Bangladesh in relief, then Jhenaidah, Shailkupa, and the mosque rising out of it. Camera: `cam: dive(0, 6.5, 10)` from `map.ts`. `state: [[0, 0], [4, 3.2], [5.5, 4.6], [6.8, 6], [7.6, 6.9], [9.4, 9]]` runs 0 to 10 and must keep step with the dive. The boundaries are real (geoBoundaries, CC BY 4.0): write "Map: geoBoundaries" in the film or its description. For another upazila make `bdmap.ts` again from the same data, never draw a border by hand. A second state number, 0 to 1, draws the journey Gaur, Shailkupa, Dhaka with pins and names (`[54.2, 0.9, 0.65]`; Shailkupa is reached at 0.6).
`set: 'work'`: the old brick mosque being built, brick by brick. `state` 0 to 10: 0-1 strings and base, 1-5.5 walls, 2-3.3 stone pillars, 5-6.5 arches, 6.2-7.3 roof and cornice, 7.1-10 domes. A third number in a row counts the seconds since everything stopped (`[38, 9.5, 2.5]`): bricks in the air fall and the blue light goes out. State 9.5 by day = the morning after. Give these scenes `light: [0, 250, -500, 1150]`. State -1 to 0: the torches light one by one before the work starts. A fourth number makes bricks fly longer (`[4, 9.2, 0, 3]`), good for a time-lapse. By day after the stop, villagers stand in front with their backs to us. The helpers of the legend are only light, no figures: keep it so. Number of doors, heights and ornament are a guess in the style of the time.

## The past: river, camp, hermit's hut, rice pounder
`set: 'past'`: jungle and river 500 years ago. `state` 0 empty, 1 the sultan's camp with boats and an empty throne, 2 the saint's hut with listeners. People of history are only seen from behind and have no face: `figure()` in `old.ts` makes them. Never give a real person from history a face or the body of a master character.
`set: 'dhenki'`: a yard at night with the wooden rice pounder. `state: [[t, first], ...]` holds the second of the first knock; then one knock every 1.15 s (`BEAT`). The woman is a master with `x: 150, z: 9, turn: -90, foot: tread, act: [{ t: 0, pose: 'hold', face: 'neutral', more: { lean: 4, headPitch: 10 } }]`, filmed from behind (azimuth 30 to 40). Put the sound `dhenki` at `first + k * 1.15`.
The whole film "Shailkupa Shahi Mosque, part 1" (9:16, 146 s) is in `template/films/shahi-part1/`: shots, subtitles, sound and the spoken lines. Start part 2 from it: copy `timeline.ts` over `src/timeline.ts`, `cues.json` to the top folder, and set `FPS = 24` in `src/config.ts`.

## The old mosque, its surroundings and its history (`history.ts`)
| Set | `state` row | What it shows |
|---|---|---|
| `peel` | `[t, k]`: 0 painted mosque of today, 1 bare brick of about 1520 | a plane sweeps across and turns one into the other, both ways. Also holds the walled shrine on the east side: camera at azimuth -78 to -94, target about -2100, 160, -1000 |
| `finished` | `[t, lift, mihrabs, vines, repair, measure]` | the brick mosque in its clearing. `lift` in cm raises the roof (1900 = out of sight), `mihrabs` 0 to 3 lights them one by one (middle one last), `vines` 0 to 1 overgrows it, `repair` 1 brings scaffold and villagers (with `vines` going down), `measure` 1 shows the "5 feet" arrow on the wall: needs the roof off |
| `land` | `[t, k]`: 0 to 1 a bright line runs around the given fields | wide view from above, built at a quarter of the size: camera distance 1300 to 2700 |
| `museum` | none | three pieces of terracotta in a glass case, look `lamp` |

In one scene give every `state` row the same number of values: a row that is shorter than its neighbours gives empty numbers and the picture turns white. Take a still in every stretch between two rows.
Brick glows orange in the look `golden`; film the brick mosque in `sun`. A running year: `COUNTS` in `timeline.ts`.
The whole film "part 2" (117 s) is in `template/films/shahi-part2/`, started the same way as part 1.
Guessed, so tell the person: the shrine, the shape of the pillars and mihrabs, the museum room and its pieces, the fields and their border, the overgrown state, the repair.

## Shahi mosque: what is known and what is a guess
Seen in the photos: the long side with gate, door and two windows, the four tall and two small minarets, name board, domes. Size and the six domes: Banglapedia. Guessed: the front side's middle, the back, the opposite side, the roof. The words on the board are only strokes until the person sends the text. `place.modern(false)` hides air conditioners, grey wall and bamboo shade. The coloured plaster and the front hall are later additions, so do not show this building as the one from the 1520s.
