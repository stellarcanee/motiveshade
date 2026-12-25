import React from 'react';
import {kf} from '../../anim';
import {Obj} from '../../objects';
import {Pill} from '../../ui';
import {fade, pop} from '../yawn/common';
import {Frame, Note, useStage} from './common';

/** The silent-gap experiment: the sound stops, the hearing area goes on. */
export const SceneGap: React.FC = () => {
  const {W, H, t, tall, de} = useStage();
  // lines at 0.3 question, 5.6 scanner, 11.4 sound off, 17.0 brain goes on
  const mute = fade(t, 12.4, 0.2), inside = fade(t, 17.2);
  const hx = tall ? W / 2 : 640, hy = tall ? 620 : 460, hs = tall ? 1.15 : 1.05;
  const tx = tall ? 60 : 180, tw = W - 2 * tx, ty = tall ? 1250 : 900;
  const gapA = tw * 0.52, gapB = tw * 0.86;
  const head = fade(t, 5.6);
  return (
    <Frame k="navy">
      <g transform={`translate(${hx} ${hy}) scale(${hs})`} opacity={0.25 + 0.75 * head}>
        <path d="M-210,240 L-200,110 Q-290,0 -250,-140 Q-180,-320 40,-300 Q250,-280 270,-80 L330,50 Q340,80 290,86 L280,190 Q270,230 210,222 L130,214 L120,300 Z" fill="#D98E63" />
        <path d="M-200,-60 Q-230,-250 0,-266 Q220,-262 236,-90 Q240,0 150,10 Q100,70 0,40 Q-60,80 -130,40 Q-210,30 -200,-60 Z" fill="#F0C3CF" />
        <path d="M-150,-100 q50,-60 110,-20 t120,-20 t100,30 M-120,-190 q60,-50 120,-10 t130,0 M-160,-10 q60,30 110,-10" stroke="#B77A8E" strokeWidth={14} fill="none" strokeLinecap="round" />
        <ellipse cx={20} cy={-30} rx={92 + Math.sin(t * 9) * 6} ry={56} fill="#FFD66B" opacity={fade(t, 6.4) * (0.85 + 0.15 * Math.sin(t * 6))} />
        {inside > 0 && [0, 1, 2, 3].map((i) => <Note key={i} x={20 + Math.cos(t * 2.4 + i * 1.57) * 150} y={-30 + Math.sin(t * 2.4 + i * 1.57) * 90} s={70} o={inside} />)}
        <path d="M230,-20 q14,-10 30,-2" stroke="#23152F" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M250,140 q30,8 48,-4" stroke="#23152F" strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(${tall ? 210 : 1420} ${tall ? 1020 : 560})`} opacity={fade(t, 1)}>
        <Obj n="radio" x={0} y={0} size={tall ? 250 : 340} mid />
        {[0, 1, 2].map((i) => <Note key={i} x={-140 - ((t * 130 + i * 90) % 270)} y={-60 - i * 40 + Math.sin(t * 4 + i) * 20} s={70} o={(1 - mute) * head} />)}
        {mute > 0 && <g transform={`scale(${pop(t, 12.4)})`}><Obj n="muted-speaker" x={tall ? 190 : 0} y={tall ? -40 : -260} size={190} mid /></g>}
      </g>
      {t > 1.2 && t < 5.4 && <Obj n="red-question-mark" x={tall ? W / 2 : 1100} y={tall ? 260 : 250} size={220 * pop(t, 1.2)} mid />}
      <g transform={`translate(${tx} ${ty})`}>
        <rect x={0} y={-70} width={tw} height={140} rx={26} fill="#23152F" opacity={0.65} />
        {Array.from({length: 44}, (_, i) => { const x = 20 + (i * (tw - 40)) / 44, gone = x > gapA && x < gapB && mute > 0; const h = 20 + Math.abs(Math.sin(i * 1.9 + t * 7)) * 80; return <rect key={i} x={x} y={-h / 2} width={(tw - 40) / 44 - 7} height={gone ? 8 : h} rx={5} fill={gone ? '#6A70B8' : '#8FD0B4'} />; })}
        {mute > 0 && <g opacity={inside}>{Array.from({length: 12}, (_, i) => { const x = gapA + 16 + (i * (gapB - gapA - 30)) / 12, h = 20 + Math.abs(Math.sin(i * 1.9 + t * 7)) * 80; return <rect key={i} x={x} y={-h / 2} width={14} height={h} rx={6} fill="none" stroke="#FFD66B" strokeWidth={4} />; })}</g>}
      </g>
      <Pill x={tx + (gapA + gapB) / 2} y={ty - (tall ? 130 : 125)} text={de ? 'TON AUS' : 'SOUND OFF'} size={46} k={pop(t, 12.6) * (1 - inside)} />
      {inside > 0 && <Pill x={hx} y={tall ? 210 : 90} text={de ? 'ES SPIELT WEITER' : 'IT KEEPS PLAYING'} size={tall ? 64 : 52} k={pop(t, 18.2)} fill="#FFD66B" color="#23152F" />}
      {t > 5.6 && t < 11 && <Pill x={hx} y={tall ? 210 : 90} text={de ? 'IM SCANNER' : 'IN A SCANNER'} size={tall ? 60 : 48} k={kf(t, [[5.8, 0], [6.2, 1, 'back']])} fill="#33366B" />}
    </Frame>
  );
};
