import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glow} from '../theme';
import {SceneBox, useDesignFrame, useIn} from '../ui';

export const S8Outro: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  const realFrame = useCurrentFrame();
  const p = useIn(6);
  const pulse = 1 + Math.sin(realFrame / 18) * 0.012;
  const line = interpolate(frame, [40, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneBox dur={dur}>
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 130,
          letterSpacing: 8,
          color: C.text,
          textShadow: glow(C.amber, 1.6),
          opacity: p,
          transform: `scale(${(0.92 + p * 0.08) * pulse})`,
        }}
      >
        0x5F3759DF
      </div>

      <div
        style={{
          width: interpolate(line, [0, 1], [0, 760]),
          height: 2,
          background: `linear-gradient(90deg, transparent, ${C.amber}, transparent)`,
          marginTop: 30,
        }}
      />

      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 62,
          color: C.text,
          marginTop: 40,
          opacity: useIn(58),
          letterSpacing: -1,
        }}
      >
        Wrong answer. <span style={{color: C.green}}>Four times faster.</span> Shipped.
      </div>

      <div
        style={{
          fontFamily: FONT,
          fontSize: 32,
          color: C.dim,
          marginTop: 30,
          maxWidth: 1180,
          textAlign: 'center',
          lineHeight: 1.5,
          opacity: useIn(86),
        }}
      >
        The trail runs back through Silicon Graphics and Ardent Computer to the 1980s. Nobody is entirely sure who
        wrote it first — and by the time anyone asked, it had already rendered a few billion frames.
      </div>

      <div
        style={{
          fontFamily: MONO,
          fontSize: 24,
          color: C.dim,
          marginTop: 54,
          letterSpacing: 3,
          opacity: useIn(104) * 0.7,
        }}
      >
        PRECISION IS A BUDGET, NOT A VIRTUE.
      </div>
    </SceneBox>
  );
};
