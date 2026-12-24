import {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type Lang = 'en' | 'de';
export type Tx = string | number | {en: string; de: string};
export type Line = {en: string; de: string; tr: string; at?: number};
export type Scene = {id: string; type: string; lines: Line[]; [k: string]: any};
export type ScenePlan = {id: string; frames: number; warp: [number, number][] | null; lines: {id: string; start: number; dur: number}[]};
export type Episode = {id: string; title: Tx; fps: number; scenes: Scene[]; shorts?: {id: string; title: Tx; scenes: string[]}[]};
export type Plan = {fps: number; langs: Lang[]; scenes: Record<string, ScenePlan>; outputs: {id: string; w: number; h: number; frames: number; scenes: string[]}[]};

export const SceneCtx = createContext<{s: Scene; p: ScenePlan; lang: Lang; seed: number}>(null as any);
/** Real seconds since the scene began. */
export const useReal = () => useCurrentFrame() / useVideoConfig().fps;
/** Drawn time: a hand-animated scene waits where a sentence is longer than planned. */
export const useT = () => {
  const {p} = useContext(SceneCtx), r = useReal();
  if (!p.warp) return r;
  for (let i = 1; i < p.warp.length; i++) {
    const [a0, r0] = p.warp[i - 1], [a1, r1] = p.warp[i];
    if (r <= r1) return a0 + ((a1 - a0) * (r - r0)) / Math.max(1e-6, r1 - r0);
  }
  return p.warp[p.warp.length - 1][0];
};
export const useScene = () => {
  const {s, p, lang, seed} = useContext(SceneCtx), {width: W, height: H, fps} = useVideoConfig(), t = useReal();
  return {
    s, lang, seed, t, W, H, tall: H > W, end: p.frames / fps,
    tx: (x: Tx | undefined): string => (x == null ? '' : typeof x === 'object' ? x[lang] : String(x)),
    /** Second at which line `on` starts, plus `add`. */
    cue: (on = 0, add = 0) => p.lines[Math.min(on, p.lines.length - 1)].start + add,
  };
};
