import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf, lerp} from '../../anim';
import {Bg, Pill, Source} from '../../ui';
import {fade, idle, pop, Shadow} from '../yawn/common';
import {DARK, span, Waves} from './common';

/** Inside the ear: a small muscle pulls, the shadow turns the volume down before the voice arrives. */
export const SceneKnob: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const pull = kf(t, [[5.0, 0], [6.0, 1, 'back']]);
  const turn = kf(t, [[9.6, 0], [11.2, 1]]);
  const voice = span(t, 12.2, 27);
  const ex = tall ? W / 2 : 520, ey = tall ? 620 : 540, es = tall ? 1.25 : 1.35;
  const shS = tall ? 0.78 : 1, shX = tall ? W / 2 + 250 : 1420, shY = tall ? 1500 : 1010;
  const reach = {x: -215, y: -425};
  const kx = shX + (reach.x - 45) * shS, ky = shY + reach.y * shS;
  const k = fade(t, 8.4);
  const sp = {...idle(t, 2), lx: lerp(-112, reach.x, k), ly: lerp(-190, reach.y, k) - Math.sin(turn * Math.PI) * 14, lh: 'grip' as const, lb: 1, head: lerp(0, -5, k)};
  const amp = lerp(1, 0.4, turn);
  const bx = tall ? 100 : 980, bw = tall ? W - 200 : 820, by = tall ? 1100 : 180;
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="plum" W={W} H={H} />
      <g transform={`translate(${ex} ${ey}) scale(${es * kf(t, [[0, 0.8], [0.5, 1, 'back']])})`}>
        <circle r={300} fill="#FFF3DC" opacity={0.14} />
        <path d="M-190,210 Q-300,-250 20,-260 Q260,-250 215,-40 Q190,70 100,120 Q70,250 -50,265 Q-160,270 -190,210 Z" fill="#D98E63" />
        <path d="M-60,130 Q-190,-150 40,-170 Q170,-150 135,-20 Q100,55 40,45" stroke="#B96D4A" strokeWidth={34} fill="none" strokeLinecap="round" />
        <circle cx={10} cy={40} r={98} fill="#4E2C40" />
        <path d="M-52,6 L-6,48 L34,26" stroke="#FFF3DC" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={-52} cy={6} r={17} fill="#FFF3DC" />
        <path d={`M62,${92 - pull * 6} Q${48 - pull * 6},${64 - pull * 14} ${34},${26}`} stroke="#F0623A" strokeWidth={14 + pull * 14 + Math.sin(t * 20) * pull * 2} strokeLinecap="round" fill="none" />
        {pull > 0 && <circle cx={50} cy={58} r={46 + ((t * 1.2) % 1) * 36} stroke="#FFD66B" strokeWidth={7} fill="none" opacity={1 - ((t * 1.2) % 1)} />}
      </g>
      <Pill x={ex} y={tall ? 200 : 110} text={de ? 'KLEINER MUSKEL' : 'TINY MUSCLE'} size={tall ? 56 : 50} k={pop(t, 5.6)} />
      <g transform={`translate(${shX} ${shY}) scale(${shS})`} opacity={fade(t, 7.8)}><Shadow pose={sp} color={DARK} id="vk" t={t} eyes={fade(t, 8)} look={-9} /></g>
      <g transform={`translate(${kx} ${ky}) scale(${pop(t, 7.6)})`}>
        <circle r={104} fill="#FFF3DC" />
        {Array.from({length: 9}, (_, i) => { const a = ((-220 + i * 32.5) * Math.PI) / 180; return <circle key={i} cx={Math.cos(a) * 132} cy={Math.sin(a) * 132} r={9} fill={i <= 8 - turn * 5 ? '#FFD66B' : '#FFF3DC'} opacity={i <= 8 - turn * 5 ? 1 : 0.35} />; })}
        <g transform={`rotate(${lerp(40, -110, turn)})`}><circle r={76} fill="#33366B" /><path d="M0,-28 V-68" stroke="#FFD66B" strokeWidth={16} strokeLinecap="round" /></g>
      </g>
      <g opacity={voice}>
        <rect x={bx - 20} y={by - 90} width={bw + 40} height={180} rx={40} fill="#23152F" opacity={0.4} />
        {Array.from({length: 24}, (_, i) => { const h = (20 + Math.abs(Math.sin(t * 8 + i * 1.3) * Math.sin(i * 0.7 + t * 3)) * 120) * amp; return <rect key={i} x={bx + (i * bw) / 24} y={by - h / 2} width={bw / 24 - 10} height={h} rx={8} fill="#8FD0B4" />; })}
      </g>
      <Waves x={tall ? 80 : 40} y={ey + 40} t={t} k={voice} dir={0} size={lerp(1, 0.6, turn)} />
      <Source W={W} H={H} text="Borg & Zakrisson, 1975" />
    </svg></AbsoluteFill>
  );
};
