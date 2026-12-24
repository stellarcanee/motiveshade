import React from 'react';
import {blinks, kf, lerp} from '../../anim';
import {Character, mix, Pose, REST} from '../../Character';

/** 0 → 1 → 0: mouth opens slowly, holds, closes faster. */
export const yawnK = (t: number, a: number, d = 2.6) => kf(t, [[a, 0], [a + d * 0.45, 1], [a + d * 0.75, 1], [a + d, 0]]);

export const idle = (t: number, seed = 0): Pose => ({
  ...REST, sy: 1 + Math.sin(t * 2.6 + seed) * 0.006, head: Math.sin(t * 1.3 + seed) * 1.2,
  hair: Math.sin(t * 2.6 + seed) * 2, lid: Math.max(0.12, blinks((t + seed) % 3.4, [1.6, 2.9])),
});

/** Lays a yawn of strength k over any pose. arms: stretch up, hand to the mouth, or leave them. */
export const yawn = (p: Pose, k: number, arms: 'up' | 'mouth' | 'none' = 'mouth'): Pose => {
  if (k <= 0) return p;
  const face = {lid: 0.86, mo: 52, mw: 27, mc: 4, brow: 1.1, head: -9, headY: -5, joy: 0};
  const hands = arms === 'up' ? {lx: -176, ly: -505, rx: 176, ry: -505, lb: 1, rb: -1} : arms === 'mouth' ? {rx: 46, ry: -414, rb: 1, rf: 1} : {};
  const o = mix(p, {...p, ...face, ...hands}, k);
  if (arms !== 'none') o.rf = arms === 'mouth' && k > 0.3 ? 1 : p.rf;
  return o;
};

/** Hand clamped over the mouth, eyes wide: fighting it. */
export const hold = (p: Pose, k: number, t: number): Pose => mix(p, {
  ...p, rx: 30 + Math.sin(t * 40) * 3, ry: -432, rb: 1, rf: 1, lid: 0, brow: 1.2, browTilt: -1, mw: 18, mo: 0, mc: -3, blush: 0.8,
}, k);

export const walk = (p: Pose, t: number, k: number): Pose => {
  const s = Math.sin(t * 9) * k;
  return {...p, fly: -Math.max(0, s) * 34, fry: -Math.max(0, -s) * 34, lift: Math.abs(s) * 8, lx: p.lx + s * 34, rx: p.rx + s * 34, lean: p.lean + 3 * k, gx: lerp(p.gx, 0.8, k)};
};

const GLOW = '#C9F0D6';
/** Moti's shadow. A silhouette has no face, so its eyes and yawning mouth are cut-outs of light. */
export const Shadow: React.FC<{pose: Pose; color: string; id: string; t: number; eyes?: number; look?: number; children?: React.ReactNode}> = ({pose: p, color, id, t, eyes = 1, look = -8, children}) => {
  const open = Math.min(1, p.mo / 40), lid = 1 - Math.max(blinks(t % 3.7, [2.4]), open);
  return (
    <Character pose={p} shade={color} id={id}>
      {eyes > 0.02 && [-40, 40].map((x) => (open > 0.6
        ? <path key={x} d={`M${x - 18},-505 Q${x},-488 ${x + 20},-505`} stroke={GLOW} strokeWidth={8} strokeLinecap="round" fill="none" />
        : <g key={x}><ellipse cx={x + 4} cy={-500} rx={20 * eyes} ry={26 * eyes * lid + 2} fill={GLOW} /><circle cx={x + 4 + look} cy={-497} r={lid > 0.5 ? 9 * eyes : 0} fill={color} /></g>))}
      {p.mo > 6 && <ellipse cx={0} cy={-446 + p.mo * 0.05} rx={p.mw} ry={p.mo * 0.5} fill={GLOW} />}
      {children}
    </Character>
  );
};

export const pop = (t: number, a: number, d = 0.35) => kf(t, [[a, 0], [a + d, 1, 'back']]);
export const fade = (t: number, a: number, d = 0.3) => kf(t, [[a, 0], [a + d, 1]]);
