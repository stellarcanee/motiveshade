import React from 'react';
import {useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {Obj} from '../../objects';
import {Bg, Source} from '../../ui';

export const useStage = () => {
  const {width: W, height: H} = useVideoConfig(), {lang, s} = useScene(), t = useT();
  return {W, H, lang, t, tall: H > W, de: lang === 'de', source: s.source as string | undefined};
};

/** Full picture with a background and the small print of the study. */
export const Frame: React.FC<{k: string; children: React.ReactNode}> = ({k, children}) => {
  const {W, H, source} = useStage();
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Bg k={k} W={W} H={H} />{children}<Source W={W} H={H} text={source} /></svg>;
};

/** The song as a creature. (0, 0) is where its belly touches the ground, the head looks right. */
export const Worm: React.FC<{x: number; y: number; s?: number; t: number; r?: number; flip?: boolean; sing?: boolean; color?: string}> = ({x, y, s = 1, t, r = 0, flip, sing = true, color = '#F99A94'}) => {
  const seg = [0, 1, 2, 3, 4].map((i) => ({x: -190 + i * 58, y: -42 - Math.max(0, Math.sin(t * 7 - i * 1.1)) * 26}));
  const h = seg[4], open = sing ? 8 + Math.abs(Math.sin(t * 9)) * 18 : 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
      {seg.slice(0, 4).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={34 + i * 5} fill={color} stroke="#23152F" strokeWidth={6} />)}
      <circle cx={h.x + 14} cy={h.y - 16} r={68} fill={color} stroke="#23152F" strokeWidth={6} />
      <path d={`M${h.x - 46},${h.y - 30} Q${h.x + 12},${h.y - 130} ${h.x + 76},${h.y - 34}`} stroke="#F0623A" strokeWidth={14} fill="none" />
      <circle cx={h.x - 46} cy={h.y - 22} r={22} fill="#F0623A" /><circle cx={h.x + 78} cy={h.y - 24} r={22} fill="#F0623A" />
      {[-4, 40].map((ex) => <g key={ex}><circle cx={h.x + ex} cy={h.y - 34} r={17} fill="#FFFAF0" /><circle cx={h.x + ex + 5} cy={h.y - 32} r={8} fill="#23152F" /></g>)}
      <ellipse cx={h.x + 26} cy={h.y + 8} rx={18} ry={open} fill="#6B1D34" />
    </g>
  );
};

export const Note: React.FC<{x: number; y: number; s?: number; o?: number; r?: number}> = ({x, y, s = 90, o = 1, r = 0}) => <Obj n="musical-note" x={x} y={y} size={s} r={r} o={o} mid />;
