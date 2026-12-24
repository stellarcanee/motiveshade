import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useScene, useT} from '../../ctx';
import {blinks, kf, lerp} from '../../anim';
import {Character, Feather, mix, Pose, REST} from '../../Character';


// Beat sheet, seconds. Narration will be fitted to these.
const B = {poke: [0.75, 1.15, 1.55], look: 2.1, enter: 3.0, tickle: 3.75, stop: 6.5, grab: 7.15, self: 7.8, split: 9.5, eyes: 10.1, brain: 11.0, title: 12.1};
const MX = 800, GY = 960;
export const SH = {x: 1205, y: 925, k: 1.0};
export const DARK = '#174752';

/** Feather quill position, relative to the character's feet. */
const quill = (t: number) => {
  const tick = kf(t, [[B.tickle - 0.1, 0], [B.tickle, 1], [B.stop, 1], [B.stop + 0.2, 0]]);
  const self = kf(t, [[B.self, 0], [B.self + 0.2, 1], [B.split - 0.1, 1], [B.split, 0]]);
  return {
    x: kf(t, [[B.enter, -900], [B.tickle, -268, 'out'], [B.stop, -268], [B.stop + 0.35, -325], [B.grab, -270], [B.self, -205]]) + tick * Math.sin(t * 27) * 15 + self * Math.sin(t * 15) * 10,
    y: kf(t, [[B.enter, -330], [B.tickle, -272], [B.stop + 0.35, -285], [B.grab, -285], [B.self, -268]]) + tick * Math.cos(t * 21) * 16 + self * Math.cos(t * 13) * 10,
    r: tick * Math.sin(t * 24) * 13 + self * Math.sin(t * 17) * 11,
  };
};

