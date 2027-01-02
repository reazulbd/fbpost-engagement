# Characters: from reference to rig

Contents: order of work · detail list · keys in `design.json` · the ready cast · several characters · the rig · when it looks wrong

## Order of work
1. **Outline first.** Put the numbers in `design.json`, run `npm run sheet <id>`, compare the outline. Do not touch details while the outline is wrong.
2. **Face.** Eye size, brow, nose width, jaw and chin make the likeness.
3. **Hair, clothes, belongings.** The outline of the hair matters more than its strands.
4. **Expressions and poses.** `npm run sheet faces <id>`, `npm run sheet poses <id>`: recognisable in all of them.

## Detail list (go through it for every person)
- **Face**: is it likeable at first sight? Then: age visible in wrinkles, cheeks and posture? brows, lashes, lips, ears there? Skin colour picked, not default?
- **Hair**: hairline, parting, some grey after 45, beard and moustache as their own shapes.
- **Clothes**: pattern (check, stripe, dots, flowers, knit), collar, buttons, pocket, border, folds, hem. Nothing below pokes through.
- **Hands and feet**: nails, sandals or shoes that suit the job.
- **One or two things that tell who it is**: a pencil behind the ear, an umbrella, a lantern. Not five.
- **Different from the others**: height, weight, outline and main colour. In the lineup everybody must be recognisable as a black shape.

## What `design.json` controls (`cast.<id>`)
Colours are hex. Numbers around 1 are factors, 1 = average.
| Key | Meaning |
|---|---|
| `name`, `role`, `about` | text only, may change at any time (`tools/rename.py`). The id never changes |
| `sex` `m`/`f`, `age`, `height` cm | age also decides neck and figure |
| `headRatio` | head height / whole height without hair: adult .19-.21, child of 10 .25, of 7 .265, realistic adult .165, toy-like .3 and more |
| `legRatio`, `stoop` | legs / height (.465; children .43), bent back in degrees |
| `build` | `shoulders`, `chest`, `hips`, `limbs` around 1; `belly` -0.2 to 1 |
| `skin` | base colour; blush, stubble shadow and lips are added |
| `face` | `cute` 0-1 (default 1): 1 = full cheeks, small soft chin, features low on the face, big shining eyes with curled lashes, white-toothed smile, smooth skin (`sheet smiles` shows everybody), 0 = bony and realistic. People call a low value rough; go below .7 only when the reference asks for it. `width` .72-.84, `jaw`, `chin`, `nose`, `noseWidth`, `lips`, `brow`, `eyes` around 1; `cheeks` -.15 to .7; `eyeTilt`, `wideEyes`, `blush`, `wrinkles` 0-1; `iris`, `lipColor` |
| `hair` | `style`: `short side spiky curly long bun braid twobraids bald none`; `color`, `grey` 0-1, `tie` |
| `beard` | `style`: `none stubble short goatee long`; `moustache`: `none thin thick walrus curled`; `color`, `grey` |
| `wear.kind` | `shirt vest jersey sweater uniform coat panjabi robe kameez frock saree none` |
| `wear.top`, `bottom`, `pants`, `hem`, `sleeveCloth` | cloth: `{kind, color, second, third, size}`; kind = `plain check stripe dots floral border knit denim`, size in cm |
| `wear.legs` | `pants salwar shorts lungi skirt none` (`skirt` = the lower part of a saree) |
| `wear.sleeve` | 0 none, .42 short, .62 elbow, .95 long |
| `wear.feet`, `feetColor` | `sandals shoes bare` |
| `wear` more | `trim` buttons, `piping`, `embroidery`, `collar`, `tie`, `inner`, `sash`, `number`, `bangles` |
| `extras` | list of `{kind, color or cloth, side}`: `gamcha orna aanchal hood hijab muffler turban cap mathal glasses earrings nosepin tip necklace strapbag backpack pencil stethoscope` |
| `holds` | `{L, R}`: `lantern lathi cane umbrella torch ektara basket jug handsaw ball` |

