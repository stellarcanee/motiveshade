import React, {useContext} from 'react';
import {SceneCtx} from './ctx';
export const COL = {cream: '#FFF3DC', coral: '#F0623A', yellow: '#FFD66B', ink: '#23152F', navy: '#33366B', mint: '#8FD0B4', dark: '#174752', plum: '#7A4A5C'};
export const BG: Record<string, {a: string; b: string; ring: string; plate: string; text: string; soft: string}> = {
  teal: {a: '#2B7079', b: '#143C49', ring: '#5CB0A6', plate: '#6DBDB0', text: '#FFF3DC', soft: '#8FD0B4'},
  navy: {a: '#454A8C', b: '#252850', ring: '#6A70B8', plate: '#8086CC', text: '#FFF3DC', soft: '#B9BEF0'},
  plum: {a: '#8E5569', b: '#4E2C40', ring: '#B77A8E', plate: '#CB92A4', text: '#FFF3DC', soft: '#F0C3CF'},
  sand: {a: '#F6D9AE', b: '#DDA873', ring: '#FFF3DC', plate: '#FFF9EC', text: '#2A1B3D', soft: '#8A5238'},
};
export const Bg: React.FC<{k?: string; W: number; H: number}> = ({k = 'teal', W, H}) => {
  const c = BG[k] ?? BG.teal;
  return <><defs><radialGradient id={`bg-${k}`}><stop offset="0" stopColor={c.a} /><stop offset="1" stopColor={c.b} /></radialGradient></defs>
    <rect width={W} height={H} fill={c.b} /><ellipse cx={W / 2} cy={H / 2} rx={W * 0.78} ry={H * 0.78} fill={`url(#bg-${k})`} /></>;
};
const wide = (s: string) => [...s].reduce((a, ch) => a + (/[ilj.,'!|]/.test(ch) ? 0.31 : /[mwMW]/.test(ch) ? 0.93 : /[A-ZÄÖÜ]/.test(ch) ? 0.73 : ch === ' ' ? 0.28 : 0.6), 0);
export const textW = (s: string, size: number) => wide(s) * size;
/** Largest size (up to `size`) at which the text fits `max` wide in `rows` lines. */
export const fit = (text: string, max: number, size: number, rows = 2) => {
  for (let f = size; f > 20; f -= 2) {
    const out: string[] = [];
    for (const w of text.split(' ')) {
      const l = out[out.length - 1];
      if (l != null && textW(`${l} ${w}`, f) <= max) out[out.length - 1] = `${l} ${w}`; else out.push(w);
    }
    if (out.length <= rows && out.every((l) => textW(l, f) <= max)) return {lines: out, size: f};
  }
  return {lines: [text], size: 20};
};
export const Text: React.FC<{x: number; y: number; text: string; max: number; size: number; rows?: number; fill?: string; anchor?: 'start' | 'middle'; o?: number; ls?: number; mid?: boolean; edge?: string}> =
({x, y, text, max, size, rows = 2, fill = COL.cream, anchor = 'middle', o = 1, ls = 0, mid, edge}) => {
  if (useContext(SceneCtx)?.s?.cover) return null; // a cover carries only its own words
  const f = fit(text, max, size, rows), y0 = mid ? y - ((f.lines.length - 1) * f.size * 1.12) / 2 + f.size * 0.35 : y;
  return <g fontFamily="PoppinsB" fontWeight={700} fontSize={f.size} fill={fill} textAnchor={anchor} opacity={o} letterSpacing={ls} {...(edge ? {stroke: edge, strokeWidth: f.size * 0.16, strokeLinejoin: 'round' as const, paintOrder: 'stroke'} : {})}>{f.lines.map((l, i) => <text key={i} x={x} y={y0 + i * f.size * 1.12}>{l}</text>)}</g>;
};
export const Pill: React.FC<{x: number; y: number; text: string; size?: number; k?: number; fill?: string; color?: string; max?: number}> = ({x, y, text, size = 42, k = 1, fill = COL.coral, color = COL.cream, max = 900}) => {
  if (useContext(SceneCtx)?.s?.cover) return null;
  const f = fit(text, max, size, 1), w = textW(f.lines[0], f.size) + f.size * 1.7;
  return <g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-w / 2} y={-f.size} width={w} height={f.size * 2} rx={f.size} fill={fill} /><text y={f.size * 0.36} fontFamily="PoppinsB" fontWeight={700} fontSize={f.size} fill={color} textAnchor="middle">{f.lines[0]}</text></g>;
};
export const Source: React.FC<{W: number; H: number; text?: string; fill?: string}> = ({W, H, text, fill = COL.cream}) =>
  useContext(SceneCtx)?.s?.cover || !text ? null : <text x={H > W ? W / 2 : 60} y={H > W ? H * 0.8 : H - 48} textAnchor={H > W ? 'middle' : 'start'} fontFamily="PoppinsB" fontSize={H > W ? 34 : 28} fill={fill} opacity={0.75}>{text}</text>;
