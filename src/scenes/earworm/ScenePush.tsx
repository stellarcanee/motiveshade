import React from 'react';
import {kf, lerp} from '../../anim';
import {Character, mix, Pose} from '../../Character';
import {pose} from '../../poses';
import {Pill, Text} from '../../ui';
import {fade, idle, pop, Shadow} from '../yawn/common';
import {Frame, Note, useStage, Worm} from './common';

/** The harder Moti pushes the song away, the bigger it gets. When he lets it be, it shrinks. */
export const ScenePush: React.FC = () => {
  const {W, H, t, tall, de} = useStage();
  // lines at 0.3 push, 5.4 check, 11.0 study, 17.4 let be
  const size = kf(t, [[0, 0.7], [1, 0.9], [4.8, 1.5], [6.4, 1.2], [7.6, 1.75], [17.8, 1.8], [20.5, 0.55]]);
  const letGo = fade(t, 17.6, 0.8);
  const gy = tall ? 1500 : 990, mx = tall ? 250 : 560, ms = tall ? 0.95 : 1;
  const shove = Math.sin(t * 8) * 22;
  const push: Pose = {...idle(t), ...pose('wince'), lx: 120 + shove, ly: -360, rx: 200 + shove, ry: -330, rf: 1, rh: 'relax', lean: 12};
  const calm: Pose = {...idle(t), ...pose('hum')};
  const p = mix(push, calm, letGo);
  const wx = lerp((tall ? 700 : 1100) + (size - 1) * 90, tall ? 760 : 1080, letGo), wy = gy - letGo * Math.abs(Math.sin(t * 3)) * 40;
  return (
    <Frame k="plum">
      <rect x={0} y={gy} width={W} height={H - gy} fill="#23152F" opacity={0.35} />
      <g transform={`translate(${mx} ${gy}) scale(${ms})`}><Character pose={p} id="pu" /></g>
      <g transform={`translate(${tall ? 930 : 1660} ${gy}) scale(${tall ? 0.55 : 0.75})`}><Shadow pose={mix({...push, lx: -200, rx: -120, lean: -12}, calm, letGo)} color="#23152F" id="pus" t={t} look={-9} /></g>
      <Worm x={wx} y={wy} s={size * (tall ? 1.05 : 1.2)} t={t} flip />
      {[0, 1, 2, 3].map((i) => <Note key={i} x={wx - 240 * size + i * 150 * size} y={wy - 290 * size - Math.sin(t * 4 + i) * 30} s={60 + size * 30} o={1 - letGo * 0.6} />)}
      <g opacity={1 - fade(t, 10.8)}><Pill x={W / 2} y={tall ? 220 : 110} text={t < 5.4 ? (de ? 'GEH WEG!' : 'GO AWAY!') : (de ? 'IST ES SCHON WEG?' : 'IS IT GONE YET?')} size={tall ? 66 : 58} k={t < 5.4 ? pop(t, 0.8) : pop(t, 5.6)} /></g>
      {t > 11 && t < 17.4 && <g opacity={fade(t, 11)}>
        <Text x={W / 2} y={tall ? 230 : 120} mid text={de ? 'Wegdrücken half weniger als Gewährenlassen' : 'Pushing it away worked less well than letting it be'} max={tall ? 940 : 1500} size={tall ? 56 : 52} />
      </g>}
      {letGo > 0.5 && <Pill x={W / 2} y={tall ? 220 : 110} text={de ? 'LASS ES LAUFEN' : 'LET IT PLAY'} size={tall ? 68 : 60} k={pop(t, 18.4)} fill="#FFD66B" color="#23152F" />}
    </Frame>
  );
};
