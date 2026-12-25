# MotiveShade: rules for writing and building episodes

Channel: the hidden reason behind everyday things. English main language, German second. General audience (never "made for kids"). Faceless 2D animation; narration is the owner's cloned voice (Chatterbox, on GitHub by default, on Kaggle on request: `ayarlar.json`; keep the files of both ways). The owner, Sirac, reads Turkish: every line carries `tr` and he approves the Turkish before anything is produced. Talk to him in short, plain Turkish.

**Signature:** Moti lives the question. His **shadow** has a will of its own. It must do something that changes the story in every episode, but its part changes: helper, trickster, wrong, rival, scared, teacher, thief, late. Never end again on "the shadow knew it all along".

## Format
- Every episode is one long video of 8:20 to 10 minutes (about 110 to 140 lines, 45 to 60 scenes) plus 2 or 3 Shorts cut from it. The checker refuses less than 8 minutes. Length comes from story, never from padding or repetition.
- Shorts: 30 to 75 s, `shorts: [{id, title, scenes}]`, made only of scenes of the same episode. Plan them while outlining: each needs its own small question, hook in the first second, answer inside, payoff at the end, and must make sense without the rest. Two Shorts share at most one scene.
- **One story, not a list of studies.** Moti wants something concrete today, something stops him, it gets worse, he turns it around. Facts are the tools he finds on the way. At most four studies on screen (`source`), never two different ones in a row. Test: tell the episode without any study. If nothing is left, it is not a story yet.
- Something visible happens in every sentence. Three moments must show somebody doing something you would describe to a friend. New trouble or a surprise at least every 30 seconds, a joke at least every 45.
- The title question is answered in the first third; the rest raises the stakes.
- `"long": false` makes a stand-alone Short.
- Top-level `story`: `{want, problem, stakes, turn}` (one English sentence each), `opening` (action, disaster, dare, lie, chase, silence, wrong-answer), `ending` (win, fail, twist, trade, open, role-swap), `shadow` (helper, trickster, wrong, rival, scared, teacher, thief, late). `opening`, `ending` and `shadow` must differ from the last three episodes. This is also what keeps the channel clear of YouTube's rule against template content.
- Every scene is `story` or `custom`. At most three data cards (`bars`, `fact`, `crowd`, `compare`, `brain`) per episode, plus the `outro`. The old `moti`, `question`, `focus` and `chain` scenes are no longer used.
- At least three `custom` scenes, six different places and three different transitions. No staging twice.

## Writing
- One idea per line, at most ~110 characters. Spoken language, no filler, no rhetorical templates repeated between episodes.
- Write numbers as words in `en`/`de` (the voice reads them). Digits belong on screen.
- German is written, not translated word for word, and stays about as long as the English. It uses "du".
- Every claim needs a peer-reviewed or primary source in `sources.md`. Look it up; do not rely on memory. State limits honestly ("one likely reason"). If a drawing simplifies the study, say so in the description.
- Scenes that show a number (`fact`, `bars`, `crowd`) need `source`. Bars start at zero.
- No medical advice, no diagnosis, no scary claims about the viewer's body.

## video.json
Top level: `id` (= folder), `episode`, `title`, `fps` 30, `scenes`, `shorts`, `thumb {text, pose, icon, bg}`, `youtube {description, tags}`, `pronounce` / `pronounceDe` (`{"written": "spoken"}`).
Any text on screen is `{"en": "...", "de": "..."}`. Every scene: `id`, `type`, `lines: [{en, de, tr}]`, optional `music` (play, think, tense, warm, off), `bg` (teal, navy, plum, sand), `tail` (silence at the end, seconds), `sfx: [{on|at, add, s}]` (pop, tick, ding, boing, down, up, servo, whoosh, thud; sensible defaults exist).
`on` = index of the line (from 0) at which something happens, `add` = seconds after it.

| type | fields |
|---|---|
| `moti` | `set` room/night/street/lab · `acts [{on, pose}]` · `shadow` copy/eyes/point/none · `show [{on, icon, label}]` (max 3 cards) |
| `question` | `text`, `pose` (chapter break) |
| `focus` | `icons` (8, or 6), `highlight`, `hot` (line), `label` |
| `compare` | `title`, 2 `items {icon, name, sub, on, mark: check/cross, markText}` |
| `fact` | `value`, `plain` (years), `decimals`, `prefix`, `suffix`, `label`, `source`, `pose` |
| `bars` | `title`, `unit`, `max`, 2–4 `items {icon, name, value, on, hot}`, `source` |
| `chain` | `title`, 2–4 `items {icon, name, on}` |
| `crowd` | `total` (≤20), `value`, `label`, `pose`, `source` |
| `brain` | `region` front/move/touch/vision/hearing/speech/fear/memory/sleep/cerebellum, `label`, `on` |
| `outro` | `kicker`, `text`, `icon`, `tail` 3.5 (room for the end screen) |
| `custom` | `component`, `seconds` (drawn length), every line has `at` (drawn second) |

