import React from 'react';
import {kf, lerp} from '../../anim';
import {Obj} from '../../objects';
import {Pill} from '../../ui';
import {fade, pop} from '../yawn/common';
import {Frame, useStage} from '../earworm/common';
import {Doorway, Moti} from './common';

/** The experiment: two walks of equal length, one of them through a doorway. */
export const SceneRooms: React.FC = () => {
  const {W, t, tall, de} = useStage();
  // lines at 0.3 same length, 5.2 question, 10 box, 15 more mistakes
  const x0 = tall ? 130 : 330, x1 = tall ? 930 : 1590, mid = (x0 + x1) / 2, rows = tall ? [700, 1340] : [460, 920], s = tall ? 0.56 : 0.47;
  const m = kf(t, [[0.8, 0], [4.6, 1]]), x = lerp(x0, x1 - (tall ? 60 : 40), m), go = m > 0 && m < 1 ? 1 : 0;
  const ask = pop(t, 5.6), hide = fade(t, 10.4), bad = fade(t, 15.4);
  const table = (tx: number, y: number) => <g><rect x={tx - 75} y={y - 90} width={150} height={20} rx={8} fill="#C98F63" /><rect x={tx - 60} y={y - 72} width={16} height={72} fill="#8C5E48" /><rect x={tx + 44} y={y - 72} width={16} height={72} fill="#8C5E48" /></g>;
  return (
    <Frame k="teal">
      {rows.map((y, r) => <g key={r}>
        <rect x={x0 - 110} y={y} width={x1 - x0 + 220} height={16} rx={8} fill="#23152F" opacity={0.45} />
        {table(x0 - 20, y)}{table(x1 + 20, y)}
        {r === 1 && <Doorway x={mid} y={y} h={tall ? 420 : 370} glow={fade(t, 15.2)} />}
        <Moti x={x} y={y} s={s} t={t} id={`rm${r}`} name={t > 5.4 ? 'think' : 'proud'} go={go} />
        <g transform={`translate(${x + (tall ? 84 : 74)} ${y - (tall ? 122 : 104)})`}>
          <Obj n="teddy-bear" x={0} y={0} size={96} o={1 - hide} mid />
          {hide > 0 && <g transform={`scale(${pop(t, 10.4)})`}><rect x={-55} y={-55} width={110} height={110} rx={14} fill="#B67C52" stroke="#23152F" strokeWidth={6} /><path d="M-55,-18 H55" stroke="#23152F" strokeWidth={6} /></g>}
        </g>
        {ask > 0 && <g transform={`translate(${x - (tall ? 170 : 160)} ${y - (tall ? 340 : 290)}) scale(${ask})`}><circle r={tall ? 70 : 58} fill="#FFFAF0" /><text y={tall ? 30 : 25} textAnchor="middle" fontFamily="PoppinsB" fontWeight={700} fontSize={tall ? 86 : 72} fill="#F0623A">?</text></g>}
        {bad > 0 && Array.from({length: r ? 3 : 1}, (_, i) => <g key={i} transform={`translate(${mid + (tall ? 130 : 180) + i * 90} ${y - (tall ? 190 : 170)}) scale(${pop(t, 15.6 + i * 0.35)})`}><path d="M-28,-28 L28,28 M28,-28 L-28,28" stroke="#F0623A" strokeWidth={18} strokeLinecap="round" /></g>)}
      </g>)}
      {t < 10.2 && <g opacity={fade(t, 1.6)}>{rows.map((y) => <path key={y} d={`M${x0},${y + 48} H${x1} M${x0},${y + 28} v40 M${x1},${y + 28} v40`} stroke="#FFD66B" strokeWidth={10} strokeLinecap="round" />)}</g>}
      <Pill x={W / 2} y={tall ? 200 : 80} text={de ? 'GLEICH WEIT' : 'SAME DISTANCE'} size={tall ? 62 : 48} k={pop(t, 1.8) * (1 - fade(t, 5))} />
      <Pill x={W / 2} y={tall ? 200 : 80} text={de ? 'WAS TRÄGST DU?' : 'WHAT ARE YOU CARRYING?'} size={tall ? 58 : 48} k={pop(t, 5.6) * (1 - fade(t, 14.8))} fill="#33366B" />
      <Pill x={W / 2} y={tall ? 200 : 80} text={de ? 'MEHR FEHLER MIT TÜR' : 'MORE MISTAKES WITH A DOOR'} size={tall ? 54 : 46} k={pop(t, 16)} />
    </Frame>
  );
};
