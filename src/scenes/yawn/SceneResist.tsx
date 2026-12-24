import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf} from '../../anim';
import {Character} from '../../Character';
import {Icon} from '../../icons';
import {Bg, COL, Pill, Source, Text} from '../../ui';
import {fade, hold, idle, pop, yawn, yawnK} from './common';

/** Watching yawns: allowed, then forbidden. The urge meter only shows less and more. */
export const SceneResist: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const go = t >= 5.4 && t < 8.1, stop = t >= 8.1;
  const fight = kf(t, [[8.1, 0], [8.5, 1, 'back'], [16.0, 1], [16.4, 0]]);
  let p = {...idle(t), gx: 0.9, gy: tall ? -0.8 : -0.3, head: 4};
  p = yawn(p, yawnK(t, 6.0, 2.0), 'mouth');
  p = hold(p, fight, t);
  p = yawn(p, yawnK(t, 16.4, 2.4) * 0.6, 'mouth');
  const urge = kf(t, [[0, 0.2], [5.4, 0.25], [7.8, 0.4], [8.6, 0.45], [15.0, 0.95, 'out'], [21, 0.95]]);
  const sx = tall ? 540 : 1430, sy = tall ? 520 : 470, sw = tall ? 640 : 620, sh = tall ? 440 : 520;
  const mx = tall ? 900 : 970, mh = tall ? 420 : 500, my = tall ? 920 : 280, loop = 1 + Math.sin(t * 2.2) * 0.04;
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="navy" W={W} H={H} />
      <rect x={0} y={tall ? 1490 : 975} width={W} height={H} fill="#1F2147" />
      <g transform={`translate(${sx} ${sy}) scale(${pop(t, 0.3)})`}>
        <rect x={-sw / 2 - 22} y={-sh / 2 - 22} width={sw + 44} height={sh + 44} rx={34} fill="#F6EBDD" />
        <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={18} fill="#174752" />
        <Icon name="yawn" s={(tall ? 3.3 : 3.8) * loop} />
      </g>
      <g transform={`translate(${tall ? 430 : 480} ${tall ? 1510 : 1000}) scale(${tall ? 1.02 : 1.05})`}><Character pose={p} id="yr" /></g>
      <g opacity={fade(t, 0.8)}>
        <rect x={mx - 38} y={my} width={76} height={mh} rx={38} fill="#FFF3DC" opacity={0.22} />
        <rect x={mx - 38} y={my + mh * (1 - urge)} width={76} height={mh * urge} rx={38} fill={urge > 0.6 ? COL.coral : COL.yellow} />
        <Text x={mx} y={my - 30} text={de ? 'DRANG' : 'URGE'} max={220} size={46} rows={1} />
      </g>
      {!go && !stop && <Pill x={tall ? 540 : 480} y={tall ? 180 : 130} text={de ? '36 Erwachsene' : '36 adults'} size={tall ? 56 : 50} k={pop(t, 1.2)} fill="#8086CC" />}
      {go && <Pill x={tall ? 540 : 480} y={tall ? 180 : 130} text={de ? 'NUR ZU' : 'GO AHEAD'} size={tall ? 66 : 62} k={pop(t, 5.4)} fill="#2E8A70" />}
      {stop && <Pill x={tall ? 540 : 480} y={tall ? 180 : 130} text={de ? 'HALT ES ZURÜCK' : 'HOLD IT IN'} size={tall ? 66 : 62} k={pop(t, 8.1)} />}
      <Source W={W} H={H} text="Brown et al., 2017" />
    </svg></AbsoluteFill>
  );
};
