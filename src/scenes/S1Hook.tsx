import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {C, MONO, FONT, glow} from '../theme';
import {Code, Kicker, Panel, SceneBox, Sub, useDesignFrame, useIn} from '../ui';

const HEX = '0x5F3759DF';

export const S1Hook: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  const realFrame = useCurrentFrame();
  const p = useIn(8);

  // Characters resolve out of noise, left to right.
  const settle = interpolate(frame, [10, 46], [0, 1], {extrapolateRight: 'clamp'});
  const chars = HEX.split('').map((ch, i) => {
    const start = (i / (HEX.length - 1)) * 0.6;
    const t = interpolate(settle, [start, start + 0.4], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const scrambled = '0123456789ABCDEF'[Math.floor(random(`${i}-${Math.floor(realFrame / 2)}`) * 16)];
    return t >= 1 ? ch : scrambled;
  });

  // Occasional chromatic-aberration flicker.
  const jitter = random(`j${Math.floor(realFrame / 5)}`) > 0.86 ? 1 : 0;

  return (
    <SceneBox dur={dur}>
      <Kicker delay={0} color={C.amber}>
        Quake III Arena &nbsp;·&nbsp; 1999
      </Kicker>

      <div style={{position: 'relative', opacity: p, transform: `scale(${0.9 + p * 0.1})`}}>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 156,
            letterSpacing: 6,
            color: C.text,
            textShadow: glow(C.cyan, 1.5),
          }}
        >
          {chars}
        </div>
        {jitter ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 156,
              letterSpacing: 6,
              color: C.pink,
              opacity: 0.55,
              transform: 'translateX(-6px)',
              mixBlendMode: 'screen',
            }}
          >
            {chars}
          </div>
        ) : null}
      </div>

      <Sub delay={54} size={36}>
        A first-person shooter shipped with this constant buried in its math library.
        <br />
        The only documentation was the comment next to it.
      </Sub>

      <div style={{marginTop: 40}}>
        <Panel delay={82} color={C.pink}>
          <Code size={34} color={C.pink} weight={600}>
            {'// evil floating point bit level hacking'}
          </Code>
        </Panel>
      </div>

      <div
        style={{
          fontFamily: FONT,
          fontSize: 26,
          color: C.dim,
          marginTop: 30,
          opacity: useIn(108),
          letterSpacing: 1,
        }}
      >
        It is one of the great magic tricks in computing. Here is how it works.
      </div>
    </SceneBox>
  );
};
