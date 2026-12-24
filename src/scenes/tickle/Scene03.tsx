import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {blinks, kf, lerp} from '../../anim';
import {Character, Feather, Pose, REST} from '../../Character';
import {laugh} from '../../laugh';

// The lever moves the robot. The robot really does lag behind the lever once the delay is on.
const B = {on: 1.3, flat: 4.1, delay: 6.5, giggle: 8.2};
const MX = 800, GY = 960, LAG = 0.2;
const lever = (t: number) => Math.sin((t - B.on) * 7) * kf(t, [[B.on, 0], [B.on + 0.4, 1], [B.delay - 0.6, 1], [B.delay - 0.35, 0], [B.delay + 0.7, 0], [B.delay + 1.1, 1]]);

const Robot: React.FC<{x: number; y: number}> = ({x, y}) => {
  const ex = x - 235, ey = y - 215;
  return (<>
    <g transform={`translate(${x} ${y})`}><Feather /></g>
    <path d={`M${ex - 330},${ey + 210} L${ex},${ey}`} stroke="#D9DEE8" strokeWidth={58} strokeLinecap="round" /><path d={`M${ex - 330},${ey + 222} L${ex},${ey + 12}`} stroke="#AEB6C8" strokeWidth={24} strokeLinecap="round" />
    <path d={`M${ex},${ey} L${x - 62},${y - 26}`} stroke="#D9DEE8" strokeWidth={44} strokeLinecap="round" />
    <circle cx={ex} cy={ey} r={44} fill="#E4572E" /><circle cx={ex} cy={ey} r={18} fill="#FFF3DC" />
    <circle cx={x - 58} cy={y - 18} r={29} fill="#33366B" />
    <path d={`M${x - 58},${y - 20} L${x - 12},${y - 22} M${x - 58},${y - 2} L${x - 12},${y + 8}`} stroke="#33366B" strokeWidth={17} strokeLinecap="round" />
  </>);
};

