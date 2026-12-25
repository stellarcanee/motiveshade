import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf, lerp} from '../../anim';
import {Character} from '../../Character';
import {pose} from '../../poses';
import {Icon, ICONS} from '../../icons';
import {Bg, Source, Text} from '../../ui';
import {fade, idle, pop, Shadow} from '../yawn/common';
import {DARK, Waves} from './common';

const STARS = [3, 2, 5, 3];
/** A blind voice rating. One voice wins; the shadow lifts the cover: it was Moti's own. */
export const SceneLineup: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const cards = tall ? [[290, 560], [790, 560], [290, 1010], [790, 1010]] : [[300, 500], [740, 500], [1180, 500], [1620, 500]];
  const WIN = tall ? 3 : 2, stars = tall ? [3, 2, 3, 5] : STARS;
  const cw = tall ? 420 : 380, ch = tall ? 400 : 520;
  const lift = kf(t, [[19.4, 0], [20.6, 1]]);
  const [wx, wy] = cards[WIN];
  const s = tall ? 0.72 : 0.95, shX = tall ? wx - 440 : wx + 300, shY = tall ? 1470 : 1070;
  const come = kf(t, [[17.6, tall ? -620 : 420], [19.0, 0, 'out']]);
  const grab = kf(t, [[18.8, 0], [19.3, 1], [20.9, 1], [21.4, 0]]); // lets go again, so the face and the stars stay visible
  const bottom = wy + ch * 0.08 + lift * ch * 0.22;
  const gx = (wx + (tall ? -150 : 40) - shX) / s, gy = (bottom - shY) / s;
  const sp = {...idle(t, 2), ...(tall ? {rx: lerp(112, gx, grab), ry: lerp(-190, gy, grab), rh: 'grip' as const, rb: 1, head: 6 * grab} : {lx: lerp(-112, gx, grab), ly: lerp(-190, gy, grab), lh: 'grip' as const, lb: 1, head: -6 * grab})};
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="teal" W={W} H={H} />
      <Text x={W / 2} y={tall ? 230 : 110} text={de ? 'WIE SCHÖN KLINGT DIE STIMME?' : 'HOW NICE IS THIS VOICE?'} max={W * 0.86} size={tall ? 66 : 60} rows={tall ? 2 : 1} o={fade(t, 0.4)} />
      {cards.map(([x, y], i) => {
        const k = pop(t, 0.6 + i * 0.25), win = i === WIN ? fade(t, 13.5) : 0, dim = i !== WIN ? 1 - fade(t, 13.5) * 0.45 : 1;
        const playing = Math.floor((t - 4.6) / 1.1) === i && t > 4.6 && t < 9;
        return <g key={i} transform={`translate(${x} ${y}) scale(${k * (1 + win * 0.06)})`} opacity={dim}>
          <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={36} fill="#FFF3DC" stroke={win > 0 ? '#FFD66B' : '#5CB0A6'} strokeWidth={14} />
          <clipPath id={`lc${i}`}><rect x={-cw / 2 + 20} y={-ch / 2 + 20} width={cw - 40} height={ch * 0.6 - 20} rx={24} /></clipPath>
          <g clipPath={`url(#lc${i})`}>
            <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch * 0.6} fill={i === WIN ? '#8FD0B4' : '#33366B'} />
            {i === WIN && <g transform={`translate(0 ${tall ? 270 : 290}) scale(0.62)`}><Character pose={{...idle(t), ...pose('proud')}} id="lm" /></g>}
            <g transform={`translate(0 ${i === WIN ? lift * ch * 0.62 : 0})`}>
              <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch * 0.6} fill="#33366B" />
              <g transform={`translate(0 ${-ch * 0.2}) scale(${playing ? 1.25 : 1.05})`}>{ICONS.speaker}</g>
              <Text x={0} y={ch * 0.06} text="?" max={100} size={70} rows={1} fill="#FFD66B" />
            </g>
          </g>
          {[0, 1, 2, 3, 4].map((j) => { const on = j < stars[i] && t > 9.2 + i * 0.3 + j * 0.45; return <g key={j} opacity={on ? 1 : 0.18}><Icon name="star" x={(j - 2) * (cw / 5.8)} y={ch * 0.3} s={(cw / 800) * (on ? 1 : 0.9)} /></g>; })}
          {playing && <Waves x={60} y={-ch * 0.2} t={t} k={1} dir={0} size={0.5} />}
        </g>;
      })}
      {t > 19.9 && <g transform={`translate(${tall ? 770 : 800} ${tall ? 1345 : 910}) scale(${pop(t, 19.9)})`}>
        <Text x={0} y={0} text={de ? 'DEINE EIGENE!' : 'YOUR OWN!'} max={tall ? 500 : 600} size={tall ? 84 : 80} rows={1} fill="#FFD66B" /></g>}
      {t > 17.6 && <g transform={`translate(${shX + come} ${shY}) scale(${s})`}><Shadow pose={sp} color={DARK} id="ls" t={t} look={tall ? 9 : -9} /></g>}
      <Source W={W} H={H} text="Hughes & Harrison, Perception 2013" />
    </svg></AbsoluteFill>
  );
};
