import React from 'react';
import {AbsoluteFill} from 'remotion';
import {kf, lerp} from '../anim';
import {Character} from '../Character';
import {SceneCtx, useScene} from '../ctx';
import {Story} from './Story';
import {Icon} from '../icons';
import {BG, Bg, COL, fit, Pill, Source, Text, textW} from '../ui';
import {actPose} from './MotiScene';

const Svg: React.FC<{W: number; H: number; bg?: string; children: React.ReactNode}> = ({W, H, bg, children}) => (
  <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Bg k={bg} W={W} H={H} />{children}</svg></AbsoluteFill>);
const pop = (t: number, a: number, d = 0.35) => kf(t, [[a, 0], [a + d, 1, 'back']]);

/** Many things of equal weight, until one stands out. icons[], highlight, hot (line), label */
export const Focus: React.FC = () => {
  const {s, t, W, H, tall, cue, tx} = useScene();
  const all: string[] = s.icons, n = all.length, cols = tall ? 2 : Math.ceil(n / 2), rows = Math.ceil(n / cols), gap = tall ? 400 : Math.min(400, 1640 / cols), R = tall ? 122 : 132;
  const hot = kf(t, [[cue(s.hot ?? 1, s.add ?? 0.9), 0], [cue(s.hot ?? 1, s.add ?? 0.9) + 0.5, 1, 'back']]), c = BG[s.bg] ?? BG.teal, cy = H * (tall ? 0.45 : 0.5);
  const pos = (i: number) => { const r = Math.floor(i / cols), m = r === rows - 1 ? n - r * cols : cols; return [W / 2 + (i - r * cols - (m - 1) / 2) * gap * lerp(1, 1.08, hot), cy + (r - (rows - 1) / 2) * (tall ? 300 : 400) * lerp(1, 1.06, hot)]; };
  return <Svg W={W} H={H} bg={s.bg}>
    {all.map((_, i) => { const [x, y] = pos(i), k = pop(t, 0.1 + i * 0.09), beat = 1 + Math.max(0, Math.sin(t * 5 - i * 0.8)) * 0.05 * (1 - hot);
      return <g key={i} transform={`translate(${x} ${y}) scale(${k * beat * lerp(1, 0.74, hot)})`} opacity={lerp(1, 0.32, hot)}><circle r={R} fill={c.ring} /><Icon name={all[i]} s={1.35} /></g>; })}
    {hot > 0 && <g transform={`translate(${W / 2} ${cy})`}>
      {[0, 1].map((i) => { const u = (t * 0.8 + i / 2) % 1; return <circle key={i} r={R * (1.3 + u * 0.9)} fill="none" stroke={COL.yellow} strokeWidth={9} opacity={(1 - u) * hot} />; })}
      <g transform={`scale(${hot * 1.38}) rotate(${Math.sin(t * 9) * 3})`}><circle r={R} fill={COL.yellow} /><circle r={R - 12} fill={COL.cream} /><Icon name={s.highlight} s={1.55} /></g></g>}
    {s.label && <Text x={W / 2} y={tall ? H * 0.17 : 120} text={tx(s.label)} max={W * 0.84} size={tall ? 80 : 66} fill={c.text} o={kf(t, [[0.2, 0], [0.5, 1]])} />}
  </Svg>;
};

