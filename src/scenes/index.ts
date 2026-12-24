import React from 'react';
import {Bars, Brain, Chain, Compare, Crowd, Fact, Focus, Question} from './Library';
import {MotiScene, Outro} from './MotiScene';
import {Scene01} from './tickle/Scene01';
import {Scene02} from './tickle/Scene02';
import {Scene03} from './tickle/Scene03';
import {Scene04} from './tickle/Scene04';
import {SceneCool} from './yawn/SceneCool';
import {SceneEnd} from './yawn/SceneEnd';
import {SceneFaces} from './yawn/SceneFaces';
import {SceneLions} from './yawn/SceneLions';
import {SceneOpen} from './yawn/SceneOpen';
import {SceneResist} from './yawn/SceneResist';
import {SceneSix} from './yawn/SceneSix';
import {SceneSnake} from './yawn/SceneSnake';
export const TYPES: Record<string, React.FC> = {moti: MotiScene, focus: Focus, compare: Compare, fact: Fact, bars: Bars, chain: Chain, crowd: Crowd, question: Question, brain: Brain, outro: Outro};
/** Scenes drawn by hand for one episode: {"type": "custom", "component": "<name>"} */
export const CUSTOM: Record<string, React.FC> = {'tickle-1': Scene01, 'tickle-2': Scene02, 'tickle-3': Scene03, 'tickle-4': Scene04, 'yawn-open': SceneOpen, 'yawn-resist': SceneResist, 'yawn-faces': SceneFaces, 'yawn-six': SceneSix, 'yawn-cool': SceneCool, 'yawn-lions': SceneLions, 'yawn-snake': SceneSnake, 'yawn-end': SceneEnd};
