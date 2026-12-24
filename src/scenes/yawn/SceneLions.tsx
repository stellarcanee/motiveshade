import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {blinks, kf, lerp} from '../../anim';
import {Bg, Pill, Source} from '../../ui';
import {fade, pop, yawnK} from './common';

const TAN = '#E3A857', DARKTAN = '#C4873C', MANE = '#8A4B22', INK = '#23152F';
/** A lion in side view facing right. up: 0 lying → 1 standing; open: yawn; step: walking. Feet at y = 0. */
const Lion: React.FC<{t: number; up: number; open: number; step: number; mane?: boolean}> = ({t, up, open, step, mane}) => {
  const by = lerp(-68, -170, up), s = Math.sin(t * 9) * step, hx = 150, hy = by - 78 - open * 16;
  const leg = (x: number, dx: number, c: string) => up > 0.02 && <path d={`M${x},${by + 30} L${x + dx},${-18 - Math.max(0, dx) * 0.4}`} stroke={c} strokeWidth={46} strokeLinecap="round" opacity={Math.min(1, up * 3)} />;
  return (
    <g>
      <path d={`M-150,${by} C-250,${by + 10} -230,${by - 90 - Math.sin(t * 2) * 18} -268,${by - 80}`} stroke={DARKTAN} strokeWidth={20} strokeLinecap="round" fill="none" />
      <circle cx={-270} cy={by - 80} r={20} fill={MANE} />
      {leg(-96, -s * 34, DARKTAN)}{leg(88, s * 34, DARKTAN)}
      <ellipse cx={0} cy={by} rx={170} ry={lerp(68, 76, up)} fill={TAN} />
      {leg(-66, s * 34, TAN)}{leg(116, -s * 34, TAN)}
      {up < 0.98 && <g opacity={1 - up}>
        <ellipse cx={-88} cy={-40} rx={72} ry={42} fill={DARKTAN} />
        <path d="M-90,-16 H-20 M96,-16 H214" stroke={TAN} strokeWidth={36} strokeLinecap="round" />
      </g>}
      <g transform={`translate(${hx} ${hy}) rotate(${-open * 14})`}>
        {mane && <><circle cx={-14} cy={6} r={96} fill={MANE} />{Array.from({length: 11}, (_, i) => { const a = (i / 11) * Math.PI * 2; return <circle key={i} cx={-14 + Math.cos(a) * 88} cy={6 + Math.sin(a) * 88} r={26} fill={MANE} />; })}</>}
        <circle cx={-34} cy={-58} r={24} fill={DARKTAN} /><circle cx={34} cy={-62} r={24} fill={TAN} /><circle cx={34} cy={-62} r={11} fill={MANE} />
        {/* lower jaw drops when it yawns */}
        <g transform={`rotate(${open * 30} 6 14)`}><path d="M2,22 Q50,50 98,28 Q88,58 40,56 Q8,50 2,22 Z" fill={DARKTAN} /></g>
        {open > 0.05 && <path d={`M14,26 L104,22 L${96 - open * 18},${34 + open * 48} Q40,${46 + open * 30} 14,26 Z`} fill="#6B1D34" />}
        {open > 0.4 && <><ellipse cx={58} cy={42 + open * 24} rx={26} ry={9} fill="#EE7674" /><path d="M80,26 l7,20 l8,-21 Z M42,28 l6,15 l7,-15 Z" fill="#FFF9EC" /></>}
        <ellipse cx={0} cy={0} rx={66} ry={62} fill={TAN} />
        <ellipse cx={60} cy={12} rx={50} ry={32} fill="#F3D9A8" />
        <path d="M88,-10 q24,-2 20,12 q-10,12 -24,0 Z" fill={INK} />
        {open > 0.5 || blinks(t % 4.1, [2.2]) > 0.5
          ? <path d="M10,-22 q16,12 32,0" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
          : <><circle cx={28} cy={-20} r={11} fill={INK} /><circle cx={25} cy={-24} r={4} fill="#FFF9EC" /></>}
        <path d="M60,24 q14,8 34,0" stroke="#A86F2E" strokeWidth={6} strokeLinecap="round" fill="none" opacity={open > 0.1 ? 0 : 1} />
      </g>
    </g>
  );
};