/** Two things side by side. title, items[2]: icon, name, sub, on, mark: check|cross, markText */
export const Compare: React.FC = () => {
  const {s, t, W, H, tall, cue, tx} = useScene(), c = BG[s.bg] ?? BG.teal;
  const R = tall ? 200 : 228, act = s.items.filter((i: any) => cue(i.on) <= t).length - 1;
  return <Svg W={W} H={H} bg={s.bg}>
    <Text x={W / 2} y={tall ? 215 : 118} text={tx(s.title)} max={W * 0.86} size={tall ? 68 : 60} rows={tall ? 2 : 1} fill={c.text} ls={1} o={kf(t, [[0.2, 0], [0.5, 1]])} />
    {s.items.map((it: any, i: number) => {
      const k = pop(t, cue(0, 0.9 + i * 0.35)), on = pop(t, cue(it.on, 0)), mk = pop(t, cue(it.on, s.markDelay ?? 1.6)), dim = act >= 0 && act !== i ? 0.45 : 1;
      const x = tall ? 300 : W * (0.29 + i * 0.42), y = tall ? 540 + i * 540 : 420, tX = tall ? 545 : x, anchor = tall ? 'start' as const : 'middle' as const, mw = tall ? 480 : 640;
      return <g key={i} opacity={lerp(1, dim, Math.min(1, on + (act >= 0 ? 1 : 0)))}>
        <g transform={`translate(${x} ${y}) scale(${k * (1 + on * 0.05)})`}><circle r={R} fill={c.ring} /><circle r={R - 16} fill={i ? '#D9A24A' : c.plate} /><Icon name={it.icon} s={tall ? 2.3 : 2.6} r={on * Math.sin(t * 6) * 4} />
          {mk > 0 && it.mark && <g transform={`translate(${R * 0.72} ${R * 0.66}) scale(${mk * 1.15})`}><circle r={57} fill={c.b} /><Icon name={it.mark} /></g>}</g>
        <Text x={tX} y={tall ? y - 50 : y + R + 82} text={tx(it.name)} max={mw} size={tall ? 74 : 66} rows={1} anchor={anchor} fill={c.text} o={on} />
        <Text x={tX} y={tall ? y + 14 : y + R + 140} text={tx(it.sub)} max={mw} size={tall ? 50 : 44} rows={1} anchor={anchor} fill={c.soft} o={on} />
        <Text x={tX} y={tall ? y + 88 : y + R + 212} text={tx(it.markText)} max={mw} size={tall ? 46 : 42} rows={2} anchor={anchor} fill={COL.yellow} o={kf(mk, [[0, 0], [1, 1]])} />
      </g>; })}
    <Source W={W} H={H} text={s.source} fill={c.text} />
  </Svg>;
};

/** One big number. value, plain (a year), decimals, prefix, suffix, label, source, pose */
export const Fact: React.FC = () => {
  const {s, t, W, H, tall, cue, tx, lang, seed} = useScene(), c = BG[s.bg] ?? BG.plum;
  const a = cue(s.on ?? 0, s.add ?? 0.2), u = kf(t, [[a, 0], [a + 1.1, 1, 'out']]), v = lerp(s.plain ? s.value - 120 : 0, s.value, u);
  const loc = lang === 'de' ? 'de-DE' : 'en-US';
  const fmt = (x: number) => (s.plain ? String(Math.round(x)) : x.toLocaleString(loc, {minimumFractionDigits: s.decimals ?? 0, maximumFractionDigits: s.decimals ?? 0}));
  const full = `${tx(s.prefix)}${fmt(s.value)}${tx(s.suffix)}`, size = Math.min(tall ? 330 : 380, ((tall ? 900 : 1080) / textW(full, 100)) * 100);
  const x = tall ? W / 2 : 110, land = kf(t, [[a + 1.1, 0], [a + 1.2, 1], [a + 1.45, 0]]);
  const p = actPose(t, [{at: 0, pose: 'curious'}, {at: a + 1, pose: s.pose ?? 'surprised'}], seed);
  return <Svg W={W} H={H} bg={s.bg ?? 'plum'}>
    <g transform={`translate(${tall ? W / 2 : 1530} ${tall ? H + 300 : H + 330}) scale(${tall ? 1.35 : 1.42})`}><ellipse cx={0} cy={-470} rx={330} ry={300} fill={c.ring} opacity={0.35} /><Character pose={{...p, gx: tall ? 0 : -0.9, gy: -0.7}} id="fa" /></g>
    <text x={x} y={tall ? 560 : 520} fontFamily="PoppinsB" fontSize={size * (1 + land * 0.05)} fill={COL.yellow} textAnchor={tall ? 'middle' : 'start'} opacity={kf(t, [[a, 0], [a + 0.2, 1]])}>{tx(s.prefix)}{fmt(v)}{tx(s.suffix)}</text>
    <Text x={x} y={tall ? 690 : 640} text={tx(s.label)} max={tall ? 900 : 1050} size={tall ? 66 : 64} rows={3} anchor={tall ? 'middle' : 'start'} fill={c.text} o={kf(t, [[a + 0.7, 0], [a + 1.1, 1]])} />
    <Source W={W} H={tall ? H * 0.31 : H} text={tall ? undefined : s.source} fill={c.text} />
    {tall && s.source && <text x={W / 2} y={265} textAnchor="middle" fontFamily="PoppinsB" fontSize={34} fill={c.soft}>{s.source}</text>}
  </Svg>;
};

