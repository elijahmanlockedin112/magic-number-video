import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glow} from '../theme';
import {Headline, Kicker, Panel, SceneBox, useDesignFrame, useIn} from '../ui';

/** A shaded sphere sprouting surface normals — the thing that needs normalizing. */
const NormalBall: React.FC<{delay: number}> = ({delay}) => {
  const frame = useCurrentFrame();
  const p = useIn(delay);
  const spin = (frame - delay) * 0.9;
  const R = 105;
  const arrows = new Array(16).fill(0).map((_, i) => {
    const a = ((i / 16) * 360 + spin) * (Math.PI / 180);
    const len = 46 + Math.sin((frame - delay) / 14 + i) * 5;
    return {
      x1: Math.cos(a) * R,
      y1: Math.sin(a) * R,
      x2: Math.cos(a) * (R + len),
      y2: Math.sin(a) * (R + len),
      lit: Math.cos(a - Math.PI * 1.25),
    };
  });

  return (
    <svg width={420} height={420} viewBox="-210 -210 420 420" style={{opacity: p}}>
      <defs>
        <radialGradient id="ball" cx="32%" cy="28%">
          <stop offset="0%" stopColor="#bfefff" />
          <stop offset="45%" stopColor="#2b7f96" />
          <stop offset="100%" stopColor="#0a1622" />
        </radialGradient>
      </defs>
      <circle r={R} fill="url(#ball)" stroke={`${C.cyan}55`} strokeWidth={1.5} />
      {arrows.map((a, i) => (
        <g key={i} opacity={0.35 + Math.max(0, a.lit) * 0.65}>
          <line
            x1={a.x1}
            y1={a.y1}
            x2={a.x2}
            y2={a.y2}
            stroke={a.lit > 0.35 ? C.amber : C.cyan}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <circle cx={a.x2} cy={a.y2} r={4} fill={a.lit > 0.35 ? C.amber : C.cyan} />
        </g>
      ))}
    </svg>
  );
};

export const S2Why: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  const hi = interpolate(frame, [120, 140], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneBox dur={dur}>
      <Kicker delay={0}>The problem</Kicker>
      <Headline delay={6} size={72}>
        To light a 3D world, you must <span style={{color: C.cyan}}>normalize</span>. Constantly.
      </Headline>

      <div style={{display: 'flex', alignItems: 'center', gap: 70, marginTop: 44}}>
        <NormalBall delay={34} />
        <div style={{maxWidth: 780}}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 33,
              color: C.dim,
              lineHeight: 1.5,
              opacity: useIn(48),
            }}
          >
            Every surface normal, every light ray, every reflection has to be squashed to length
            exactly&nbsp;1 before the shading math means anything.
          </div>

          <div style={{marginTop: 34}}>
            <Panel delay={80} color={C.amber}>
              <div style={{fontFamily: MONO, fontSize: 38, color: C.text, display: 'flex', alignItems: 'center', gap: 14}}>
                <span style={{color: C.cyan}}>v̂</span>
                <span style={{color: C.dim}}>=</span>
                <span>v</span>
                <span style={{color: C.dim}}>×</span>
                <span
                  style={{
                    color: hi > 0.5 ? C.amber : C.text,
                    textShadow: hi > 0.5 ? glow(C.amber, 1.1) : 'none',
                    padding: '4px 12px',
                    borderRadius: 10,
                    background: `rgba(251,191,36,${hi * 0.14})`,
                    transform: `scale(${1 + hi * 0.08})`,
                    display: 'inline-block',
                  }}
                >
                  1 / √(x²+y²+z²)
                </span>
              </div>
            </Panel>
          </div>

          <div
            style={{
              fontFamily: FONT,
              fontSize: 30,
              color: C.amber,
              marginTop: 26,
              opacity: hi,
              letterSpacing: 0.5,
            }}
          >
            There it is. An inverse square root — and a scene needs millions of them per frame.
          </div>
        </div>
      </div>
    </SceneBox>
  );
};
