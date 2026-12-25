import React from 'react';
import {lerp} from './anim';

export type Hand = 'relax' | 'point' | 'grip';
export type Pose = {
  sx: number; sy: number;            // squash and stretch, from the feet
  lift: number;                      // hop height
  lean: number;                      // upper body, degrees
  head: number; headX: number; headY: number;
  hair: number;                      // tuft sway, degrees
  lx: number; ly: number; rx: number; ry: number; // hand targets (screen left / right)
  lb: number; rb: number;            // elbow side
  lh: Hand; rh: Hand;
  la: number; ra: number;            // extra hand rotation
  flx: number; fly: number; frx: number; fry: number; // feet
  gx: number; gy: number;            // gaze, -1..1
  lid: number; joy: number;          // eyelid 0..1, laughing eyes 0..1
  brow: number; browTilt: number;
  mw: number; mo: number; mc: number; // mouth width, open, curve
  blush: number;
  rf: number;                        // 1 = right arm in front of body and head
};
export const REST: Pose = {
  sx: 1, sy: 1, lift: 0, lean: 0, head: 0, headX: 0, headY: 0, hair: 0,
  lx: -112, ly: -190, rx: 112, ry: -190, lb: 1, rb: -1, lh: 'relax', rh: 'relax', la: 0, ra: 0,
  flx: -46, fly: 0, frx: 46, fry: 0, gx: 0, gy: 0, lid: 0.12, joy: 0, brow: 0, browTilt: 0,
  mw: 24, mo: 0, mc: 5, blush: 0.25, rf: 0,
};
export const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(a) as (keyof Pose)[])
    o[key] = typeof a[key] === 'number' ? lerp(a[key] as number, b[key] as number, k) : k < 0.5 ? a[key] : b[key];
  return o;
};

const BASE = {
  skin: '#D98E63', skinD: '#B96D4A', hair: '#2A1B3D', hairL: '#4A3266',
  knit: '#F4B63F', knitD: '#D98F1F', rib: '#E5A02C', pants: '#33366B', pantsD: '#262852',
  shoe: '#F6EBDD', sole: '#E4572E', white: '#FFFAF0', ink: '#23152F', mouth: '#6B1D34', tongue: '#EE7674',
};

/** Another person in the same drawing style. */
export type Look = {colors?: Partial<typeof BASE>; hair?: 'tuft' | 'long' | 'bun' | 'curly' | 'bald' | 'spiky'; glasses?: boolean; beard?: string; k?: number};
export const LOOKS: Record<string, Look> = {
  moti: {},
  mia: {hair: 'long', colors: {skin: '#8C5A3C', skinD: '#6F4229', hair: '#1E1424', hairL: '#3D2A4A', knit: '#F0623A', knitD: '#C24421', rib: '#D9522D', pants: '#2E8A70', pantsD: '#22705A', sole: '#33366B'}},
  ben: {hair: 'curly', colors: {skin: '#F0BE98', skinD: '#D99C74', hair: '#B5532A', hairL: '#D97845', knit: '#5CB0A6', knitD: '#3A857C', rib: '#4A9A90', pants: '#7A4A5C', pantsD: '#5E3646', sole: '#F4B63F'}},
  opa: {hair: 'bald', glasses: true, beard: '#E9E4F0', colors: {skin: '#EDB88F', skinD: '#D0946C', hair: '#D8D2E2', hairL: '#FFFFFF', knit: '#7A6FA5', knitD: '#574D80', rib: '#675C93', pants: '#5B4A3E', pantsD: '#463830', sole: '#8A5238'}},
  oma: {hair: 'bun', glasses: true, colors: {skin: '#C98A64', skinD: '#A96A48', hair: '#C9C2D6', hairL: '#EFEAF6', knit: '#CB92A4', knitD: '#A3657A', rib: '#B77A8E', pants: '#33366B', pantsD: '#262852', sole: '#CB92A4'}},
  doc: {hair: 'spiky', glasses: true, colors: {skin: '#A86F48', skinD: '#8A5535', hair: '#23152F', hairL: '#4A3266', knit: '#F4F1EA', knitD: '#C9CFD6', rib: '#DEDCD6', pants: '#5CA39B', pantsD: '#47857E', sole: '#5CA39B'}},
  kid: {k: 0.62, hair: 'spiky', colors: {skin: '#F0BE98', skinD: '#D99C74', hair: '#D9A24A', hairL: '#FFD66B', knit: '#6FBBD3', knitD: '#4893AC', rib: '#5AA7C0', pants: '#E4572E', pantsD: '#B93E1C'}},
  boss: {hair: 'bun', colors: {skin: '#5E3B2A', skinD: '#47291C', hair: '#171019', hairL: '#3A2A3E', knit: '#33366B', knitD: '#23264F', rib: '#2B2E5C', pants: '#23152F', pantsD: '#190E22', sole: '#FFD66B'}},
};

