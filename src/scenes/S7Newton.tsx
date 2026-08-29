import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glow} from '../theme';
import {Headline, Kicker, SceneBox, useDesignFrame, useIn} from '../ui';

/** Error radius over time, so the dot can leave a comet trail behind it. */
const radiusAt = (f: number) => {
  const t = interpolate(f, [122, 152], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (x) => 1 - Math.pow(1 - x, 4),
  });
  return {r: interpolate(t, [0, 1], [104, 13]), t};
};

const Bullseye: React.FC = () => {
  const frame = useDesignFrame();
  const {r, t} = radiusAt(frame);
  const dotColor = t > 0.5 ? C.green : C.red;

  // Sample the last 34 frames of the dot's path.
  const trail = new Array(34).fill(0).map((_, k) => {
    const f = frame - k;
    const a = f / 22;
    const {r: rr} = radiusAt(f);
    return {x: Math.cos(a) * rr, y: Math.sin(a) * rr, o: (1 - k / 34) ** 2};
  });
  const a = frame / 22;

  return (
    <svg width={360} height={360} viewBox="-180 -180 360 360">
      {/* error rings */}
      <circle r={104} fill="none" stroke={`${C.red}55`} strokeWidth={1.5} strokeDasharray="5 7" />
      <circle r={13} fill="none" stroke={`${C.green}aa`} strokeWidth={2} />
      <circle r={13} fill={`${C.green}12`} />
      <line x1={-150} y1={0} x2={150} y2={0} stroke="rgba(255,255,255,0.06)" />
      <line x1={0} y1={-150} x2={0} y2={150} stroke="rgba(255,255,255,0.06)" />
      <circle r={3} fill={C.dim} />

      {trail.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={7 - i * 0.14} fill={dotColor} opacity={p.o * 0.42} />
      ))}
      <circle
        cx={Math.cos(a) * r}
        cy={Math.sin(a) * r}
        r={10}
        fill={dotColor}
        style={{filter: `drop-shadow(0 0 15px ${dotColor})`}}
      />

      <text x={0} y={-118} textAnchor="middle" fontFamily={FONT} fontSize={19} letterSpacing={2} fill={`${C.red}cc`}>
        3.44%
      </text>
      <text x={0} y={168} textAnchor="middle" fontFamily={FONT} fontSize={19} letterSpacing={2} fill={C.dim}>
        exact 1 / √x
      </text>
    </svg>
  );
};

export const S7Newton: React.FC<{dur: number}> = ({dur}) => {
  const frame = useDesignFrame();
  const converge = interpolate(frame, [122, 152], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (x) => 1 - Math.pow(1 - x, 4),
  });
  const err = interpolate(converge, [0, 1], [3.4376, 0.1752]);
  const tail = useIn(178);

  return (
    <SceneBox dur={dur}>
      <Kicker delay={0} color={C.green}>
        The cleanup
      </Kicker>
      <Headline delay={4} size={62}>
        The guess is close. <span style={{color: C.green}}>One</span> step of Newton–Raphson makes it good enough.
      </Headline>

      <div
        style={{
          fontFamily: MONO,
          fontSize: 40,
          color: C.text,
          marginTop: 36,
          opacity: useIn(26),
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 14,
          padding: '16px 32px',
          background: 'rgba(74,222,128,0.06)',
        }}
      >
        y = y * ( <span style={{color: C.amber}}>1.5F</span> − ( x2 * y * y ) );
      </div>

      <div style={{display: 'flex', alignItems: 'center', gap: 100, marginTop: 26}}>
        <div style={{opacity: useIn(62)}}>
          <Bullseye />
        </div>

        <div style={{textAlign: 'left', opacity: useIn(70)}}>
          <div style={{fontFamily: FONT, fontSize: 24, letterSpacing: 3, color: C.dim, textTransform: 'uppercase'}}>
            worst-case relative error
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 108,
              fontWeight: 700,
              color: converge > 0.5 ? C.green : C.red,
              textShadow: glow(converge > 0.5 ? C.green : C.red, 1.2),
              lineHeight: 1.1,
            }}
          >
            {err.toFixed(4)}%
          </div>
          <div style={{fontFamily: FONT, fontSize: 28, color: C.dim, marginTop: 4}}>
            {converge > 0.5 ? 'after one Newton iteration' : 'straight from the bit hack'}
          </div>
        </div>
      </div>

      <div
        style={{
          fontFamily: FONT,
          fontSize: 31,
          color: C.text,
          marginTop: 40,
          maxWidth: 1340,
          textAlign: 'center',
          opacity: tail,
          transform: `translateY(${(1 - tail) * 14}px)`,
        }}
      >
        A second iteration would take it to <span style={{color: C.green}}>0.0005%</span>. They didn't bother — nobody
        has ever noticed 0.2% of a specular highlight at 60 frames per second.
      </div>
    </SceneBox>
  );
};
