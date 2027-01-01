# Sound

## Voices with ElevenLabs
`tools/voice.py` (its first lines explain every command) speaks the lines of a story, one fixed voice per character, and gives the times for `speak`. Order: `list`, `try` a short sample of two or three voices, the person listens and picks (you cannot hear them), `set` with their words, then `make lines.json`. Credits are the person's money: samples of one sentence first, the whole story only after a yes. A chosen voice in `voices.json` changes only when the person asks (`change`). `pitch` makes a child or an older voice out of an adult one. On the free plan only the default voices work, library voices answer 402. The key is a network secret for `api.elevenlabs.io`, never in a file or in the chat. Without a key, use the MP3s the person sends.

## Music and effects

`tools/soundtrack.py` reads `cues.json` and writes `mix.wav`: the voice in front, music and effects under it, stepping back while someone speaks.

```json
{"end": 41.5, "mood": "day",
 "music": [["light", 0, 9], ["groove", 10, 20], ["full", 20, 24], ["final", 40]],
 "fx": [["whoosh", 7.1, 0.6], ["ding", 16.0, 0.3], ["motor", 12.5, 1.0, 0, 4.3]]}
```
- `end` must equal `END` in `src/timeline.ts`, and be longer than the voice.
- `mood`: `day` is major and light, `night` is minor. Music part `mystery` (held dark chords, far bells, a slow heartbeat) is for legends and secrets: `["mystery", 0, 68]`. Leave it out a few seconds before the sound that changes everything.
- Music parts: `light` (marimba, for the problem), `groove` (drums and bass, under speech), `full` (with melody, for moments with little speech and the ending), `final` (one closing chord). The beat is every 0.5 s, so parts start on whole or half seconds. Leave a short gap before the product lands; the landing feels bigger.
- Effects: `["name", second, volume, left-right, extra...]`

| Name | For | Extra |
|---|---|---|
| `whoosh` | camera moves, things flying | length, low Hz, high Hz |
| `thud`, `boom` | landing (use both) | |
| `pop`, `pops` | words, accessories, badges | pitch; `pops`: pitch, count |
| `ding` | success, sparkle | pitch, length |
| `plop` | something small falls into water | |
| `ripple` | water lapping, quiet | length |
| `ektara` | one plucked string | note (50, 55, 57 fit the night chords), length |
| `click` | buttons, plugs, snapping shut | |
| `riser` | build-up before a reveal | length |
| `motor`, `servo` | machines, things turning | length, pitch |
| `crackle` | cutting, trimming, many tiny hits | length, hits per second |
| `bricks` | bricks laid one after another | length, hits per second |
| `dhenki` | one knock of the rice pounder | |
| `crickets`, `birds` | night insects, morning | length |
| `zap`, `hum`, `buzz`, `hiss` | electricity, mains, insects, spray | length (not `zap`) |

An effect belongs to something visible, on its exact frame: a landing at 0.42 s after the fall starts needs the thud there. Fewer than two per second.

The script prints the levels while the voice speaks. Music and effects should be at least 11 dB below the voice. You cannot hear the result, so tell the person to listen once before posting.

Use a song only when the person has the rights to use it in an ad.

`music_level` in `cues.json` makes all music louder or softer (1 = normal). Under a voice aim for 13 to 16 dB below it: quieter than 18 dB is lost on a phone.
