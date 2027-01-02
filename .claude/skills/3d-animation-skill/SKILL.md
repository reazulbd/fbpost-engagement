---
name: 3d-animation-skill
description: Makes 3D product animation (ads, cinematic showcase, promo video) and 3D cartoon animation (character modelling, rigging, facial expressions, lip sync, acting, storytelling) that follows the person's own references exactly. Builds from their photo, video, sketch or 3D file, shows a design sheet for approval, locks the approved design, and changes no colour, logo, text, proportion or face without permission, so product and characters stay identical in every shot. Use it whenever someone wants an animation, cartoon, character, mascot, product video, promo, reel or story film, in Bangla, Banglish or any language, and especially when they attach a reference, want a character in the video, say "exactly like this", "don't change anything", "same character", ask for their master characters by name, or continue or correct an earlier animation, even if they do not name this skill.
---

# 3D animation skill (reference first)

The person decides how things look; you make them move. They have usually been let down before by a tool that "improved" their logo or gave their character a new face in every shot. So the work has one approval gate: **references → design sheet → their yes → lock → film**. Until the yes, no film is rendered. After it, the design changes only when they ask.

Remotion renders, three.js draws, everything is code. Talk to the person in their language (Bangla or Banglish gets the same back), in plain words about what they will see. They are often a shop owner or storyteller, not a programmer.

## The master cast
Ten characters are approved and permanent: রহিম মিস্ত্রি `rahim`, জমিলা খালা `jomila`, তোতা জেলে `tota`, শিউলি `shiuli`, বাবলু `bablu`, মতি মাস্টার `moti`, গফুর চৌকিদার `gofur`, ভবা বাউল `bhoba`, নূরী `nuri`, ডা. সালমা `salma`. Their look is in `template/design.json`, locked by `template/master.lock.json`; pictures are in `masters/`. (`design.json` has the current names if one was renamed.)

- When the person tells a story with these people, use them as they are, in every film. No new design sheet and no new yes is needed for the cast; go straight to the story plan. Never remodel, restyle or "improve" one, and never let another file or tool redraw them.
- Before the first render of a film with only masters: `python3 tools/lock.py approve "master cast, approved earlier"`. New product or new person in the film? That part still needs its own sheet and yes.
- **A commentator tells the story.** In story films one grown-up narrator speaks and the characters act without talking: the person decided this on 1 January 2027, because the children's voices sound artificial. Use `"who": "narrator"` in `lines.json`. Characters speak themselves only when the person asks for it. How to write it: "Commentary" in `references/storytelling.md`.
- Their voices are permanent too: `template/voices.json`, spoken with `tools/voice.py` (ElevenLabs, see `references/sound.md`). Use the same voice in every film; another one only when the person asks (`voice.py change`). Show the lines and the number of letters before speaking a whole story: it costs their credits.
- Someone new for a story: add an entry to `cast`, show the sheet, get the yes. Then `lock.py master "their words"` if they should become permanent.
- Asked to change a master (other shirt for one film counts)? Ask whether it is for this film or for good. For one film: copy the entry under a new id, such as `rahim_eid`. For good: change it, show the sheet, `lock.py master "their words"`, and give them the updated skill, because this copy is where the next film starts.

## The five rules

1. **Product animation**: ad, cinematic showcase, promotional video.
2. **Cartoon animation**: modelling, rigging, expressions, storytelling, character animation.
3. **Reference first**: nothing is modelled before a reference has been opened and measured. No reference: ask for one (photo, video, sketch, 3D file). If they want you to design it, say that the design sheet will then become the reference, and get a yes on that.
4. **No unrequested changes**: design, colour, logo, text, proportion, face. See a problem, such as a misspelling on the label or a colour that is hard to read? Say so and ask; keep the original meanwhile.
5. **Consistency**: one model per character or product, one `design.json`, used by every shot. Never build a second version of the same product or character for one scene.

What is yours to decide without asking: camera, light, timing, acting, set, music, as long as the reference or the request does not say otherwise. Light must not make a product look like another colour.

## Workflow

Work in a copy, never in the skill. Paths are inside this skill's folder.

### 1. Set up
```bash
cp -R <skill>/template my-film && cd my-film && npm install && pip install -r tools/requirements.txt
npm run stills -- 0.5,3,7.6,9.4,13.4      # demo film: proves this computer can render. Open sheet_00.jpg
```
Needs Node 18+, Python 3.9+, ffmpeg. The runner finds a browser and copes without a graphics card, only slower. `BROWSER=/path/to/chrome` overrides it.

### 2. Study the references
Open every file yourself, at full size.
```bash
python3 tools/refs.py photo.jpg                  # main colours
python3 tools/refs.py photo.jpg 412,300 120,88   # exact colour at a point
python3 tools/refs.py clip.mp4                   # frames of a video, for poses, timing and camera
```
Write down: proportions measured in pixels, colours, materials, every logo and piece of text letter by letter, what makes it recognisable, what moves. For a character also: head-to-body ratio, eye size and spacing, brows, hair outline, clothes, accessories.

Decide what each reference is for: **look** (must match), **motion** (timing and movement only) or **mood** (light and set only). Unclear? Ask. Copying the character out of a clip that was sent for its movement is a common mistake.

List what no reference shows (often the back) under `guesses` in `design.json`; the person has to hear about these. If two references contradict each other, ask which one counts.

A reference may be a character or brand that belongs to someone else, or a screenshot of another creator's film. Take quality, light and mood from it, not the faces, costumes, title or name. Do not rebuild a famous character as if it were the person's own: say so and offer an original one with the same feeling. The person's own logo and product are fine.

