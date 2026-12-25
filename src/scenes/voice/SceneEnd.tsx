import React from 'react';
import {useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character, mix, Pose} from '../../Character';
import {pose} from '../../poses';
import {Text} from '../../ui';
import {fade, idle, pop, Shadow} from '../yawn/common';
import {DARK, GY, Phone, Shade, span, Stage, SY, Waves} from './common';

const MX = 800, SX = 1215;
/** Payoff: the same voice again. This time Moti waves back, together with the shadow. */
export const SceneEnd: React.FC = () => {
  const {width, height} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = height > width, de = lang === 'de';
  const rec = span(t, 0.5, 3.0), play = fade(t, 3.6);
  const hold: Pose = {...idle(t), rx: 150, ry: -330, rb: 1, rf: 1, rh: 'grip', gx: 0.7, gy: 0.2};
  let p = mix(hold, {...idle(t), ...pose('talk'), mo: 8 + Math.abs(Math.sin(t * 11)) * 20}, span(t, 0.4, 3.0));
  p = mix(p, {...p, brow: 0.9, head: 7, gx: 0.9, lid: 0}, span(t, 4.0, 11.2));
  const hi = fade(t, 11.3);
  p = mix(p, {...p, lx: -168 + Math.sin(t * 13) * 24, ly: -468, lb: -1, mw: 34, mc: 12, brow: 0.9, head: -5, gx: 0.2, gy: 0}, hi);
  const sw = fade(t, 7.4);
  let sp: Pose = {...idle(t, 2), mc: 5};
  sp = mix(sp, {...sp, ...pose('wave'), rx: 168 + Math.sin(t * 13) * 26, ry: -470, lean: -6, head: -7}, sw);
  const hx = MX + p.rx, hy = GY + p.ry;
  return (
    <Stage cx={1040} w={kf(t, [[0, 1500], [14, 1640]])} tallCx={kf(t, [[6.8, 900], [8, 990]])}
      behind={<g transform={`translate(${SX} ${SY})`}><Shadow pose={sp} color={DARK} id="vz" t={t} look={-9} /></g>}>
      <Shade x={MX} />
      <g transform={`translate(${MX} ${GY})`}><Character pose={p} id="vzm" /></g>
      <Phone x={hx + 30} y={hy - 30} rec={rec} play={play} t={t} />
      <Waves x={hx + 45} y={hy - 60} t={t} k={play} dir={-35} />
      {t > 14.6 && <g transform={`translate(${tall ? 990 : 1590} ${tall ? 90 : 420}) scale(${pop(t, 14.6)})`}>
        <Text x={0} y={0} text={de ? 'Hallo, ich.' : 'Hello, me.'} max={tall ? 900 : 380} size={tall ? 120 : 96} rows={tall ? 1 : 2} fill="#FFD66B" /></g>}
    </Stage>
  );
};