const moti = (t: number): Pose => {
  const L = kf(t, [[B.tickle, 0], [B.tickle + 0.25, 1, 'back'], [B.stop, 1], [B.stop + 0.45, 0]]);
  const w = Math.sin(t * 31), w2 = Math.sin(t * 15.5);
  const poke = Math.max(0, ...B.poke.map((p) => 1 - Math.abs(t - p) / 0.17));
  const q = quill(t);
  const own = kf(t, [[B.stop + 0.4, 0], [B.grab, 1]]);
  const pointing = kf(t, [[0, 1], [B.look + 0.1, 1], [B.look + 0.5, 0]]);
  const breath = Math.sin(t * 2.6);
  const see = kf(t, [[B.brain + 0.25, 0], [B.brain + 0.55, 1, 'back']]);
  const px = kf(t, [[0, -186], [0.35, -190], [0.6, -72]]) + poke * 34;
  const py = kf(t, [[0, -468], [0.35, -478], [0.6, -262]]);
  return {
    ...REST,
    sy: 1 + breath * 0.006 - poke * 0.02 + L * w * 0.035 - kf(t, [[B.stop, 0], [B.stop + 0.3, 0.05], [B.stop + 0.7, 0]]) + see * 0.02,
    sx: 1 - breath * 0.004 + poke * 0.015 - L * w * 0.025,
    lift: L * Math.max(0, w2) * 26,
    lean: poke * 1.6 + L * (7 + w2 * 7) - see * 5 - kf(t, [[B.enter + 0.3, 0], [B.tickle - 0.1, 3], [B.tickle, 0]]),
    head: kf(t, [[0, -7], [0.35, -7], [0.6, -5], [B.look, -4], [B.look + 0.3, 0], [B.enter + 0.25, 0], [B.enter + 0.5, -7], [B.tickle, 0], [B.self, 0], [B.self + 0.3, -5], [8.75, -5], [9.0, 0]]) + L * (6 + Math.sin(t * 15.5 + 1) * 8) + see * 7,
    headY: L * w * 5 + poke * 4,
    hair: L * Math.sin(t * 15.5 - 0.9) * 22 + breath * 1.5 + poke * 7 + see * -8,
    lx: lerp(lerp(REST.lx, px, pointing), lerp(-70, q.x + 8, own), Math.max(own, L * (1 - own))) ,
    ly: lerp(lerp(REST.ly, py, pointing), lerp(-232, q.y, own), Math.max(own, L * (1 - own))),
    la: kf(t, [[0, 1], [0.35, 1], [0.5, 0]]) * Math.sin(t * 34) * 16,
    lb: kf(t, [[0, -1], [0.35, -1], [0.6, 1]]), lh: own > 0.5 ? 'grip' : t > 0.52 && pointing > 0.4 ? 'point' : 'relax',
    
    rx: lerp(REST.rx, 178 + w2 * 26, L) + see * 30, ry: lerp(REST.ry, -385 + w * 34, L) - see * 50,
    flx: REST.flx - L * Math.max(0, w2) * 24, fly: -L * Math.max(0, Math.sin(t * 15.5 + 0.5)) * 34,
    frx: REST.frx + L * Math.max(0, -w2) * 24, fry: -L * Math.max(0, -Math.sin(t * 15.5 + 0.5)) * 34,
    gx: kf(t, [[0, -0.7], [0.35, -0.7], [0.6, -0.2], [B.look, -0.2], [B.look + 0.15, 0], [B.enter + 0.2, 0], [B.enter + 0.35, -1], [B.self, -0.8], [B.self + 0.2, -0.4], [8.75, -0.4], [8.9, 0], [B.brain + 0.15, 0], [B.brain + 0.3, 1]]),
    gy: kf(t, [[0, 0.1], [0.35, 0.1], [0.6, 0.85], [B.look, 0.85], [B.look + 0.15, 0], [B.enter + 0.2, 0], [B.enter + 0.4, 0.2], [B.grab, 0.4], [B.self, 0.8], [8.75, 0.8], [8.9, 0], [B.brain + 0.15, 0], [B.brain + 0.3, -0.35]]),
    lid: Math.max(blinks(t, [2.75, 7.35, 9.3, 10.4, 12.9]), kf(t, [[0, 0.1], [1.7, 0.1], [B.look, 0.46], [B.enter + 0.2, 0.46], [B.enter + 0.35, 0.02], [B.stop + 0.5, 0.15], [B.self + 0.5, 0.2], [8.75, 0.48], [B.brain + 0.15, 0.48], [B.brain + 0.3, 0]])),
    joy: L > 0.35 ? 1 : 0,
    brow: kf(t, [[0, 0.8], [1.7, 0.6], [B.look, -0.4], [B.enter + 0.2, -0.4], [B.enter + 0.35, 1], [B.stop, 0.9], [B.stop + 0.5, 0.2], [B.self, 0.8], [8.75, -0.4], [B.brain + 0.15, -0.4], [B.brain + 0.35, 1.3]]),
    mw: kf(t, [[0, 26], [1.7, 24], [B.look, 19], [B.enter + 0.2, 19], [B.enter + 0.35, 11], [B.tickle, 14], [B.tickle + 0.2, 42], [B.stop, 42], [B.stop + 0.5, 24], [B.self, 24], [8.75, 19], [B.brain + 0.15, 19], [B.brain + 0.35, 13]]),
    mo: Math.max(L * (34 + w * 9), kf(t, [[B.brain + 0.15, 0], [B.brain + 0.35, 18]])),
    mc: kf(t, [[0, 8], [1.55, 6], [B.look, -1.5], [B.enter + 0.35, -1], [B.tickle, 6], [B.tickle + 0.2, 12], [B.stop, 12], [B.stop + 0.5, 7], [B.self, 7], [8.75, -1.5]]),
    blush: kf(t, [[B.tickle, 0.2], [B.tickle + 0.6, 0.8], [B.stop, 0.8], [9, 0.2]]),
  };
};

