import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
// `enter` of a scene covers the last frames of the scene before it and opens on this one. It never moves the voice.
export const ENTERS = ['cut', 'wipe', 'iris', 'whip', 'zoom', 'blink'];
const OUT = 7, IN = 9, e = (x: number) => 1 - (1 - x) ** 3;
export const Transition: React.FC<{enter?: string; next?: string; frames: number; children: React.ReactNode}> = ({enter = 'cut', next = 'cut', frames, children}) => {
  const f = useCurrentFrame(), {width: W, height: H} = useVideoConfig(), a = Math.min(1, (f + 1) / IN), b = Math.max(0, Math.min(1, (f - (frames - OUT - 1)) / OUT));
  const inOn = enter !== 'cut' && a < 1, outOn = next !== 'cut' && b > 0, kind = outOn ? next : inOn ? enter : '', c = outOn ? b * b : e(a), D = Math.hypot(W, H);
  let style: React.CSSProperties = {}, over: React.ReactNode = null;
  if (kind === 'whip') style = {transform: `translateX(${outOn ? -c * 14 : (1 - c) * 14}%) scale(${1 + (outOn ? c : 1 - c) * 0.32})`, filter: `blur(${(outOn ? c : 1 - c) * 26}px)`};
  if (kind === 'zoom') style = {transform: `scale(${outOn ? 1 + c * 1.6 : 1.5 - 0.5 * c})`, opacity: outOn ? 1 - c * 0.3 : 1, filter: `blur(${(outOn ? c : 1 - c) * 9}px)`};
  if (kind === 'wipe') { const s = W + H * 0.5; over = ['#F0623A', '#FFD66B', '#33366B'].map((col, i) => { const x = outOn ? -s * 1.1 + c * s * (1.1 - i * 0.05) + i * -W * 0.05 : c * s * 1.25 - i * W * 0.05; return <path key={i} transform={`translate(${x} 0)`} d={`M0,0 H${W + H * 0.4} L${W + H * 0.1},${H} H${-H * 0.3} Z`} fill={col} />; }).reverse(); }
  if (kind === 'iris') { const r = (outOn ? 1 - c : c) * D * 0.56; over = <path fillRule="evenodd" fill="#1B1030" d={`M0,0 H${W} V${H} H0 Z M${W / 2 - r},${H / 2} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`} />; }
  if (kind === 'blink') { const k = (outOn ? c : 1 - c) * H * 0.62; over = <><path d={`M0,-10 H${W} V${k - H * 0.1} Q${W / 2},${k + H * 0.1} 0,${k - H * 0.1} Z M0,${H + 10} H${W} V${H - k + H * 0.1} Q${W / 2},${H - k - H * 0.1} 0,${H - k + H * 0.1} Z`} fill="#1B1030" opacity={outOn ? 1 : a < 1 ? 1 : 0} /></>; }
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1B1030'}}><AbsoluteFill style={style}>{children}</AbsoluteFill>{over && <AbsoluteFill><svg width={W} height={H}>{over}</svg></AbsoluteFill>}</AbsoluteFill>;
};
