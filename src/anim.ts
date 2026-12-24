export type Key = [t: number, v: number, ease?: 'io' | 'back' | 'in' | 'out' | 'hold'];
const E = {
  io: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  in: (x: number) => x * x * x,
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  back: (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2),
  hold: (x: number) => (x < 1 ? 0 : 1),
};
/** Keyframe track: the ease of a key shapes the move INTO that key. */
export const kf = (t: number, keys: Key[]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = 'io'] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t < t1) return v0 + (v1 - v0) * E[e]((t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** One closed-open-closed blink around each time given. */
export const blinks = (t: number, at: number[]) =>
  Math.max(0, ...at.map((b) => 1 - Math.abs(t - b) / 0.09));