/** The shadow copies him until it knows better. */
const shadowOwn = (t: number): Pose => {
  const shake = kf(t, [[B.split + 0.1, 0], [B.split + 0.3, 1], [B.brain - 0.45, 1], [B.brain - 0.2, 0]]);
  const pt = kf(t, [[B.brain - 0.4, 0], [B.brain, 1, 'back']]);
  const tap = Math.max(0, ...[B.brain + 0.35, B.brain + 0.65].map((p) => 1 - Math.abs(t - p) / 0.13));
  return {
    ...REST, sy: 1 + Math.sin(t * 2.6) * 0.006, lean: 2,
    head: shake * Math.sin((t - B.split) * 11) * 9 + pt * 5, headX: shake * Math.sin((t - B.split) * 11) * 9,
    hair: shake * Math.sin((t - B.split) * 11 - 0.8) * 16,
    lx: -104, ly: -206, lb: 1, lh: 'grip',
    rx: lerp(112, 182 - tap * 13, pt), ry: lerp(-190, -548, pt), rb: -1, rh: pt > 0.4 ? 'point' : 'relax', ra: -118 * pt, rf: 1,
  };
};

const Tickler: React.FC<{t: number; shade?: string}> = ({t, shade}) => {
  if (t < B.enter || t > 8.2) return null;
  const q = quill(t);
  const gone = kf(t, [[B.grab + 0.05, 0], [B.grab + 0.75, 700, 'in']]);
  const hx = q.x - 28 - gone, hy = q.y + gone * 0.1;
  const d = `M${hx - 1500},${hy + 330} L${hx - 620},${hy + 130} C${hx - 380},${hy + 130} ${hx - 200},${hy + 36} ${hx - 14},${hy}`;
  return (<>
    {t <= B.grab && <g transform={`translate(${q.x} ${q.y}) rotate(${q.r})`}><Feather shade={shade} /></g>}
    <path d={d} stroke={shade ?? '#F6EBDD'} strokeWidth={56} fill="none" />
    {!shade && <path d={d} stroke="#E4572E" strokeWidth={56} strokeDasharray="22 26" fill="none" />}
    <g transform={`translate(${hx} ${hy})`}>
      <ellipse cx={4} rx={27} ry={23} fill={shade ?? '#8A5238'} />
      <path d="M6,-14 Q22,-26 33,-10 M20,4 H30 M16,14 H26" stroke={shade ?? '#8A5238'} strokeWidth={14} strokeLinecap="round" fill="none" />
      {!shade && <path d="M26,-3 q-10,3 -16,0 M24,8 q-8,3 -14,1" stroke="#643722" strokeWidth={3} strokeLinecap="round" fill="none" />}
      <rect x={-32} y={-31} width={24} height={62} rx={11} fill={shade ?? '#2A1B3D'} />
    </g>
  </>);
};

const Held: React.FC<{t: number; shade?: string}> = ({t, shade}) => {
  if (t <= B.grab) return null;
  const q = quill(t);
  const drop = shade ? kf(t, [[B.split, 0], [B.split + 0.4, 1, 'in']]) : 0;
  return <g transform={`translate(${q.x - drop * 30} ${lerp(q.y, -8, drop)}) rotate(${q.r + drop * 170})`}><Feather shade={shade} /></g>;
};

export const Brain: React.FC<{t: number}> = ({t}) => {
  const k = kf(t, [[B.brain, 0], [B.brain + 0.35, 1, 'back']]) * (1 + Math.sin(t * 7) * 0.025);
  if (k <= 0) return null;
  return (
    <g transform={`translate(0 -588) scale(${k})`}>
      <circle r={150} fill="url(#glow)" />
      <path d="M-6,34 Q-30,46 -46,30 Q-72,26 -68,2 Q-76,-22 -52,-34 Q-36,-56 -6,-44 Z M6,34 Q30,46 46,30 Q72,26 68,2 Q76,-22 52,-34 Q36,-56 6,-44 Z" fill="#FFD66B" />
      <path d="M-50,-14 q14,-12 24,2 M-54,12 q16,-8 20,8 M-24,-28 q2,12 14,10 M-22,18 q10,-10 14,2 M50,-14 q-14,-12 -24,2 M54,12 q-16,-8 -20,8 M24,-28 q-2,12 -14,10 M22,18 q-10,-10 -14,2" stroke="#D98F1F" strokeWidth={6} strokeLinecap="round" fill="none" />
    </g>
  );
};

