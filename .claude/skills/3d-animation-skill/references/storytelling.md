# Story, acting, camera

## Story in one line first
"Who wants what, what is in the way, how does it end?" If that line is not clear, no animation saves it. The story is the person's: fill gaps with questions, not with new events or dialogue.

| Length | Shape |
|---|---|
| 10-15 s | one joke or one feeling: set up, turn, reaction |
| 30 s | character and wish 5 s, trouble 10 s, turn 8 s, reaction and ending 7 s |
| 60 s | as above with one failed attempt before the turn |

The first two seconds must already move. End on a face, not on an action. In a product story the product is what makes the turn happen; the reaction sells it, so give the reaction as much time as the product.

## Commentary
Story films are told by one commentator; the characters do not talk. Dialogue only when the person asks for it.
- The commentator tells what the picture alone cannot: what somebody thinks, wants or says ("ভবা কাকা হেসে বলেন, ..."). Do not describe what everybody already sees.
- One or two short sentences per shot, spoken Bangla, about 10 to 12 letters per second. Fill at most two thirds of the film: the biggest moment belongs to the picture and the sound effect, without words.
- Let the voice start 0.2 to 0.4 s after a cut. The reaction on the face comes before or with the words, never after them.
- Leave out `speak` and do not run `mouth.py`; `src/mouth.json` stays empty. Mouths stay closed or smile; a gasp or a laugh comes from the face keys. Act clearly, because the body now tells what the dialogue told before.
- One voice for the whole film: `"who": "narrator"` in `lines.json`. It is Moti's voice until the person chooses another (`voice.py set narrator ...`). Never raise the pitch of it.
- Subtitles are the commentator's words. Show the text with times and the number of letters first, as it costs their credits.

## Shot list
| Time | Words | Picture | Camera | Acting |
|---|---|---|---|---|
| 0-3 | "Every morning..." | Rafi walks in, looks around | wide | walk, thinking |

- Wide to show where, medium for body acting, close for feeling. Cut when the idea changes, not to be lively.
- Camera distance in 9:16 for an adult: 800 to 1200 the place, 550 to 700 two or three people, 420 whole figure, 150 to 180 face; children about a third closer. Product on the table 60 to 90. At 650 the picture is about 280 cm wide.
- Leave room in front of a character's face and walk. Two people talking: keep each on their own side of the picture.
- Ready moves (zoom, pan, crane, follow): `camera.md`. One camera move per shot, slow. During a joke the camera stands still.

## A scene in `timeline.ts`
```ts
{ id: 'yard', from: 3.6, set: 'yard', look: 'moon', cam: [[3.6, 6, 7, 700, 20, 115, -60, 0, 2], [8, 2, 5, 540, 20, 105, 0, 0, 2.5]],
  actors: [{ who: 'gofur', x: 10, z: -190, turn: 4, walk: [30, 60, 3.6, 78], speak: [[6, 7]], act: [{ t: 3.6, pose: 'guard', face: 'neutral' }] }] }
```
`{gofur}` in a title becomes the character's current name. Write names that way, so renaming works. `product: true` drops the product onto the table of `room`.

## Acting keys
```ts
{ t: 3.3, pose: 'shock', face: 'surprised', d: 0.35 }
```
`act()` adds a small wind-up before and a settle after each key. What makes it feel alive:
- **See, think, act.** Something happens; 0.2 s later the eyes go there, then the head, then the face changes, then the body. Four keys, not one.
- **Hold.** A pose needs 0.6 s or more to be read. A strong emotion needs a full second.
- **Contrast.** Small and slow before big and fast.
- **Emotion change goes through neutral or a blink** unless it is a shock.
- `d`: 0.25 to 0.35 shock, 0.45 normal, 0.7 to 1.0 sad, tired, thinking.
- Overlap: let the product land, then the reaction, then the title. Not all in one frame.

`walk(f, t, speed, stride, amount)` is called for you by `walk: [to x, to z, start, speed]` in an actor, with `speed` in cm per second: stroll 45, normal 60 to 70, hurry 110 with a longer stride. The character has to move at that speed; the last argument fades the walk out before standing still.

## Sitting down, lying down, getting up
```ts
furniture: [['chair', 0, 0, 0], ['piri', 92, 6, -20], ['mat', -30, 20, 90]],   // kind, x, z, turn
act: [{ t: 3, pose: 'sit', more: { chair: 0, seatH: 54 } },                                        // edge of the bed
      { t: 6, pose: 'sitFloor', more: { seatH: 54 }, d: 1.5, to: [-222, -79, 0] },                 // legs up, to the middle of it
      { t: 7.6, pose: 'lieBack', face: 'sleepy', more: { seatH: 54, pillow: 11 } }, { t: 9.4, face: 'asleep' },
      { t: 10.3, pose: 'lieSide', face: 'asleep', more: { seatH: 54, pillow: 11 } }]
```
- Seat heights: chair 47, `piri` 11, mat 1, bed of `hut` and `home` 54 with pillow 11. Chair: stand the actor 33 cm in front of its middle, looking away from its back.
- The move takes 1.2 s to sit and 1.7 s to lie by itself; leave that much room before the next key. Never cut it short with a small `d`: it looks like falling.
- To a bed always in steps: `sit` on the edge, `sitFloor` with `to` the middle, `lieBack`, `lieSide`. Getting up is the same backwards, ending with `sit` with `to` the edge, then `stand`. `to: [x, z, turn]` moves the actor during that key.
- The head lies towards the actor's back, so turn the actor with the back to the pillow.
- **Shoes come off before lying** and stand on the floor where the feet were; they are back on when the feet are down again. A scene that starts with somebody in bed needs `shoes: [x, z, turn]` for the pair, `shoes: false` shows none. On a mat give `shoes` too, beside it.
- Film somebody in bed from the foot end or the side, 9 to 15 degrees high; lower and the mattress hides them, higher and the roof comes into the picture.

`talk()` moves the mouth from the voice while `speak: [[from, to]]` says it is this character's turn. A commentator is not a character: leave `speak` out then and act the reactions.

## Following a reference video
Read the frames from `refs.py`. Note the time of each main pose, not each frame, and set keys there. Copy timing, posing and camera; the look comes from the look reference. Say which movements you simplified.

## Cinematic product shots
- Three shots do most of the work: slow reveal along an edge of light, a hero shot turning 20 to 30 degrees, one close detail in use.
- Light from the side or behind shapes the product; flat front light kills it. Keep one side darker.
- `blur` 8 to 14 for close shots. The logo stays in focus and readable for at least 1.5 s, never mirrored or cut off.
- Fast turn, sudden slow, stop on the logo: once per film.
- No effect the product does not have.

## Small checks before the final render
- Subtitle over bright or yellow clothes: add `shade: true` to that title, a soft dark cloud behind the words.
- A blink can fall exactly on a big-eyed moment. Look at the first half second after every close-up cut; `stare: [from, to]` on the actor holds the eyes open.
- Fixing one shot does not need the whole film again: `RANGE=459-542 OUT=fix.mp4 node tools/run.mjs render`, then put it in place with ffmpeg.
