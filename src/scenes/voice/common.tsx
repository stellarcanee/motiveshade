import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {DARK, Defs, Lamp, Room} from '../tickle/Scene01';
import {fade} from '../yawn/common';

export const GY = 960, SY = 925;
export {DARK};

/** The living room, framed for both formats. Everything inside is in world units. */
export const Stage: React.FC<{cx: number; w: number; tallCx?: number; tallW?: number; behind?: React.ReactNode; children: React.ReactNode}> = ({cx, w, tallCx = cx, tallW = 1000, behind, children}) => {
  const {width, height} = useVideoConfig(), tall = height > width;
  const W = tall ? tallW : w, h = (W * height) / width, x = tall ? tallCx : cx, y = tall ? GY - 0.26 * h : 580;
  return (
    <AbsoluteFill style={{background: '#2F7C83'}}>
      <svg width={width} height={height} viewBox={`${x - W / 2} ${y - h / 2} ${W} ${h}`}>
        <Defs /><Room plain />
        <g clipPath="url(#wall)">{behind}</g>
        <Lamp />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

export const Shade: React.FC<{x: number}> = ({x}) => <ellipse cx={x + 12} cy={GY + 2} rx={125} ry={15} fill="#3A2038" opacity={0.55} />;

export const Phone: React.FC<{x: number; y: number; s?: number; r?: number; rec?: number; play?: number; t: number}> = ({x, y, s = 1, r = 0, rec = 0, play = 0, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-42} y={-74} width={84} height={148} rx={16} fill="#23152F" />
    <rect x={-33} y={-61} width={66} height={112} rx={6} fill="#8FD0B4" />
    <circle cy={63} r={6} fill="#FFF3DC" />
    {rec > 0 && <circle r={18 + Math.sin(t * 8) * 3} fill="#E4572E" opacity={rec} />}
    {play > 0 && <g opacity={play}>{[-20, -7, 6, 19].map((bx, i) => { const bh = 16 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 34; return <rect key={bx} x={bx - 4} y={-bh / 2} width={9} height={bh} rx={4} fill="#23152F" />; })}</g>}
  </g>
);

/** Sound rings leaving a point. from/to in degrees (0 = right). */
export const Waves: React.FC<{x: number; y: number; t: number; k: number; dir?: number; color?: string; size?: number; n?: number; spread?: number}> = ({x, y, t, k, dir = 0, color = '#FFD66B', size = 1, n = 3, spread = 40}) => {
  if (k <= 0) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  return <g opacity={k}>{Array.from({length: n}, (_, i) => {
    const u = (t * 1.1 + i / n) % 1, R = (40 + u * 170) * size;
    const a0 = rad(dir - spread), a1 = rad(dir + spread);
    return <path key={i} d={`M${x + Math.cos(a0) * R},${y + Math.sin(a0) * R} A${R},${R} 0 0 1 ${x + Math.cos(a1) * R},${y + Math.sin(a1) * R}`} stroke={color} strokeWidth={11 * size} strokeLinecap="round" fill="none" opacity={1 - u * 0.85} />;
  })}</g>;
};

export const span = (t: number, a: number, b: number) => fade(t, a) * (1 - fade(t, b));
