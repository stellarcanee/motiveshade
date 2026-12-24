import React from 'react';
import {AbsoluteFill} from 'remotion';
import {blinks, kf} from '../anim';
import {Character, mix, Pose} from '../Character';
import {laugh} from '../laugh';
import {pose} from '../poses';
import {SETS} from '../Stage';
import {Icon} from '../icons';
import {COL, fit, Text} from '../ui';
import {useScene} from '../ctx';

type Act = {on?: number; add?: number; pose: string};
type Show = {on?: number; add?: number; icon: string; label?: any};
const GY = 960;

/** Blends from pose to pose at the given moments; adds breathing, blinking and laughing. */
export const actPose = (t: number, acts: {at: number; pose: string}[], seed: number): Pose => {
  let p = pose(acts[0]?.pose ?? 'neutral'), L = acts[0]?.pose === 'laugh' ? 1 : 0, wave = acts[0]?.pose === 'wave' ? 1 : 0, sc = acts[0]?.pose === 'scared' ? 1 : 0;
  acts.forEach((a, i) => {
    if (!i) return;
    const k = kf(t, [[a.at - 0.12, 0], [a.at + 0.22, 1, 'back']]);
    if (k === 0) return;
    p = mix(p, pose(a.pose), k); L += ((a.pose === 'laugh' ? 1 : 0) - L) * k; wave += ((a.pose === 'wave' ? 1 : 0) - wave) * k; sc += ((a.pose === 'scared' ? 1 : 0) - sc) * k;
  });
  const b = Math.sin(t * 2.6 + seed);
  p = {...p, sy: p.sy + b * 0.006, sx: p.sx - b * 0.004, head: p.head + Math.sin(t * 1.3 + seed) * 1.2, hair: p.hair + b * 2, lid: Math.max(p.lid, blinks((t + seed * 0.37) % 3.4, [1.6, 2.9])),
    ry: p.ry + wave * Math.sin(t * 13) * 14, rx: p.rx + wave * Math.sin(t * 13) * 26 + sc * Math.sin(t * 38) * 2.5, lx: p.lx + sc * Math.sin(t * 41) * 2.5, lean: p.lean + sc * Math.sin(t * 36) * 0.6};
  return L > 0.02 ? laugh(p, t, L) : p;
};

const SHADE_POSE: Record<string, string> = {eyes: 'proud', point: 'show'};