Poses: src/poses.ts. Icons: src/icons.tsx (add new ones there, 120×120 box, palette colours). Look at `ep00-katalog` for one example of each type.

## Story scenes (`"type": "story"`)
World units: feet at y = 960, Moti is 720 tall, visible x from 140 to 1780 at zoom 1. Keep what matters between y 280 and 1000. `ep00-sahneler` shows every place and most features.

| field | meaning |
|---|---|
| `set` | livingroom bedroom bedroomnight kitchen bathroom classroom office lab cafe shop stage bus cave street streetnight park forest beach desert snow underwater space dream head plain (`head` = inside a mind) |
| `enter` | transition into the scene: cut (default) wipe iris whip zoom blink. Use it at turns, not everywhere |
| `cast` | `[{who, x, y?, wear: [object], behind?, acts: [{on, add, pose, do, x, look, hold, dur}]}]`. who: moti mia ben opa oma doc kid boss. `x` makes them walk. `look` -1 to 1. `hold` an object or null (the shadow can hold things too). `wear` in an act changes what they wear (`["headphone"]`, `[]`). The first act is the starting state |
| `do` | jump hop shake dance nod no talk run sit lie fall float shrink sneak, "" stops |
| `shadow` | "copy", "eyes", "none" or `{x, acts}` with its own acting. On the wall indoors, on the ground outdoors |
| `things` | `[{n, id?, x, y?, size, r?, paint?, flip?, front?, mid?, from: {on, add}, acts: [{on, add, x, y, size, r, dur, do, to}]}]`. `n` = one of 1,300 objects (`node scripts/nesne.mjs word`). `size` = height. Stands on y (960); `mid` centres it. `from` = pops up then. `paint` = other colour, e.g. "#8B5CC6" (say purple, show purple). do: shake spin float bounce beat swing drop wiggle gone. `to` turns it into another object |
| `camera` | `[{at: [x, y] or a name, zoom}, {on, add, at, zoom, dur, cut}]`. zoom 1 wide, 1.6 face, 0.9 very wide. Shorts are framed automatically |
| `say` | `[{who, on, add, dur, text: {en, de}, think?}]`, at most five words |
| `fx` | `[{kind, on, add, dur, x, y, n?, count, size}]`: burst rain rise orbit (with object `n` or confetti), waves, shock, quake |
| `tune` | `[{on, add}]`: a short five-note melody of our own, for scenes in which a song is heard |
| `word` | one big word: `{on, add, dur, text, x, y, size}` |
| `source` | small print when a study is shown |

Stage it like a film: wide to show the place, close for a face, a hard `cut` for a joke. Give people distance (about 380 units), keep the shadow visible, let things react to each other. Do not illustrate words with a floating object when somebody could do the thing. Every line needs an event with that `on`. What the narration names must be what the picture shows: the same colour, the same person doing it, looking the right way (animals look left, `flip` turns them right).

**For uploading (required):** `youtube.chapters`: 5 to 9 `{scene, title}`, the first on the first scene, titles that make curious without giving the answer away. `youtube.comment` `{en, de}`: one easy question for the pinned comment. Each Short: `description` `{en, de}` (one or two sentences of its own) and `thumb` `{scene, at, text}` = a frozen moment (`at` 0 to 1 within that scene) with at most four words, face and hair not under the words (they stand in the upper fifth; in a close-up set `y` 0.115 and `down` 150, which moves the scene down). Titles under 60 characters.

**Cover:** `thumb: {text, side: left/right, y, time, scene: {set, cast, shadow, things, fx, camera}}`: one funny or worrying moment of this episode, big face, open eyes, at most three words that do not repeat the title. Never the same arrangement twice.

## Drawing custom scenes
- Take time only from `useT()` (drawn seconds) and text language from `useScene().lang`. The engine stretches drawn time when a sentence is longer than planned, so never use the frame number directly.
- Both formats from one component: `H > W` is the Short. Keep the lowest fifth of a Short free of anything important.
- Reuse `Character` (pose rig), `laugh()`, `mix()`, `kf()`. The shadow is the same rig with `shade`.
- Never show a single raised finger, also not as a silhouette.
- No known characters, logos or real people.

## Pipeline
The owner opens an issue titled `Bölüm: <topic>`. `.github/workflows/bolum.yml` runs Claude Code with `scripts/gorev.md`, sends him the Turkish text and pictures, and waits. `scripts/yaz.py` sends every checker problem back to Claude until none is left, and `bekci.yml` resumes hourly after limits or outages, so the owner never handles technical errors. One episode is written at a time, others queue. His comments steer it: `onay` (merge, Kaggle voice, videos), `düzelt: …`, `devam`, `ses`, `video`. Nothing is published to YouTube automatically.

## Check before delivering
`node scripts/check.mjs <id> --before-voice`, then `python scripts/build.py plan <id>` and `node scripts/preview.mjs <id>`; look at every picture in both languages and formats. The checker refuses missing translations, unknown names, two neighbouring scenes of one type, more than 25 % of one type and text shared with earlier episodes.
Without a voice file the engine estimates sentence lengths, so previews work before the voice exists.
