import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
// About 1,200 flat objects (Fluent Emoji Flat, MIT, see public/objects-LICENSE.txt). Names: node scripts/nesne.mjs <word>
let ALL: Record<string, string> = {};
const wait = delayRender('objects');
fetch(staticFile('objects.json')).then((r) => r.json()).then((j) => { ALL = j; continueRender(wait); });
/** Drawn almost black in the library and invisible on dark places. */
const TINT: Record<string, string> = {'musical-note': '#FFD66B', 'musical-notes': '#FFD66B', 'busts-in-silhouette': '#23152F'};
/** Stands with its feet on (x, y); `size` is its height in world units (Moti is 720). `mid` centres it on (x, y) instead. */
export const Obj: React.FC<{n: string; x?: number; y?: number; size?: number; r?: number; flip?: boolean; mid?: boolean; sx?: number; sy?: number; o?: number; tint?: string}> = ({n, x = 0, y = 0, size = 200, r = 0, flip, mid, sx = 1, sy = 1, o = 1, tint = TINT[n]}) => {
  if (!ALL[n]) throw new Error(`unknown object "${n}"`);
  const k = size / 30;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k * sx * (flip ? -1 : 1)} ${k * sy}) translate(-16 ${mid ? -16 : -31})`} opacity={o} dangerouslySetInnerHTML={{__html: tint ? ALL[n].replace(/#[0-9a-fA-F]{3,6}/g, tint) : ALL[n]}} />;
};
