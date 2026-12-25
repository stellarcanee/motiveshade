import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Episode, Lang, Plan, SceneCtx} from './ctx';
import {CUSTOM, TYPES} from './scenes';
import {fit} from './ui';

/** Cover of a Short, 1080 x 1920: one frozen moment of its own scenes with a few big words. shorts[].thumb: {scene, at (0 to 1), text, y, down (pixels the scene moves down in a close-up, up to 180; the wall behind fills the gap)}. The renderer picks the frame from `at`. */
export const ShortThumb: React.FC<{ep: Episode; plan: Plan; out: string; lang: Lang}> = ({ep, plan, out, lang}) => {
  const sh: any = ep.shorts!.find((x) => x.id === out)!, th = sh.thumb ?? {}, tx = (x: any) => (typeof x === 'object' ? x[lang] : x);
  const id: string = th.scene ?? sh.scenes[0], i = ep.scenes.findIndex((x) => x.id === id), s: any = {...ep.scenes[i], cover: true, word: undefined, say: undefined, source: undefined}, p = plan.scenes[id];
  const S = s.type === 'custom' ? CUSTOM[s.component] : TYPES[s.type], f = fit(tx(th.text ?? sh.title), 940, 168, 3), y = (th.y ?? 0.17) * 1920;
  return <AbsoluteFill><SceneCtx.Provider value={{s, p, lang, seed: i}}>{th.down ? <S /> : null}<AbsoluteFill style={{transform: `translateY(${th.down ?? 0}px)`}}><S /></AbsoluteFill></SceneCtx.Provider>
    <AbsoluteFill><svg width={1080} height={1920}><g fontFamily="PoppinsB" fontSize={f.size} fill={th.color ?? '#FFD66B'} textAnchor="middle">{f.lines.map((l, k) => <text key={k} x={540} y={y + (k - (f.lines.length - 1) / 2) * f.size * 1.05 + f.size * 0.35} stroke="#1B1030" strokeWidth={34} paintOrder="stroke" strokeLinejoin="round">{l}</text>)}</g></svg></AbsoluteFill></AbsoluteFill>;
};