const elbow = (sx: number, sy: number, hx: number, hy: number, side: number, L: number) => {
  const dx = hx - sx, dy = hy - sy;
  const d = Math.min(Math.hypot(dx, dy) || 1, L * 1.98);
  const h = Math.sqrt(Math.max(0, L * L - (d * d) / 4));
  const n = Math.hypot(dx, dy) || 1;
  return [sx + dx / 2 + (-dy / n) * h * side, sy + dy / 2 + (dx / n) * h * side];
};
const limb = (sx: number, sy: number, ex: number, ey: number, hx: number, hy: number, k = 0.78) =>
  `M${sx},${sy} C${lerp(sx, ex, k)},${lerp(sy, ey, k)} ${lerp(hx, ex, k)},${lerp(hy, ey, k)} ${hx},${hy}`;

const HandShape: React.FC<{kind: Hand; skin: string; dark: string; flip: number}> = ({kind, skin, dark, flip}) => {
  const f = {stroke: skin, strokeWidth: 15, strokeLinecap: 'round' as const, fill: 'none'};
  return (
    <g transform={`scale(1 ${flip})`}>
      {kind === 'point' && <path d="M14,-6 L52,-8" {...f} />}
      <ellipse cx={12} cy={0} rx={24} ry={21} fill={skin} />
      {kind === 'relax' && <>
        <path d="M20,-10 L41,-8 M22,2 L44,3 M18,12 L38,14" {...f} />
        <path d="M6,-14 Q14,-30 25,-27" {...f} strokeWidth={13} />
      </>}
      {kind !== 'relax' && <>
        <path d="M30,-1 q-10,2 -15,0 M29,8 q-9,3 -14,1" stroke={dark} strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M4,-13 Q14,-24 25,-17" {...f} strokeWidth={13} />
      </>}
    </g>
  );
};

