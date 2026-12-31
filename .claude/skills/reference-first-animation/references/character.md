# Characters: from reference to rig

## Order of work
1. **Outline first.** Put the numbers in `design.json`, run `npm run sheet character`, compare the outline. Do not touch details while the outline is wrong.
2. **Face.** Eye size, eye spacing and the distance between eyes and mouth make 90 % of the likeness.
3. **Hair, clothes, accessories.** Hair outline matters more than strands.
4. **Expressions and poses.** `npm run sheet face`, `npm run sheet pose`: the character must stay recognisable in all of them.

## What `design.json` controls
| Key | Meaning, and how to measure it |
|---|---|
| `height` | cm. Child cartoon 100-115, adult 150-175. The table in the set is 45 cm high |
| `headRatio` | head height / whole height, without hair. Toy-like 0.38, child 0.3, adult 0.17 to 0.2 |
| `headWidth`, `headDepth` | compared with head height |
| `cheeks` | 0 egg, 0.08 soft, 0.2 chubby |
| `legRatio` | legs / body below the head |
| `armRatio` | arm / body below the head |
| `shoulderWidth`, `waistWidth`, `limbThickness` | cm; `limbThickness` is a radius |
| `eyeSize`, `eyeSpacing` | compared with half the head height / half the head width |
| `sleeve` | 0 none, 0.42 short, 0.95 long |
| `pantsLength` | 0.35 shorts, 0.86 to 0.95 long |
| `shirtLength` | 0 shirt, 0.3 frock, 0.4 to 0.5 panjabi or kameez, 0.7 down to the ankles |
| `shirtStripe` | second colour, '' for none |
| `hairStyle` | `short`, `bob`, `bun`, `pigtails`, `none` |

These are a start, not a fence. When the reference has a beard, glasses, hijab, turban, tail, horns or a square head, model it in `src/character.ts` with the shapes from `kit3d.ts` and hang it on the right part, and put its colours in `design.json`:
- `head`: hats, glasses, hijab, beard, ears. `surf(x, y)` gives the depth of the skin, so things sit on the face.
- `chest`: badge, scarf, bag, logo on the shirt (a small plane with the person's image, slightly in front of the cloth).
- `handR`, `handL`: things being held. Add them as children and they follow the hand.

An animal or an object with a face keeps the same rig: change the head geometry, ears, tail and colours. Four-legged walking is not in the template and has to be written.

## Two or more characters
Give each a block in `design.json` (`character`, `friend`), one `buildCharacter()` each, their own `ACT` and `SPEAK`, and a different `seed` in `alive()` so they do not blink together. Make outlines and colours clearly different, unless the references say otherwise. Add the second one to `SHOTS` in `src/Sheet.tsx` at the end of the list, then run the full `npm run sheet` (the part names `character`, `face`, `pose`, `product` count positions in that list).

## The rig
`character.pose(pose)` sets everything. Fields (degrees and cm):
- `armL`, `armR`: `[forward, sideways, twist, elbow, wrist, fist 0-1]`. `L` is the character's own left, so it is on the right of the picture.
- `footL`, `footR`: `[forward, up, outward, toe down]`. The feet stay where you put them and the knees follow. Crouch with a negative `bodyY`; sit with `bodyY` down and the feet forward.
- `lean`, `twist`, `sway` for the back, `stretch` for squash and stretch, `headPitch` (positive looks down), `headYaw`, `headTilt`.
- Face: `smile` -1 to 1, `open`, `wide` -1 round to 1 wide, `brow` up, `browTilt` + angry / - sad, `lidL`, `lidR` 1 = closed, `squint`, `gazeX`, `gazeY`.

The rule for a new pose: arms never mirror each other exactly, weight sits on one leg, the pose still reads as a black shape. The hand must be seen beside the body, not in front of it.

## When it looks wrong
- **Not the same person as the drawing**: compare eye spacing and forehead height first.
- **Dead look**: `alive()` is missing, or the gaze goes nowhere. Eyes move to the target before the head does.
- **Doll in the wind**: too many keys. One clear pose per idea, hold it.
- **Feet slide**: the character moves at another speed than the `speed` given to `walk()`.
- **Arm through the body**: raise `sideways` a little or lower `twist`.
- **Skin looks grey or orange in the film but fine on the sheet**: that is the film's light. Change `DAY` in `src/engine.ts`, never the skin colour.
