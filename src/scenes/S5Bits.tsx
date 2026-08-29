import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glow} from '../theme';
import {Headline, Kicker, SceneBox, useDesignFrame, useIn} from '../ui';

// 0.15625f  =  1.25 × 2^-3
const BITS = '00111110001000000000000000000000';
const GROUPS = [
  {from: 0, to: 1, label: 'sign', color: C.pink},
  {from: 1, to: 9, label: 'exponent (8)', color: C.amber},
  {from: 9, to: 32, label: 'mantissa (23)', color: C.cyan},
];

const mix = (a: string, b: string, t: number) => (t < 0.5 ? a : b);

export const S5Bits: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  const reinterp = interpolate(frame, [150, 178], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intVal = Math.round(interpolate(reinterp, [0, 1], [0, 1042284544]));
  const formula = useIn(200);
  const punch = useIn(248);

  return (
    <SceneBox dur={dur}>
      <Kicker delay={0} color={C.violet}>
        The insight
      </Kicker>
      <Headline delay={4} size={66}>
        A float is <span style={{color: C.violet}}>already</span> a logarithm.
      </Headline>

      {/* the float we are dissecting */}
      <div
        style={{
          fontFamily: MONO,
          fontSize: 34,
          color: C.dim,
          marginTop: 36,
          opacity: useIn(26),
        }}
      >
        <span style={{color: C.text}}>0.15625f</span>
        {reinterp < 0.98 ? (
          <span style={{opacity: 1 - reinterp}}> &nbsp;→&nbsp; 32 bits of IEEE&nbsp;754</span>
        ) : null}
      </div>

      {/* bit boxes */}
      <div style={{display: 'flex', gap: 20, marginTop: 26}}>
        {GROUPS.map((g) => (
          <div key={g.label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{display: 'flex', gap: 3}}>
              {BITS.slice(g.from, g.to)
                .split('')
                .map((b, i) => {
                  const idx = g.from + i;
                  const app = interpolate(frame, [34 + idx * 2.1, 34 + idx * 2.1 + 12], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  const col = mix(g.color, C.green, reinterp);
                  const on = b === '1';
                  return (
                    <div
                      key={i}
                      style={{
                        width: 39,
                        height: 52,
                        borderRadius: 7,
                        border: `1px solid ${col}${on ? 'cc' : '3a'}`,
                        background: on ? `${col}2e` : 'rgba(255,255,255,0.025)',
                        color: on ? col : `${C.dim}`,
                        fontFamily: MONO,
                        fontSize: 25,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: app,
                        transform: `translateY(${(1 - app) * -12}px)`,
                        boxShadow: on ? `0 0 16px ${col}44` : 'none',
                      }}
                    >
                      {b}
                    </div>
                  );
                })}
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 21,
                letterSpacing: 2.5,
                textTransform: 'uppercase',
                color: mix(g.color, C.green, reinterp),
                marginTop: 12,
                opacity: useIn(96) * (1 - reinterp * 0.75),
              }}
            >
              {g.label}
            </div>
          </div>
        ))}
      </div>

      {/* reinterpretation */}
      <div style={{height: 76, marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            position: 'absolute',
            fontFamily: MONO,
            fontSize: 32,
            color: C.text,
            opacity: interpolate(frame, [118, 134, 150, 162], [0, 1, 1, 0], {extrapolateRight: 'clamp'}),
          }}
        >
          value = <span style={{color: C.amber}}>2^(E−127)</span> ×{' '}
          <span style={{color: C.cyan}}>1.M</span>
        </div>
        <div
          style={{
            position: 'absolute',
            textAlign: 'center',
            opacity: reinterp,
            transform: `scale(${0.92 + reinterp * 0.08})`,
          }}
        >
          <div style={{fontFamily: FONT, fontSize: 24, color: C.dim, letterSpacing: 2}}>
            THE SAME BITS, READ AS AN INTEGER
          </div>
          <div style={{fontFamily: MONO, fontSize: 46, color: C.green, textShadow: glow(C.green, 0.9), marginTop: 6}}>
            {intVal.toLocaleString('en-US')}
          </div>
        </div>
      </div>

      {/* the bridge formula */}
      <div
        style={{
          fontFamily: MONO,
          fontSize: 38,
          color: C.text,
          marginTop: 18,
          opacity: formula,
          transform: `translateY(${(1 - formula) * 16}px)`,
          border: `1px solid ${C.violet}55`,
          borderRadius: 14,
          padding: '18px 34px',
          background: 'rgba(167,139,250,0.07)',
        }}
      >
        <span style={{color: C.green}}>int(x)</span> &nbsp;≈&nbsp; 2²³ × ( <span style={{color: C.violet}}>log₂ x</span>{' '}
        + 127 − σ )
      </div>

      <div
        style={{
          fontFamily: FONT,
          fontSize: 31,
          color: C.dim,
          marginTop: 24,
          maxWidth: 1300,
          textAlign: 'center',
          opacity: punch,
        }}
      >
        The exponent field is the whole part of the log. The mantissa is a near-linear stand-in for the fraction. No
        conversion needed — the logarithm was sitting in memory the entire time.
      </div>
    </SceneBox>
  );
};
