// All covers of an episode: node scripts/kapak.mjs <id>   (needs plan.json). Long 1280x720, Shorts 1080x1920, both languages.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
const episode = process.argv[2], ep = JSON.parse(readFileSync(`public/episodes/${episode}/video.json`, 'utf8')); mkdirSync('out', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')}), puppeteerInstance = await openBrowser('chrome', {browserExecutable: process.env.BROWSER || null});
const jobs = [...(ep.thumb ? [['Thumb', 'thumb', 'long']] : []), ...(ep.shorts ?? []).map((s) => ['ShortThumb', s.id, `short-${s.id}`])];
for (const [id, out, name] of jobs) for (const lang of ['en', 'de']) {
  const inputProps = {episode, out, lang}, composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance});
  await renderStill({frame: Math.round((composition.durationInFrames - 1) * (ep.shorts?.find((s) => s.id === out)?.thumb?.at ?? 0.5)), serveUrl, composition, inputProps, output: `out/kapak-${name}-${lang}.png`, puppeteerInstance});
}
console.log(`✓ ${jobs.length * 2} kapak`); process.exit(0);