export const Scene03: React.FC = () => {
  const {width, height} = useVideoConfig();
  const t = useT();
  const tall = height > width;
  const m = lever(t), r = lever(t < B.delay ? t : t - LAG);
  const L = kf(t, [[B.giggle, 0], [B.giggle + 0.3, 0.72, 'back']]);
  const ang = m * 22, a = (ang * Math.PI) / 180, bx = 214 + Math.sin(a) * 92, by = -236 - Math.cos(a) * 92;
  const base: Pose = {
    ...REST, sy: 1 + Math.sin(t * 2.6) * 0.006, rf: 1, rh: 'grip', rb: -1,
    rx: lerp(REST.rx, bx - 26, kf(t, [[0.5, 0], [1.1, 1]])), ry: lerp(REST.ry, by, kf(t, [[0.5, 0], [1.1, 1]])),
    head: kf(t, [[0, 0], [0.4, 6], [1.8, 6], [2.1, -5], [B.flat, -5], [B.flat + 0.3, 0], [B.delay - 0.1, 0], [B.delay + 0.2, 8], [B.delay + 1.1, 8], [B.delay + 1.4, 0]]) + m * 1.2,
    hair: m * 4,
    gx: kf(t, [[0, 0.8], [1.8, 0.8], [2, -0.8], [B.flat, -0.8], [B.flat + 0.2, 0], [B.delay - 0.1, 0], [B.delay + 0.1, 1], [B.delay + 1.1, 1], [B.delay + 1.3, -0.8]]),
    gy: kf(t, [[0, 0.3], [2, 0.6], [B.flat, 0.6], [B.flat + 0.2, 0], [B.delay - 0.1, 0], [B.delay + 0.1, -0.7], [B.delay + 1.1, -0.7], [B.delay + 1.3, 0.6]]),
    lid: Math.max(blinks(t, [1.7, 5.4, 7.2]), kf(t, [[0, 0.05], [B.flat - 0.4, 0.05], [B.flat, 0.47], [B.delay - 0.1, 0.47], [B.delay + 0.1, 0.03]])),
    brow: kf(t, [[0, 0.8], [B.flat - 0.4, 0.8], [B.flat, -0.4], [B.delay - 0.1, -0.4], [B.delay + 0.1, 1]]),
    mw: kf(t, [[0, 24], [B.flat - 0.4, 24], [B.flat, 19], [B.delay, 19], [B.delay + 0.2, 13]]),
    mc: kf(t, [[0, 7], [B.flat - 0.4, 7], [B.flat, -1.5], [B.delay, -1.5], [B.delay + 0.2, 2]]),
  };
  const pose = laugh(base, t, L, 1, false);
  pose.lift = 0;
  const qx = kf(t, [[0.2, -900], [1.2, -262, 'out']]) + r * 26, qy = -272 + Math.cos((t - (t < B.delay ? 0 : LAG)) * 7) * 6 * Math.min(1, Math.abs(r) + 0.2);
  const w = tall ? kf(t, [[0, 1040], [12.5, 990]]) : kf(t, [[0, 1780], [B.flat, 1680], [B.giggle, 1640], [12.5, 1590]]);
  const h = (w * height) / width, cx = tall ? 800 : kf(t, [[0, 960], [12.5, 985]]), cy = tall ? 960 - 0.24 * h : 545;
  const D = tall ? {x: 480, y: -185, s: 1.12} : {x: 1165, y: 175, s: 0.98};
  const {lang} = useScene();
  const flip = kf(t, [[B.delay, 0], [B.delay + 0.3, 1]]);
  const bar = kf(t, [[B.on + 0.4, 0], [B.on + 0.9, 0.13, 'back'], [B.giggle - 0.2, 0.13], [B.giggle + 0.5, 0.72, 'back']]) + (L > 0 ? Math.sin(t * 13) * 0.015 : 0);
  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`}>
        <defs><radialGradient id="lab" gradientUnits="userSpaceOnUse" cx={860} cy={420} r={1150}><stop offset="0" stopColor="#F6D9AE" /><stop offset="1" stopColor="#DDA873" /></radialGradient></defs>
        <rect x={-1200} y={-1400} width={4400} height={2300} fill="url(#lab)" />
        {Array.from({length: 18}, (_, i) => <path key={i} d={`M${-1200 + i * 250},-1400 V870`} stroke="#D49C68" strokeWidth={4} opacity={0.45} />)}
        {[-700, -350, 0, 350, 700].map((y) => <path key={y} d={`M-1200,${y} H3200`} stroke="#D49C68" strokeWidth={4} opacity={0.45} />)}
        <rect x={-1200} y={852} width={4400} height={26} fill="#33366B" /><rect x={-1200} y={878} width={4400} height={1500} fill="#3F7F86" />
        {[960, 1080, 1250].map((y) => <rect key={y} x={-1200} y={y} width={4400} height={5} fill="#37727A" />)}
        <g transform={`translate(${D.x} ${D.y}) scale(${D.s})`}>
          <rect x={10} y={14} width={570} height={372} rx={26} fill="#B87B4C" opacity={0.6} /><rect width={570} height={372} rx={26} fill="#2A1B3D" /><rect x={18} y={18} width={534} height={336} rx={14} fill="#174752" />
          <g fontFamily="PoppinsB" fontWeight={700}>
            <text x={48} y={76} fontSize={36} fill="#8FD0B4" letterSpacing={3}>{lang === 'de' ? 'VERZÖGERUNG' : 'DELAY'}</text>
            <text x={48} y={190} fontSize={116} fill={flip > 0.5 ? '#FFD66B' : '#FFF3DC'} transform={`translate(0 ${118}) scale(1 ${Math.abs(1 - 2 * flip) * 0.98 + 0.02}) translate(0 -118)`}>{flip > 0.5 ? '200 ms' : '0 ms'}</text>
            <text x={48} y={252} fontSize={36} fill="#8FD0B4" letterSpacing={3}>{lang === 'de' ? 'KITZELN' : 'TICKLE'}</text>
          </g>
          <rect x={48} y={276} width={474} height={46} rx={23} fill="#0F3540" /><rect x={48} y={276} width={Math.max(0, 474 * bar)} height={46} rx={23} fill="#F0623A" />
        </g>
        <ellipse cx={MX + 110} cy={GY + 4} rx={270} ry={18} fill="#1E4650" opacity={0.5} />
        <g transform={`translate(${MX} ${GY})`}>
          <path d="M146,0 L160,-236 H268 L282,0 Z" fill="#E4572E" /><path d="M232,0 L228,-236 H268 L282,0 Z" fill="#B93E1C" /><rect x={142} y={-256} width={144} height={30} rx={10} fill="#33366B" />
          <circle cx={196} cy={-150} r={15} fill="#FFD66B" /><circle cx={196} cy={-100} r={15} fill="#8FD0B4" />
          <path d={`M214,-246 L${bx},${by}`} stroke="#D9DEE8" strokeWidth={17} strokeLinecap="round" /><circle cx={bx} cy={by - 6} r={27} fill="#FFD66B" />
          <Character pose={pose} id="lab-m" />
          <Robot x={qx} y={qy} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