export const MotiScene: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const {s, t, W, H, tall, end, cue, tx, seed} = useScene();
  const set = SETS[s.set] ?? SETS.room, mode: string = set.shade ? s.shadow ?? 'copy' : 'none';
  const acts = (s.acts ?? [{pose: 'neutral'}]).map((a: Act) => ({at: cue(a.on, a.add ?? 0), pose: a.pose}));
  const p = actPose(t, acts, seed);
  const show: Show[] = s.show ?? [], solo = mode === 'none' && !show.length;
  const MX = solo ? 960 : 800, SX = MX + 405, SY = 925;
  const own = mode === 'eyes' || mode === 'point', sp = own ? {...actPose(t, [{at: 0, pose: SHADE_POSE[mode]}], seed + 2), gx: 0} : p;
  const dir = seed % 2 ? 1 : -1, z = t / end;
  const side = show.length > 0 || !!children, w0 = tall ? 1010 : children ? 1800 : 1640, w = w0 * (dir > 0 ? 1.03 - 0.06 * z : 0.97 + 0.05 * z), h = (w * H) / W;
  const cx = tall ? (solo ? 960 : 985) : children ? 1170 : side ? 1130 : 985, cy = tall ? GY - 0.26 * h : 575;
  const eyeH = 26 * (1 - blinks((t + 1) % 3.1, [2.2]));
  const Front = set.front;
  return (
    <AbsoluteFill><svg width={W} height={H} viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`}>
      <defs><clipPath id="wall2"><rect x={-1200} y={-1400} width={4400} height={2276} /></clipPath></defs>
      <set.back plain={side} />
      {mode !== 'none' && set.shade && <>
        <g clipPath="url(#wall2)"><g transform={`translate(${SX} ${SY})`}>
          <Character pose={sp} shade={set.shade} id="sh">
            {own && [-40, 40].map((x) => <g key={x}><ellipse cx={x + 4} cy={-500} rx={20} ry={eyeH} fill="#C9F0D6" /><circle cx={x - 6} cy={-497} r={eyeH > 12 ? 9 : 0} fill={set.shade!} /></g>)}
          </Character></g></g>
        <path d={`M${MX - 60},${GY} L${SX - 90},876 H${SX + 90} L${MX + 80},${GY} Z`} fill="#1B1030" opacity={0.3} />
      </>}
      {Front && <Front />}
      <ellipse cx={MX + 12} cy={GY + 2} rx={125 - p.lift} ry={15} fill="#1B1030" opacity={0.45} />
      <g transform={`translate(${MX} ${GY})`}><Character pose={p} id="mm" /></g>
      {show.map((x, i) => {
        const a = cue(x.on, x.add ?? 0), k = kf(t, [[a, 0], [a + 0.32, 1, 'back']]);
        const last = show.filter((q) => cue(q.on, q.add ?? 0) <= t).length - 1, dim = i < last ? 0.55 : 1;
        const n = show.length, r = tall ? 128 : 120;
        const X = tall ? 985 + (i - (n - 1) / 2) * 330 : 1625, Y = tall ? -35 : (n === 1 ? 430 : 300 + i * (n > 2 ? 270 : 360) - (n > 2 ? 90 : 0));
        const f = fit(tx(x.label), tall ? 310 : 330, 42, 2);
        return k > 0 && <g key={i} transform={`translate(${X} ${Y}) scale(${k * (n > 2 && !tall ? 0.78 : 1)})`} opacity={dim}>
          <circle cx={6} cy={9} r={r} fill="#1B1030" opacity={0.25} /><circle r={r} fill="#FFF3DC" /><circle r={r - 12} fill={['#5CB0A6', '#8086CC', '#D9A24A'][i % 3]} /><Icon name={x.icon} s={1.5} r={Math.sin(t * 3 + i) * 3} />
          {f.lines.map((l, j) => <text key={j} y={r + 50 + j * f.size * 1.1} textAnchor="middle" fontFamily="PoppinsB" fontSize={f.size} fill={s.set === 'lab' || s.set === 'street' ? COL.ink : COL.cream}>{l}</text>)}
        </g>;
      })}
      {children}
    </svg></AbsoluteFill>
  );
};

/** Last scene: the next question. Leaves room for YouTube's end screen. */
export const Outro: React.FC = () => {
  const {s, t, tall, cue, tx} = useScene();
  const a = kf(t, [[cue(0), 0], [cue(0) + 0.3, 1, 'out']]), b = kf(t, [[cue(0, 0.7), 0], [cue(0, 1.05), 1, 'out']]);
  s.acts = s.acts ?? [{on: 0, add: -1, pose: 'curious'}, {on: 0, add: 1.1, pose: s.icon === 'yawn' ? 'yawn' : 'wave'}]; s.shadow = s.shadow ?? 'eyes'; s.set = s.set ?? 'room';
  const x = tall ? 985 : 1690, max = tall ? 860 : 560;
  return <MotiScene><Text x={tall ? x : 1455} y={tall ? -265 : 190} text={tx(s.kicker)} max={max} size={tall ? 50 : 40} rows={1} fill={COL.yellow} o={a} anchor={tall ? 'middle' : 'start'} ls={2} />
    <Text x={tall ? x : 1455} y={tall ? -165 : 285} text={tx(s.text)} max={max} size={tall ? 104 : 84} rows={tall ? 2 : 4} o={b} anchor={tall ? 'middle' : 'start'} /></MotiScene>;
};
