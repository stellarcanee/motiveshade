import React from 'react';
import {AbsoluteFill} from 'remotion';
import {blinks, kf, lerp} from '../anim';
import {Character, LOOKS, mix, Pose} from '../Character';
import {laugh} from '../laugh';
import {pose} from '../poses';
import {Obj} from '../objects';
import {PLACES} from '../sets';
import {COL, fit, Text, textW} from '../ui';
import {useScene} from '../ctx';

// One staged moment, described in video.json: place + cast + objects + camera. See CLAUDE.md, "Story scenes".
const GY = 960, WALL = 925;
type When = {on?: number; add?: number};
type Act = When & {pose?: string; do?: string; x?: number; y?: number; look?: number; dur?: number; hold?: string | null; wear?: string[]};
type Person = {who: string; id?: string; x: number; y?: number; k?: number; wear?: string[]; acts?: Act[]; behind?: boolean};
type Thing = {n: string; id?: string; x: number; y?: number; size?: number; r?: number; paint?: string; flip?: boolean; front?: boolean; mid?: boolean; acts?: (When & {x?: number; y?: number; size?: number; r?: number; do?: string; dur?: number; to?: string})[]; from?: When};
const HATS: Record<string, [number, number, number]> = {'top-hat': [0, -690, 220], crown: [0, -676, 170], headphone: [0, -572, 290], 'graduation-cap': [0, -660, 250], 'billed-cap': [10, -640, 220], 'womans-hat': [0, -640, 280], sunglasses: [0, -512, 190], glasses: [0, -512, 190], goggles: [0, -512, 200], 'military-helmet': [0, -640, 250], 'rescue-workers-helmet': [0, -640, 250], scarf: [0, -370, 190], ribbon: [70, -640, 110], 'cowboy-hat-face': [0, -520, 300], 'party-popper': [0, -690, 120]};

const Sil: React.FC<{p: Pose; color: string; id: string; t: number; look: number; eyes: number; prop?: React.ReactNode}> = ({p, color, id, t, look, eyes, prop}) => {
  const lid = 1 - blinks(t % 3.7, [2.4]);
  return <Character pose={p} shade={color} id={id} prop={prop}>{eyes > 0 && [-40, 40].map((x) => <g key={x}>{p.joy > 0.5 ? <path d={`M${x - 20},-494 Q${x + 2},-522 ${x + 24},-494`} stroke="#C9F0D6" strokeWidth={9} strokeLinecap="round" fill="none" /> : <><ellipse cx={x + 4} cy={-500} rx={20} ry={26 * lid + 2} fill="#C9F0D6" /><circle cx={x + 4 + look * 9} cy={-497} r={lid > 0.5 ? 9 : 0} fill={color} /></>}</g>)}
    {p.mo > 6 && <ellipse cx={0} cy={-446 + p.mo * 0.05} rx={p.mw} ry={p.mo * 0.5} fill="#C9F0D6" />}</Character>;
};

