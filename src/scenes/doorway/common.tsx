import React from 'react';
import {Character, Pose} from '../../Character';
import {pose} from '../../poses';
import {idle, walk} from '../yawn/common';

/** A doorway seen from the front; (x, y) is the middle of its sill. */
export const Doorway: React.FC<{x: number; y: number; h: number; o?: number; glow?: number}> = ({x, y, h, o = 1, glow = 0}) => {
  const w = h * 0.48;
  return <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#23152F" opacity={0.5} />
    <path d={`M${-w / 2},0 V${-h} H${w / 2} V0`} fill="none" stroke="#F6EBDD" strokeWidth={h * 0.07} strokeLinejoin="round" />
    {glow > 0 && <path d={`M${-w / 2},0 V${-h} H${w / 2} V0`} fill="none" stroke="#FFD66B" strokeWidth={h * 0.11} opacity={glow * 0.8} strokeLinejoin="round" />}
  </g>;
};

/** Moti, standing or walking, feet at (x, y). */
export const Moti: React.FC<{x: number; y: number; s: number; t: number; id: string; name?: string; go?: number; children?: React.ReactNode; prop?: React.ReactNode}> = ({x, y, s, t, id, name = 'neutral', go = 0, children, prop}) => {
  let p: Pose = {...idle(t), ...pose(name)};
  if (go > 0) p = walk(p, t, go);
  return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={8} cy={4} rx={130} ry={16} fill="#1B1030" opacity={0.35} /><Character pose={p} id={id} prop={prop}>{children}</Character></g>;
};
