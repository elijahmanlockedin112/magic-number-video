import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glow} from '../theme';
import {Headline, Kicker, SceneBox, useDesignFrame, useIn} from '../ui';

const ROWS = [
  {log: 'halve the logarithm', bit: 'i >> 1'},
  {log: 'negate the logarithm', bit: 'K − i'},
  {log: 'undo the +127 bias', bit: 'baked into K'},
];

export const S6Magic: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  const eq = useIn(14);
  const codeIn = useIn(160);
  const kIn = useIn(208);
  const reveal = interpolate(frame, [236, 258], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneBox dur={dur}>
      <Kicker delay={0} color={C.amber}>
        The magic
      </Kicker>
      <Headline delay={4} size={60}>
        In log space, an inverse square root is <span style={{color: C.amber}}>trivial</span>.
      </Headline>

      <div
        style={{
          fontFamily: MONO,
          fontSize: 50,
          color: C.text,
          marginTop: 40,
          opacity: eq,
          transform: `scale(${0.94 + eq * 0.06})`,
        }}
      >
        log₂( <span style={{color: C.cyan}}>1/√x</span> ) &nbsp;=&nbsp;{' '}
        <span style={{color: C.amber, textShadow: glow(C.amber, 0.9)}}>−½</span> · log₂( x )
      </div>
      <div style={{fontFamily: FONT, fontSize: 28, color: C.dim, marginTop: 14, opacity: useIn(44)}}>
        Negate it. Halve it. That's the entire operation.
      </div>

      {/* log-space op → integer-space op */}
      <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 42}}>
        {ROWS.map((r, i) => {
          const p = useIn(72 + i * 22);
          return (
            <div
              key={r.bit}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                opacity: p,
                transform: `translateX(${(1 - p) * -26}px)`,
              }}
            >
              <div
                style={{
                  width: 430,
                  textAlign: 'right',
                  fontFamily: FONT,
                  fontSize: 30,
                  color: C.violet,
                }}
              >
                {r.log}
              </div>
              <div style={{color: C.dim, fontSize: 30, fontFamily: MONO}}>⟶</div>
              <div
                style={{
                  width: 430,
                  fontFamily: MONO,
                  fontSize: 32,
                  color: C.green,
                  textShadow: glow(C.green, 0.4),
                }}
              >
                {r.bit}
              </div>
            </div>
          );
        })}
      </div>

      {/* the line itself */}
      <div
        style={{
          marginTop: 44,
          fontFamily: MONO,
          fontSize: 46,
          color: C.text,
          opacity: codeIn,
          transform: `scale(${0.93 + codeIn * 0.07})`,
          border: `1px solid ${C.amber}66`,
          background: 'rgba(251,191,36,0.08)',
          borderRadius: 16,
          padding: '20px 40px',
          boxShadow: `0 0 70px ${C.amber}22`,
        }}
      >
        i = <span style={{color: C.amber, textShadow: glow(C.amber, 1)}}>0x5f3759df</span> − ( i {'>>'} 1 );
      </div>

      {/* what K actually is */}
      <div
        style={{
          marginTop: 34,
          textAlign: 'center',
          opacity: kIn,
          transform: `translateY(${(1 - kIn) * 16}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 34, color: C.dim}}>
          K &nbsp;=&nbsp; <span style={{color: C.text}}>1.5 × 2²³ × ( 127 − σ )</span>
          <span style={{opacity: reveal, color: C.amber}}> &nbsp;=&nbsp; 1,597,463,007 &nbsp;=&nbsp; 0x5F3759DF</span>
        </div>
        <div style={{fontFamily: FONT, fontSize: 27, color: C.dim, marginTop: 16, opacity: reveal, maxWidth: 1280}}>
          σ ≈ 0.0450466 — a fudge factor chosen to shrink the worst-case error. The constant isn't mystical. It's a
          tuned offset that nobody bothered to explain in the comments.
        </div>
      </div>
    </SceneBox>
  );
};