/** Position, pose and held object of one person at time t. Walks by itself when `x` changes. */
const perform = (t: number, who: Person, cue: (on?: number, add?: number) => number, seed: number) => {
  const acts = who.acts?.length ? who.acts : [{pose: 'neutral'} as Act];
  let p = pose(acts[0].pose ?? 'neutral'), x = who.x, y = who.y ?? 0, rot = 0, look = acts[0].look ?? 0, hold = acts[0].hold ?? null, wear = acts[0].wear ?? who.wear ?? [], act = acts[0].do ?? '', since = 0, k = 1, prev = act, wave = acts[0].pose === 'wave' ? 1 : 0, L = acts[0].pose === 'laugh' ? 1 : 0, sc = acts[0].pose === 'scared' ? 1 : 0, walk = 0, dir = 1;
  acts.forEach((a, i) => {
    const at = i ? cue(a.on, a.add ?? 0) : -9; if (t < at - 0.12) return;
    if (i && a.pose) { const m = kf(t, [[at - 0.12, 0], [at + 0.22, 1, 'back']]), on = (n: string) => (a.pose === n ? 1 : 0); p = mix(p, pose(a.pose), m); wave += (on('wave') - wave) * m; L += (on('laugh') - L) * m; sc += (on('scared') - sc) * m; }
    if (i && (a.x != null || a.y != null)) { const x1 = a.x ?? x, d = a.dur ?? Math.max(0.5, Math.min(2.2, Math.abs(x1 - x) / 420)), m = kf(t, [[at, 0], [at + d, 1]]); if (m > 0 && m < 1 && Math.abs(x1 - x) > 20) { walk = Math.min(1, m * 8, (1 - m) * 8); dir = Math.sign(x1 - x); } x = lerp(x, x1, m); y = lerp(y, a.y ?? y, m); }
    if (a.look != null) look = lerp(look, a.look, kf(t, [[at, 0], [at + 0.2, 1]]));
    if (a.hold !== undefined) hold = a.hold; if (a.wear) wear = a.wear;
    if (i) { prev = act; act = a.do ?? ''; since = at; k = prev === act ? 1 : kf(t, [[at, 0], [at + 0.35, 1]]); }
  });
  const u = t - since, b = Math.sin(t * 2.6 + seed);
  const moves = (name: string, w: number) => {
    if (w <= 0) return; const s = Math.sin(t * 9), f = Math.sin(t * 7.2);
    if (name === 'jump') { const j = Math.abs(Math.sin(t * 6)); p = {...p, lift: p.lift + j * 90 * w, sy: p.sy - (1 - j) * 0.08 * w, sx: p.sx + (1 - j) * 0.06 * w}; }
    if (name === 'hop') { const j = Math.max(0, Math.sin(Math.min(1, u / 0.5) * Math.PI)); p = {...p, lift: p.lift + j * 120, sy: p.sy + (u > 0.5 && u < 0.7 ? -0.08 : 0)}; }
    if (name === 'shake') { x += Math.sin(t * 46) * 7 * w; p = {...p, head: p.head + Math.sin(t * 41) * 3 * w}; }
    if (name === 'dance') p = {...p, lean: p.lean + f * 9 * w, head: p.head - f * 12 * w, lift: p.lift + Math.abs(f) * 34 * w, lx: lerp(p.lx, -170 - f * 30, w), ly: lerp(p.ly, -400 - f * 100, w), rx: lerp(p.rx, 170 - f * 30, w), ry: lerp(p.ry, -400 + f * 100, w), fly: p.fly - Math.max(0, f) * 40 * w, fry: p.fry - Math.max(0, -f) * 40 * w, hair: p.hair - f * 18 * w};
    if (name === 'nod') p = {...p, headY: p.headY + Math.max(0, Math.sin(t * 8)) * 12 * w};
    if (name === 'no') p = {...p, gx: Math.sin(t * 8) * w, headX: p.headX + Math.sin(t * 8) * 9 * w};
    if (name === 'talk') p = {...p, mo: Math.max(p.mo, (8 + Math.abs(Math.sin(t * 11)) * 16) * w), head: p.head + Math.sin(t * 3.1) * 3 * w, ry: p.ry + Math.sin(t * 4.3) * 16 * w};
    if (name === 'run') { p = {...p, lean: p.lean + 8 * w}; walk = Math.max(walk, w); }
    if (name === 'sit') { y += 130 * w; p = {...p, flx: lerp(p.flx, -120, w), frx: lerp(p.frx, 120, w), fly: lerp(p.fly, -130, w), fry: lerp(p.fry, -130, w)}; }
    if (name === 'lie') { rot = -90 * w; y += -95 * w; p = {...p, lx: lerp(p.lx, -112, w), ly: lerp(p.ly, -190, w), sy: p.sy + b * 0.012 * w}; }
    if (name === 'fall') { rot = 90 * kf(u, [[0, 0], [0.45, 1, 'in']]); y += -95 * kf(u, [[0, 0], [0.45, 1, 'in']]) - 30 * Math.max(0, Math.sin((u - 0.45) * 12)) * (u > 0.45 && u < 0.7 ? 1 : 0); }
    if (name === 'float') { y += (-120 + Math.sin(t * 1.8) * 26) * w; rot += Math.sin(t * 1.1) * 6 * w; }
    if (name === 'shrink') { p = {...p, sx: p.sx * lerp(1, 0.4, w), sy: p.sy * lerp(1, 0.4, w)}; }
    if (name === 'sneak') p = {...p, lean: p.lean + 14 * w, sy: p.sy - 0.07 * w, lift: p.lift + Math.abs(s) * 6 * w};
  };
  moves(prev, act === prev ? 0 : 1 - k); moves(act, k);
  if (walk > 0) { const s = Math.sin(t * 11) * walk; p = {...p, fly: p.fly - Math.max(0, s) * 40, fry: p.fry - Math.max(0, -s) * 40, flx: p.flx + s * 26, frx: p.frx + s * 26, lift: p.lift + Math.abs(s) * 10, lx: p.lx + s * 30, rx: p.rx + s * 30, lean: p.lean + dir * 4 * walk, gx: lerp(p.gx, dir * 0.9, walk)}; }
  p = {...p, sy: p.sy + b * 0.006, sx: p.sx - b * 0.004, head: p.head + Math.sin(t * 1.3 + seed) * 1.2, hair: p.hair + b * 2, gx: Math.max(-1, Math.min(1, p.gx + look)), lid: Math.max(p.lid, blinks((t + seed * 0.37) % 3.4, [1.6, 2.9])), ry: p.ry + wave * Math.sin(t * 13) * 14, rx: p.rx + wave * Math.sin(t * 13) * 26 + sc * Math.sin(t * 38) * 2.5, lx: p.lx + sc * Math.sin(t * 41) * 2.5};
  if (L > 0.02) p = laugh(p, t, L);
  return {p, x, y, rot, look, hold, wear, k: (who.k ?? 1) * (LOOKS[who.who]?.k ?? 1)};
};

