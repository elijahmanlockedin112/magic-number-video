import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glow} from '../theme';
import {Headline, Kicker, SceneBox, useDesignFrame, useIn} from '../ui';

const Bar: React.FC<{
  label: string;
  note: string;
  frac: number;
  color: string;
  delay: number;
}> = ({label, note, frac, color, delay}) => {
  const frame = useDesignFrame();
  const grow = interpolate(frame, [delay, delay + 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  const p = useIn(delay - 8);
  return (
    <div style={{opacity: p, width: 1180}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12}}>
        <span style={{fontFamily: MONO, fontSize: 32, color: C.text}}>{label}</span>
        <span style={{fontFamily: FONT, fontSize: 26, color, opacity: grow}}>{note}</span>
      </div>
      <div
        style={{
          height: 44,
          borderRadius: 10,
          background: 'rgba(255,255,255,0.05)',
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${grow * frac * 100}%`,
            background: `linear-gradient(90deg, ${color}bb, ${color})`,
            boxShadow: `0 0 26px ${color}77`,
          }}
        />
      </div>
    </div>
  );
};

export const S3Cost: React.FC<{dur: number}> = ({dur}) => {
  const punch = useIn(118);
  return (
    <SceneBox dur={dur}>
      <Kicker delay={0} color={C.red}>
        The cost
      </Kicker>
      <Headline delay={4} size={62}>
        On 1999 hardware, <span style={{color: C.red}}>√</span> and <span style={{color: C.red}}>÷</span> were the
        slowest instructions in the box.
      </Headline>

      <div style={{display: 'flex', flexDirection: 'column', gap: 46, marginTop: 60}}>
        <Bar label="1.0f / sqrtf(x)" note="dozens of CPU cycles" frac={1} color={C.red} delay={40} />
        <Bar label="0x5f3759df - (i >> 1)" note="one shift, one subtract" frac={0.055} color={C.green} delay={82} />
      </div>

      <div
        style={{
          fontFamily: FONT,
          fontSize: 34,
          color: C.text,
          marginTop: 52,
          opacity: punch,
          transform: `translateY(${(1 - punch) * 14}px)`,
        }}
      >
        Integer math was nearly <span style={{color: C.green, textShadow: glow(C.green, 0.8)}}>free</span>. Floating
        point math was not.
      </div>
    </SceneBox>
  );
};
