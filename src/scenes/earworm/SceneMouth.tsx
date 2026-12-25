import React from 'react';
import {lerp} from '../../anim';
import {Character} from '../../Character';
import {pose} from '../../poses';
import {Obj} from '../../objects';
import {Pill} from '../../ui';
import {fade, idle, pop} from '../yawn/common';
import {Frame, Note, useStage, Worm} from './common';

/** The little silent singer borrows the speaking muscles; chewing keeps them busy. */
export const SceneMouth: React.FC = () => {
  const {W, H, t, tall, de} = useStage();
  // lines at 0.3 singing along, 6.0 muscles rehearse, 11.8 another job, 17.6 chewing
  const rig = fade(t, 6.0), gum = fade(t, 12.0, 0.5), chew = fade(t, 17.8);
  const bite = Math.abs(Math.sin(t * 7)) * chew;
  const p = {...idle(t), ...pose('hum'), lid: lerp(0.6, 0.2, chew), mw: 20 + bite * 8, mo: lerp(Math.abs(Math.sin(t * 5)) * 5, bite * 24, chew), mc: 4, headY: bite * 7};
  const mx = tall ? 330 : 690, my = tall ? 1440 : 1420, ms = tall ? 1.05 : 1.45;
  const sx = tall ? W / 2 + 140 : 1370, sy = tall ? 640 : 560;
  const jx = mx + 40 * ms, jy = my - 440 * ms;
  return (
    <Frame k="teal">
      <g transform={`translate(${mx} ${my}) scale(${ms})`}><Character pose={p} id="mo" /></g>
      <circle cx={mx + 190 * (tall ? 1 : 1.3)} cy={jy - 120} r={16} fill="#FFFAF0" /><circle cx={mx + 260 * (tall ? 1 : 1.3)} cy={jy - 180} r={28} fill="#FFFAF0" />
      <ellipse cx={sx} cy={sy} rx={tall ? 330 : 420} ry={tall ? 300 : 340} fill="#FFF3DC" />
      {/* strings from the little singer to the jaw */}
      <g opacity={rig * (1 - gum)}>
        {[0, 1].map((i) => <path key={i} d={`M${sx - 150},${sy + 90 + i * 40} Q${(sx + jx) / 2},${jy + 160 + i * 40 + Math.sin(t * 8 + i) * 24} ${jx},${jy + i * 26}`} stroke="#F0623A" strokeWidth={13} fill="none" strokeLinecap="round" />)}
      </g>
      <Worm x={sx + 40} y={sy + 180} s={tall ? 1.05 : 1.25} t={t} sing={gum < 0.6} />
      <Obj n="studio-microphone" x={sx + 230} y={sy + 110} size={190 * (1 - gum * 0.3)} mid />
      {[0, 1, 2].map((i) => <Note key={i} x={sx - 180 + i * 150} y={sy - 170 - Math.sin(t * 4 + i) * 30} s={80} o={1 - gum} />)}
      {gum > 0 && <g opacity={gum}>
        <path d={`M${sx - 10},${sy + 210} q${-60},${-90 - bite * 30} ${20},${-130} q90,${-40 + bite * 30} 190,10 q60,70 -10,120 Z`} fill="#8FD0B4" opacity={0.8} />
        <ellipse cx={mx} cy={my - 446 * ms} rx={16 + bite * 16} ry={10 + bite * 10} fill="#8FD0B4" />
      </g>}
      <Pill x={sx} y={tall ? 220 : 110} text={de ? 'LEISE MITSINGEN' : 'SILENT SINGING ALONG'} size={tall ? 44 : 48} k={pop(t, 1.0) * (1 - gum)} />
      <Pill x={sx} y={tall ? 220 : 110} text={de ? 'MUSKELN BESETZT' : 'MUSCLES BUSY'} size={tall ? 58 : 52} k={pop(t, 12.4)} fill="#FFD66B" color="#23152F" />
      {chew > 0 && <Pill x={tall ? W / 2 + 230 : mx + 430} y={tall ? 1200 : 950} text={de ? 'KAU. KAU.' : 'CHEW. CHEW.'} size={48} k={pop(t, 18) * (1 + bite * 0.08)} />}
    </Frame>
  );
};
