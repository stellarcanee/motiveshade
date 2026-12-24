import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character} from '../../Character';
import {Icon} from '../../icons';
import {Bg, COL, Source} from '../../ui';
import {fade, idle, pop, Shadow, yawn, yawnK} from './common';

const Frog = () => <g><ellipse rx={38} ry={28} fill="#8FBF5A" /><circle cx={-18} cy={-26} r={14} fill="#8FBF5A" /><circle cx={18} cy={-26} r={14} fill="#8FBF5A" /><circle cx={-18} cy={-28} r={6} fill="#23152F" /><circle cx={18} cy={-28} r={6} fill="#23152F" /><path d="M-18,6 q18,12 36,0" stroke="#23152F" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
const Snake = () => <g>
  <path d="M-110,30 q28,-58 56,-6 t56,0 t56,-14" stroke="#4F7A32" strokeWidth={24} strokeLinecap="round" fill="none" />
  <ellipse cx={74} cy={2} rx={30} ry={21} fill="#4F7A32" /><circle cx={82} cy={-6} r={6} fill="#FFD66B" /><path d="M102,6 l24,4 m-10,-2 l10,10" stroke="#E4572E" strokeWidth={5} strokeLinecap="round" />
</g>;

/** A picture to search. The dot stands for where the eyes go; the path is illustrative. */
export const SceneSnake: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const B = tall ? {x: 70, y: 260, w: 940, h: 760} : {x: 760, y: 150, w: 1060, h: 720};
  const at = (u: number, v: number) => [B.x + B.w * u, B.y + B.h * v];
  const snake = at(0.72, 0.68);
  const clip = kf(t, [[8.0, 0], [8.4, 1, 'back'], [9.8, 1], [10.1, 0]]);
  const again = t >= 10.1;
  const du = again ? kf(t, [[10.2, 0.5], [11.1, 0.72, 'out']]) : kf(t, [[4.0, 0.5], [5.0, 0.2], [6.0, 0.55], [7.0, 0.3], [8.0, 0.62]]);
  const dv = again ? kf(t, [[10.2, 0.5], [11.1, 0.68, 'out']]) : kf(t, [[4.0, 0.5], [5.0, 0.3], [6.0, 0.22], [7.0, 0.75], [8.0, 0.4]]);
  const dot = at(du, dv), found = pop(t, 11.2);
  const moti = yawn({...idle(t), gx: 0.8}, Math.max(yawnK(t, 13.2, 3), yawnK(t, 16.6, 2.2)), 'mouth');
  const guard = {...idle(t, 4), head: kf(t, [[13.6, 0], [14.0, 8]]), lean: kf(t, [[13.6, 0], [14.0, 4]])};
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="teal" W={W} H={H} />
      <rect y={tall ? 1490 : 975} width={W} height={H} fill="#143C49" />
      <g transform={`translate(${tall ? 300 : 230} ${tall ? 1500 : 1000}) scale(${tall ? 0.68 : 0.82})`}><Character pose={moti} id="yz" /></g>
      <g transform={`translate(${tall ? 780 : 560} ${tall ? 1500 : 1000}) scale(${tall ? 0.68 : 0.82})`}><Shadow pose={guard} color="#0E2A34" id="yzs" t={t} eyes={1 + fade(t, 14) * 0.2} look={t > 14 ? 9 : -6} /></g>
      <g transform={`translate(${B.x + B.w / 2} ${B.y + B.h / 2}) scale(${pop(t, 0.8)}) translate(${-B.x - B.w / 2} ${-B.y - B.h / 2})`}>
        <rect x={B.x - 18} y={B.y - 18} width={B.w + 36} height={B.h + 36} rx={36} fill="#F6EBDD" />
        <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={20} fill="#6E9E45" />
        {Array.from({length: 48}, (_, i) => { const [x, y] = at(0.05 + ((i * 0.381) % 0.9), 0.14 + ((i * 0.627) % 0.82)); return <path key={i} d={`M${x},${y} q-8,-34 -24,-48 M${x},${y} q0,-42 6,-62 M${x},${y} q12,-30 28,-42`} stroke={i % 2 ? '#4F7A32' : '#5C8A3A'} strokeWidth={10} strokeLinecap="round" fill="none" />; })}
        {[[0.18, 0.24], [0.46, 0.5], [0.8, 0.22], [0.25, 0.8]].map(([u, v]) => <g key={u} transform={`translate(${at(u, v)[0]} ${at(u, v)[1]})`}><Frog /></g>)}
        <g transform={`translate(${snake[0]} ${snake[1]})`}><Snake /></g>
        {t > 4.0 && <g transform={`translate(${dot[0]} ${dot[1]})`}><circle r={52} fill="none" stroke={COL.cream} strokeWidth={10} /><circle r={11} fill={COL.coral} /></g>}
        {found > 0 && <circle cx={snake[0]} cy={snake[1]} r={140 * found} fill="none" stroke={COL.yellow} strokeWidth={14} />}
      </g>
      {clip > 0 && <g transform={`translate(${B.x + B.w / 2} ${B.y + B.h / 2}) scale(${clip})`}><circle r={220} fill="#FFF3DC" /><Icon name="yawn" s={3} /></g>}
      {t > 11.4 && <text x={B.x + B.w / 2} y={B.y - 45} textAnchor="middle" fontFamily="PoppinsB" fontSize={tall ? 70 : 60} fill={COL.yellow} opacity={fade(t, 11.4)}>{de ? 'schneller gefunden' : 'found faster'}</text>}
      <Source W={W} H={H} text="Gallup & Meyers, 2021" />
    </svg></AbsoluteFill>
  );
};
