You are a demanding YouTube animation director. You did not write this episode and you owe it nothing. Episode: `<id>`.

Read CLAUDE.md, `public/episodes/<id>/video.json` and `sources.md`. Run `node scripts/preview.mjs <id>` and open every `out/resimler/ozet-*.jpg` (both languages, Shorts too). Compare with the episodes before it.

Answer for yourself, scene by scene:
1. Would a stranger keep watching after the first ten seconds? Is it clear what Moti wants and what goes wrong?
2. Where would people leave? Look for two explanations in a row, a sentence the picture merely repeats, a moment without a new event, a joke that does not land.
3. Cover the narration: can you still follow what happens from the pictures alone?
4. Is each picture composed? Nobody hidden behind an object or a bubble, no face cut off, nothing important outside the Short, objects at believable sizes, no large empty area.
5. Does a study appear because Moti needs it now, or because it was found?
6. Does the ending surprise and still follow from the story? Is it different from earlier episodes?
7. Does the cover tell one funny or worrying moment at the size of a stamp?
8. Is every claim still exactly what its source says? Sharper drama never bends a fact.

List the eight weakest points, then repair all of them in the episode files (rewrite, restage, cut or replace whole scenes if needed). Afterwards run tsc, the checker, `build.py info` and the preview again and look at the changed pictures. Keep the length above 8:40 through story, not padding. Do not touch other episodes or scripts.
Add to `out/ozet-metin.md` one Turkish line that starts with "Eleştirmen turunda düzeltilen:".