/** `shade` draws the same body as one flat silhouette, so the shadow always matches the rig. */
export const Character: React.FC<{pose: Pose; shade?: string; id?: string; heldL?: React.ReactNode; heldR?: React.ReactNode; prop?: React.ReactNode; look?: Look; children?: React.ReactNode}> =
({pose: p, shade, id = 'm', heldL, heldR, prop, look = {}, children}) => {
  const C = {...BASE, ...look.colors}, hair = look.hair ?? 'tuft';
  const c = shade ? (Object.fromEntries(Object.keys(C).map((k) => [k, shade])) as typeof C) : C;
  const real = !shade;
  const Arm = ({s}: {s: -1 | 1}) => {
    const L = s < 0;
    const x0 = 66 * s, y0 = -352, hx = L ? p.lx : p.rx, hy = L ? p.ly : p.ry;
    const [ex, ey] = elbow(x0, y0, hx, hy, L ? p.lb : p.rb, 108);
    const ang = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI + (L ? p.la : p.ra);
    const rad = (ang * Math.PI) / 180;
    return (
      <g>
        <path d={limb(x0, y0, ex, ey, hx, hy)} stroke={L ? c.knit : c.rib} strokeWidth={50} strokeLinecap="round" fill="none" />
        <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>
          {L ? heldL : heldR}
          <g transform="translate(14 0)"><HandShape kind={L ? p.lh : p.rh} skin={c.skin} dark={c.skinD} flip={Math.cos(rad) < 0 ? -1 : 1} /></g>
          <rect x={-10} y={-27} width={24} height={54} rx={11} fill={c.knitD} />
        </g>
      </g>
    );
  };
  const Leg = ({s}: {s: -1 | 1}) => {
    const fx = s < 0 ? p.flx : p.frx, fy = s < 0 ? p.fly : p.fry;
    const hipX = 34 * s;
    const [kx, ky] = elbow(hipX, -185, fx, fy - 26, s, 82);
    return (
      <g>
        <path d={limb(hipX, -185, kx, ky, fx, fy - 30, 0.7)} stroke={s < 0 ? c.pants : c.pantsD} strokeWidth={54} strokeLinecap="round" fill="none" />
        <g transform={`translate(${fx} ${fy})`}>
          <path d={`M${-26 * s},-4 L${-26 * s},-30 Q${-24 * s},-44 ${0},-42 Q${22 * s},-40 ${34 * s},-26 Q${52 * s},-18 ${50 * s},-4 Z`} fill={c.shoe} />
          <path d={`M${-27 * s},-6 L${51 * s},-6`} stroke={c.sole} strokeWidth={12} strokeLinecap="round" />
          {real && <path d={`M${4 * s},-36 l${8 * s},8 M${15 * s},-33 l${8 * s},8`} stroke={C.sole} strokeWidth={4} strokeLinecap="round" />}
        </g>
      </g>
    );
  };
  const open = p.mo;
  const mouth = `M${-p.mw},0 Q0,${p.mc} ${p.mw},0 Q${p.mw * 0.9},${p.mc / 2 + open} 0,${p.mc / 2 + open} Q${-p.mw * 0.9},${p.mc / 2 + open} ${-p.mw},0 Z`;
  const Eye = ({s}: {s: -1 | 1}) => (
    <g transform={`translate(${42 * s} -516)`}>
      {p.joy > 0.5 ? (
        <path d={`M-24,8 Q0,${-26 * p.joy} 24,8`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />
      ) : (<>
        <clipPath id={`${id}e${s}`}><ellipse rx={27} ry={33} /></clipPath>
        <ellipse rx={27} ry={33} fill={C.white} />
        <g clipPath={`url(#${id}e${s})`}>
          <circle cx={p.gx * 13} cy={p.gy * 15 + 2} r={15} fill={C.ink} />
          <circle cx={p.gx * 13 - 5} cy={p.gy * 15 - 4} r={5} fill={C.white} />
          <rect x={-30} y={-36} width={60} height={72 * p.lid} fill={C.skinD} />
          <path d={`M-30,${-36 + 72 * p.lid} H30`} stroke={C.ink} strokeWidth={5} />
        </g>
      </>)}
      <path d={`M-23,${-46 - p.brow * 7 + p.browTilt * 9 * s} Q0,${-58 - p.brow * 8} 23,${-46 - p.brow * 7 - p.browTilt * 9 * s}`} stroke={C.hair} strokeWidth={10} strokeLinecap="round" fill="none" />
    </g>
  );
  return (
    <g transform={`translate(0 ${-p.lift}) scale(${p.sx} ${p.sy})`}>
      <Leg s={1} /><Leg s={-1} />
      <g transform={`rotate(${p.lean} 0 -190)`}>
        {p.rf < 0.5 && <Arm s={1} />}
        {real && <clipPath id={`${id}b`}><path d="M-62,-396 Q-98,-384 -100,-300 Q-104,-230 -92,-176 Q0,-150 92,-176 Q104,-230 100,-300 Q98,-384 62,-396 Z" /></clipPath>}
        <path d="M-62,-396 Q-98,-384 -100,-300 Q-104,-230 -92,-176 Q0,-150 92,-176 Q104,-230 100,-300 Q98,-384 62,-396 Z" fill={c.knit} />
        {real && <g clipPath={`url(#${id}b)`}>
          <path d="M46,-410 Q24,-280 50,-140 L130,-140 V-410 Z" fill={C.rib} />
          <path d="M-110,-204 Q0,-176 110,-204 V-140 H-110 Z" fill={C.knitD} />
          {[-84, -63, -42, -21, 0, 21, 42, 63, 84].map((x) => <path key={x} d={`M${x},-190 v26`} stroke={C.rib} strokeWidth={5} strokeLinecap="round" />)}
          {[-330, -285, -240].flatMap((y, r) => [-66, -30, 6, 42].map((x) => (
            <path key={`${x}${y}`} d={`M${x + (r % 2) * 18},${y} l8,10 l8,-10`} stroke={C.rib} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.75} />)))}
        </g>}
        <g transform={`translate(${p.headX} ${p.headY}) rotate(${p.head} 0 -400)`}>
          {hair === 'long' && <path d="M-124,-540 Q-176,-420 -146,-330 Q-60,-360 0,-356 Q60,-360 146,-330 Q176,-420 124,-540 Z" fill={c.hair} />}
          {hair === 'bun' && <circle cx={8} cy={-690} r={50} fill={c.hair} />}
          {hair === 'curly' && [[-108, -560], [-92, -620], [-44, -664], [14, -676], [70, -654], [110, -606], [124, -548]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={42} fill={c.hair} />)}
          {hair === 'spiky' && <path d="M-122,-560 L-128,-668 L-72,-634 L-46,-712 L-4,-650 L42,-716 L62,-644 L126,-672 L122,-560 Z" fill={c.hair} />}
          {hair !== 'bald' && <path d="M-122,-500 Q-150,-640 -30,-664 Q100,-680 128,-570 Q138,-500 112,-462 L-104,-452 Z" fill={c.hair} />}
          {hair === 'tuft' && <g transform={`rotate(${p.hair} 10 -650)`}>
            <path d="M-26,-640 Q-34,-706 14,-722 Q62,-732 66,-696 Q64,-672 40,-680 Q24,-684 30,-640 Z" fill={c.hair} />
          </g>}
          <ellipse cx={-114} cy={-500} rx={20} ry={27} fill={c.skin} /><ellipse cx={114} cy={-500} rx={20} ry={27} fill={c.skinD} />
          {real && <clipPath id={`${id}h`}><path d="M-112,-520 Q-112,-630 0,-630 Q112,-630 112,-520 Q112,-398 0,-398 Q-112,-398 -112,-520 Z" /></clipPath>}
          <path d="M-112,-520 Q-112,-630 0,-630 Q112,-630 112,-520 Q112,-398 0,-398 Q-112,-398 -112,-520 Z" fill={c.skin} />
          {real && <>
            <g clipPath={`url(#${id}h)`}>
              <path d="M84,-640 Q112,-500 40,-396 H130 V-640 Z" fill={C.skinD} opacity={0.55} />
              <ellipse cx={-70} cy={-462} rx={23} ry={14} fill="#EE6C5B" opacity={p.blush} /><ellipse cx={70} cy={-462} rx={23} ry={14} fill="#EE6C5B" opacity={p.blush} />
            </g>
            <Eye s={-1} /><Eye s={1} />
            <path d="M-3,-496 Q15,-476 -5,-472" stroke={C.skinD} strokeWidth={7} strokeLinecap="round" fill="none" />
            <g transform={`translate(0 ${-446 - open * 0.45})`}>
              {open > 3 ? <>
                <clipPath id={`${id}mo`}><path d={mouth} /></clipPath>
                <path d={mouth} fill={C.mouth} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
                <g clipPath={`url(#${id}mo)`}>
                  <ellipse cx={0} cy={p.mc / 2 + open} rx={p.mw * 0.6} ry={open * 0.42} fill={C.tongue} />
                  <rect x={-p.mw} y={-4} width={p.mw * 2} height={p.mc / 2 + 11} fill={C.white} />
                </g>
              </> : <path d={`M${-p.mw},0 Q0,${p.mc * 2} ${p.mw},0`} stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none" />}
            </g>
          </>}
          {hair === 'bald' ? <path d="M-118,-470 Q-132,-560 -104,-590 Q-112,-540 -106,-476 Z M118,-470 Q132,-560 104,-590 Q112,-540 106,-476 Z" fill={c.hair} />
            : <path d="M-118,-520 Q-128,-650 6,-652 Q122,-650 120,-532 Q104,-590 58,-604 Q-40,-560 -96,-590 Q-112,-566 -118,-520 Z" fill={c.hair} />}
          {real && look.beard && <path d="M-108,-476 Q-104,-372 0,-364 Q104,-372 108,-476 Q80,-428 34,-440 Q0,-466 -34,-440 Q-80,-428 -108,-476 Z M-34,-416 Q0,-398 34,-416 Q0,-430 -34,-416 Z" fillRule="evenodd" fill={look.beard} />}
          {real && look.glasses && <g fill="none" stroke={C.ink} strokeWidth={7}><circle cx={-42} cy={-512} r={38} /><circle cx={42} cy={-512} r={38} /><path d="M-6,-516 H6" /></g>}
          {real && hair !== 'bald' && <path d="M-60,-618 Q-10,-600 40,-622" stroke={C.hairL} strokeWidth={8} strokeLinecap="round" fill="none" />}
          {children}
        </g>
        <path d="M-52,-398 Q0,-374 52,-398" stroke={c.knitD} strokeWidth={30} strokeLinecap="round" fill="none" />
        {p.rf >= 0.5 && <Arm s={1} />}
        {prop}
        <Arm s={-1} />
      </g>
    </g>
  );
};

export const Feather: React.FC<{shade?: string}> = ({shade}) => (
  <g>
    <path d="M-34,0 H30" stroke={shade ?? '#F6EBDD'} strokeWidth={7} strokeLinecap="round" />
    <path d="M26,0 Q60,-40 128,-30 Q176,-20 190,6 Q150,38 90,34 Q50,30 26,0 Z" fill={shade ?? '#E4572E'} />
    {!shade && <><path d="M28,0 Q100,-6 172,4" stroke="#F6EBDD" strokeWidth={5} strokeLinecap="round" fill="none" />
    <path d="M70,-3 l22,-19 M100,-3 l22,-17 M76,0 l20,20 M108,1 l18,18" stroke="#B93E1C" strokeWidth={4} strokeLinecap="round" /></>}
  </g>
);
