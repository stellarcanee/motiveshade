// One picture per sentence, before any video is rendered: node scripts/preview.mjs <episode> [lang]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';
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
  const cols = o.w > o.h ? 4 : 7;
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', `${dir}/*.jpg`, '-vf', `scale=${o.w > o.h ? 640 : 360}:-1,tile=${cols}x${Math.ceil(files.length / cols)}:padding=8`, '-frames:v', '1', `out/resimler/ozet-${o.id}-${lang}.jpg`]);
  console.log(`✓ ${o.id} ${lang}: ${files.length} resim`);
}
await puppeteerInstance.close({silent: true}).catch(() => {});
process.exit(0);
