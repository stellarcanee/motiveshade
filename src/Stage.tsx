import React from 'react';
import {DARK, Defs, Lamp, Room} from './scenes/tickle/Scene01';
// Places where Moti can stand. World units: feet at y = 960, wall above y = 876.
const Night = () => (<>
  <defs><radialGradient id="nightg" gradientUnits="userSpaceOnUse" cx={1100} cy={420} r={1100}><stop offset="0" stopColor="#5A60A8" /><stop offset="1" stopColor="#2B2E60" /></radialGradient></defs>
  <rect x={-1200} y={-1400} width={4400} height={2300} fill="url(#nightg)" />
  {Array.from({length: 40}, (_, i) => <circle key={i} cx={-1100 + ((i * 397) % 4200)} cy={-1350 + ((i * 611) % 2150)} r={5} fill="#7278C0" opacity={0.45} />)}
  <g transform="translate(370 215)"><rect x={-16} y={-16} width={272} height={352} rx={16} fill="#F6EBDD" /><rect width={240} height={320} fill="#171A3F" /><circle cx={150} cy={95} r={50} fill="#FFE9A8" /><circle cx={172} cy={82} r={42} fill="#171A3F" />
    {[[40, 50], [70, 190], [195, 210], [50, 270], [120, 245]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#FFF3DC" />)}<path d="M120,0 V320 M0,160 H240" stroke="#F6EBDD" strokeWidth={12} /></g>
  <rect x={-1200} y={846} width={4400} height={30} fill="#8086CC" /><rect x={-1200} y={876} width={4400} height={1500} fill="#4B3A66" />
  {[940, 1030, 1150, 1320].map((y) => <rect key={y} x={-1200} y={y} width={4400} height={5} fill="#40315A" />)}
  <ellipse cx={960} cy={985} rx={560} ry={62} fill="#8E5569" /><ellipse cx={960} cy={985} rx={515} ry={51} fill="none" stroke="#F0C3CF" strokeWidth={8} />
</>);
const Street = () => (<>
  <defs><linearGradient id="skyg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6DBDB0" /><stop offset="1" stopColor="#F6E7C4" /></linearGradient></defs>
  <rect x={-1200} y={-1400} width={4400} height={2300} fill="url(#skyg)" /><circle cx={1500} cy={90} r={95} fill="#FFD66B" />
  {[[150, -120, 1], [900, -330, 1.3], [1800, -200, 0.9], [560, -780, 1.1]].map(([x, y, k]) => <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M-120,30 Q-130,-20 -70,-22 Q-50,-76 10,-60 Q60,-80 80,-30 Q140,-30 130,30 Z" fill="#FFF9EC" opacity={0.9} />)}
  {[[-700, 420], [-440, 250], [-160, 380], [100, 180], [360, 330], [1250, 240], [1530, 390], [1800, 200], [2080, 350], [2350, 260]].map(([x, y], i) => <g key={x}><rect x={x} y={y} width={240} height={900 - y} fill={['#E4875E', '#5CA39B', '#D9A24A', '#7A6FA5'][i % 4]} />
    {[0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2].map((c) => y + 40 + r * 110 < 780 && <rect key={`${r}${c}`} x={x + 32 + c * 64} y={y + 40 + r * 110} width={42} height={62} rx={4} fill="#FFF3DC" opacity={0.75} />))}</g>)}
  <rect x={-1200} y={860} width={4400} height={1500} fill="#7C8A97" /><rect x={-1200} y={860} width={4400} height={34} fill="#C9CFD6" />
  {[-600, -200, 200, 600, 1000, 1400, 1800, 2200].map((x) => <rect key={x} x={x} y={1110} width={210} height={18} rx={9} fill="#F6EBDD" />)}
</>);
const Lab = () => (<>
  <defs><radialGradient id="labg" gradientUnits="userSpaceOnUse" cx={860} cy={420} r={1150}><stop offset="0" stopColor="#F6D9AE" /><stop offset="1" stopColor="#DDA873" /></radialGradient></defs>
  <rect x={-1200} y={-1400} width={4400} height={2300} fill="url(#labg)" />
  {Array.from({length: 18}, (_, i) => <path key={i} d={`M${-1200 + i * 250},-1400 V870`} stroke="#D49C68" strokeWidth={4} opacity={0.45} />)}
  {[-700, -350, 0, 350, 700].map((y) => <path key={y} d={`M-1200,${y} H3200`} stroke="#D49C68" strokeWidth={4} opacity={0.45} />)}
  <rect x={-1200} y={852} width={4400} height={26} fill="#33366B" /><rect x={-1200} y={878} width={4400} height={1500} fill="#3F7F86" />
  {[960, 1080, 1250].map((y) => <rect key={y} x={-1200} y={y} width={4400} height={5} fill="#37727A" />)}
</>);
export const SETS: Record<string, {back: React.FC<{plain?: boolean}>; front?: React.FC; shade: string | null}> = {
  room: {back: ({plain}) => <><Defs /><Room plain={plain} /></>, front: Lamp, shade: DARK},
  night: {back: Night, shade: '#24274F'},
  street: {back: Street, shade: null},
  lab: {back: Lab, shade: '#B5794A'},
};
