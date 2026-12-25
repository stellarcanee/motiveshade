import React from 'react';
import {Composition, continueRender, delayRender, Series, staticFile, Still} from 'remotion';
import {Episode, Lang, Plan, SceneCtx} from './ctx';
import {CUSTOM, TYPES} from './scenes';
import {Sheet} from './scenes/Sheet';
import {Thumb} from './scenes/Library';
import {ShortThumb} from './ShortThumb';
import {Transition} from './Transition';

const font = delayRender('font');
new FontFace('PoppinsB', `url(${staticFile('fonts/Poppins-Bold.ttf')})`).load().then((f) => { (document.fonts as any).add(f); continueRender(font); });

type Props = {episode: string; out: string; lang: Lang; ep?: Episode; plan?: Plan};
const Video: React.FC<Props> = ({out, lang, ep, plan}) => {
  const o = plan!.outputs.find((x) => x.id === out)!;
  return <Series>{o.scenes.map((id, k) => {
    const i = ep!.scenes.findIndex((x) => x.id === id), s = ep!.scenes[i], p = plan!.scenes[id];
    const S = s.type === 'custom' ? CUSTOM[s.component] : TYPES[s.type];
    if (!S) throw new Error(`${id}: unknown scene ${s.type} ${s.component ?? ''}`);
    return <Series.Sequence key={id} durationInFrames={p.frames}><SceneCtx.Provider value={{s, p, lang, seed: i}}><Transition enter={k ? s.enter : 'cut'} next={ep!.scenes.find((x) => x.id === o.scenes[k + 1])?.enter} frames={p.frames}><S /></Transition></SceneCtx.Provider></Series.Sequence>;
  })}</Series>;
};
const json = async (p: string) => (await fetch(staticFile(p))).json();
export const Root = () => (<>
  <Composition id="Video" component={Video as any} defaultProps={{episode: 'ms01-tickle', out: 'long', lang: 'en'} as Props} durationInFrames={1} fps={30} width={1920} height={1080}
    calculateMetadata={async ({props}: any) => {
      const [ep, plan] = await Promise.all(['video', 'plan'].map((f) => json(`episodes/${props.episode}/${f}.json`)));
      const o = plan.outputs.find((x: any) => x.id === props.out);
      if (!o) throw new Error(`output ${props.out} not in plan.json`);
      return {durationInFrames: o.frames, fps: plan.fps, width: o.w, height: o.h, props: {...props, ep, plan}};
    }} />
  <Still id="Thumb" component={(({ep, lang}: Props) => (ep ? <Thumb ep={ep} lang={lang} /> : null)) as any} defaultProps={{episode: 'ms01-tickle', out: 'thumb', lang: 'en'} as Props} width={1280} height={720}
    calculateMetadata={async ({props}: any) => ({props: {...props, ep: await json(`episodes/${props.episode}/video.json`)}})} />
  <Composition id="ShortThumb" component={(({ep, plan, out, lang}: Props) => (ep ? <ShortThumb ep={ep} plan={plan!} out={out} lang={lang} /> : null)) as any} defaultProps={{episode: 'ms01-tickle', out: 'a', lang: 'en'} as Props} fps={30} durationInFrames={1} width={1080} height={1920}
    calculateMetadata={async ({props}: any) => { const [ep, plan] = await Promise.all(['video', 'plan'].map((f) => json(`episodes/${props.episode}/${f}.json`))); const sh = ep.shorts.find((x: any) => x.id === props.out); return {durationInFrames: plan.scenes[sh.thumb?.scene ?? sh.scenes[0]].frames, props: {...props, ep, plan}}; }} />
  <Still id="Sheet" component={Sheet} width={1920} height={1080} />
</>);
