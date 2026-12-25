import React from 'react';
import {useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character, mix, Pose} from '../../Character';
import {pose} from '../../poses';
import {Icon} from '../../icons';
import {Text} from '../../ui';
import {fade, idle, pop, Shadow} from '../yawn/common';
import {DARK, GY, Shade, span, Stage, SY} from './common';

const MX = 790, SX = 1210;
/** Hum, close both ears, hear it jump into the head. The shadow joins in late. */
export const SceneEars: React.FC = () => {
  const {width, height} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = height > width, de = lang === 'de';
  const shut = kf(t, [[5.8, 0], [6.3, 1, 'back'], [16.2, 1], [16.7, 0]]);
  const humming: Pose = {...idle(t), ...pose('hum'), head: 4 + Math.sin(t * 3) * 3};
  let p = mix(humming, {...humming, ...pose('plug'), lid: 0.05, brow: 1.2, mw: 15, mc: 5}, shut);
  p = {...p, sy: p.sy + shut * Math.sin(t * 34) * 0.004};
  const s2 = kf(t, [[19.6, 0], [20.1, 1, 'back']]);
  const sp = mix(idle(t, 2), {...idle(t, 2), ...pose('plug'), head: Math.sin(t * 3) * 5}, s2);
  const big = shut, head = GY - 515;
  return (
    <Stage cx={1010} w={1560} tallCx={990} tallW={1000}
      behind={<g transform={`translate(${SX} ${SY})`}><Shadow pose={sp} color={DARK} id="ve" t={t} eyes={fade(t, 19.4)} /></g>}>
      <Shade x={MX} />
      {big > 0 && [0, 1, 2].map((i) => { const u = (t * 0.9 + i / 3) % 1; return <circle key={i} cx={MX} cy={head} r={130 + u * 130} fill="none" stroke="#FFD66B" strokeWidth={13} opacity={big * (1 - u)} />; })}
      <g transform={`translate(${MX} ${GY})`}><Character pose={p} id="vem" /></g>
      {[0, 1, 2, 3].map((i) => { const u = (t * 0.45 + i / 4) % 1, q = i % 2 ? 1 : -1;
        return <g key={i} opacity={(1 - u) * span(t, 0.8, 23)}><Icon name="music" x={MX + q * (150 + u * (130 - big * 60))} y={head + 40 - u * 190} s={(0.42 + big * 0.3)} /></g>; })}
      {shut > 0.02 && <g transform={`translate(${tall ? 990 : 1540} ${tall ? 90 : 420}) scale(${pop(t, 10.6) * (1 + Math.sin(t * 30) * 0.015)})`} opacity={shut}>
        <Text x={0} y={0} text="MMMMM!" max={tall ? 900 : 440} size={tall ? 150 : 120} rows={1} fill="#FFD66B" /></g>}
      {t < 5.8 && <g opacity={1 - fade(t, 5.4)}><Text x={tall ? 990 : 1540} y={tall ? 90 : 420} text={de ? 'SUMM!' : 'HUM!'} max={440} size={tall ? 120 : 110} rows={1} o={fade(t, 0.4)} /></g>}
      {t > 16.6 && t < 19.4 && <Text x={tall ? 990 : 1540} y={tall ? 90 : 420} text="mm" max={300} size={56} rows={1} o={fade(t, 16.7)} />}
    </Stage>
  );
};
