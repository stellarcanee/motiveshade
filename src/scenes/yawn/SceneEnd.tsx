import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character} from '../../Character';
import {Text} from '../../ui';
import {DARK, Defs, Lamp, Room} from '../tickle/Scene01';
import {fade, idle, Shadow, walk, yawn, yawnK} from './common';

const GY = 960, SY = 925;
/** Payoff: the shadow leads, Moti follows. */
export const SceneEnd: React.FC = () => {
  const {width, height} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = height > width, de = lang === 'de';
  const goS = kf(t, [[6.9, 0], [7.3, 1], [13.6, 1], [14.0, 0]]), goM = kf(t, [[9.9, 0], [10.3, 1], [13.8, 1], [14.2, 0]]);
  const sx = kf(t, [[6.9, 1180], [14.0, 1660]]), mx = kf(t, [[9.9, 760], [14.2, 1180]]);
  let sp = yawn({...idle(t, 2), head: kf(t, [[1.0, 0], [1.5, -6], [3.0, -6], [3.4, 0]])}, yawnK(t, 3.5, 2.4), 'up');
  sp = walk(sp, t, goS);
  let p = {...idle(t), gx: fade(t, 0.8) * 0.9};
  p = yawn(p, yawnK(t, 4.9, 2.4), 'mouth');
  p = {...p, brow: p.brow + kf(t, [[7.2, 0], [7.5, 1], [9.8, 1], [10.2, 0.3]])};
  p = walk(p, t, goM);
  const w = tall ? 1000 : kf(t, [[0, 1560], [14, 1680]]), h = (w * height) / width;
  const cx = tall ? kf(t, [[6.9, 975], [14.2, 1400]]) : kf(t, [[6.9, 980], [14.2, 1350]]), cy = tall ? GY - 0.26 * h : 580;
  return (
    <AbsoluteFill style={{background: '#2F7C83'}}>
      <svg width={width} height={height} viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`}>
        <Defs /><Room plain />
        <g clipPath="url(#wall)"><g transform={`translate(${sx} ${SY})`}><Shadow pose={sp} color={DARK} id="ye" t={t} look={t > 7 ? 9 : -8} /></g></g>
        <Lamp />
        <ellipse cx={mx + 12} cy={GY + 2} rx={125} ry={15} fill="#3A2038" opacity={0.55} />
        <g transform={`translate(${mx} ${GY})`}><Character pose={p} id="yem" /></g>
        <Text x={cx} y={tall ? -200 : 188} text={de ? 'Wer kopiert wen?' : 'Who is copying whom?'} max={tall ? 900 : 1100} size={tall ? 96 : 72} rows={tall ? 2 : 1} fill="#FFD66B" o={fade(t, 11.6)} />
      </svg>
    </AbsoluteFill>
  );
};
