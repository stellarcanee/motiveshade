import React from 'react';
import {kf, lerp} from '../../anim';
import {Obj} from '../../objects';
import {Pill} from '../../ui';
import {fade, pop} from '../yawn/common';
import {Frame, useStage} from '../earworm/common';
import {Doorway, Moti} from './common';

/** Counting backwards while walking: the head is full, and after the doorway things get mixed up. */
export const SceneLoad: React.FC = () => {
  const {W, t, tall, de} = useStage();
  // lines at 0.3 exception, 4.8 counting, 9.6 busy, 14 mixed up
  const floor = tall ? 1420 : 1000, door = tall ? 660 : 1180;
  const m = kf(t, [[5, 0], [15.4, 1]]), x = lerp(tall ? 200 : 320, tall ? 880 : 1520, m), go = m > 0 && m < 1 ? 1 : 0;
  const busy = fade(t, 9.8), swap = t > 15.2 && Math.floor(t * 2.5) % 2 === 1;
  const bx = tall ? W / 2 : Math.min(1500, Math.max(420, x)), by = tall ? 520 : 270, bw = lerp(340, tall ? 720 : 640, busy);
  const nums = ['100', '93', '86', '79', '72', '65'];
  return (
    <Frame k="navy">
      <rect x={0} y={floor} width={W} height={16} fill="#23152F" opacity={0.5} />
      <Doorway x={door} y={floor} h={tall ? 700 : 600} glow={fade(t, 14.2)} />
      <Moti x={x} y={floor} s={tall ? 0.8 : 0.66} t={t} id="ld" name={t < 4.8 ? 'curious' : t < 9.6 ? 'talk' : t < 15.2 ? 'wince' : 'surprised'} go={go} />
      {t > 5 && t < 14 && nums.map((n, i) => { const at = 5.2 + i * 1.3, k = pop(t, at) * (1 - fade(t, at + 2.4)); return k > 0.01 ? <text key={n} x={Math.max(110, Math.min(W - 110, x + (i % 2 ? 210 : -210)))} y={floor - (tall ? 420 : 360) - (t - at) * 40} textAnchor="middle" fontFamily="PoppinsB" fontWeight={700} fontSize={(tall ? 84 : 70) * k} fill="#FFD66B">{n}</text> : null; })}
      <g>
        <rect x={bx - bw / 2} y={by - 140} width={bw} height={280} rx={130} fill="#FFFAF0" />
        <circle cx={bx - 40} cy={by + 178} r={28} fill="#FFFAF0" /><circle cx={bx - 62} cy={by + 236} r={16} fill="#FFFAF0" />
        <Obj n={swap ? 'teddy-bear' : 'banana'} x={bx} y={by} size={190} mid />
        {busy > 0 && [['droplet', -240, -20], ['alarm-clock', 240, -10], ['castle', -140, 40], ['camera', 140, 45]].map(([n, ox, oy], i) => <g key={n as string} transform={`translate(${bx + (ox as number) * (tall ? 1.1 : 1)} ${by + (oy as number) + Math.sin(t * 4 + i) * 16}) scale(${pop(t, 10 + i * 0.3)})`}><Obj n={n as string} x={0} y={0} size={110} mid /></g>)}
        {t > 15.2 && <Obj n="red-question-mark" x={bx + 130} y={by - 110} size={130 * pop(t, 15.2)} mid />}
      </g>
      <Pill x={W / 2} y={tall ? 200 : 80} text={de ? 'EINE AUSNAHME' : 'ONE EXCEPTION'} size={tall ? 64 : 50} k={pop(t, 1) * (1 - fade(t, 4.6))} />
      <Pill x={W / 2} y={tall ? 200 : 80} text={de ? 'RÜCKWÄRTS ZÄHLEN' : 'COUNTING BACKWARDS'} size={tall ? 60 : 48} k={pop(t, 5) * (1 - fade(t, 13.6))} fill="#33366B" />
      <Pill x={W / 2} y={tall ? 200 : 80} text={de ? 'ÖFTER VERWECHSELT' : 'MORE MIX-UPS'} size={tall ? 64 : 50} k={pop(t, 16)} />
    </Frame>
  );
};