const thing = (t: number, o: Thing, cue: (on?: number, add?: number) => number, seed: number) => {
  let x = o.x, y = o.y ?? GY, size = o.size ?? 220, r = o.r ?? 0, n = o.n, move = '', since = 0, born = o.from ? kf(t, [[cue(o.from.on, o.from.add ?? 0), 0], [cue(o.from.on, o.from.add ?? 0) + 0.32, 1, 'back']]) : 1, sx = 1, sy = 1;
  for (const a of o.acts ?? []) {
    const at = cue(a.on, a.add ?? 0); if (t < at) continue; const m = kf(t, [[at, 0], [at + (a.dur ?? 0.45), 1]]);
    x = lerp(x, a.x ?? x, m); y = lerp(y, a.y ?? y, m); size = lerp(size, a.size ?? size, m); r = lerp(r, a.r ?? r, m); if (a.do != null) { move = a.do; since = at; } if (a.to) n = a.to;
    if (a.do === 'gone') born *= 1 - kf(t, [[at, 0], [at + 0.25, 1]]);
  }
  const s = t + seed, u = t - since;
  if (move === 'shake') { x += Math.sin(s * 44) * 7; r += Math.sin(s * 39) * 5; }
  if (move === 'spin') r += u * 300;
  if (move === 'float') y += Math.sin(s * 2) * 20;
  if (move === 'bounce') { const j = Math.abs(Math.sin(u * 5)); y -= j * 70; sy = 0.9 + j * 0.12; sx = 1.08 - j * 0.1; }
  if (move === 'beat') { const j = Math.max(0, Math.sin(u * 7)) ** 3; sx = sy = 1 + j * 0.16; }
  if (move === 'swing') r += Math.sin(s * 3) * 14;
  if (move === 'drop') y -= 900 * (1 - kf(u, [[0, 0], [0.4, 1, 'in'], [0.52, 0.94], [0.64, 1]]));
  if (move === 'wiggle') r += Math.sin(s * 7) * 7;
  return {x, y, size, r, n, sx: sx * born, sy: sy * born};
};

