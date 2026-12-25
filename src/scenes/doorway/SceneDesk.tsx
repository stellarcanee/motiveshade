import React from 'react';
import {kf, lerp} from '../../anim';
import {Obj} from '../../objects';
import {Pill} from '../../ui';
import {fade, pop} from '../yawn/common';
import {Frame, useStage} from '../earworm/common';
import {Doorway, Moti} from './common';

/** The mind as a desk: one sheet for each scene, and a doorway that clears it. */
export const SceneDesk: React.FC = () => {
  const {W, t, tall, de} = useStage();
  // lines at 0.3 no long film, 5.2 desk, 10.4 door clears, 15.2 harder to reach, 20.4 name
  const dx = tall ? W / 2 : 960, dy = tall ? 1100 : 760, film = 1 - fade(t, 5.2), desk = fade(t, 5.2);
  const away = kf(t, [[12, 0], [13.2, 1]]), peek = kf(t, [[16, 0], [16.8, 1], [19.4, 1], [20.2, 0]]);
  const sweep = kf(t, [[10.6, 0], [12.4, 1]]);
  const sheet = (x: number, y: number, r: number, what: string | null, k = 1) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><rect x={-130} y={-165} width={260} height={330} rx={18} fill="#FFFAF0" stroke="#23152F" strokeWidth={7} />{what && <Obj n={what} x={0} y={-25} size={190} mid />}<path d="M-80,100 h160 M-80,130 h110" stroke="#B9AFC8" strokeWidth={12} strokeLinecap="round" /></g>;
  const drawerX = dx + 170, drawerY = dy + 120;
  return (
    <Frame k="plum">
      {film > 0 && <g opacity={film}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = ((i * 300 - t * 130) % 2100 + 2100) % 2100 - 90, y = tall ? 800 : 500; return <g key={i} transform={`translate(${x} ${y})`}><rect x={-140} y={-150} width={280} height={300} fill="#23152F" />{[-100, -35, 30, 95].map((h) => <g key={h}><rect x={h - 12} y={-140} width={30} height={22} rx={5} fill="#FFF3DC" /><rect x={h - 12} y={118} width={30} height={22} rx={5} fill="#FFF3DC" /></g>)}<rect x={-118} y={-96} width={236} height={190} rx={14} fill="#8086CC" /><Obj n={['castle', 'droplet', 'bucket', 'door', 'banana', 'cactus', 'duck'][i]} x={0} y={0} size={140} mid /></g>; })}
        <g transform={`translate(${W / 2} ${tall ? 800 : 500}) scale(${pop(t, 3.2)})`}><path d="M-170,-170 L170,170 M170,-170 L-170,170" stroke="#F0623A" strokeWidth={46} strokeLinecap="round" /></g>
      </g>}
      {desk > 0 && <g opacity={desk}>
        <Moti x={tall ? 190 : 420} y={tall ? 1400 : 1000} s={tall ? 0.6 : 0.72} t={t} id="dk" name={t < 11 ? 'proud' : t < 15.6 ? 'surprised' : t < 20 ? 'think' : 'curious'} />
        <rect x={dx - 330} y={dy} width={660} height={44} rx={18} fill="#C98F63" />
        <rect x={dx - 300} y={dy + 40} width={40} height={240} fill="#8C5E48" /><rect x={dx + 290} y={dy + 40} width={40} height={240} fill="#8C5E48" />
        <rect x={drawerX - 150} y={drawerY - 70} width={300} height={170} rx={14} fill="#8C5E48" />
        {away > 0 && peek > 0 && sheet(drawerX, drawerY - 70 - peek * 90, 5, 'bucket', 0.6)}
        <rect x={drawerX - 150} y={drawerY - 30} width={300} height={130} rx={14} fill="#B67C52" stroke="#23152F" strokeWidth={6} /><rect x={drawerX - 36} y={drawerY + 22} width={72} height={22} rx={11} fill="#FFD66B" />
        {away < 1 && t > 5.6 && sheet(lerp(dx - 60, drawerX, away), lerp(dy - 175, drawerY, away), lerp(-4, 30, away), 'bucket', pop(t, 5.8) * lerp(1, 0.25, away))}
        {t > 13.2 && sheet(dx - 60, dy - 175, 3, null, pop(t, 13.3))}
        {t > 14 && <Obj n="red-question-mark" x={dx - 60} y={dy - 200} size={140 * pop(t, 14)} mid />}
      </g>}
      {sweep > 0 && sweep < 1 && <Doorway x={lerp(tall ? W + 200 : 2150, tall ? -200 : -200, sweep)} y={tall ? 1420 : 1030} h={tall ? 900 : 900} />}
      <Pill x={W / 2} y={tall ? 230 : 90} text={de ? 'KEIN ENDLOSFILM' : 'NOT ONE LONG FILM'} size={tall ? 62 : 50} k={pop(t, 3.4) * (1 - fade(t, 5))} />
      <Pill x={W / 2} y={tall ? 230 : 90} text={de ? 'NEUE SZENE' : 'NEW SCENE'} size={tall ? 66 : 54} k={pop(t, 11) * (1 - fade(t, 15))} />
      <Pill x={W / 2} y={tall ? 230 : 90} text={de ? 'NOCH DA, NUR WEITER WEG' : 'STILL THERE, HARDER TO REACH'} size={tall ? 50 : 46} k={pop(t, 16.2) * (1 - fade(t, 20))} fill="#33366B" />
      <Pill x={W / 2} y={tall ? 230 : 90} text={de ? 'EREIGNISGRENZE' : 'EVENT BOUNDARY'} size={tall ? 70 : 58} k={pop(t, 20.8)} fill="#FFD66B" color="#23152F" />
      {t > 20.6 && <Doorway x={tall ? 900 : 1640} y={tall ? 1400 : 1000} h={tall ? 560 : 640} o={fade(t, 20.6)} glow={fade(t, 21)} />}
    </Frame>
  );
};
