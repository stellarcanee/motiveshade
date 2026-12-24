import React from 'react';
// Every icon is drawn in a 120 x 120 box around (0,0).
const o = '#E4572E', od = '#B93E1C', y = '#F4B63F', yd = '#D98F1F', n = '#33366B', nd = '#262852', c = '#FFF3DC', cd = '#DCC7A2', k = '#23152F', s = '#D98E63', sd = '#B96D4A', g = '#2E8A70', m = '#8FD0B4', t = '#2F7C83', v = '#8E5569', gr = '#AEB6C8';
const P = (d: string, st: string, w = 8, f = 'none') => <path d={d} stroke={st} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill={f} />;
const F = (d: string, f: string) => <path d={d} fill={f} />;
const face = (inner: React.ReactNode) => <><circle r={52} fill={s} /><path d="M30,-42 A52,52 0 0 1 20,48 Q46,0 30,-42" fill={sd} opacity={0.6} />{inner}</>;
export const ICONS: Record<string, React.ReactNode> = {
  shirt: <>{F('M-26,-46 L-56,-26 L-42,2 L-32,-4 V48 H32 V-4 L42,2 L56,-26 L26,-46 Q0,-26 -26,-46 Z', o)}{P('M-26,-46 Q0,-22 26,-46', od, 7)}</>,
  chair: <>{F('M-34,-54 H22 V8 H-34 Z', y)}{F('M-38,4 H40 V20 H-38 Z', yd)}{P('M-32,20 V54 M34,20 V54', k, 9)}</>,
  hand: <>{P('M-20,-6 V-36 M-3,-8 V-48 M14,-8 V-42 M29,0 V-26', s, 15)}{F('M-28,-10 H36 V20 Q32,52 4,52 Q-16,52 -28,30 Z', s)}{P('M-26,24 Q-46,14 -44,-4', s, 14)}{P('M-6,16 q14,-8 26,0', sd, 5)}</>,
  phone: <><rect x={-32} y={-56} width={64} height={112} rx={12} fill={nd} /><rect x={-25} y={-44} width={50} height={80} rx={4} fill={m} /><circle cy={46} r={5} fill={c} /></>,
  cup: <>{F('M-40,-20 H30 V20 Q30,48 0,48 H-10 Q-40,48 -40,20 Z', c)}{P('M32,-8 Q56,-8 52,12 Q48,28 30,26', c, 10)}{P('M-22,-34 q8,-10 0,-20 M4,-34 q8,-10 0,-20', gr, 6)}{F('M-40,-20 H30 V-10 H-40 Z', '#6B3E2A')}</>,
  shoe: <>{F('M-52,26 V-22 Q-34,-10 -18,-26 Q-2,4 34,8 Q54,12 54,28 Z', c)}{P('M-50,32 H52', o, 12)}{P('M-14,-8 l10,-8 M-2,2 l10,-8', o, 6)}</>,
  wind: <>{P('M-54,-18 H18 Q38,-18 36,-34 Q30,-50 14,-42 M-46,4 H40 Q56,6 52,22 Q44,36 30,26 M-54,26 H4 Q20,28 14,42', c, 10)}</>,
  book: <>{F('M-54,-38 Q-26,-50 0,-34 Q26,-50 54,-38 V38 Q26,28 0,44 Q-26,28 -54,38 Z', c)}{P('M0,-32 V42', cd, 6)}{P('M-40,-20 q14,-5 28,2 M-40,0 q14,-5 28,2 M14,-18 q14,-7 28,-2 M14,2 q14,-7 28,-2', n, 5)}</>,
  spider: <>{P('M-18,-6 L-44,-26 L-54,-8 M-18,4 L-46,2 L-56,24 M-16,14 L-38,24 L-42,46 M18,-6 L44,-26 L54,-8 M18,4 L46,2 L56,24 M16,14 L38,24 L42,46', k, 7)}<ellipse cy={14} rx={25} ry={28} fill={k} /><circle cy={-18} r={18} fill={k} /><circle cx={-7} cy={-20} r={5} fill={c} /><circle cx={7} cy={-20} r={5} fill={c} />{F('M-8,10 L8,10 L0,20 Z M-8,32 L8,32 L0,20 Z', o)}</>,
  ant: <>{P('M-10,4 L-26,-16 L-40,-10 M-4,8 L-10,36 M8,8 L16,38 M12,2 L30,-18 L42,-10 M-6,8 L-30,34 M14,8 L40,32', k, 6)}<circle cx={-32} cy={4} r={15} fill={o} /><ellipse cx={0} cy={4} rx={16} ry={12} fill={od} /><ellipse cx={34} cy={2} rx={24} ry={18} fill={o} />{P('M-40,-8 Q-46,-26 -56,-26 M-32,-10 Q-34,-28 -44,-34', k, 5)}<circle cx={-37} cy={1} r={4} fill={c} /></>,
  laugh: face(<>{P('M-32,-10 Q-22,-26 -12,-10 M12,-10 Q22,-26 32,-10', k, 7)}{F('M-26,8 H26 Q22,38 0,38 Q-22,38 -26,8 Z', '#6B1D34')}{F('M-24,8 H24 L22,16 H-22 Z', c)}</>),
  yawn: face(<>{P('M-34,-12 Q-22,-4 -12,-12 M12,-12 Q22,-4 34,-12', k, 7)}<ellipse cy={20} rx={15} ry={21} fill="#6B1D34" /><ellipse cy={32} rx={9} ry={7} fill="#EE7674" /></>),
  sad: face(<>{P('M-28,-8 v4 M28,-8 v4', k, 10)}{P('M-20,30 Q0,12 20,30', k, 7)}</>),
  ear: <>{F('M-22,40 Q-44,-52 10,-54 Q52,-50 40,-8 Q34,14 18,24 Q14,54 -8,54 Q-20,54 -22,40 Z', s)}{P('M-6,26 Q-24,-32 10,-34 Q30,-30 20,-8 Q12,6 2,4', sd, 8)}</>,
  eye: <>{F('M-56,0 Q0,-56 56,0 Q0,56 -56,0 Z', c)}<circle r={24} fill={t} /><circle r={12} fill={k} /><circle cx={-6} cy={-7} r={5} fill={c} /></>,
  nose: <>{F('M-6,-52 Q-2,-6 -30,18 Q-36,44 -8,40 Q0,50 12,40 Q38,42 30,16 Q12,-8 12,-52 Z', s)}{P('M-12,32 q4,-8 10,0 M10,32 q6,-8 10,0', sd, 6)}</>,
  rat: <>{P('M34,28 Q62,26 52,-4 Q48,-22 60,-30', s, 7)}{F('M-48,24 Q-40,-14 -4,-16 Q40,-14 42,34 Q0,44 -30,36 Q-46,34 -48,24 Z', gr)}<circle cx={-14} cy={-22} r={15} fill={gr} /><circle cx={-14} cy={-22} r={8} fill="#EBA9A0" /><circle cx={-32} cy={8} r={5} fill={k} /><circle cx={-50} cy={22} r={6} fill="#EBA9A0" />{P('M-18,40 h12 M14,42 h12', '#EBA9A0', 8)}</>,
  bolt: F('M10,-56 L-34,8 H-6 L-14,56 L34,-14 H4 Z', '#FFD66B'),
  feather: <g transform="rotate(-38) translate(-52 0) scale(.62)"><path d="M-34,0 H30" stroke={c} strokeWidth={9} strokeLinecap="round" /><path d="M26,0 Q60,-46 128,-36 Q176,-24 190,6 Q150,44 90,40 Q50,34 26,0 Z" fill={o} /><path d="M28,0 Q100,-6 172,4" stroke={c} strokeWidth={6} fill="none" /></g>,
  brain: <>{F('M-48,6 Q-60,-22 -38,-34 Q-26,-50 -4,-44 Q18,-52 36,-36 Q54,-26 50,-4 Q48,12 30,14 L-26,16 Q-44,18 -48,6 Z', y)}{P('M-34,-12 q10,-10 18,0 q8,8 16,0 M-24,-30 q4,12 16,8 M10,-34 q0,12 14,10 M18,-8 q8,-10 18,-2', yd, 6)}<ellipse cx={32} cy={24} rx={20} ry={13} fill={o} />{P('M8,16 Q12,34 12,50', c, 9)}</>,
  heart: F('M0,48 Q-60,8 -50,-24 Q-38,-54 0,-24 Q38,-54 50,-24 Q60,8 0,48 Z', o),
  clock: <><circle r={52} fill={c} /><circle r={52} fill="none" stroke={n} strokeWidth={9} />{P('M0,0 V-30 M0,0 L20,12', k, 8)}</>,
  moon: F('M18,-52 Q-46,-44 -44,8 Q-36,54 14,50 Q38,46 48,28 Q-2,30 -4,-10 Q-4,-38 18,-52 Z', '#FFD66B'),
  sun: <><circle r={28} fill="#FFD66B" />{P([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return `M${Math.cos(a) * 40},${Math.sin(a) * 40} L${Math.cos(a) * 54},${Math.sin(a) * 54}`; }).join(' '), '#FFD66B', 9)}</>,
  bed: <>{P('M-54,-30 V44 M54,6 V44', yd, 10)}{F('M-54,4 H54 V28 H-54 Z', n)}<rect x={-46} y={-16} width={34} height={22} rx={8} fill={c} />{F('M-8,-8 Q30,-16 54,6 H-8 Z', o)}</>,
  apple: <>{F('M0,-22 Q-46,-40 -46,8 Q-40,54 -8,48 Q0,44 8,48 Q40,54 46,8 Q46,-40 0,-22 Z', o)}{P('M0,-24 Q0,-42 10,-50', '#6B3E2A', 7)}{F('M6,-38 Q24,-58 40,-44 Q28,-28 6,-38 Z', g)}</>,
  flask: <>{F('M-16,-52 H16 V-14 L46,40 Q48,54 34,54 H-34 Q-48,54 -46,40 L-16,-14 Z', c)}{F('M-26,8 H26 L42,40 Q44,50 34,50 H-34 Q-44,50 -42,40 Z', m)}<circle cx={-8} cy={30} r={6} fill={c} /><circle cx={12} cy={20} r={5} fill={c} /></>,
  robot: <><rect x={-42} y={-30} width={84} height={70} rx={16} fill={gr} />{P('M0,-32 V-48', gr, 7)}<circle cy={-52} r={7} fill={o} /><circle cx={-18} cy={-2} r={10} fill={k} /><circle cx={18} cy={-2} r={10} fill={k} />{P('M-18,22 H18', k, 7)}</>,
  money: <><circle r={50} fill={y} /><circle r={38} fill="none" stroke={yd} strokeWidth={6} />{P('M0,-26 V26 M14,-14 Q-16,-22 -14,-6 Q-10,2 4,2 Q18,6 14,16 Q4,24 -14,14', yd, 7)}</>,
  snow: P([0, 1, 2].map((i) => { const a = (i * Math.PI) / 3, C = Math.cos(a), S = Math.sin(a); return `M${-C * 50},${-S * 50} L${C * 50},${S * 50} ` + [1, -1].map((q) => `M${C * 32 * q - S * 14},${S * 32 * q + C * 14} L${C * 22 * q},${S * 22 * q} L${C * 32 * q + S * 14},${S * 32 * q - C * 14}`).join(' '); }).join(' '), '#BFE6EE', 8),
  fire: <>{F('M0,-56 Q44,-14 40,18 Q36,54 0,54 Q-36,54 -40,18 Q-38,-6 -20,-20 Q-16,-4 -6,-6 Q-14,-34 0,-56 Z', o)}{F('M2,-8 Q24,14 20,32 Q16,50 0,50 Q-18,50 -20,30 Q-18,14 2,-8 Z', '#FFD66B')}</>,
  drop: <>{F('M0,-54 Q42,2 38,22 Q32,54 0,54 Q-32,54 -38,22 Q-42,2 0,-54 Z', '#6FBBD3')}{P('M-20,20 Q-18,36 -4,38', c, 7)}</>,
  dna: <>{P('M-26,-54 Q40,-22 0,0 Q-40,22 26,54', o, 10)}{P('M26,-54 Q-40,-22 0,0 Q40,22 -26,54', m, 10)}{P('M-16,-40 H16 M-16,-20 H16 M-16,20 H16 M-16,40 H16', c, 6)}</>,
  person: <><circle cy={-30} r={22} fill={s} />{F('M-38,52 Q-38,-2 0,-2 Q38,-2 38,52 Z', y)}</>,
  question: <>{P('M-24,-26 Q-22,-52 4,-50 Q30,-46 24,-20 Q18,-4 0,4 V18', '#FFD66B', 17)}<circle cy={44} r={11} fill="#FFD66B" /></>,
  check: <><circle r={50} fill={g} />{P('M-24,2 L-6,20 L26,-18', c, 14)}</>,
  cross: <><circle r={50} fill={o} />{P('M-19,-19 L19,19 M19,-19 L-19,19', c, 14)}</>,
  music: <>{P('M-22,34 V-34 L34,-46 V22', c, 9)}<ellipse cx={-34} cy={36} rx={15} ry={12} fill={c} /><ellipse cx={22} cy={24} rx={15} ry={12} fill={c} /></>,
  star: F('M0,-54 L15,-18 L54,-16 L24,8 L34,46 L0,25 L-34,46 L-24,8 L-54,-16 L-15,-18 Z', '#FFD66B'),
  plant: <>{F('M0,16 Q-50,6 -44,-40 Q-4,-34 0,16 Z M0,16 Q46,0 40,-50 Q-2,-40 0,16 Z', g)}{F('M-30,14 H30 L22,54 H-22 Z', o)}</>,
  glass: <><circle cx={-8} cy={-10} r={34} fill="#BFE6EE" /><circle cx={-8} cy={-10} r={34} fill="none" stroke={n} strokeWidth={10} />{P('M18,18 L46,48', n, 15)}</>,
};
export const Icon: React.FC<{name: string; x?: number; y?: number; s?: number; r?: number}> = ({name, x = 0, y = 0, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{ICONS[name] ?? ICONS.question}</g>
);
