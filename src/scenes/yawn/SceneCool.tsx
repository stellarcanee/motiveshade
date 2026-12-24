import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {kf, lerp} from '../../anim';
import {Character, mix} from '../../Character';
import {Icon} from '../../icons';
import {Bg, COL, Pill, Source, Text} from '../../ui';
import {fade, idle, pop, yawn, yawnK} from './common';

/** A warm head, a yawn, a cooler head. Then the cold pack and the warm pack. */
export const SceneCool: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), {lang} = useScene(), t = useT(), tall = H > W, de = lang === 'de';
  const test = fade(t, 9.4, 0.5), cold = t < 17.4, doubt = fade(t, 20.2, 0.5);
  const pack = test * (1 - doubt);
  let p = yawn(idle(t), Math.max(yawnK(t, 0.9, 3), yawnK(t, 4.8, 3.6)), 'none');
  p = {...p, gx: pack * 0.9, gy: -pack * 0.3};
  p = mix(p, {...p, rx: 128, ry: -580, rb: 1, rf: 1, rh: 'grip'}, pack);
  p = yawn(p, yawnK(t, 17.8, 2.4), 'none');
  p = mix(p, {...p, lx: -196, ly: -330, rx: 196, ry: -330, lb: 1, rb: -1, brow: 1, mc: -2, head: 6, gx: 0}, doubt);
  const heat = kf(t, [[0, 1], [4.6, 1], [9.0, 0.15]]);
  const mx = tall ? 480 : 620, my = tall ? 1500 : 1020, S = tall ? 1.1 : 1.1;
  const col = `rgb(${Math.round(lerp(111, 228, heat))},${Math.round(lerp(187, 87, heat))},${Math.round(lerp(211, 46, heat))})`;
  const th = tall ? [940, 760] : [1100, 380], air = kf(t, [[4.6, 0], [5.0, 1], [8.6, 1], [9.0, 0]]);
  const hx = mx, hy = my - 520 * S;
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Bg k="sand" W={W} H={H} />
      <g transform={`translate(${mx} ${my}) scale(${S})`}>
        <Character pose={p} id="yc" prop={pack > 0.5 ? <g transform={`translate(${p.rx - 68} ${p.ry - 8}) rotate(-8)`}>
          <rect x={-62} y={-30} width={124} height={60} rx={22} fill={cold ? '#6FBBD3' : COL.coral} />
          {cold ? <path d="M-30,0 H30 M-15,-18 L15,18 M15,-18 L-15,18" stroke="#FFF3DC" strokeWidth={6} strokeLinecap="round" /> : <path d="M-30,10 q10,-20 0,-30 M0,14 q10,-20 0,-30 M30,10 q10,-20 0,-30" stroke="#FFF3DC" strokeWidth={6} strokeLinecap="round" fill="none" />}
        </g> : null} />
      </g>
      {test < 1 && <g opacity={1 - test}>
        <g transform={`translate(${hx} ${hy - (tall ? 270 : 235)}) scale(${pop(t, 0.4) * (tall ? 1.6 : 1.2)})`}>
          <circle r={78} fill={col} opacity={0.35} /><Icon name="brain" />
        </g>
        {air > 0 && [0, 1, 2].map((i) => { const u = (t * 0.8 + i / 3) % 1; return <g key={i} opacity={air * Math.sin(u * Math.PI)}>
          <path d={`M${hx + 360 - u * 260},${hy + 30 + i * 46} q-40,-22 -80,0 t-80,0`} stroke="#2F7C83" strokeWidth={14} strokeLinecap="round" fill="none" /></g>; })}
        {air > 0 && [-1, 1].map((s) => <path key={s} d={`M${hx + s * 175},${hy + 90} Q${hx + s * 215},${hy - 60} ${hx + s * 110},${hy - 170}`} stroke={COL.coral} strokeWidth={14} strokeLinecap="round" strokeDasharray="30 30" strokeDashoffset={-t * 90} fill="none" opacity={air} />)}
        <g transform={`translate(${th[0]} ${th[1]}) scale(${pop(t, 0.6)})`}>
          <rect x={-34} y={-190} width={68} height={350} rx={34} fill="#FFF9EC" /><circle cy={180} r={64} fill="#FFF9EC" />
          <circle cy={180} r={44} fill={col} /><rect x={-16} y={180 - lerp(150, 320, heat)} width={32} height={lerp(150, 320, heat)} rx={16} fill={col} />
          {[-140, -80, -20, 40].map((y) => <path key={y} d={`M44,${y} h30`} stroke="#8A5238" strokeWidth={8} strokeLinecap="round" />)}
        </g>
      </g>}
      {pack > 0 && <g opacity={pack}>
        <g transform={`translate(${tall ? 800 : 1420} ${tall ? 520 : 450})`}>
          <rect x={-200} y={-180} width={400} height={360} rx={30} fill="#23152F" /><rect x={-176} y={-156} width={352} height={312} rx={16} fill="#174752" />
          <Icon name="yawn" s={2.2 + Math.sin(t * 2.2) * 0.08} />
        </g>
        {cold ? <Pill x={tall ? 540 : 620} y={tall ? 200 : 140} text={de ? 'KÜHLPACK' : 'COLD PACK'} size={tall ? 62 : 56} fill="#2F7C83" k={pop(t, 10)} />
          : <Pill x={tall ? 540 : 620} y={tall ? 200 : 140} text={de ? 'WÄRMEPACK' : 'WARM PACK'} size={tall ? 62 : 56} k={pop(t, 17.4)} />}
        {t > 15 && <Text x={tall ? 800 : 1420} y={tall ? 770 : 760} text={cold ? (de ? 'kaum Gähnen' : 'hardly any yawns') : (de ? 'es wird gegähnt' : 'yawns again')} max={tall ? 420 : 600} size={tall ? 46 : 54} rows={2} fill="#2A1B3D" o={fade(t, cold ? 15.2 : 17.8)} />}
      </g>}
      {doubt > 0 && <g opacity={doubt}>
        <text x={tall ? 850 : 1180} y={tall ? 620 : 470} textAnchor="middle" fontFamily="PoppinsB" fontSize={300} fill={COL.coral}>?</text>
        <Text x={tall ? 540 : 1400} y={tall ? 230 : 660} text={de ? 'noch umstritten' : 'still debated'} max={700} size={tall ? 80 : 70} rows={1} fill="#2A1B3D" />
      </g>}
      <Source W={W} H={H} text="Gallup & Gallup, 2007" fill="#2A1B3D" />
    </svg></AbsoluteFill>
  );
};
