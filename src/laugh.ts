import {Pose} from './Character';
import {lerp} from './anim';
/** Adds a laughing fit of strength L (0..1) to any pose. side: which way he leans away. */
export const laugh = (p: Pose, t: number, L: number, side = 1, hands = true): Pose => {
  const w = Math.sin(t * 31), w2 = Math.sin(t * 15.5), f = Math.sin(t * 15.5 + 0.5);
  return {
    ...p, sy: p.sy + L * w * 0.035, sx: p.sx - L * w * 0.025, lift: p.lift + L * Math.max(0, w2) * 24,
    lean: p.lean + side * L * (7 + w2 * 6), head: p.head + side * L * (6 + Math.sin(t * 15.5 + 1) * 8), headY: p.headY + L * w * 5,
    hair: p.hair + L * Math.sin(t * 15.5 - 0.9) * 22,
    rx: hands ? lerp(p.rx, 178 + w2 * 24, L) : p.rx, ry: hands ? lerp(p.ry, -385 + w * 30, L) : p.ry,
    flx: p.flx - L * Math.max(0, w2) * 20, fly: p.fly - L * Math.max(0, f) * 30, frx: p.frx + L * Math.max(0, -w2) * 20, fry: p.fry - L * Math.max(0, -f) * 30,
    joy: L > 0.35 ? 1 : p.joy, brow: lerp(p.brow, 0.9, L), mw: lerp(p.mw, 42, L), mo: Math.max(p.mo, L * (34 + w * 9)), mc: lerp(p.mc, 12, L), blush: lerp(p.blush, 0.8, L),
  };
};