/** Honest bars from zero. title, unit, max, items: icon, name, value, on, hot; source */
export const Bars: React.FC = () => {
  const {s, t, W, H, tall, cue, tx, lang} = useScene(), c = BG[s.bg] ?? BG.sand;
  const n = s.items.length, max = s.max ?? Math.max(...s.items.map((i: any) => i.value)) * 1.1, x0 = tall ? 90 : 420, len = (tall ? 760 : 1120), top = tall ? 640 : 330, step = tall ? 330 : Math.min(260, 620 / n), bh = tall ? 96 : Math.min(104, step * 0.45);
  return <Svg W={W} H={H} bg={s.bg ?? 'sand'}>
    <Text x={tall ? W / 2 : 110} y={tall ? 330 : 170} text={tx(s.title)} max={W * 0.86} size={tall ? 70 : 66} rows={2} fill={c.text} anchor={tall ? 'middle' : 'start'} o={kf(t, [[0.15, 0], [0.45, 1]])} />
    {s.items.map((it: any, i: number) => {
      const a = cue(it.on, (it.add ?? 0) + i * 0.35), k = pop(t, cue(0, 0.1 + i * 0.25)), g = kf(t, [[a, 0], [a + 0.9, 1, 'out']]), y = top + i * step, w = Math.max(bh * 0.4, (len * it.value * g) / max), col = it.hot ? COL.coral : COL.navy;
      const num = (it.value * g).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', {maximumFractionDigits: s.decimals ?? 0});
      return <g key={i}>
        <g transform={`translate(${tall ? 150 : 250} ${tall ? y - 62 : y + bh / 2 + 16}) scale(${k})`}><circle r={tall ? 66 : 92} fill={c.ring} /><Icon name={it.icon} s={tall ? 0.85 : 1.15} /></g>
        <Text x={tall ? 240 : x0} y={tall ? y - 44 : y - 16} text={tx(it.name)} max={tall ? 760 : 1200} size={tall ? 52 : 46} rows={1} anchor="start" fill={c.text} o={Math.min(1, k)} />
        <rect x={x0} y={y + 8} width={len} height={bh} rx={bh / 2} fill={c.text} opacity={0.1} /><rect x={x0} y={y + 8} width={w} height={bh} rx={bh / 2} fill={col} opacity={g > 0 ? 1 : 0} />
        <text x={Math.min(x0 + w + 24, W - 20)} y={y + 8 + bh * 0.68} fontFamily="PoppinsB" fontSize={tall ? 56 : 58} fill={it.hot ? '#B93E1C' : c.text} opacity={g > 0.05 ? 1 : 0} textAnchor={x0 + w + 240 > W ? 'end' : 'start'}>{x0 + w + 240 > W ? '' : `${num} ${tx(s.unit)}`}</text>
        {x0 + w + 240 > W && <text x={x0 + w - 36} y={y + 8 + bh * 0.68} fontFamily="PoppinsB" fontSize={tall ? 56 : 58} fill={COL.cream} textAnchor="end">{num} {tx(s.unit)}</text>}
      </g>; })}
    <Source W={W} H={H} text={s.source} fill={c.text} />
  </Svg>;
};

