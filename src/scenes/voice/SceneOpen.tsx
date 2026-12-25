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
/** Record, play, flinch. Only the shadow greets the voice like an old friend. */
export const SceneOpen: React.FC = () => {
  const {width, height} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = height > width, de = lang === 'de';
  const rec = span(t, 0.6, 3.8), play = span(t, 4.8, 17.5);
  const talk = {...idle(t), ...pose('talk'), mo: 8 + Math.abs(Math.sin(t * 11)) * 20};
  const hold: Pose = {...idle(t), rx: 150, ry: -330, rb: 1, rf: 1, rh: 'grip', gx: 0.7, gy: 0.2, mc: 7};
  let p = mix(hold, talk, span(t, 0.5, 3.8));
  const wince = kf(t, [[6.9, 0], [7.2, 1, 'back'], [10.6, 1], [11.2, 0]]);
  p = mix(p, {...p, ...pose('wince'), rx: 190, ry: -400, rf: 1, rh: 'grip', lift: 0}, wince);
  const look = fade(t, 11.4);
  p = {...p, gx: p.gx * (1 - look) + look, gy: p.gy * (1 - look), brow: p.brow + look * 0.6, head: p.head + look * 4};
  const hi = fade(t, 11.3);
  let sp: Pose = {...idle(t, 2), mc: 5};
  sp = mix(sp, {...sp, ...pose('wave'), rx: 168 + Math.sin(t * 13) * 26, ry: -470 + Math.sin(t * 13) * 14, lean: -5, head: -7}, hi);
  sp = {...sp, lift: span(t, 14.6, 17) * Math.abs(Math.sin(t * 7)) * 30};
  const hx = MX + p.rx, hy = GY + p.ry - p.lift;
  return (
    <Stage cx={kf(t, [[0, 1020], [11, 1060]])} w={kf(t, [[0, 1500], [11, 1620]])} tallCx={kf(t, [[0, 900], [11, 990]])}
      behind={<g transform={`translate(${SX} ${SY})`}><Shadow pose={sp} color={DARK} id="vo" t={t} eyes={fade(t, 11)} look={-9} /></g>}>
      <Shade x={MX} />
      <g transform={`translate(${MX} ${GY})`}><Character pose={p} id="vom" /></g>
      <Phone x={hx + 30} y={hy - 30} rec={rec} play={play} t={t} r={wince * 14} />
      <Waves x={hx + 45} y={hy - 60} t={t} k={play} dir={-35} />
      {wince > 0 && <g transform={`translate(${tall ? 910 : 1590} ${tall ? 130 : 420}) scale(${pop(t, 7.2)})`} opacity={wince}>
        <Text x={0} y={0} text={de ? 'BIN ICH DAS?!' : 'IS THAT ME?!'} max={tall ? 820 : 380} size={tall ? 104 : 96} rows={tall ? 1 : 2} fill="#FFD66B" /></g>}
      {t > 14.6 && <g transform={`translate(${tall ? 1190 : 1590} ${tall ? 130 : 420}) scale(${pop(t, 14.6)})`}>
        <Text x={0} y={0} text={de ? 'Hallo, Moti!' : 'Hi, Moti!'} max={tall ? 520 : 380} size={tall ? 80 : 72} rows={1} /></g>}
    </Stage>
  );
};
