import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useT} from '../../ctx';
import {blinks, kf, lerp} from '../../anim';
import {Character, Feather, Pose, REST} from '../../Character';
import {laugh} from '../../laugh';
import {DARK, Defs, Lamp, Room, SH} from './Scene01';

// Payoff: the one who explained it turns out to be the one he cannot predict.
const B = {sly: 1.7, reach: 2.3, touch: 3.5};
const MX = 800, GY = 960;
export const Scene04: React.FC = () => {
  const {width, height} = useVideoConfig();
  const t = useT();
  const tall = height > width;
  const L = kf(t, [[B.touch, 0], [B.touch + 0.25, 1, 'back']]);
  const nod = kf(t, [[0.5, 0], [0.7, 1], [0.9, 0], [1.1, 1], [1.35, 0]]);
  const base: Pose = {
    ...REST, sy: 1 + Math.sin(t * 2.6) * 0.006, headY: nod * 9, hair: nod * 7,
    lx: -197, ly: -266, lh: 'grip', head: kf(t, [[0, 6], [0.4, -3]]),
    gx: kf(t, [[0, 0.9], [0.25, 0.9], [0.4, 0], [B.touch - 0.35, 0], [B.touch - 0.2, 0.9]]), gy: kf(t, [[B.touch - 0.35, 0], [B.touch - 0.2, 0.7]]),
    lid: Math.max(blinks(t, [0.3, 2.2]), kf(t, [[0.3, 0.1], [0.6, 0.34], [B.touch - 0.35, 0.34], [B.touch - 0.2, 0]])),
    brow: kf(t, [[0.3, 0.8], [0.6, 0.3], [B.touch - 0.35, 0.3], [B.touch - 0.2, 1.2]]),
    mw: kf(t, [[0, 14], [0.5, 28], [B.touch - 0.35, 28], [B.touch - 0.2, 12]]), mc: kf(t, [[0, 2], [0.5, 9], [B.touch - 0.35, 9], [B.touch - 0.2, 0]]), blush: 0.35,
  };
  const pose = laugh(base, t, L, -1, false);
  if (L > 0) { pose.rx = lerp(REST.rx, 150, L); pose.ry = lerp(REST.ry, -395 + Math.sin(t * 31) * 18, L); pose.rb = -1; }
  const giggle = L * Math.abs(Math.sin(t * 9)) * 6;
  const sp: Pose = {...REST, sy: 1 + Math.sin(t * 2.6) * 0.006, lean: kf(t, [[B.sly, 2], [B.reach + 0.6, -7]]), head: kf(t, [[B.sly, 0], [B.reach, -6]]), headY: giggle, lx: -40, ly: -290, rx: 104, ry: -206, rh: 'grip'};
  const eyeH = 26 * (1 - blinks(t, [1.2, 4.6])), look = kf(t, [[B.sly - 0.1, 3], [B.sly, -11]]), sly = kf(t, [[B.sly, 0], [B.sly + 0.2, 0.42]]);
  // the stretching shadow arm, in world space so it can pass in front of him
  const k = kf(t, [[B.reach, 0], [B.touch, 1]]), sx = SH.x - 75, sy = SH.y - 345;
  const hx = lerp(sx - 20, MX + 122, k) + L * Math.sin(t * 27) * 13 - L * 14, hy = lerp(sy + 70, GY - 268, k) + L * Math.cos(t * 23) * 12;
  const w = tall ? kf(t, [[0, 990], [7, 940]]) : kf(t, [[0, 1600], [B.touch, 1480], [7, 1420]]);
  const h = (w * height) / width, cx = tall ? 975 : 985, cy = tall ? 960 - 0.26 * h : 596;
  const fl = Math.sin(t * 30) * 9 * L;
  return (
    <AbsoluteFill style={{background: '#2F7C83'}}>
      <svg width={width} height={height} viewBox={`${cx - w / 2 + L * Math.sin(t * 40) * 2.5} ${cy - h / 2 + L * Math.cos(t * 34) * 3} ${w} ${h}`}>
        <Defs /><Room />
        <g clipPath="url(#wall)"><g transform={`translate(${SH.x} ${SH.y})`}>
          <Character pose={sp} shade={DARK} id="s4">
            {[-40, 40].map((x) => <g key={x}><clipPath id={`se${x}`}><rect x={x - 30} y={-526 + 52 * sly} width={70} height={60} /></clipPath>
              <g clipPath={`url(#se${x})`}><ellipse cx={x + 4} cy={-500} rx={20} ry={eyeH} fill="#C9F0D6" /><circle cx={x + 4 + look} cy={-497} r={eyeH > 12 ? 9 : 0} fill={DARK} /></g></g>)}
            {t > B.sly && <path d="M-34,-448 Q0,-418 38,-452" stroke="#C9F0D6" strokeWidth={8} strokeLinecap="round" fill="none" opacity={kf(t, [[B.sly, 0], [B.sly + 0.25, 1]])} />}
          </Character></g></g>
        <path d={`M${MX - 60},${GY} L${SH.x - 90},876 H${SH.x + 90} L${MX + 80},${GY} Z`} fill="#3A2038" opacity={0.42} />
        <Lamp />
        <ellipse cx={MX + 12} cy={GY + 2} rx={125 - pose.lift} ry={15} fill="#3A2038" opacity={0.55} />
        <g transform={`translate(${MX} ${GY})`}>
          <Character pose={pose} id="m4" prop={<g transform="translate(-205 -268)"><Feather /></g>} />
        </g>
        {k > 0 && <g>
          <path d={`M${sx},${sy} C${sx - 60},${sy + 130} ${hx + 120},${hy + 70} ${hx + 16},${hy}`} stroke={DARK} strokeWidth={48} strokeLinecap="round" fill="none" />
          <g transform={`translate(${hx} ${hy})`} stroke={DARK} strokeWidth={15} strokeLinecap="round" fill="none">
            <ellipse cx={0} cy={0} rx={25} ry={22} fill={DARK} stroke="none" />
            <path d={`M-10,-12 L-40,${-20 + fl} M-12,0 L-44,${-2 - fl} M-10,11 L-38,${17 + fl} M4,-14 L-8,-38`} />
          </g></g>}
      </svg>
    </AbsoluteFill>
  );
};