/** Cause and effect, 2 to 4 steps. items: icon, name, on */
export const Chain: React.FC = () => {
  const {s, t, W, H, tall, cue, tx} = useScene(), c = BG[s.bg] ?? BG.navy, n = s.items.length;
  const R = tall ? (n > 3 ? 105 : 130) : n > 3 ? 145 : 175, P = (i: number) => (tall ? [330, H * 0.42 + (i - (n - 1) / 2) * (n > 3 ? 310 : 370)] : [W / 2 + (i - (n - 1) / 2) * (n > 3 ? 440 : 560), 470]);
  return <Svg W={W} H={H} bg={s.bg ?? 'navy'}>
    {s.title && <Text x={W / 2} y={tall ? 190 : 140} text={tx(s.title)} max={W * 0.86} size={tall ? 66 : 62} fill={c.text} />}
    {s.items.map((it: any, i: number) => {
      const a = cue(it.on ?? i, it.add ?? 0), k = pop(t, a), [x, y] = P(i), nx = i ? P(i - 1) : [0, 0], l = kf(t, [[a - 0.35, 0], [a, 1]]);
      const x1 = tall ? x : nx[0] + R + 22, y1 = tall ? nx[1] + R + 16 : y, x2 = tall ? x : x - R - 30, y2 = tall ? y - R - 24 : y;
      return <g key={i}>{i > 0 && l > 0 && <><path d={`M${x1},${y1} L${lerp(x1, x2, l)},${lerp(y1, y2, l)}`} stroke={c.soft} strokeWidth={11} strokeLinecap="round" />
        {l >= 1 && <path transform={`translate(${x2} ${y2}) rotate(${tall ? 90 : 0})`} d="M-22,-22 L4,0 L-22,22" stroke={c.soft} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />}</>}
        <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={R} fill={c.ring} /><circle r={R - 13} fill={c.plate} /><Icon name={it.icon} s={R / 82} r={Math.sin(t * 3 + i) * 3} /></g>
        <Text x={tall ? x + R + 48 : x} y={tall ? y : y + R + 74} mid={tall} text={tx(it.name)} max={tall ? 520 : n > 3 ? 400 : 510} size={tall ? 60 : 52} rows={2} anchor={tall ? 'start' : 'middle'} fill={c.text} o={Math.min(1, k)} /></g>; })}
    <Source W={W} H={H} text={s.source} fill={c.text} />
  </Svg>;
};

/** "7 in 10 people". total (max 20), value, label, on */
export const Crowd: React.FC = () => {
  const {s, t, W, H, tall, cue, tx} = useScene(), c = BG[s.bg] ?? BG.teal, n = s.total ?? 10, cols = tall ? 5 : Math.min(10, n), rows = Math.ceil(n / cols), a = cue(s.on ?? 0, s.add ?? 0.5);
  const gx = tall ? 195 : 172, gy = 400;
  return <Svg W={W} H={H} bg={s.bg}>
    <Text x={W / 2} y={tall ? 330 : 165} text={tx(s.label)} max={W * 0.84} size={tall ? 84 : 76} rows={2} fill={c.text} o={kf(t, [[a, 0], [a + 0.4, 1]])} />
    {Array.from({length: n}, (_, i) => { const r = Math.floor(i / cols), hit = i < s.value, on = pop(t, a + i * 0.09, 0.28), k = pop(t, 0.05 + i * 0.05);
      const p = actPose(t, [{at: 0, pose: 'neutral'}, {at: a + i * 0.09, pose: hit ? s.pose ?? 'proud' : 'neutral'}], i);
      return <g key={i} transform={`translate(${W / 2 + (i - r * cols - (cols - 1) / 2) * gx} ${(tall ? 1010 : rows > 1 ? 560 : 830) + r * gy}) scale(${0.52 * k})`}>
        {hit && on > 0 ? <g transform={`scale(${0.9 + on * 0.1})`}><Character pose={p} id={`c${i}`} /></g> : <Character pose={p} id={`c${i}`} shade={c.ring} />}</g>; })}
    <Source W={W} H={H} text={s.source} fill={c.text} />
  </Svg>;
};

/** A chapter question. text, pose */
export const Question: React.FC = () => {
  const {s, t, W, H, tall, tx, seed, cue} = useScene(), c = BG[s.bg] ?? BG.plum;
  const f = fit(tx(s.text), tall ? 900 : 1010, tall ? 128 : 124, 4), up = kf(t, [[0.1, 500], [0.6, 0, 'back']]);
  const p = actPose(t, [{at: 0, pose: s.pose ?? 'think'}], seed);
  return <Svg W={W} H={H} bg={s.bg ?? 'plum'}>
    <g transform={`translate(${tall ? W / 2 : 1520} ${(tall ? H + 230 : H + 260) + up}) scale(${tall ? 1.45 : 1.45})`}><ellipse cy={-480} rx={330} ry={310} fill={c.ring} opacity={0.35} /><Character pose={p} id="q" /></g>
    <g fontFamily="PoppinsB" fontSize={f.size} fill={c.text} textAnchor={tall ? 'middle' : 'start'}>{f.lines.map((l, i) => { const o = kf(t, [[cue(0) + i * 0.22, 0], [cue(0) + 0.3 + i * 0.22, 1, 'out']]); return <text key={i} x={tall ? W / 2 : 110} y={(tall ? 430 : H / 2 - ((f.lines.length - 1) * f.size * 1.12) / 2 + f.size * 0.35) + i * f.size * 1.12 + (1 - o) * 36} opacity={o}>{l}</text>; })}</g>
  </Svg>;
};

