import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {blinks, kf} from '../../anim';
import {Feather} from '../../Character';

// Inside the shadow: your brain sends a move, predicts the touch, and turns it down.
const B = {move: 0.7, predict: 3.7, touch: 5.6, dial: 7.5};
const CREAM = '#FFF3DC', CORAL = '#F0623A', YEL = '#FFD66B';

export const Scene02: React.FC = () => {
  const {width: W, height: H} = useVideoConfig();
  const t = useT();
  const tall = H > W;
  const A = tall ? {x: 540, y: 520, r: 325} : {x: 450, y: 510, r: 350};
  const C = tall ? {x: 540, y: 1410, r: 232} : {x: 1540, y: 510, r: 285};
  const inA = kf(t, [[0, 0.75], [0.5, 1, 'back']]), inC = kf(t, [[0.3, 0], [0.8, 1, 'back']]);
  const pred = kf(t, [[B.predict, 0], [B.predict + 0.4, 1, 'back']]);
  const touch = kf(t, [[B.touch, 0], [B.touch + 0.7, 1]]);
  const dial = kf(t, [[B.dial, 0], [B.dial + 1.1, 1]]);
  const move = kf(t, [[B.move, 0], [B.move + 0.7, 1]]);
  // gap between the circles, drawn along x and turned for vertical video
  const g0 = tall ? A.y + A.r + 14 : A.x + A.r + 16, g1 = tall ? C.y - C.r - 14 : C.x - C.r - 16, len = g1 - g0;
  const frame = tall ? `translate(${A.x} ${g0}) rotate(90)` : `translate(${g0} ${A.y})`;
  const off = tall ? 95 : 78, mid = len * 0.4;
  const pt = (x: number, y: number) => (tall ? [A.x - y, g0 + x] : [g0 + x, A.y + y]);
  const wave = (from: number, to: number, amp: number) => {
    let d = '';
    for (let x = from; x <= to; x += 4) d += `${d ? 'L' : 'M'}${x},${off + Math.sin(x * 0.075 + t * 11) * amp * Math.min(1, (x - from) / 24, (to - x) / 24 + 0.05)} `;
    return d;
  };
  const shown = mid + (1 - touch) * mid;
  const [dx, dy] = pt(mid, off);
  const s = Math.sin(t * 9) * kf(t, [[1.2, 0], [1.6, 1]]);
  const breathe = 1 + Math.sin(t * 2.2) * 0.008;
  const cb = {x: A.x + 82, y: A.y - 28};
  const q = tall ? {x: A.x - 175, y: A.y + 250} : {x: A.x + 330, y: A.y - 10};
  const curve = tall ? `M${cb.x},${cb.y} C${cb.x + 150},${cb.y + 160} ${dx + 60},${dy - 190} ${dx},${dy - 50}` : `M${cb.x},${cb.y} C${q.x - 80},${q.y - 60} ${dx - 40},${dy - 190} ${dx},${dy - 54}`;
  const {lang} = useScene(), W3 = lang === 'de' ? ['BEWEGUNG', 'BERÜHRUNG', 'KLEINHIRN'] : ['MOVE', 'TOUCH', 'CEREBELLUM'];
  const LX = tall ? 26 : 0;
  const tag = (x: number, y: number, k: number, txt: string, fill: string, anchor: 'middle' | 'start' | 'end' = 'middle') => (
    <text x={x} y={y} opacity={k} fill={fill} fontSize={txt.length > 7 ? (tall ? 42 : 33) : tall ? 46 : 40} letterSpacing={2} textAnchor={anchor} fontFamily="PoppinsB" fontWeight={700}>{txt}</text>);
  const mP = pt(len / 2, -off), tP = pt(tall ? mid : len * 0.74, off);
  return (
    <AbsoluteFill style={{background: '#143C49'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="bg2"><stop offset="0" stopColor="#2B7079" /><stop offset="1" stopColor="#143C49" /></radialGradient>
          <radialGradient id="gl2"><stop offset="0" stopColor={YEL} stopOpacity={0.55} /><stop offset="1" stopColor={YEL} stopOpacity={0} /></radialGradient>
          <clipPath id="ca"><circle r={A.r} /></clipPath><clipPath id="cc"><circle r={C.r} /></clipPath>
        </defs>
        <ellipse cx={W / 2} cy={H / 2} rx={W * 0.75} ry={H * 0.75} fill="url(#bg2)" />

        <g transform={`translate(${A.x} ${A.y}) scale(${inA * breathe})`}>
          <circle r={A.r} fill="#5CB0A6" /><circle r={A.r - 22} fill="#6DBDB0" />
          <g clipPath="url(#ca)"><g transform="translate(0 30)">
            <g fill="#174752">
              <path d="M-60,330 L-66,218 Q-150,232 -164,176 Q-148,154 -172,136 Q-158,116 -180,102 Q-172,84 -178,68 L-222,54 Q-236,34 -202,-18 Q-186,-52 -196,-90 Q-196,-236 0,-250 Q212,-250 224,-40 Q226,90 152,152 Q122,192 132,330 Z" />
              <path d="M-40,-236 Q-46,-306 12,-326 Q66,-336 70,-298 Q66,-272 38,-282 Q22,-286 34,-236 Z" />
              <path d="M-300,430 Q-250,316 -64,290 H134 Q300,316 340,430 Z" />
            </g>
            <ellipse cx={-122} cy={-8} rx={19} ry={25 * (1 - blinks(t, [2.4, 6.6, 9.8]))} fill="#C9F0D6" /><circle cx={-129} cy={-6} r={9 * (1 - blinks(t, [2.4, 6.6, 9.8]))} fill="#174752" />
            <circle cx={0} cy={-110} r={215} fill="url(#gl2)" />
            <path d="M48,-60 Q56,60 60,330" stroke="#FFF3DC" strokeWidth={24} fill="none" strokeLinecap="round" opacity={0.85} />
            {[0, 1, 2].map((i) => { const u = ((t - B.move) * 0.9 + i / 3) % 1; return move > 0 && <circle key={i} cx={48 + u * 12} cy={-60 + u * 380} r={9} fill={CORAL} opacity={move} />; })}
            <g transform="translate(-8 -98)">
              <path d="M-130,12 Q-162,-58 -102,-90 Q-72,-130 -10,-116 Q50,-136 96,-96 Q146,-70 136,-10 Q130,30 80,34 L-70,42 Q-116,46 -130,12 Z" fill={YEL} />
              <path d="M-104,-30 q26,-26 46,2 q18,22 42,-2 M-70,-84 q8,30 40,22 M-6,-88 q-4,34 34,32 q34,-4 28,-34 M50,-26 q18,-26 44,-6 M-92,18 q24,-22 48,0 M-14,14 q22,-26 50,-2 M70,14 q14,-14 34,-6" stroke="#D98F1F" strokeWidth={9} strokeLinecap="round" fill="none" />
              <g transform={`translate(90 58) scale(${1 + pred * 0.12 + pred * Math.sin(t * 7) * 0.05})`}>
                <ellipse rx={56} ry={36} fill={pred > 0.05 ? CORAL : '#D98F1F'} />
                <path d="M-44,-12 Q0,-26 44,-12 M-50,3 Q0,-8 50,3 M-42,17 Q0,10 42,17" stroke={pred > 0.05 ? '#A93A1A' : '#B07214'} strokeWidth={6} strokeLinecap="round" fill="none" />
              </g>
            </g>
          </g></g>
        </g>

        <g transform={`translate(${C.x} ${C.y}) scale(${inC})`}>
          <circle r={C.r} fill="#F4B63F" />
          <g clipPath="url(#cc)">
            {[-210, -130, -50, 30, 110, 190].flatMap((y, r) => [-260, -180, -100, -20, 60, 140, 220].map((x) => <path key={`${x},${y}`} d={`M${x + (r % 2) * 40},${y} l16,20 l16,-20`} stroke="#E5A02C" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />))}
            <path d="M120,-300 Q90,0 130,300 H320 V-300 Z" fill="#E5A02C" opacity={0.6} />
            {touch > 0 && [0, 1].map((i) => { const u = (t * 1.3 + i / 2) % 1; return <circle key={i} cx={-70} cy={-10} r={30 + u * 90} fill="none" stroke={CREAM} strokeWidth={8} opacity={(1 - u) * touch * 0.8} />; })}
            <g transform={`translate(${112 + s * 30} ${46 + Math.cos(t * 9) * 10}) rotate(${196 + s * 8}) scale(1.35)`}>
              <Feather />
              <path d="M-14,0 L-300,-60" stroke="#D98F1F" strokeWidth={70} strokeLinecap="round" />
              <rect x={-52} y={-44} width={30} height={78} rx={12} fill="#B97812" />
              <ellipse cx={-6} cy={0} rx={34} ry={30} fill="#D98E63" /><path d="M-2,20 Q20,34 36,14 M14,-6 H34 M10,-20 H30" stroke="#D98E63" strokeWidth={18} strokeLinecap="round" fill="none" />
              <path d="M28,-13 q-12,4 -20,0 M30,3 q-12,4 -20,0" stroke="#B96D4A" strokeWidth={4} strokeLinecap="round" fill="none" />
            </g>
          </g>
          <circle r={C.r} fill="none" stroke="#FFF3DC" strokeWidth={14} />
        </g>

        <g transform={frame} fill="none" strokeLinecap="round">
          <path d={`M0,${-off} H${len * move}`} stroke={CREAM} strokeWidth={9} opacity={move ? 0.35 : 0} />
          {move > 0.5 && [0, 1, 2, 3].map((i) => { const u = (t * 0.95 + i / 4) % 1; return <circle key={i} cx={u * len} cy={-off} r={13} fill={CREAM} opacity={Math.min(1, u * 8, (1 - u) * 8)} />; })}
          {move >= 1 && <path d={`M${len - 22},${-off - 24} L${len + 4},${-off} L${len - 22},${-off + 24}`} stroke={CREAM} strokeWidth={11} strokeLinejoin="round" />}
          {touch > 0 && <path d={wave(shown, len, 32)} stroke={CREAM} strokeWidth={10} />}
          {touch >= 1 && <path d={wave(4, mid, 32 * (1 - dial) + 3.5)} stroke={CREAM} strokeWidth={10 - dial * 4} opacity={kf(t, [[B.touch + 0.7, 0], [B.touch + 1, 1]]) * (1 - dial * 0.35)} />}
        </g>
        {pred > 0 && <>
          <path d={curve} stroke={CORAL} strokeWidth={9} strokeLinecap="round" strokeDasharray="2 22" strokeDashoffset={-t * 60} fill="none" opacity={pred} />
          <g transform={`translate(${dx} ${dy}) scale(${pred * (1 + dial * (1 - dial) * 0.6)})`}>
            <circle r={54} fill={CORAL} /><circle r={40} fill="#FFF3DC" />
            <g transform={`rotate(${120 - dial * 240})`}><path d="M0,4 V-26" stroke="#23152F" strokeWidth={11} strokeLinecap="round" /></g>
            <circle r={8} fill="#23152F" />
          </g>
        </>}
        {tag(tall ? mP[0] + LX : mP[0], tall ? mP[1] + 14 : mP[1] - 40, move, W3[0], CREAM, tall ? 'start' : 'middle')}
        {tag(tall ? tP[0] - 78 : tP[0], tall ? tP[1] + 16 : tP[1] + 84, touch, W3[1], CREAM, tall ? 'end' : 'middle')}
        <g transform={`translate(${A.x} ${A.y - A.r + (tall ? -66 : A.r * 2 + 72)}) scale(${pred})`}>
          <rect x={-205} y={-42} width={410} height={82} rx={41} fill={CORAL} />
          <text y={16} fill="#FFF3DC" fontSize={44} letterSpacing={2} textAnchor="middle" fontFamily="PoppinsB" fontWeight={700}>{W3[2]}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
