import React from 'react';
import { Composition } from 'remotion';
import { Film } from './Film';
import { Sheet, SHOTS } from './Sheet';
import { W, HT, FPS } from './config';
import { END } from './timeline';
export const Root: React.FC = () => <><Composition id="Film" component={Film} durationInFrames={Math.round(END * FPS)} fps={FPS} width={W} height={HT} /><Composition id="Sheet" component={Sheet} durationInFrames={SHOTS.length} fps={1} width={W} height={HT} /></>;