const REGION: Record<string, [number, number, number, number]> = {front: [-96, -34, 46, 58], move: [-8, -84, 24, 44], touch: [34, -84, 26, 46], vision: [112, -34, 36, 46], hearing: [-6, 18, 52, 24], speech: [-84, 14, 34, 24], fear: [-26, 14, 20, 15], memory: [14, 12, 34, 14], sleep: [-8, 0, 18, 14], cerebellum: [90, 58, 58, 38]};
export const REGIONS = Object.keys(REGION);
/** A look inside the head. region, label, on, side icon (optional) */
export const Brain: React.FC = () => {
  const {s, t, W, H, tall, cue, tx} = useScene(), c = BG[s.bg] ?? BG.teal, a = cue(s.on ?? 0, s.add ?? 0), k = pop(t, a), [rx, ry, rw, rh] = REGION[s.region] ?? REGION.front;
  const S = (tall ? 1.32 : 1.28) * (1 + 0.03 * Math.sin(t * 0.6)), X = tall ? W / 2 : 700, Y = tall ? 800 : 545, px = X + (-8 + rx) * S, py = Y + (-68 + ry) * S, cb = s.region === 'cerebellum';
  const lx = tall ? W / 2 : 1440, ly = tall ? 260 : 380, bend = tall ? `M${px},${py - rh * S} Q${px},${ly + 160} ${lx},${ly + 66}` : `M${px + rw * S},${py} Q${1080},${py - 40} ${lx - textW(tx(s.label), 56) / 2 - 52},${ly}`;
  return <Svg W={W} H={H} bg={s.bg}>
    <defs><clipPath id="hc"><circle r={350} /></clipPath><clipPath id="bc"><path d="M-130,12 Q-162,-58 -102,-90 Q-72,-130 -10,-116 Q50,-136 96,-96 Q146,-70 136,-10 Q130,30 80,34 L-70,42 Q-116,46 -130,12 Z" /></clipPath></defs>
    <g transform={`translate(${X} ${Y}) scale(${S * kf(t, [[0, 0.85], [0.45, 1, 'back']])})`}>
      <circle r={350} fill={c.ring} /><circle r={328} fill={c.plate} />
      <g clipPath="url(#hc)"><g transform="translate(0 30)">
        <g fill={COL.dark}><path d="M-60,330 L-66,218 Q-150,232 -164,176 Q-148,154 -172,136 Q-158,116 -180,102 Q-172,84 -178,68 L-222,54 Q-236,34 -202,-18 Q-186,-52 -196,-90 Q-196,-236 0,-250 Q212,-250 224,-40 Q226,90 152,152 Q122,192 132,330 Z" /><path d="M-40,-236 Q-46,-306 12,-326 Q66,-336 70,-298 Q66,-272 38,-282 Q22,-286 34,-236 Z" /><path d="M-300,430 Q-250,316 -64,290 H134 Q300,316 340,430 Z" /></g>
        <ellipse cx={-122} cy={-8} rx={19} ry={25} fill="#C9F0D6" /><circle cx={-129} cy={-6} r={9} fill={COL.dark} />
        <path d="M48,-60 Q56,60 60,330" stroke={COL.cream} strokeWidth={24} fill="none" opacity={0.7} />
        <g transform="translate(-8 -98)">
          <path d="M-130,12 Q-162,-58 -102,-90 Q-72,-130 -10,-116 Q50,-136 96,-96 Q146,-70 136,-10 Q130,30 80,34 L-70,42 Q-116,46 -130,12 Z" fill={COL.yellow} />
          <ellipse cx={90} cy={58} rx={56} ry={36} fill={cb && k > 0.1 ? COL.coral : '#D98F1F'} />
          {!cb && <g clipPath="url(#bc)"><ellipse cx={rx} cy={ry} rx={rw * k} ry={rh * k} fill={COL.coral} /></g>}
          <path d="M-104,-30 q26,-26 46,2 q18,22 42,-2 M-70,-84 q8,30 40,22 M-6,-88 q-4,34 34,32 q34,-4 28,-34 M50,-26 q18,-26 44,-6 M-92,18 q24,-22 48,0 M-14,14 q22,-26 50,-2 M70,14 q14,-14 34,-6" stroke="#B07214" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8} />
          <path d="M46,46 Q90,32 134,46 M40,61 Q90,50 140,61 M48,75 Q90,68 132,75" stroke={cb && k > 0.1 ? '#A93A1A' : '#B07214'} strokeWidth={6} strokeLinecap="round" fill="none" />
          {k > 0 && [0, 1].map((i) => { const u = (t * 0.9 + i / 2) % 1; return <ellipse key={i} cx={rx} cy={ry} rx={rw * (1 + u * 0.9)} ry={rh * (1 + u * 0.9)} fill="none" stroke={COL.coral} strokeWidth={6} opacity={(1 - u) * Math.min(1, k)} />; })}
        </g></g></g>
    </g>
    {k > 0 && <path d={bend} stroke={COL.coral} strokeWidth={9} strokeLinecap="round" fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - kf(t, [[a, 0], [a + 0.6, 1]]))} />}
    <Pill x={lx} y={ly} text={tx(s.label)} size={tall ? 58 : 56} max={tall ? 800 : 480} k={pop(t, a + 0.35)} />
    <Source W={W} H={H} text={s.source} fill={c.text} />
  </Svg>;
};

