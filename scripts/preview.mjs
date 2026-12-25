// One picture per sentence, before any video is rendered: node scripts/preview.mjs <episode> [lang]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const [ep, only] = process.argv.slice(2), plan = JSON.parse(readFileSync(`public/episodes/${ep}/plan.json`, 'utf8'));
const browserExecutable = process.env.BROWSER || null, serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')}), puppeteerInstance = await openBrowser('chrome', {browserExecutable});
for (const lang of only ? [only] : plan.langs) for (const o of plan.outputs) {
  const inputProps = {episode: ep, out: o.id, lang}, composition = await selectComposition({serveUrl, id: 'Video', inputProps, puppeteerInstance}), dir = `out/resimler/${o.id}-${lang}`, files = [];
  mkdirSync(dir, {recursive: true});
  let f0 = 0;
  for (const id of o.scenes) {
    const s = plan.scenes[id];
    for (const l of s.lines) {
      const frame = Math.min(f0 + s.frames - 2, Math.round(f0 + (l.start + l.dur * 0.85) * plan.fps)), output = `${dir}/${String(files.length + 1).padStart(3, '0')}-${l.id}.jpg`;
      await renderStill({serveUrl, composition, inputProps, frame, output, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5, puppeteerInstance}); files.push(output);
    }
    f0 += s.frames;
  }
  // several readable sheets instead of one endless picture
  const wide = o.w > o.h, cols = wide ? 4 : 7, per = wide ? 20 : 14;
  for (let k = 0; k * per < files.length; k++) {
    const part = files.slice(k * per, (k + 1) * per), list = `${dir}/liste.txt`;
    writeFileSync(list, part.map((f) => `file '${path.resolve(f)}'\n`).join(''));
    execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=${wide ? 640 : 360}:-1,tile=${cols}x${Math.ceil(part.length / cols)}:padding=8`, '-frames:v', '1', `out/resimler/ozet-${o.id}-${lang}-${k + 1}.jpg`]);
  }
  console.log(`✓ ${o.id} ${lang}: ${files.length} resim`);
}
// the cover, big and at the size it has in a phone list
if (JSON.parse(readFileSync(`public/episodes/${ep}/video.json`, 'utf8')).thumb) for (const lang of only ? [only] : plan.langs) {
  const inputProps = {episode: ep, out: 'thumb', lang}, composition = await selectComposition({serveUrl, id: 'Thumb', inputProps, puppeteerInstance});
  await renderStill({serveUrl, composition, inputProps, output: `out/resimler/kapak-${lang}.png`, puppeteerInstance});
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', `out/resimler/kapak-${lang}.png`, '-filter_complex', '[0]split[a][b];[a]scale=960:-1,pad=1180:540:0:0[c];[b]scale=168:-1[d];[c][d]overlay=988:20', '-frames:v', '1', `out/resimler/ozet-kapak-${lang}-1.jpg`]);
}
// covers of the Shorts side by side
const SH = JSON.parse(readFileSync(`public/episodes/${ep}/video.json`, 'utf8')).shorts ?? [];
if (SH.length) for (const lang of only ? [only] : plan.langs) {
  const fs2 = [];
  for (const sh of SH) { const inputProps = {episode: ep, out: sh.id, lang}, composition = await selectComposition({serveUrl, id: 'ShortThumb', inputProps, puppeteerInstance}), output = `out/resimler/kapak-short-${sh.id}-${lang}.png`; await renderStill({frame: Math.round((composition.durationInFrames - 1) * (sh.thumb?.at ?? 0.5)), serveUrl, composition, inputProps, output, scale: 0.4, puppeteerInstance}); fs2.push(output); }
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...fs2.flatMap((f) => ['-i', f]), ...(fs2.length > 1 ? ['-filter_complex', `hstack=inputs=${fs2.length}`] : []), '-frames:v', '1', `out/resimler/ozet-kapak-short-${lang}-1.jpg`]);
}
await puppeteerInstance.close({silent: true}).catch(() => {});
process.exit(0);
