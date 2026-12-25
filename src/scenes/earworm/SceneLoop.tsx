import React from 'react';
import {kf, lerp} from '../../anim';
import {Character} from '../../Character';
import {pose} from '../../poses';
import {Pill, Text} from '../../ui';
import {fade, idle, pop, Shadow} from '../yawn/common';
import {Frame, Note, useStage, Worm} from './common';

/** Inside the head: one short bit of the song runs on a round track. The shadow gives it a push. */
export const SceneLoop: React.FC = () => {
  const {W, H, t, tall, de} = useStage();
  const cx = tall ? W / 2 : 900, cy = tall ? 720 : 560, rx = tall ? 390 : 560, ry = tall ? 390 : 300;
  const a = t * 1.25 - 1.6, wx = cx + Math.cos(a) * rx, wy = cy + Math.sin(a) * ry;
  const words = de ? ['DUBI', 'DU', 'LILA', 'SCHUH'] : ['DOO-BI', 'DOO', 'PURPLE', 'SHOE'];
  const snip = fade(t, 16.0), name = pop(t, 5.6);
  const mx = tall ? W / 2 : cx, my = tall ? 920 : 760, ms = tall ? 0.6 : 0.56;
  const p = {...idle(t), ...pose(t < 5 ? 'surprised' : 'unimpressed'), gx: Math.cos(a), gy: Math.sin(a)};
  const sx = tall ? 900 : 1700, sy = tall ? 1520 : 1000;
  return (
    <Frame k="plum">
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#23152F" strokeWidth={96} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#F0C3CF" strokeWidth={8} strokeDasharray="34 40" strokeDashoffset={-t * 120} />
      {words.map((w, i) => {
        const b = -Math.PI * 0.75 + i * (Math.PI / 2), x = cx + Math.cos(b) * rx, y = cy + Math.sin(b) * ry, near = Math.max(0, Math.cos(a - b)) ** 6;
        return <g key={w} transform={`translate(${x} ${y}) scale(${1 + near * 0.3})`}><rect x={-112} y={-46} width={224} height={92} rx={46} fill={near > 0.4 ? '#FFD66B' : '#FFF3DC'} /><text y={18} textAnchor="middle" fontFamily="PoppinsB" fontWeight={700} fontSize={48} fill="#23152F">{w}</text></g>;
      })}
      <g transform={`translate(${mx} ${my}) scale(${ms})`}><Character pose={p} id="lp" /></g>
      <Worm x={wx} y={wy + 40} s={tall ? 0.8 : 0.95} t={t} flip={Math.sin(a) > 0} />
      {[0, 1, 2].map((i) => <Note key={i} x={wx + Math.sin(t * 3 + i * 2) * 60} y={wy - 130 - ((t * 90 + i * 70) % 190)} s={60} o={1 - ((t * 90 + i * 70) % 190) / 190} />)}
      <g transform={`translate(${sx} ${sy}) scale(${tall ? 0.5 : 0.62})`}><Shadow pose={{...idle(t, 3), ...pose('show'), rx: -200, ry: -372 + Math.sin(t * 5) * 30, rf: 0, mc: 9}} color="#23152F" id="lps" t={t} look={-9} /></g>
      {name > 0 && <Pill x={tall ? W / 2 : 290} y={tall ? 175 : 90} text={de ? 'OHRWURM' : 'EARWORM'} size={tall ? 74 : 60} k={name * (1 - fade(t, 15.6))} />}
      {t > 10.6 && <g opacity={fade(t, 10.6) * (1 - fade(t, 15.6))}><Text x={tall ? W / 2 : 1630} y={tall ? 280 : 100} mid text={de ? 'unfreiwillige Musik im Kopf' : 'involuntary musical imagery'} max={tall ? 940 : 520} size={tall ? 48 : 40} /></g>}
      {snip > 0 && <Pill x={tall ? W / 2 : 320} y={tall ? 180 : 90} text={de ? 'NUR EIN STÜCKCHEN' : 'JUST ONE SHORT BIT'} size={tall ? 58 : 46} k={snip} fill="#33366B" />}
      {snip > 0 && <path d={`M${cx - rx * 0.9},${cy - ry * 0.95} q${lerp(0, rx * 0.9, snip)},${-90} ${lerp(0, rx * 1.8, snip)},0`} stroke="#FFD66B" strokeWidth={14} fill="none" strokeLinecap="round" opacity={kf(t, [[16, 0], [16.4, 1]])} />}
    </Frame>
  );
};