/** YouTube cover, 1280 x 720. ep.thumb: text, pose, icon, bg */
export const Thumb: React.FC<{ep: any; lang: 'en' | 'de'}> = ({ep, lang}) => {
  if (ep.thumb.scene) {   // a drawn moment of this episode instead of the standard cover
    const th = ep.thumb, side = th.side ?? 'left', big = fit(typeof th.text === 'object' ? th.text[lang] : th.text ?? '', 560, 150, 3), at = th.time ?? 1.2;
    const s = {id: 'thumb', type: 'story', lines: [{en: '', de: '', tr: ''}], ...th.scene, word: undefined, source: undefined}, p = {id: 'thumb', frames: 150, warp: null, lines: [{id: 'thumb-1', start: 0, dur: 5}]};
    return <AbsoluteFill><SceneCtx.Provider value={{s, p, lang, seed: 0}}><Story still={at} /></SceneCtx.Provider>
      <AbsoluteFill><svg width={1280} height={720}><g fontFamily="PoppinsB" fontSize={big.size} fill={th.color ?? '#FFD66B'} textAnchor={side === 'left' ? 'start' : 'end'}>{th.text && big.lines.map((l: string, i: number) => <text key={i} x={side === 'left' ? 50 : 1230} y={Math.max(big.lines.length * big.size * 0.525 + 34, Math.min(690 - big.lines.length * big.size * 0.525, (th.y ?? 0.3) * 720)) + (i - (big.lines.length - 1) / 2) * big.size * 1.05 + big.size * 0.35} stroke="#1B1030" strokeWidth={26} paintOrder="stroke" strokeLinejoin="round">{l}</text>)}</g></svg></AbsoluteFill></AbsoluteFill>;
  }
  const th = ep.thumb, c = BG[th.bg] ?? BG.plum, f = fit(typeof th.text === 'object' ? th.text[lang] : th.text, 640, 150, 3), p = actPose(0.6, [{at: 0, pose: th.pose ?? 'surprised'}], 1);
  return <Svg W={1280} H={720} bg={th.bg ?? 'plum'}>
    <g transform="translate(1090 905) scale(1.42)"><Character pose={p} shade={c.b} id="ts" /></g>
    <g transform="translate(925 930) scale(1.4)"><Character pose={{...p, gx: -0.5}} id="tm" /></g>
    {th.icon && <g transform="translate(175 590) rotate(-6)"><circle r={98} fill={c.ring} /><circle r={98} fill="none" stroke={COL.cream} strokeWidth={9} /><Icon name={th.icon} s={1.3} /></g>}
    <g fontFamily="PoppinsB" fontSize={f.size} fill={COL.yellow}>{f.lines.map((l, i) => <text key={i} x={56} y={(th.icon ? 262 : 360) - ((f.lines.length - 1) * f.size * 1.05) / 2 + f.size * 0.35 + i * f.size * 1.05} stroke={c.b} strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">{l}</text>)}</g>
  </Svg>;
};