const Fx: React.FC<{f: any; t: number; cue: any}> = ({f, t, cue}) => {
  const a = cue(f.on, f.add ?? 0), u = t - a, d = f.dur ?? 99, x = f.x ?? 960, y = f.y ?? 480; if (u < 0 || u > d) return null;
  const n = f.count ?? 14, out = Math.min(1, (d - u) * 3), rnd = (i: number, m: number) => ((i * 9301 + 49297 * m) % 233280) / 233280, one = (i: number, px: number, py: number, s: number, r: number, o = 1) => <g key={i} opacity={o * out}>{f.n ? <Obj n={f.n} x={px} y={py} size={(f.size ?? 80) * s} r={r} mid /> : <rect x={px - 11} y={py - 8} width={22} height={16} rx={4} transform={`rotate(${r} ${px} ${py})`} fill={['#F0623A', '#FFD66B', '#8FD0B4', '#8086CC', '#F0C3CF'][i % 5]} />}</g>;
  if (f.kind === 'burst') return <>{Array.from({length: n}, (_, i) => { const an = (i / n) * 6.283 + rnd(i, 3), v = (380 + rnd(i, 1) * 520) * (f.spread ?? 1), e = 1 - Math.exp(-u * 3); return one(i, x + Math.cos(an) * v * e, y + Math.sin(an) * v * e * 0.8 + u * u * 260, Math.min(1, u * 6), u * 200 * (rnd(i, 2) - 0.5) * 3, Math.max(0, 1 - u / 2.2)); })}</>;
  if (f.kind === 'rain') return <>{Array.from({length: n * 2}, (_, i) => { const sp = 260 + rnd(i, 1) * 260, q = ((u * sp + rnd(i, 2) * 1900) % 1900); return one(i, x - 1100 + rnd(i, 3) * 2200 + Math.sin(u * 2 + i) * 30, -900 + q, 0.7 + rnd(i, 4) * 0.6, u * 60 * (i % 2 ? 1 : -1), Math.min(1, u * 3)); })}</>;
  if (f.kind === 'rise') return <>{Array.from({length: Math.min(n, 9)}, (_, i) => { const q = (u * 0.45 + i / Math.min(n, 9)) % 1; if (u * 0.45 + i / 9 < 1 && u < i * 0.12) return null; return one(i, x + Math.sin(q * 6 + i * 2) * 70 + (rnd(i, 1) - 0.5) * 160, y - q * 430, 0.5 + q * 0.7, Math.sin(q * 5 + i) * 18, Math.sin(q * Math.PI)); })}</>;
  if (f.kind === 'orbit') return <>{Array.from({length: Math.min(n, 8)}, (_, i) => { const an = u * 2.2 + (i / Math.min(n, 8)) * 6.283; return one(i, x + Math.cos(an) * 210 * (f.spread ?? 1), y + Math.sin(an) * 70, 0.75 + 0.25 * Math.sin(an), 0); })}</>;
  if (f.kind === 'waves') return <>{[0, 1, 2].map((i) => { const q = (u * 0.9 + i / 3) % 1; return <circle key={i} cx={x} cy={y} r={50 + q * 330 * (f.spread ?? 1)} fill="none" stroke={f.color ?? '#FFD66B'} strokeWidth={13} opacity={(1 - q) * out} />; })}</>;
  if (f.kind === 'shock') return <>{Array.from({length: 12}, (_, i) => { const an = (i / 12) * 6.283, r0 = 190 + (i % 2) * 40, l = 90 * Math.min(1, u * 8); return <path key={i} d={`M${x + Math.cos(an) * r0},${y + Math.sin(an) * r0} L${x + Math.cos(an) * (r0 + l)},${y + Math.sin(an) * (r0 + l)}`} stroke={f.color ?? '#FFD66B'} strokeWidth={16} strokeLinecap="round" opacity={Math.max(0, 1 - u / (f.dur ?? 1.2))} />; })}</>;
  return null;
};

