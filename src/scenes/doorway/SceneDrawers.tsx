import React from 'react';
import {kf, lerp} from '../../anim';
import {Pill} from '../../ui';
import {fade, pop} from '../yawn/common';
import {Frame, useStage} from '../earworm/common';
import {Doorway, Moti} from './common';

/** One word list, learned in one room or split by a doorway: one crowded drawer or two tidy ones. */
export const SceneDrawers: React.FC = () => {
  const {W, t, tall, de} = useStage();
  // lines at 0.3 help, 4.8 list, 10 door halfway, 15.2 remembered more, 19 two drawers
  const words = de ? ['HUND', 'BROT', 'MOND', 'BALL', 'HUT', 'FISCH'] : ['DOG', 'BREAD', 'MOON', 'BALL', 'HAT', 'FISH'];
  const top = tall ? {x: W / 2, y: 720} : {x: 500, y: 700}, bot = tall ? {x: W / 2, y: 1330} : {x: 1400, y: 700};
  const card = (w: string, x: number, y: number, r: number, k: number) => <g key={w} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><rect x={-78} y={-34} width={156} height={68} rx={14} fill="#FFFAF0" stroke="#23152F" strokeWidth={5} /><text y={13} textAnchor="middle" fontFamily="PoppinsB" fontWeight={700} fontSize={36} fill="#23152F">{w}</text></g>;
  const drawer = (x: number, y: number, w: number) => <g><rect x={x - w / 2} y={y} width={w} height={150} rx={18} fill="#B67C52" stroke="#23152F" strokeWidth={7} /><rect x={x - 40} y={y + 62} width={80} height={24} rx={12} fill="#FFD66B" /></g>;
  const file = kf(t, [[7.4, 0], [9, 1]]), win = fade(t, 15.4), walk = kf(t, [[10.4, 0], [13.6, 1]]);
  return (
    <Frame k="teal">
      <g>
        {drawer(top.x, top.y, 380)}
        {words.map((w, i) => card(w, lerp(top.x - 180 + (i % 3) * 180, top.x - 90 + ((i * 97) % 190), file), lerp(top.y - 250 + Math.floor(i / 3) * 90, top.y - 20 - (i % 3) * 26, file), ((i * 47) % 40 - 20) * file, pop(t, 5 + i * 0.3)))}
      </g>
      <g>
        {drawer(bot.x - 190, bot.y, 340)}{drawer(bot.x + 190, bot.y, 340)}
        <Doorway x={bot.x} y={bot.y} h={tall ? 400 : 390} glow={win} o={fade(t, 1)} />
        {words.map((w, i) => { const side = i < 3 ? -1 : 1, n = i % 3; return card(w, lerp(bot.x + side * 190, bot.x + side * 190 + (n - 1) * 12, file), lerp(bot.y - 260 + n * 80, bot.y - 30 - (2 - n) * 62, file), 0, pop(t, 5 + i * 0.3)); })}
      </g>
      {t > 10.2 && <Moti x={lerp(bot.x - 330, bot.x + (tall ? 400 : 420), walk)} y={bot.y + (tall ? 260 : 280)} s={tall ? 0.34 : 0.36} t={t} id="dr2" name={t > 15.4 ? 'proud' : 'neutral'} go={walk > 0 && walk < 1 ? 1 : 0} />}
      {t > 10.2 && <Moti x={tall ? top.x - 340 : top.x - 320} y={top.y + (tall ? 180 : 280)} s={tall ? 0.34 : 0.36} t={t} id="dr1" name={t > 15.4 ? 'shrug' : 'neutral'} />}
      {win > 0 && <g transform={`translate(${tall ? 920 : bot.x + 330} ${bot.y - (tall ? 300 : 330)}) scale(${pop(t, 15.6)})`}><circle r={62} fill="#8FD0B4" /><path d="M-30,2 L-8,26 L34,-22" stroke="#23152F" strokeWidth={16} fill="none" strokeLinecap="round" /></g>}
      <Pill x={W / 2} y={tall ? 190 : 80} text={de ? 'TÜREN KÖNNEN HELFEN' : 'DOORS CAN HELP'} size={tall ? 58 : 50} k={pop(t, 1.2) * (1 - fade(t, 4.6))} />
      <Pill x={W / 2} y={tall ? 190 : 80} text={de ? 'EINE WORTLISTE' : 'ONE LIST OF WORDS'} size={tall ? 58 : 48} k={pop(t, 5) * (1 - fade(t, 15))} fill="#33366B" />
      <Pill x={W / 2} y={tall ? 190 : 80} text={de ? 'MIT TÜR: MEHR BEHALTEN' : 'WITH A DOOR: MORE REMEMBERED'} size={tall ? 52 : 46} k={pop(t, 15.8) * (1 - fade(t, 18.8))} />
      <Pill x={W / 2} y={tall ? 190 : 80} text={de ? 'ZWEI SCHUBLADEN' : 'TWO DRAWERS'} size={tall ? 62 : 52} k={pop(t, 19.2)} fill="#FFD66B" color="#23152F" />
    </Frame>
  );
};
