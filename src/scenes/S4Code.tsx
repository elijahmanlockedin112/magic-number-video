import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, MONO, glow} from '../theme';
import {Kicker, SceneBox, useDesignFrame} from '../ui';

const LINES = [
  'float Q_rsqrt( float number )',
  '{',
  '    long  i;',
  '    float x2, y;',
  '    const float threehalfs = 1.5F;',
  '',
  '    x2 = number * 0.5F;',
  '    y  = number;',
  '    i  = * ( long * ) &y;                       // evil floating point bit level hacking',
  '    i  = 0x5f3759df - ( i >> 1 );               // what the [expletive]?',
  '    y  = * ( float * ) &i;',
  '    y  = y * ( threehalfs - ( x2 * y * y ) );   // one round of Newton-Raphson',
  '',
  '    return y;',
  '}',
];

const FOCUS = [8, 9];

const RE = /(\/\/.*$)|(\b(?:float|long|const|return)\b)|(0x[0-9a-fA-F]+|\b\d+\.?\d*F?\b)|(Q_rsqrt)/g;

const highlight = (line: string) => {
  const out: React.ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of line.matchAll(RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(<span key={k++}>{line.slice(last, idx)}</span>);
    const color = m[1] ? C.dim : m[2] ? C.violet : m[3] ? C.amber : C.green;
    const italic = Boolean(m[1]);
    out.push(
      <span key={k++} style={{color, fontStyle: italic ? 'italic' : 'normal'}}>
        {m[0]}
      </span>
    );
    last = idx + m[0].length;
  }
  if (last < line.length) out.push(<span key={k++}>{line.slice(last)}</span>);
  return out;
};

export const S4Code: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  // After the whole function is on screen, pull focus onto the two bit-hacking lines.
  const focus = interpolate(frame, [168, 196], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneBox dur={dur}>
      <Kicker delay={0} color={C.green}>
        The whole trick
      </Kicker>

      <div
        style={{
          border: `1px solid rgba(255,255,255,0.10)`,
          borderRadius: 20,
          background: 'rgba(6,10,20,0.85)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.6)',
          padding: '30px 44px 34px',
          marginTop: 10,
        }}
      >
        <div style={{display: 'flex', gap: 9, marginBottom: 22}}>
          {[C.red, C.amber, C.green].map((c) => (
            <div key={c} style={{width: 13, height: 13, borderRadius: 99, background: c, opacity: 0.75}} />
          ))}
          <span style={{fontFamily: MONO, fontSize: 19, color: C.dim, marginLeft: 16, letterSpacing: 1}}>
            q_math.c — id Software
          </span>
        </div>

        {LINES.map((line, i) => {
          const start = 26 + i * 6;
          const app = interpolate(frame, [start, start + 14], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isFocus = FOCUS.includes(i);
          const dimAmt = isFocus ? 0 : focus * 0.74;
          return (
            <div
              key={i}
              style={{
                fontFamily: MONO,
                fontSize: 27,
                lineHeight: '43px',
                color: C.text,
                whiteSpace: 'pre',
                opacity: app * (1 - dimAmt),
                transform: `translateX(${(1 - app) * -18}px)`,
                background: isFocus ? `rgba(251,191,36,${focus * 0.11})` : 'transparent',
                borderLeft: isFocus ? `3px solid rgba(251,191,36,${focus})` : '3px solid transparent',
                paddingLeft: 14,
                marginLeft: -17,
                borderRadius: 4,
                textShadow: isFocus && focus > 0.5 ? glow(C.amber, 0.25) : 'none',
              }}
            >
              {highlight(line) as React.ReactNode[]}
              {line === '' ? ' ' : null}
            </div>
          );
        })}
      </div>

      <div
        style={{
          fontFamily: MONO,
          fontSize: 30,
          color: C.amber,
          marginTop: 34,
          opacity: focus,
          transform: `translateY(${(1 - focus) * 12}px)`,
          textAlign: 'center',
        }}
      >
        One shift. One subtract. That is what replaces the square root.
      </div>
    </SceneBox>
  );
};