/** Speech or thought, always inside the picture. In a close shot there is no room above the head, so it moves beside the face. */
const Bubble: React.FC<{x: number; y: number; face?: {x: number; y: number; r: number}; avoid: number[]; t: number; a: number; z: number; text: string; think?: boolean; lo: number; hi: number; top: number; tall: boolean}> = ({tall, x, y, face, avoid, t, a, z, text, think, lo, hi, top}) => {
  const k = kf(t, [[a, 0], [a + 0.25, 1, 'back']]) * (1 - kf(t, [[z, 0], [z + 0.15, 1]])); if (k <= 0.01) return null;
  const box = (max: number) => { const f = fit(text, max, 58, 3); return {f, w: Math.max(...f.lines.map((l) => textW(l, f.size))) + 90, h: f.lines.length * f.size * 1.12 + 62}; };
  let {f, w, h} = box(Math.min(560, hi - lo - 140)), cx = Math.max(lo + w / 2 + 20, Math.min(hi - w / 2 - 20, x)), cy = y - h / 2 - 50, side = 0;
  if (cy - h / 2 < top + 16) {
    if (face && !tall && Math.max(face.x - lo, hi - face.x) - face.r > 280) {
      const L = face.x - face.r - lo, R = hi - face.x - face.r, crowd = (d: number) => avoid.filter((v) => Math.sign(v - face.x) === d && Math.abs(v - face.x) < face.r + 420).length;
      side = crowd(1) !== crowd(-1) && Math.min(L, R) > 230 ? (crowd(1) < crowd(-1) ? 1 : -1) : R > L ? 1 : -1;
      ({f, w, h} = box(Math.max(170, (side > 0 ? R : L) - 150))); cx = face.x + side * (face.r + 50 + w / 2); cy = Math.max(top + h / 2 + 24, face.y - h * 0.2);
    } else { cy = top + h / 2 + 24; }
  }
  cx = Math.max(lo + w / 2 + 14, Math.min(hi - w / 2 - 14, cx));
  const px = side && face ? face.x + side * face.r : x, py = side && face ? face.y + 30 : Math.max(y, cy + h / 2 + 36);
  return <g transform={`translate(${px} ${py}) scale(${k}) translate(${-px} ${-py})`}>
    {think ? <><circle cx={side ? px + side * 8 : px + 6} cy={py - 4} r={12} fill="#FFFAF0" /><circle cx={side ? px + side * 32 : px + 2} cy={side ? py - 14 : py - 34} r={20} fill="#FFFAF0" /></>
      : side ? <path d={`M${cx - side * (w / 2 - 14)},${cy - 24} L${px},${py} L${cx - side * (w / 2 - 14)},${cy + 26} Z`} fill="#FFFAF0" /> : <path d={`M${x - 26},${cy + h / 2 - 14} L${px},${py} L${x + 34},${cy + h / 2 - 14} Z`} fill="#FFFAF0" />}
    <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={think ? h / 2.2 : 34} fill="#FFFAF0" /><Text x={cx} y={cy} mid text={text} max={w} size={f.size} rows={3} fill={COL.ink} /></g>;
};

