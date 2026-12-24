import {AbsoluteFill} from 'remotion';
import {Character, Feather, REST, Pose} from '../Character';
const P: [string, Partial<Pose>, any?][] = [
  ['Neutral', {}],
  ['Curious', {rx: 60, ry: -455, rb: -1, rh: 'point', gx: 0.5, gy: -0.7, brow: 0.9, browTilt: 0.5, head: 7, mw: 12, mc: 3, ra: -20, lid: 0}],
  ['Unimpressed', {lid: 0.48, mw: 20, mc: -3, brow: -0.4, lh: 'point', lx: -30, ly: -262, lb: 1}],
  ['Laughing', {joy: 1, mo: 48, mw: 42, mc: 12, brow: 0.8, blush: 0.75, lean: -9, head: -8, lx: -70, ly: -250, rx: 85, ry: -270, sy: 0.97, sx: 1.02}],
];
export const Sheet = () => (
  <AbsoluteFill style={{background: '#2F7C83'}}>
    <svg viewBox="0 0 1920 1080">
      <rect y={880} width={1920} height={200} fill="#1F5A63" />
      {P.map(([n, p], i) => (
        <g key={n} transform={`translate(${270 + i * 460} 930)`}>
          <ellipse cx={14} cy={0} rx={130} ry={18} fill="#123F49" opacity={0.6} />
          <Character id={`s${i}`} pose={{...REST, ...p}} />
          <text y={84} textAnchor="middle" fill="#FFF3DC" fontSize={38} fontWeight={600} fontFamily="Poppins">{n}</text>
        </g>))}
    </svg>
  </AbsoluteFill>
);
