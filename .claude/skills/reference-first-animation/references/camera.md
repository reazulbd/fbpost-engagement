# Camera moves

`src/camera.ts` makes the camera rows for a scene. Moves start and stop softly.
```ts
import { cam } from './camera';
{ id: 'news', from: 4, set: 'haat', look: 'sun', cam: cam.zoomIn(4, 7, { at: [30, 60], h: 163, from: 'full', to: 'face', az: 12 }), actors: [...] }
```
`at` = where the person stands, `h` = their `height` from `design.json`, `floor` = floor of the place (city 16, river 16), `az` = side (0 front, 90 their left), `el` = height angle, `blur` = background softness.
Sizes: `place`, `group`, `full`, `half`, `face`, `eyes`.

| Move | What it does | Use it for |
|---|---|---|
| `hold` | almost still | jokes, dialogue |
| `zoomIn` | goes closer | a thought, a secret, a feeling growing |
| `zoomOut` | goes away and shows the place | loneliness, surprise about where we are, the ending |
| `crashZoom` | very fast to the eyes (0.25 to 0.4 s) | comic shock; once per film |
| `lens` | only the lens zooms, `zoom: 2` = twice as large | watching from afar |
| `dollyZoom` | person stays, background stretches | fear, sudden insight; once per film |
| `pan` | turns from `from: [x, z]` to `at` | from one person to the other |
| `tiltUp`, `tiltDown` | feet to face, face to feet | introducing somebody |
| `orbit` | circles, `turn` degrees | hero moment, product |
| `crane`, `craneUp` | from high above down to the person, or up | first and last shot |
| `slide` | sideways, `by` cm | walking through a market, layers moving past each other |

**Follow:** `follow: 'gofur'` in the scene keeps the camera with a walking actor. Write the move as if they stood at `at: [0, 0]`.
**Held by hand:** `handheld: 1` calm, `3` running. Not together with a comic hold.
**Two moves in one scene:** `[...cam.hold(4, 5, a), ...cam.zoomIn(5.01, 7, b)]`; the second has to start with the size and place where the first ended, otherwise make it a cut.

Rules of thumb: one move per scene; at least 1.2 s for a move that should feel calm; move for a reason in the story, else `hold`. Follow a wide shot with a close one. After a cut change the size by two steps or the side by 30 degrees, or the cut looks like a mistake.
`npm run sheet moves` shows each move at its start, middle and end. Check the middle of each real move too: something may stand in the way.
