import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf, lerp} from '../../anim';
import {Character} from '../../Character';
import {Bg, Pill} from '../../ui';
import {fade, idle, pop} from '../yawn/common';
import {Phone, span} from './common';

/** Two roads from mouth to ear: around the head through air, and straight through bone. Timeline = `at` of the lines. */
export const SceneRoads: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const rec = fade(t, 21.5);
  const s = tall ? 1.55 : 1.5, cx = tall ? W / 2 - 60 * rec : kf(t, [[21, 0], [22.2, 1]]) * -200 + W / 2, cy = tall ? 840 : 500;
  const at = (x: number, y: number) => [cx + x * s, cy + y * s];
  const talking = span(t, 0.4, 27) * Math.abs(Math.sin(t * 10));
  const p = {...idle(t), mw: 22, mo: 6 + talking * 22, lid: idle(t).lid, gx: fade(t, 22) * 0.9, brow: 0.3 + fade(t, 10.5) * 0.5};
  const [mx, my] = at(0, 62), [lx, ly] = at(-118, 12), [rx, ry] = at(118, 12), [vx, vy] = at(0, 128);
  const air = (side: number) => { const [ex, ey] = side < 0 ? [lx, ly] : [rx, ry]; return `M${mx},${my + 10} C${mx + side * 110 * s},${my + 170 * s} ${ex + side * 190 * s},${ey + 90 * s} ${ex + side * 34},${ey}`; };
  const bone = (side: number) => { const [ex, ey] = side < 0 ? at(-100, 22) : at(100, 22); return `M${vx},${vy} C${vx + side * 20 * s},${vy - 80 * s} ${ex - side * 30 * s},${ey + 70 * s} ${ex},${ey}`; };
  const a = kf(t, [[1.0, 0], [5.0, 1]]), b = kf(t, [[11.0, 0], [16.5, 1]]), off = fade(t, 23.5);
  const [px, py] = tall ? [W / 2 + 300, 1330] : [W - 360, 560];
  const phonePath = tall ? `M${mx + 30},${my + 20} C${mx + 80},${my + 280} ${px - 200},${py - 200} ${px - 50},${py - 50}` : `M${mx + 30},${my + 20} C${mx + 250},${my + 230} ${px - 330},${py + 90} ${px - 70},${py}`;
  const toPhone = kf(t, [[22, 0], [23.4, 1]]);
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="navy" W={W} H={H} />
      <circle cx={cx} cy={cy} r={240 * s} fill="#6A70B8" opacity={0.3} />
      <g transform={`translate(${cx} ${cy + 515 * s}) scale(${s})`}><Character pose={p} id="vr" /></g>
      {a > 0 && [-1, 1].map((q) => <g key={q}>
        <path d={air(q)} pathLength={1000} stroke="#F0623A" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={a < 1 ? `${1000 * a} 1000` : '26 26'} strokeDashoffset={a < 1 ? 0 : -t * 90} />
      </g>)}
      {b > 0 && <g opacity={1 - off * 0}>{[-1, 1].map((q) => <path key={q} d={bone(q)} pathLength={1000} stroke="#FFD66B" strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray={b < 1 ? `${1000 * b} 1000` : '14 24'} strokeDashoffset={b < 1 ? 0 : -t * 120} />)}
        <circle cx={vx} cy={vy} r={26 + Math.sin(t * 24) * 5} fill="#FFD66B" />
        {b >= 1 && [-100, 100].map((x) => { const [ix, iy] = at(x, 22); return <g key={x}><circle cx={ix} cy={iy} r={24} fill="#FFD66B" /><circle cx={ix} cy={iy} r={30 + ((t * 1.3) % 1) * 45} stroke="#FFD66B" strokeWidth={7} fill="none" opacity={1 - ((t * 1.3) % 1)} /></g>; })}
      </g>}
      {t > 21.5 && <>
        {toPhone > 0 && <path d={phonePath} pathLength={1000} stroke="#F0623A" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={toPhone < 1 ? `${1000 * toPhone} 1000` : '26 26'} strokeDashoffset={toPhone < 1 ? 0 : -t * 90} />}
        <Phone x={px} y={py} s={(tall ? 1.6 : 1.9) * pop(t, 21.6)} rec={span(t, 22, 30)} t={t} />
      </>}
      <Pill x={tall ? 300 : lerp(360, 250, rec)} y={tall ? 250 : 250} text={de ? '1 · LUFT' : '1 · AIR'} size={tall ? 58 : 54} k={pop(t, 4.2)} />
      <Pill x={tall ? W - 300 : lerp(W - 360, 250, rec)} y={tall ? 250 : lerp(250, 390, rec)} text={de ? '2 · KNOCHEN' : '2 · BONE'} size={tall ? 58 : 54} k={pop(t, 14.5)} fill="#D9A24A" color="#23152F" />
      {off > 0 && <g transform={`translate(${px} ${py + (tall ? 180 : 230)}) scale(${pop(t, 23.6)})`}>
        <Pill x={0} y={0} text={de ? 'ohne Knochen' : 'no bone road'} size={tall ? 46 : 46} fill="#23152F" />
      </g>}
    </svg></AbsoluteFill>
  );
};
