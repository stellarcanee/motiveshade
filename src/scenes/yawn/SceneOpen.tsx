import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character, mix} from '../../Character';
import {Icon} from '../../icons';
import {pose} from '../../poses';
import {Text} from '../../ui';
import {DARK, Defs, Lamp, Room} from '../tickle/Scene01';
import {fade, hold, idle, pop, Shadow, yawn, yawnK} from './common';

const MX = 790, GY = 960, SX = 1215, SY = 925;
/** The rule, the confident pose, the shadow that breaks it. */
export const SceneOpen: React.FC = () => {
  const {width, height} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = height > width, de = lang === 'de';
  const proud = kf(t, [[3.1, 0], [3.4, 1, 'back'], [8.6, 1], [9.0, 0]]);
  const watch = fade(t, 8.6);
  const fight = kf(t, [[11.0, 0], [11.4, 1, 'back'], [12.6, 1], [13.0, 0]]);
  let p = mix(idle(t), {...idle(t), ...pose('proud'), lid: 0.4}, proud);
  p = {...p, gx: watch * 0.95, gy: -watch * 0.15, brow: p.brow + watch * 0.6, head: p.head + watch * 4};
  p = yawn(hold(p, fight, t), yawnK(t, 12.8, 2.6), 'mouth');
  const awake = fade(t, 5.8), sk = yawnK(t, 8.5, 3.0);
  const sp = yawn({...idle(t, 2), head: kf(t, [[5.8, 0], [6.3, -7]]), lean: kf(t, [[5.8, 0], [6.4, -5]])}, sk, 'up');
  const w = tall ? kf(t, [[0, 960], [8.4, 990], [12.8, 940]]) : kf(t, [[0, 1600], [8.4, 1620], [12.8, 1460]]);
  const h = (w * height) / width, cx = tall ? 995 : kf(t, [[0, 1060], [12.8, 1010]]), cy = tall ? GY - 0.26 * h : 580;
  const rule = pop(t, 0.5), gone = 1 - fade(t, 8.0), x = tall ? 995 : 1590, y = tall ? -200 : 300;
  return (
    <AbsoluteFill style={{background: '#2F7C83'}}>
      <svg width={width} height={height} viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`}>
        <Defs /><Room plain />
        <g clipPath="url(#wall)"><g transform={`translate(${SX} ${SY})`}><Shadow pose={sp} color={DARK} id="yo" t={t} eyes={awake} /></g></g>
        <path d={`M${MX - 60},${GY} L${SX - 90},876 H${SX + 90} L${MX + 80},${GY} Z`} fill="#3A2038" opacity={0.42} />
        <Lamp />
        <ellipse cx={MX + 12} cy={GY + 2} rx={125} ry={15} fill="#3A2038" opacity={0.55} />
        <g transform={`translate(${MX} ${GY})`}><Character pose={p} id="yom" /></g>
        {gone > 0 && <g transform={`translate(${x} ${y}) scale(${rule})`} opacity={gone}>
          <circle r={132} fill="#FFF3DC" /><Icon name="yawn" s={1.7} />
          <circle r={132} fill="none" stroke="#E4572E" strokeWidth={24} /><path d="M-93,-93 L93,93" stroke="#E4572E" strokeWidth={24} />
          <Text x={0} y={218} text={de ? 'NICHT GÄHNEN' : "DON'T YAWN"} max={tall ? 800 : 440} size={tall ? 78 : 56} rows={1} />
        </g>}
        {t > 14 && <Text x={x} y={tall ? -160 : 330} text={de ? 'ERWISCHT!' : 'GOTCHA!'} max={tall ? 700 : 420} size={tall ? 120 : 92} rows={1} fill="#FFD66B" o={fade(t, 14)} />}
      </svg>
    </AbsoluteFill>
  );
};