export const Room = React.memo<{plain?: boolean}>(({plain}) => (<>
  <rect x={-1200} y={-1400} width={4400} height={2270} fill="#2F7C83" />
  {Array.from({length: 22}, (_, i) => <rect key={i} x={-1200 + i * 200} y={-1400} width={100} height={2270} fill="#2B737B" />)}
  <rect x={-1200} y={-1400} width={4400} height={2270} fill="url(#pool)" />
  <g transform="translate(395 210)">
    <rect width={170} height={210} rx={6} fill="#23636C" transform="translate(12 12)" />
    <rect width={170} height={210} rx={6} fill="#2A1B3D" /><rect x={14} y={14} width={142} height={182} fill="#F6EBDD" />
    <circle cx={85} cy={88} r={42} fill="#E4572E" /><path d="M14,150 Q50,104 90,142 T156,128 V196 H14 Z" fill="#33366B" />
  </g>
  <rect x={-1200} y={846} width={4400} height={30} fill="#F6EBDD" /><rect x={-1200} y={870} width={4400} height={8} fill="#C9B79C" />
  <rect x={-1200} y={878} width={4400} height={1500} fill="#7A4A5C" />
  {[930, 1010, 1120, 1270, 1470].map((y) => <rect key={y} x={-1200} y={y} width={4400} height={5} fill="#6B3E50" />)}
  <ellipse cx={960} cy={985} rx={560} ry={62} fill="#E9C9A0" /><ellipse cx={960} cy={985} rx={515} ry={51} fill="none" stroke="#E4572E" strokeWidth={9} />
  {!plain && <g transform="translate(1745 965) scale(0.84)">
    <path d="M0,-120 C-10,-260 -90,-330 -120,-420 C-30,-380 10,-290 6,-120 Z" fill="#1C5B4C" /><path d="M0,-120 C10,-300 70,-380 130,-450 C130,-340 60,-240 10,-120 Z" fill="#25735F" />
    <path d="M0,-120 C-10,-330 -10,-430 20,-530 C70,-420 50,-280 8,-120 Z" fill="#2E8A70" /><path d="M0,-110 C-60,-200 -130,-220 -180,-230 C-150,-150 -80,-110 0,-105 Z" fill="#2E8A70" />
    <path d="M-72,-130 H72 L54,0 H-54 Z" fill="#E4572E" /><rect x={-82} y={-146} width={164} height={34} rx={8} fill="#C9441F" />
  </g>}
</>));

export const Lamp = () => (
  <g transform="translate(250 1000)">
    <ellipse cx={20} cy={4} rx={120} ry={16} fill="#4B2A3A" opacity={0.6} /><ellipse cx={0} cy={-8} rx={78} ry={17} fill="#2A1B3D" />
    <path d="M0,-10 V-520 Q0,-590 50,-580" stroke="#2A1B3D" strokeWidth={14} fill="none" strokeLinecap="round" />
    <g transform="translate(48 -578) rotate(-28)"><path d="M-20,-46 L92,-84 V84 L-20,46 Z" fill="#E4572E" /><ellipse cx={92} rx={21} ry={84} fill="#FFF0B8" /></g>
  </g>
);

export const Defs = () => (
        <defs>
          <radialGradient id="pool" gradientUnits="userSpaceOnUse" cx={1060} cy={430} r={1050}><stop offset="0" stopColor="#8FD0B4" stopOpacity={0.62} /><stop offset="0.45" stopColor="#5CB0A6" stopOpacity={0.36} /><stop offset="1" stopColor="#123F4C" stopOpacity={0.62} /></radialGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#FFD66B" stopOpacity={0.75} /><stop offset="1" stopColor="#FFD66B" stopOpacity={0} /></radialGradient>
          <clipPath id="wall"><rect x={-1200} y={-1400} width={4400} height={2276} /></clipPath>
        </defs>
);

