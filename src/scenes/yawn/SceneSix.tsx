import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character} from '../../Character';
import {Bg, COL, Pill, Source, Text} from '../../ui';
import {fade, idle, pop} from './common';
import {yawn} from './common';

/** One yawn against a six-second ruler. */
export const SceneSix: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const first = kf(t, [[0.6, 0], [3.0, 1], [5.4, 1], [6.6, 0]]);
  const second = kf(t, [[9.3, 0], [11.4, 1], [12.0, 1], [12.9, 0]]);
  const ask = fade(t, 13.6);
  let p = yawn(idle(t), Math.max(first, second), 'up');
  p = {...p, brow: p.brow + ask * 0.9, mw: p.mw - ask * 10, mo: p.mo + ask * 10};
  const sec = kf(t, [[0.6, 0], [6.6, 6, 'io']]), x0 = tall ? 120 : 930, len = tall ? 840 : 840, y = tall ? 420 : 380;
  const mx = tall ? 540 : 470, my = tall ? 1490 : 1010;
  const ruler = kf(t, [[0.3, 0], [0.7, 1], [8.6, 1], [9.0, 0]]);
  const inK = kf(t, [[9.3, 0], [11.4, 1]]), outK = kf(t, [[12.0, 0], [12.9, 1]]);
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="teal" W={W} H={H} />
      <g transform={`translate(${mx} ${my}) scale(${tall ? 1.1 : 1.08})`}><Character pose={p} id="ys" /></g>
      {ruler > 0 && <g opacity={ruler}>
        <rect x={x0} y={y} width={len} height={54} rx={27} fill="#FFF3DC" opacity={0.22} />
        <rect x={x0} y={y} width={Math.max(54, (len * sec) / 6)} height={54} rx={27} fill={COL.yellow} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <text key={i} x={x0 + 27 + ((len - 54) * i) / 6} y={y + 110} textAnchor="middle" fontFamily="PoppinsB" fontSize={40} fill={COL.cream}>{i}</text>)}
        <Text x={x0 + len / 2} y={y - 50} text={`${Math.round(sec)} ${de ? (Math.round(sec) === 1 ? 'Sekunde' : 'Sekunden') : (Math.round(sec) === 1 ? 'second' : 'seconds')}`} max={len} size={tall ? 92 : 84} rows={1} />
      </g>}
      {t > 4.0 && t < 8.8 && <Pill x={tall ? 540 : 1350} y={tall ? 640 : 660} text={de ? 'kein halbes Gähnen' : 'no half yawns'} size={52} k={pop(t, 4.4)} />}
      {t > 9.0 && t < 13.4 && <g>
        {[{label: de ? 'EINATMEN' : 'BREATH IN', k: inK, w: 1, c: '#8FD0B4', row: 0}, {label: de ? 'AUSATMEN' : 'BREATH OUT', k: outK, w: 0.55, c: COL.coral, row: 1}].map((b) => (
          <g key={b.row} transform={`translate(${tall ? 120 : 930} ${(tall ? 330 : 390) + b.row * 190})`}>
            <Text x={0} y={-18} text={b.label} max={700} size={50} rows={1} anchor="start" />
            <rect width={840 * b.w} height={62} rx={31} fill="#FFF3DC" opacity={0.2} />
            {b.k > 0 && <rect width={Math.max(62, 840 * b.w * b.k)} height={62} rx={31} fill={b.c} />}
          </g>))}
      </g>}
      {ask > 0 && <g opacity={ask}>
        {[0, 1, 2, 3, 4].map((i) => { const u = (t * 0.45 + i / 5) % 1, fx = tall ? 990 : 1180, fy = 250 + i * 150, tx = mx + 20, ty = my - 500;
          return <g key={i} transform={`translate(${fx + (tx - fx) * u} ${fy + (ty - fy) * u}) scale(${1 - u * 0.5})`} opacity={1 - u * u}><circle r={52} fill="#BFE6EE" /><text y={16} textAnchor="middle" fontFamily="PoppinsB" fontSize={46} fill="#33366B">O₂</text></g>; })}
        <text x={tall ? 850 : 1500} y={tall ? 500 : 620} textAnchor="middle" fontFamily="PoppinsB" fontSize={tall ? 330 : 420} fill={COL.yellow} opacity={pop(t, 13.8)}>?</text>
      </g>}
      <Source W={W} H={H} text="Provine, 2005" />
    </svg></AbsoluteFill>
  );
};
