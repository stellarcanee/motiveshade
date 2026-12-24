import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf, lerp} from '../../anim';
import {Character} from '../../Character';
import {Bg, COL, Source, Text} from '../../ui';
import {fade, hold, idle, pop, Shadow, yawn, yawnK} from './common';

type Kind = 'normal' | 'masked' | 'mouth' | 'smile';
const Mouth = ({o}: {o: number}) => <><ellipse cy={52} rx={38} ry={50 * o} fill="#6B1D34" /><ellipse cy={52 + 30 * o} rx={24} ry={15 * o} fill="#EE7674" /></>;
const Face: React.FC<{kind: Kind; t: number; mask: number}> = ({kind, t, mask}) => {
  const o = 0.82 + Math.sin(t * 2) * 0.12;
  if (kind === 'mouth') return <Mouth o={o} />;
  const smile = kind === 'smile';
  return <g>
    <ellipse rx={112} ry={128} fill="#D98E63" />
    <path d="M-112,-20 Q-120,-150 0,-140 Q120,-150 112,-20 Q80,-100 10,-92 Q-70,-70 -112,-20 Z" fill="#2A1B3D" />
    {smile
      ? [-42, 42].map((x) => <circle key={x} cx={x} cy={-22} r={12} fill="#23152F" />)
      : [-42, 42].map((x) => <path key={x} d={`M${x - 20},-24 Q${x},-8 ${x + 20},-24`} stroke="#23152F" strokeWidth={9} strokeLinecap="round" fill="none" />)}
    {[-42, 42].map((x) => <path key={x} d={`M${x - 22},-52 Q${x},${smile ? -64 : -74} ${x + 22},-54`} stroke="#2A1B3D" strokeWidth={9} strokeLinecap="round" fill="none" />)}
    <path d="M-2,-8 Q14,14 -4,18" stroke="#B96D4A" strokeWidth={7} strokeLinecap="round" fill="none" />
    {smile ? <path d="M-52,44 Q0,98 52,44" stroke="#23152F" strokeWidth={11} strokeLinecap="round" fill="none" /> : <Mouth o={o} />}
    {kind === 'masked' && mask > 0 && <g transform={`translate(${(1 - mask) * 260} 0)`} opacity={Math.min(1, mask * 2)}><rect x={-72} y={24} width={144} height={94} rx={34} fill="#AEB6C8" /></g>}
  </g>;
};

/** Four versions of one face; the bar only says "many" or "few" yawns in watchers. */
export const SceneFaces: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const cards: {kind: Kind; at: number; bar: number; level: number; name: string}[] = [
    {kind: 'normal', at: 0.5, bar: 7.6, level: 1, name: de ? 'ganzes Gesicht' : 'whole face'},
    {kind: 'masked', at: 7.4, bar: 9.8, level: 1, name: de ? 'Mund verdeckt' : 'mouth hidden'},
    {kind: 'mouth', at: 12.6, bar: 14.4, level: 0.45, name: de ? 'nur der Mund' : 'mouth only'},
    {kind: 'smile', at: 15.2, bar: 16.0, level: 0.45, name: de ? 'Lächeln' : 'a smile'},
  ];
  const end = fade(t, 18.0, 0.5), ring = kf(t, [[4.8, 0], [5.2, 1, 'back'], [7.2, 1], [7.5, 0]]);
  const pos = (i: number) => (tall ? [290 + (i % 2) * 500, 560 + Math.floor(i / 2) * 600] : [270 + i * 460, 470]);
  const solo = kf(t, [[4.4, 1], [7.0, 1], [7.5, 0]]);
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="plum" W={W} H={H} />
      <Text x={W / 2} y={tall ? 190 : 130} text={de ? 'WAS STECKT AN?' : 'WHAT SPREADS IT?'} max={W * 0.86} size={tall ? 80 : 68} rows={1} o={fade(t, 0.3) * (1 - end)} />
      {end < 1 && <g opacity={1 - end}>{cards.map((c, i) => {
        const [x, y] = pos(i), k = pop(t, c.at), level = kf(t, [[c.bar, 0], [c.bar + 0.8, c.level, 'out']]);
        const first = i === 0 ? solo * fade(t, 0.5) : 0;
        const X = lerp(x, W / 2, first), Y = lerp(y, tall ? 860 : 540, first), S = (1 + first * 0.5) * (tall ? 1.04 : 1);
        return k > 0 && <g key={i} transform={`translate(${X} ${Y}) scale(${k * S})`}>
          <rect x={-200} y={-220} width={400} height={390} rx={36} fill={c.kind === 'mouth' ? '#23152F' : '#FFF3DC'} />
          <g transform="translate(0 -20)"><Face kind={c.kind} t={t} mask={pop(t, 8.2, 0.6)} />
            {i === 0 && ring > 0 && <circle cy={52} r={74 * ring} fill="none" stroke={COL.coral} strokeWidth={12} />}</g>
          <Text x={0} y={216} text={c.name} max={380} size={40} rows={1} />
          <rect x={-170} y={244} width={340} height={38} rx={19} fill="#FFF3DC" opacity={0.2} />
          {level > 0 && <rect x={-170} y={244} width={340 * level} height={38} rx={19} fill={c.level > 0.6 ? COL.yellow : '#AEB6C8'} />}
        </g>;
      })}
        <Text x={W / 2} y={tall ? 1520 : 850} text={de ? 'Balken: wie viele mitgähnten (vereinfacht)' : 'bars: how many yawned along (simplified)'} max={W * 0.8} size={tall ? 34 : 32} rows={1} o={fade(t, 7.8) * 0.8} />
      </g>}
      {end > 0 && <g opacity={end}>
        <g transform={`translate(${tall ? 330 : 660} ${tall ? 1450 : 990}) scale(${tall ? 1.05 : 1.08})`}><Character pose={hold({...idle(t), gx: 0.8}, 1, t * 0.15)} id="yf" /></g>
        <g transform={`translate(${tall ? 790 : 1270} ${tall ? 1450 : 990}) scale(${tall ? 1.05 : 1.08})`}><Shadow pose={yawn(idle(t, 3), yawnK(t, 19.4, 3), 'up')} color="#2A1B3D" id="yfs" t={t} look={-10} /></g>
      </g>}
      <Source W={W} H={H} text="Provine, 1989 / 2005" />
    </svg></AbsoluteFill>
  );
};