export const Scene01: React.FC = () => {
  const {width, height} = useVideoConfig();
  const t = useT();
  const tall = height > width;
  const pose = moti(t);
  const k = kf(t, [[B.split, 0], [B.split + 0.35, 1, 'back']]);
  const sp = mix(pose, shadowOwn(t), k);
  const shakeCam = kf(t, [[B.tickle, 0], [B.tickle + 0.2, 1], [B.stop, 1], [B.stop + 0.3, 0]]);
  const w = tall ? kf(t, [[0, 940], [B.enter, 970], [B.tickle, 1000], [B.stop, 970], [B.split, 970], [B.title, 1010]])
                 : kf(t, [[0, 1520], [B.enter, 1570], [B.tickle, 1480, 'out'], [B.stop, 1440], [B.self, 1540], [B.split, 1570], [B.title, 1800]]);
  const cx = tall ? kf(t, [[0, 965], [B.enter, 960], [B.tickle, 940], [B.stop, 940], [B.split, 975], [B.title, 990]])
                  : kf(t, [[0, 930], [B.tickle, 880], [B.self, 930], [B.split, 1010], [B.title, 1160]]);
  const h = (w * height) / width;
  const cy = tall ? 960 - 0.26 * h : kf(t, [[0, 598], [B.tickle, 604], [B.split, 590], [B.title, 548]]);
  const jx = shakeCam * Math.sin(t * 40) * 3, jy = shakeCam * Math.cos(t * 34) * 4;
  const eyes = kf(t, [[B.eyes, 0], [B.eyes + 0.2, 1, 'back']]) * (1 - blinks(t, [10.65, 12.6]));
  const {lang} = useScene(), de = lang === 'de';
  const words = de ? (tall ? ['Warum kannst du dich', 'nicht selbst kitzeln?'] : ['Warum', 'kannst du', 'dich nicht', 'selbst', 'kitzeln?']) : tall ? ["Why can't you", 'tickle yourself?'] : ["Why can't", 'you tickle', 'yourself?'];
  const fs = de ? (tall ? 78 : 86) : tall ? 112 : 104;
  return (
    <AbsoluteFill style={{background: '#2F7C83'}}>
      <svg width={width} height={height} viewBox={`${cx - w / 2 + jx} ${cy - h / 2 + jy} ${w} ${h}`}>
        <Defs />
        <Room />
        <g clipPath="url(#wall)">
          <g transform={`translate(${SH.x} ${SH.y}) scale(${SH.k})`}>
            <Tickler t={t} shade={DARK} />
            <Character pose={sp} shade={DARK} id="sh" prop={<Held t={t} shade={DARK} />}>
              {eyes > 0.02 && [-40, 40].map((x) => <ellipse key={x} cx={x + 4} cy={-500} rx={20} ry={26 * eyes} fill="#C9F0D6" />)}
              {eyes > 0.02 && [-40, 40].map((x) => <circle key={x} cx={x + kf(t, [[B.eyes, -10], [B.brain, -10], [B.brain + 0.3, 4]])} cy={-498} r={9 * eyes} fill={DARK} />)}
              <Brain t={t} />
            </Character>
          </g>
        </g>
        <path d={`M${MX - 60},${GY} L${SH.x - 90},876 H${SH.x + 90} L${MX + 80},${GY} Z`} fill="#3A2038" opacity={0.42} />
        <Lamp />
        <ellipse cx={MX + 12} cy={GY + 2} rx={125 - pose.lift} ry={15} fill="#3A2038" opacity={0.55} />
        <g transform={`translate(${MX} ${GY})`}>
          <Character pose={pose} prop={<Held t={t} />} />
          <Tickler t={t} />
        </g>
        <g fontFamily="PoppinsB" fontWeight={700} fill="#FFF3DC" fontSize={fs} textAnchor={tall ? 'middle' : 'start'}>
          {words.map((line, i) => {
            const a = kf(t, [[B.title + i * 0.16, 0], [B.title + i * 0.16 + 0.35, 1, 'out']]);
            return <text key={line} x={tall ? 990 : 1490} y={(tall ? -190 : de ? 175 : 215) + i * fs * 1.09 + (1 - a) * 40} opacity={a}>{line}</text>;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