export const SceneLions: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const first = yawnK(t, 8.8, 2.2), second = yawnK(t, 10.6, 2.2);
  const upA = kf(t, [[13.1, 0], [14.0, 1]]), upB = kf(t, [[15.9, 0], [16.8, 1]]);
  const goA = kf(t, [[14.1, 0], [20, 1]]), goB = kf(t, [[16.9, 0], [20, 1]]);
  const A = tall ? [600, 940] : [1180, 800], B = tall ? [300, 1360] : [500, 920];
  const S = tall ? 1.15 : 1.2, dist = tall ? 110 : 260;
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="sand" W={W} H={H} />
      <circle cx={W * 0.8} cy={H * 0.2} r={90} fill="#FFD66B" />
      <rect y={H * (tall ? 0.42 : 0.6)} width={W} height={H} fill="#D9A24A" />
      <rect y={H * (tall ? 0.6 : 0.78)} width={W} height={H} fill="#C98F3C" />
      {[[0.1, 0.6], [0.34, 0.68], [0.62, 0.63], [0.9, 0.7], [0.22, 0.93], [0.75, 0.95]].map(([x, y]) => <path key={x} d={`M${W * x},${H * y} q-6,-40 -22,-56 M${W * x},${H * y} q2,-44 6,-70 M${W * x},${H * y} q10,-36 30,-50`} stroke="#8A6A2A" strokeWidth={9} strokeLinecap="round" fill="none" />)}
      <g transform={`translate(${W * 0.1} ${H * (tall ? 0.42 : 0.6)})`}><path d="M0,0 V-130" stroke="#6B3E2A" strokeWidth={20} /><ellipse cy={-160} rx={150} ry={50} fill="#2E8A70" /></g>
      <g transform={`translate(${A[0] + goA * dist} ${A[1]}) scale(${S})`}><ellipse cy={4} rx={210} ry={22} fill="#1B1030" opacity={0.22} /><Lion t={t} up={upA} open={first} step={goA > 0 && goA < 1 ? 1 : 0} mane /></g>
      <g transform={`translate(${B[0] + goB * dist} ${B[1]}) scale(${S})`}><ellipse cy={4} rx={200} ry={20} fill="#1B1030" opacity={0.22} /><Lion t={t + 1.3} up={upB} open={second} step={goB > 0 && goB < 1 ? 1 : 0} /></g>
      {t > 4.4 && t < 8.6 && <Pill x={W / 2} y={tall ? 230 : 170} text={de ? 'Südafrika · zwei wilde Gruppen' : 'South Africa · two wild groups'} size={50} max={W * 0.82} k={pop(t, 4.6)} fill="#33366B" />}
      {t >= 8.6 && <g opacity={fade(t, 8.8)}>
        <g transform={`translate(${A[0] - 40 + goA * dist} ${A[1] - (tall ? 420 : 450)}) scale(${pop(t, 9)})`}><circle r={52} fill="#33366B" /><text y={22} textAnchor="middle" fontFamily="PoppinsB" fontSize={62} fill="#FFF3DC">1</text></g>
        {t > 10.6 && <g transform={`translate(${B[0] - 40 + goB * dist} ${B[1] - (tall ? 380 : 420)}) scale(${pop(t, 10.8)})`}><circle r={52} fill="#F0623A" /><text y={22} textAnchor="middle" fontFamily="PoppinsB" fontSize={62} fill="#FFF3DC">2</text></g>}
      </g>}
      <Source W={W} H={H} text="Casetta et al., 2021" fill="#2A1B3D" />
    </svg></AbsoluteFill>
  );
};