Not in the list? Model it: headwear on `head` (`surf(x, y)` in `head.ts` gives the depth of the skin), cloth around the body with `wrap()`, new things to hold in `src/props.ts`. Put its colours in `design.json`. An object with a face keeps the rig and gets another head. Four-legged walking has to be written.

## The ready cast
Ten original people for Bengali village and town stories: `rahim` carpenter, `jomila` storyteller, `tota` fisherman, `shiuli` student, `bablu` boy, `moti` teacher, `gofur` night guard, `bhoba` baul singer, `nuri` little girl, `salma` doctor. They are a start, not an answer to a reference: when the person has a reference, make a new block for it. For a new random person, change at least age, build, face, hair, clothes and belongings, so nobody becomes a recoloured copy. Remove people the film does not need from `cast`.

## Several characters in one film
Each is a block in `cast`; put them in `actors` of a scene with their own `act` and `speak`. Blinking is already offset. Give each about 90 cm of floor. Check the lineup before the scenes.

## The rig
`character.pose(pose)` sets everything. Fields (degrees and cm):
- `armL`, `armR`: `[forward, sideways, twist, elbow, wrist, fist 0-1]`. `L` is the character's own left, so it is on the right of the picture.
- `footL`, `footR`: `[forward, up, outward, toe down]`. The feet stay where you put them and the knees follow. Crouch with a negative `bodyY`. Sitting and lying have their own poses, see below.
- `lean`, `twist`, `sway` for the back, `stretch` for squash and stretch, `headPitch` (positive looks down), `headYaw`, `headTilt`.
- Face: `smile` -1 to 1, `open`, `wide` -1 round to 1 wide, `brow` up, `browTilt` + angry / - sad, `lidL`, `lidR` 1 = closed, `squint`, `gazeX`, `gazeY`.

The rule for a new pose: arms never mirror each other exactly, weight sits on one leg, the pose still reads as a black shape. The hand must be seen beside the body, not in front of it.

## Sitting and lying
Ready poses for every master: `sit`, `sitTalk` (chair, bench, edge of a bed), `sitCross` (cross-legged), `sitFloor` (legs out in front), `squat` (low seat, knees up), `lieBack`, `lieSide`, with the face `asleep`. Look at them with `npm run sheet resting <id>`. How to use them in a scene: `storytelling.md`.
- `seat` 0-1 puts the hips on the height `seatH` (cm); `chair: 1` takes the seat height from the person's own legs, `chair: 0` takes `seatH`. `hang: 1` = feet down to the floor.
- `legL`, `legR`: `[forward, up, outward (in leg lengths), knee outward, foot outward, foot on its side, toe down]`. `rest: [L, R]` lays a hand on the own knee, whatever the arm length.
- `lay: [0-1, roll]`: 0 on the back, 90 on the own left side. The head points to the character's back (-z) and comes to rest on `pillow` (cm) by itself. `breath` moves the chest.
- `empty: 1` puts away what the hands hold, and a wide hat when lying. `barefoot: 1` takes the shoes off. The lying poses do both, as the owner of the masters asked: everybody takes the shoes off before lying down.
- A frock, kameez or coat does not cover the legs with the knees up: no `squat` for `nuri`, `shiuli`, `salma`, and no `sitFloor` for `nuri`. Use `sitCross`, on a low seat with `seatH: 11`.

## When it looks wrong
- **Not the same person as the drawing**: compare eye spacing and forehead height first.
- **Dead look**: `alive()` is missing, or the gaze goes nowhere. Eyes move to the target before the head does.
- **Doll in the wind**: too many keys. One clear pose per idea, hold it.
- **Feet slide**: the character moves at another speed than the `speed` given to `walk()`.
- **Arm through the body**: raise `sideways` a little or lower `twist`.
- **Skin looks grey or orange in the film but fine on the sheet**: that is the film's light. Change the look (`MOON`, `DUSK`, `DAY`) in `src/engine.ts`, never the skin colour.
- **A held thing cuts through the face or body**: poses are made for free hands. `guard`, `lean` and `sing` suit sticks, lanterns, umbrellas and instruments; otherwise leave `holds` empty in that scene's design or write a pose.
- **Cloth below shows through cloth above**: raise the `slack` of the upper one in `character.ts`, not the colour.
