import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, MONO} from './theme';
import {Backdrop, ScaleProvider} from './ui';
import audioManifest from './audio-manifest.json';
import {S1Hook} from './scenes/S1Hook';
import {S2Why} from './scenes/S2Why';
import {S3Cost} from './scenes/S3Cost';
import {S4Code} from './scenes/S4Code';
import {S5Bits} from './scenes/S5Bits';
import {S6Magic} from './scenes/S6Magic';
import {S7Newton} from './scenes/S7Newton';
import {S8Outro} from './scenes/S8Outro';

type AudioEntry = {file: string; durationInFrames: number; seconds: number};
const AUDIO = audioManifest as Record<string, AudioEntry | undefined>;

/** Breathing room after the narrator stops before the scene cuts. */
const TAIL_PAD = 26;

type SceneDef = {id: string; label: string; design: number; Comp: React.FC<{dur: number}>};

/**
 * `design` is the hand-tuned length at which each scene's animation completes.
 * If narration exists for a scene it takes precedence, so the cut always waits
 * for the voiceover; without audio the video still renders at the design pace.
 */
const DEFS: SceneDef[] = [
  {id: 'hook', label: 'the constant', design: 145, Comp: S1Hook},
  {id: 'why', label: 'the problem', design: 215, Comp: S2Why},
  {id: 'cost', label: 'the cost', design: 165, Comp: S3Cost},
  {id: 'code', label: 'the code', design: 265, Comp: S4Code},
  {id: 'bits', label: 'floats are logs', design: 300, Comp: S5Bits},
  {id: 'magic', label: 'the constant, derived', design: 290, Comp: S6Magic},
  {id: 'newton', label: 'newton–raphson', design: 250, Comp: S7Newton},
  {id: 'outro', label: '—', design: 200, Comp: S8Outro},
];

export const SCENES = DEFS.map((s) => {
  const audio = AUDIO[s.id];
  return {
    ...s,
    audio,
    dur: audio ? Math.max(s.design, audio.durationInFrames + TAIL_PAD) : s.design,
  };
});

export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0);

const Chrome: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  let acc = 0;
  let label = '';
  for (const s of SCENES) {
    if (frame >= acc && frame < acc + s.dur) label = s.label;
    acc += s.dur;
  }

  const fade = interpolate(
    frame,
    [0, 40, durationInFrames - 180, durationInFrames - 140],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 46,
          left: 62,
          fontFamily: MONO,
          fontSize: 20,
          letterSpacing: 3,
          color: C.dim,
          textTransform: 'uppercase',
          opacity: fade * 0.75,
        }}
      >
        fast inverse square root
      </div>
      <div
        style={{
          position: 'absolute',
          top: 46,
          right: 62,
          fontFamily: MONO,
          fontSize: 20,
          letterSpacing: 3,
          color: C.amber,
          textTransform: 'uppercase',
          opacity: fade * 0.75,
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 3,
          width: `${(frame / durationInFrames) * 100}%`,
          background: `linear-gradient(90deg, ${C.cyan}, ${C.violet}, ${C.amber})`,
          opacity: fade,
        }}
      />
    </AbsoluteFill>
  );
};

export const MagicNumber: React.FC = () => {
  let acc = 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      {SCENES.map((s) => {
        const from = acc;
        acc += s.dur;
        const {Comp} = s;
        return (
          <Sequence key={s.id} from={from} durationInFrames={s.dur} name={s.label}>
            {s.audio ? <Audio src={staticFile(s.audio.file)} /> : null}
            <ScaleProvider value={s.dur / s.design}>
              <Comp dur={s.dur} />
            </ScaleProvider>
          </Sequence>
        );
      })}
      <Chrome />
    </AbsoluteFill>
  );
};