export const Story: React.FC<{s?: any; still?: number}> = ({still}) => {
  const {s, t: rt, W, H, tall, end, cue, tx, seed} = useScene(), t = still ?? rt, set = PLACES[s.set] ?? PLACES.livingroom;
  const cast: Person[] = s.cast ?? [], things: Thing[] = s.things ?? [];
  const P = cast.map((c, i) => ({c, ...perform(t, c, cue, seed + i * 3)})), T = things.map((o, i) => ({o, ...thing(t, o, cue, i)}));
  const spot = (f: any): [number, number] => {
    if (Array.isArray(f)) return f as [number, number];
    const a = P.find((q) => (q.c.id ?? q.c.who) === f); if (a) return [a.x + (Math.abs(a.rot) > 45 ? Math.sign(a.rot) * 300 * a.k : 0), GY + a.y - (Math.abs(a.rot) > 45 ? 60 : 400 * a.k)];
    const b = T.find((q) => (q.o.id ?? q.o.n) === f); return b ? [b.x, b.o.mid ? b.y : b.y - b.size / 2] : [960, 560];
  };
  const cams: any[] = s.camera?.length ? s.camera : [{at: [960, 575]}];
  let [cx, cy] = spot(cams[0].at ?? [960, 575]), z = cams[0].zoom ?? 1;
  cams.forEach((c, i) => { if (!i) return; const a = cue(c.on, c.add ?? 0), k = kf(t, [[a, 0], [a + (c.cut ? 0.001 : c.dur ?? 0.8), 1]]); if (k > 0) { const [x1, y1] = spot(c.at ?? [960, 575]); cx = lerp(cx, x1, k); cy = lerp(cy, y1, k); z = lerp(z, c.zoom ?? 1, k); } });
  z *= 1 + 0.035 * (t / end) * (seed % 2 ? 1 : -1) + (seed % 2 ? 0 : 0.035);   // the picture never stands completely still
  const quake = (s.fx ?? []).reduce((a: number, f: any) => { const u = t - cue(f.on, f.add ?? 0); return f.kind === 'quake' && u > 0 && u < (f.dur ?? 0.5) ? a + 14 * (1 - u / (f.dur ?? 0.5)) : a; }, 0);
  let w = (tall ? 1000 : 1640) / z;
  if (tall && z < 1.2 && P.length) {   // a Short shows the whole cast without a second camera plan
    const xs = P.map((q) => q.x), a = Math.min(...xs) - 190, b = Math.max(...xs) + 190, need = Math.min(1500, b - a);
    w = Math.max(w, need); cx = Math.max(Math.min(cx, a + w / 2), b - w / 2);
  }
  const h = (w * H) / W;
  if (tall) cy = cy - (z < 1.3 ? 0.06 * h : 0.02 * h) + (GY - 560) * 0.35 * (1 / z); 
  cy = Math.min(cy, (tall ? GY + 0.24 * h : 1130) - h / 2 + (z > 1.3 && !tall ? 0 : 0)); const x0 = cx - w / 2 + Math.sin(t * 61) * quake, y0 = cy - h / 2 + Math.cos(t * 53) * quake;
  const sh = s.shadow, SP = sh && sh !== 'none' ? (() => { const m = P.find((q) => q.c.who === 'moti'); if (sh === 'copy' || !sh.acts) return m ? {...m, x: m.x + (set.out ? 0 : m.x > 1130 ? -330 : 330), eyes: sh === 'copy' ? 0 : 1} : null; return {...perform(t, {who: 'moti', x: sh.x ?? (m?.x ?? 800) + 330, y: sh.y, k: sh.k, acts: sh.acts}, cue, seed + 7), eyes: 1}; })() : null;
  // a held object never covers the face of the one who holds it
  const held = (q: {hold: string | null; p: Pose}) => (q.hold ? <Obj n={q.hold} x={q.p.ry < -350 ? Math.max(q.p.rx + 14, 185) : q.p.rx + 14} y={q.p.ry - 34} size={150} mid /> : undefined);
  const person = (q: (typeof P)[number], i: number) => { const lie = Math.abs(q.rot) > 45; return <g key={i}>
    {q.y > -40 || lie ? <ellipse cx={q.x + (lie ? Math.sign(q.rot) * 300 * q.k : 12)} cy={GY + Math.min(0, q.c.y ?? 0) + 4} rx={(lie ? 330 : 125) * q.k} ry={15} fill="#1B1030" opacity={0.38} /> : null}
    <g transform={`translate(${q.x} ${GY + q.y}) rotate(${q.rot}) scale(${q.k})`}><Character pose={q.p} look={LOOKS[q.c.who]} id={`c${i}`} prop={held(q)}>
      {q.wear.map((n) => { const [hx, hy, hs] = HATS[n] ?? [0, -680, 190]; return <Obj key={n} n={n} x={hx} y={hy} size={hs} sx={n === 'headphone' ? 1.4 : 1} mid />; })}</Character></g></g>; };
  const obj = (q: (typeof T)[number], i: number) => <g key={i}>{!q.o.mid && Math.abs(q.y - GY) < 90 && <ellipse cx={q.x} cy={q.y} rx={q.size * 0.42 * Math.abs(q.sx)} ry={12} fill="#1B1030" opacity={0.28} />}<Obj n={q.n} x={q.x} y={q.y} size={q.size} r={q.r} flip={q.o.flip} mid={q.o.mid} sx={q.sx} sy={q.sy} paint={q.o.paint} /></g>;
  const lo = x0, hi = x0 + w, ink = set.dark || ['stage', 'plain', 'livingroom', 'underwater', 'bedroom', 'head', 'cafe'].includes(s.set) ? COL.cream : COL.ink;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`${x0} ${y0} ${w} ${h}`}>
    <defs><clipPath id="stw"><rect x={-1600} y={-1700} width={5200} height={2576} /></clipPath></defs>
    <set.Back t={t} cx={cx} />
    {SP && (set.out ? <g transform={`translate(${SP.x} ${GY + 4}) skewX(38) scale(1 ${tall ? -0.42 : -0.26}) translate(0 ${SP.y})`} ><g transform={`rotate(${SP.rot}) scale(${SP.k})`}><Sil p={SP.p} color={set.shade} id="ss" t={t} look={SP.look} eyes={SP.eyes} prop={sh !== 'copy' ? held(SP) : undefined} /></g></g>
      : <g clipPath="url(#stw)"><g transform={`translate(${SP.x} ${WALL + SP.y}) rotate(${SP.rot}) scale(${SP.k})`}><Sil p={SP.p} color={set.shade} id="ss" t={t} look={SP.look} eyes={SP.eyes} prop={sh !== 'copy' ? held(SP) : undefined} /></g></g>)}
    {P.filter((q) => q.c.behind).map((q, i) => person(q, 20 + i))}
    {T.filter((q) => !q.o.front).map(obj)}
    {P.filter((q) => !q.c.behind).map(person)}
    {T.filter((q) => q.o.front).map((q, i) => obj(q, 50 + i))}
    {(s.fx ?? []).map((f: any, i: number) => <Fx key={i} f={f} t={t} cue={cue} />)}
    {(s.say ?? []).map((b: any, i: number) => { const [bx, by] = spot(b.who), q = P.find((r) => (r.c.id ?? r.c.who) === b.who), sp = b.who === 'shadow' && SP ? [SP.x, WALL + SP.y - 700 * SP.k] : null; const a = cue(b.on, b.add ?? 0); const up = q && Math.abs(q.rot) < 45, face = sp ? {x: SP!.x, y: WALL + SP!.y - 500 * SP!.k, r: 150 * SP!.k} : up ? {x: q!.x, y: GY + q!.y - q!.p.lift - 500 * q!.k, r: 150 * q!.k} : undefined;
      return <Bubble key={i} tall={tall} x={sp ? sp[0] : bx + 60} y={sp ? sp[1] : q ? (Math.abs(q.rot) > 45 ? by - 90 : by - 320 * q.k) : by - 120} face={face} avoid={[...P.filter((r) => r !== q).map((r) => r.x), ...(SP && !sp && !set.out ? [SP.x] : [])]} t={t} a={a} z={a + (b.dur ?? 2.6)} text={tx(b.text)} think={b.think} lo={lo} hi={hi} top={y0 + (tall ? h * 0.05 : 0)} />; })}
    {s.word && (() => { const a = cue(s.word.on, s.word.add ?? 0), k = kf(t, [[a, 0], [a + 0.25, 1, 'back']]) * (1 - kf(t, [[a + (s.word.dur ?? 99), 0], [a + (s.word.dur ?? 99) + 0.2, 1]])), wx = x0 + w * (tall ? 0.5 : s.word.x ?? 0.5), wy = y0 + h * (tall ? 0.16 : s.word.y ?? 0.14); return k > 0.01 && <g transform={`translate(${wx} ${wy}) scale(${k})`}><Text x={0} y={0} mid text={tx(s.word.text)} max={w * (tall ? 0.88 : s.word.max ?? 0.7)} size={(tall ? 0.125 : 0.09) * w * (s.word.size ?? 1)} rows={2} fill={s.word.color ?? ink} edge={(s.word.color ?? ink) === COL.ink ? '#FFF9EC' : '#1B1030'} /></g>; })()}
    {s.source && <text x={tall ? cx : x0 + w * 0.03} y={y0 + h * (tall ? 0.8 : 0.955)} textAnchor={tall ? 'middle' : 'start'} fontFamily="PoppinsB" fontSize={w * (tall ? 0.031 : 0.0146)} fill={COL.cream} stroke="#1B1030" strokeOpacity={0.45} strokeWidth={w * 0.004} paintOrder="stroke">{s.source}</text>}
  </svg></AbsoluteFill>;
};