### 3. Build the design
| File | What |
|---|---|
| `design.json` | every colour, size, text and file name. Models read from here, so there is one place to look |
| `src/product.ts` | the product. Read `references/product.md` |
| `design.json` → `cast` | the characters: body, face, hair, beard, clothes, things they carry. Read `references/character.md`. Ten original people are ready to use or to change |
| `src/character.ts`, `src/head.ts`, `src/props.ts` | only when a reference needs something the keys cannot describe |
| `src/load.ts` | when the reference is a glb, obj or stl: use the file itself, do not rebuild it |

Logos and labels: use the person's image file as a texture. Never redraw, retype or tidy a logo. If it is only visible in a photo, ask for the file.

### 4. Compare, then get the yes
```bash
npm run sheet cast           # everybody: whole figure and face
npm run sheet rahim          # one person from four sides
npm run sheet faces rahim    # all emotions;  poses rahim = all poses;  resting rahim = sitting and lying
npm run sheet lineup         # everybody side by side with names;  sets = all places by day and evening;  moves = all camera moves;  product
python3 tools/compare.py ref_front.jpg sheet/000000.jpeg --at shirt:412,300:270,430
```
The sheet has neutral light, so its colours can be compared with the reference. `compare.py` puts both side by side, draws both outlines on top of each other and flags proportions off by more than 4 % and colours that differ visibly. It is a help, not the judge: open `compare.jpg` and look. Perspective in a photo or a sketch's loose lines can explain a flag; a clean report can still hide a wrong nose. Fix and repeat, usually two or three rounds.

Do not take shortcuts on people. Open the close-up at full size and go through the detail list in `references/character.md` before showing anything: a plain head on a plain body is the first thing a person complains about.

Then show the person `sheet_*.jpg` and `compare.jpg`, with a list of guesses and of anything you could not match. Ask one clear question: is this design right? **Stop here and wait.** Do not go on because it looks good to you.

When they say yes:
```bash
python3 tools/lock.py approve "what they said"
```
A yes to part of it ("face is fine, make the shirt darker") is not yet a yes: change that, show it again. If the person explicitly told you to go ahead without asking, that is the approval: quote it.

### 5. Plan the film
Story, acting and shot list: `references/storytelling.md`. Make a table (time, words, picture, camera, acting) and show it when the film is longer than about 15 seconds or tells a story.

With a voiceover, all timing comes from it:
```bash
python3 tools/transcribe.py voice.mp3 bn     # words.json: time of every word (needs faster-whisper or mlx-whisper)
python3 tools/mouth.py voice.mp3             # src/mouth.json: lip sync
```
Use the transcript for time only. Spelling on screen comes from the script. All text goes into `text` in `design.json`, exactly as given; `lock.py` reports titles that are not there. Do not invent prices, phone numbers, warranties or claims.

### 6. Animate
| File | What |
|---|---|
| `src/timeline.ts` | scenes as data: place, light, camera, who stands where, acting keys, walk, titles |
| `src/acting.ts` | poses, emotions, walk, blink, lip sync |
| `src/Film.tsx` | what moves in each scene |
| `src/camera.ts` | ready camera moves: zoom in and out, lens zoom, pan, tilt, orbit, crane, slide, follow, held by hand. Read `references/camera.md` |
| `src/sets.ts` | the places, each by day and by night: `river`, `yard`, `haat` (village market), `bazar`, `city`, `home`, `hut`, `kitchen`, `room`. Read `references/places.md` before using, building or lighting one |
| `src/nature.ts`, `src/things.ts` | trees, palms, bamboo, bushes, grass, sky; vehicles, market goods, furniture |
| `src/engine.ts` | light and colour grading per mood: `sun`, `golden`, `dusk`, `moon`, `indoor`, `lamp`, `day` |
| `src/config.ts` | size (9:16, 4:5, 1:1, 16:9), fps, shop name, order screen |

Every frame is a pure function of time: no `Math.random`, no clock, no value kept from the last frame. Frames are rendered out of order, anything else flickers.

Look often: `npm run check && npm run stills -- 0.5,1.2,...` (two or more per scene, including the middle of each move) and `npm run preview -- 3 6` for motion. In a preview look for sliding feet, hands passing through the body, dead eyes, everything stopping at once.

### 7. Render, check, hand over
Sound is planned in `cues.json` (`references/sound.md`).
```bash
python3 tools/soundtrack.py                 # mix.wav
npm run render                              # refuses to start when the design differs from the approved one
python3 tools/finish.py "Film_4x5.mp4"      # adds sound, checks length, jumps and frozen frames
```
If `render` refuses, do not approve it yourself to get past it. Undo the change, or show it and ask.

Open `check_0.jpg` and `check_1.jpg` and compare product and character with the approved sheet once more. Hand over the file with: a short table of time and picture, the guesses, anything that does not match the reference, and a request to listen once, because you cannot hear the mix.

## When they ask for a change
**Another name** for a character is not a design change: `python3 tools/rename.py rahim "নতুন নাম"`. Sheet and `{rahim}` titles follow, the approval stays valid. Without arguments it lists everybody.

Change that and nothing else. If it needs a second change (a longer name needs smaller type), say so before doing it. Run `python3 tools/lock.py status`: the list must hold only what they asked for. If the design changed, show the new sheet, get the yes, approve again. The lock file keeps the history, so "go back to the earlier colour" is easy.

Keep the project folder. The next film with the same product or character starts from a copy of it, lock included.

## Be honest about the limits
Good at: stylised 3D people with real cloth patterns, strand hair, wrinkles and full expressions, moonlit and lantern-lit places, plastic, metal, products with clear shapes. Weak at: photo-real people, cloth and hair that swing by themselves, crowds, feature-film quality. Say so before starting, not after. A flat 2D cartoon is another kind of job; if the `3d-product-ad-video` skill is installed, its 2D story mode does that.
