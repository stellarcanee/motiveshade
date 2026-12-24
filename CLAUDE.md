# MotiveShade: rules for writing and building episodes

Channel: the hidden reason behind everyday things. English main language, German second. General audience (never "made for kids"). Faceless 2D animation; narration is the owner's cloned voice (Chatterbox on Kaggle). The owner, Sirac, reads Turkish: every line carries `tr` and he approves the Turkish before anything is produced. Talk to him in short, plain Turkish.

**Signature:** Moti lives the question. His **shadow** knows the hidden reason. The shadow must do something in every episode, and the ending pays it off.

## Format
- Every episode is one long video of 8:20 to 10 minutes (about 110 to 140 lines, 45 to 60 scenes) plus 2 or 3 Shorts cut from it. The checker refuses less than 8 minutes. Length comes from story, never from padding or repetition.
- Shorts: 30 to 75 s, `shorts: [{id, title, scenes}]`, made only of scenes of the same episode. Plan them while outlining: each needs its own small question, hook in the first second, answer inside, payoff at the end, and must make sense without the rest. Two Shorts share at most one scene.
- Long story in 5 to 7 chapters. Each chapter answers one question and opens the next. A new surprise at least every 45 seconds. The answer to the title question comes in the first third; the rest makes it bigger.
- `"long": false` makes a stand-alone Short.
- Story: an action the viewer can try (first 3 s) → question → mechanism → experiment → twist → try it yourself → payoff → next question.
- Every episode needs at least four `custom` scenes drawn only for it, spread over the whole video (`src/scenes/<topic>/`, register in `src/scenes/index.ts`). The opening should be custom.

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
Without a voice file the engine estimates sentence lengths, so previews work before Kaggle.
