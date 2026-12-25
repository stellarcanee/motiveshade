import {Pose, REST} from './Character';
const P: Record<string, Partial<Pose>> = {
  neutral: {},
  curious: {head: 7, gx: 0.7, gy: -0.5, brow: 0.9, browTilt: 0.5, mw: 14, mc: 3, lid: 0},
  think: {rf: 1, rx: 26, ry: -405, rb: 1, rh: 'grip', lx: -20, ly: -262, lb: 1, lh: 'grip', gx: -0.6, gy: -0.8, brow: 0.5, browTilt: -0.3, mw: 13, mc: -1, head: -5},
  unimpressed: {lid: 0.48, mw: 19, mc: -1.5, brow: -0.4},
  surprised: {brow: 1.4, lid: 0, mw: 14, mo: 20, mc: 2, headY: -6, lx: -150, ly: -250, rx: 150, ry: -250, lh: 'relax', rh: 'relax'},
  scared: {rf: 1, lx: -46, ly: -398, rx: 46, ry: -398, lh: 'grip', rh: 'grip', lb: 1, rb: -1, brow: 1, browTilt: -1.3, lid: 0, mw: 20, mc: -4, mo: 0, sy: 0.96, gx: 0.4, flx: -34, frx: 34},
  sad: {lid: 0.36, brow: 0.2, browTilt: -1.3, mw: 18, mc: -4, head: 6, headY: 6, gy: 0.6},
  proud: {lx: -106, ly: -210, rx: 106, ry: -210, lh: 'grip', rh: 'grip', mw: 30, mc: 9, brow: 0.6, head: -3},
  shrug: {lx: -196, ly: -330, rx: 196, ry: -330, lb: 1, rb: -1, brow: 1, mw: 18, mc: -2, head: 6, headY: 5},
  invite: {lx: -186, ly: -310, lb: 1, mw: 30, mc: 10, brow: 0.8, head: -4},
  show: {rx: 196, ry: -372, rb: 1, gx: 0.9, gy: -0.1, mw: 26, mc: 8, brow: 0.7, head: 5, rf: 1},
  point: {rx: 196, ry: -330, rb: 1, ra: 38, rh: 'point', gx: 0.9, gy: -0.1, mw: 24, mc: 7, brow: 0.6, head: 5, rf: 1},
  sleepy: {lid: 0.72, mw: 14, mc: -1, head: 9, headY: 8, brow: -0.2},
  yawn: {joy: 1, mw: 24, mo: 42, mc: 4, brow: 0.9, head: -8, rf: 1, rx: 34, ry: -420, rb: 1, rh: 'relax'},
  wave: {rx: 168, ry: -470, rb: 1, rf: 1, mw: 34, mc: 11, brow: 0.8, head: -4},
  wince: {lid: 0.9, brow: 0.8, browTilt: -1.4, mw: 22, mc: -5, head: -7, headX: -8, lx: -150, ly: -300, lb: 1, rx: 150, ry: -300, rb: -1},
  plug: {lx: -122, ly: -498, rx: 122, ry: -498, lb: 1, rb: -1, lh: 'grip', rh: 'grip', rf: 1, mw: 18, mc: 4, brow: 0.6},
  hum: {lid: 0.85, mw: 13, mc: 3, brow: 0.6, head: 4},
  talk: {mw: 18, mo: 18, mc: 4, brow: 0.5, rf: 1, rx: 74, ry: -384, rb: 1, rh: 'grip'},
  laugh: {},
};
export const POSES = Object.keys(P);
export const pose = (name: string): Pose => ({...REST, ...(P[name] ?? {})});
