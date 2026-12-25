import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
// About 1,200 flat objects (Fluent Emoji Flat, MIT, see public/objects-LICENSE.txt). Names: node scripts/nesne.mjs <word>
let ALL: Record<string, string> = {};
const wait = delayRender('objects');
fetch(staticFile('objects.json')).then((r) => r.json()).then((j) => { ALL = j; continueRender(wait); });
/** Drawn almost black in the library and invisible on dark places. */
const TINT: Record<string, string> = {'musical-note': '#FFD66B', 'musical-notes': '#FFD66B', 'busts-in-silhouette': '#23152F'};
const rgb = (h: string) => { const f = h.length === 4 ? [...h.slice(1)].map((c) => c + c).join('') : h.slice(1); return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
/** Repaints an object in another colour and keeps its light and dark parts. */
const shade = (h: string, to: string) => { const [r, g, b] = rgb(h), l = (0.3 * r + 0.59 * g + 0.11 * b) / 255, k = 0.5 + l * 1.15; return `rgb(${rgb(to).map((c) => Math.round(Math.min(255, k > 1 ? c + (255 - c) * (k - 1) : c * k))).join(',')})`; };
/** Stands with its feet on (x, y); `size` is its height in world units (Moti is 720). `mid` centres it on (x, y) instead. */
export const Obj: React.FC<{n: string; x?: number; y?: number; size?: number; r?: number; flip?: boolean; mid?: boolean; sx?: number; sy?: number; o?: number; tint?: string; paint?: string}> = ({n, x = 0, y = 0, size = 200, r = 0, flip, mid, sx = 1, sy = 1, o = 1, tint = TINT[n], paint}) => {
  if (!ALL[n]) throw new Error(`unknown object "${n}"`);
  const k = size / 30;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k * sx * (flip ? -1 : 1)} ${k * sy}) translate(-16 ${mid ? -16 : -31})`} opacity={o} dangerouslySetInnerHTML={{__html: paint ? ALL[n].replace(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}(?![0-9a-fA-F])/g, (h) => shade(h, paint)) : tint ? ALL[n].replace(/#[0-9a-fA-F]{3,6}/g, tint) : ALL[n]}} />;
};
