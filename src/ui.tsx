import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, MONO, POP, glow} from './theme';

/**
 * Scenes are authored against a hand-tuned "design" length. When narration
 * makes a scene longer, this is how much longer — so beats can spread out to
 * match the voiceover instead of all firing up front and then holding.
 */
const ScaleCtx = React.createContext(1);
export const ScaleProvider = ScaleCtx.Provider;
export const useScale = () => React.useContext(ScaleCtx);

/** The current frame remapped onto the scene's design timeline. */
export const useDesignFrame = () => useCurrentFrame() / useScale();

/**
 * Spring progress 0→1 starting at `delay` *design* frames in. The delay
 * stretches with the scene; the 26-frame spring itself does not, so entrances
 * stay snappy however long the narration runs.
 */
export const useIn = (delay = 0, config = POP) => {
  const frame = useCurrentFrame();
  const scale = useScale();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay * scale, fps, config, durationInFrames: 26});
};

/** Fades a scene in at the start and out at the end so cuts never hard-pop. */
export const SceneBox: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10, dur - 12, dur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: o, justifyContent: 'center', alignItems: 'center', padding: 90}}>
      {children}
    </AbsoluteFill>
  );
};

/** Animated grid + drifting light blooms. Rendered once behind everything. */
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = frame * 0.35;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
          backgroundPosition: `${-drift}px ${-drift * 0.6}px`,
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(700px circle at ${28 + Math.sin(frame / 90) * 9}% ${
            32 + Math.cos(frame / 110) * 11
          }%, rgba(34,211,238,0.14), transparent 62%),
           radial-gradient(760px circle at ${74 + Math.cos(frame / 78) * 8}% ${
            70 + Math.sin(frame / 95) * 10
          }%, rgba(167,139,250,0.13), transparent 62%)`,
        }}
      />
      {/* scanlines + vignette */}
      <AbsoluteFill
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0 1px, transparent 1px 3px)',
        }}
      />
      <AbsoluteFill
        style={{boxShadow: 'inset 0 0 380px 90px rgba(0,0,0,0.85)'}}
      />
    </AbsoluteFill>
  );
};

export const Kicker: React.FC<{children: React.ReactNode; color?: string; delay?: number}> = ({
  children,
  color = C.cyan,
  delay = 0,
}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: 26,
        letterSpacing: 7,
        textTransform: 'uppercase',
        color,
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        marginBottom: 26,
        textShadow: glow(color, 0.6),
      }}
    >
      {children}
    </div>
  );
};

export const Headline: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  color?: string;
  weight?: number;
}> = ({children, delay = 0, size = 84, color = C.text, weight = 800}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.12,
        color,
        textAlign: 'center',
        letterSpacing: -1.5,
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px)`,
        maxWidth: 1500,
      }}
    >
      {children}
    </div>
  );
};

export const Sub: React.FC<{children: React.ReactNode; delay?: number; size?: number; color?: string}> = ({
  children,
  delay = 0,
  size = 38,
  color = C.dim,
}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1.45,
        color,
        textAlign: 'center',
        marginTop: 26,
        opacity: p,
        transform: `translateY(${(1 - p) * 16}px)`,
        maxWidth: 1250,
      }}
    >
      {children}
    </div>
  );
};

/** A monospace panel with a soft neon border. */
export const Panel: React.FC<{
  children: React.ReactNode;
  delay?: number;
  color?: string;
  pad?: number;
}> = ({children, delay = 0, color = C.cyan, pad = 34}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        border: `1px solid ${color}55`,
        borderRadius: 18,
        padding: pad,
        background: 'rgba(8,13,26,0.72)',
        boxShadow: `0 0 60px ${color}18, inset 0 1px 0 rgba(255,255,255,0.05)`,
        backdropFilter: 'blur(3px)',
        opacity: p,
        transform: `scale(${0.94 + p * 0.06})`,
      }}
    >
      {children}
    </div>
  );
};

export const Code: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
}> = ({children, size = 34, color = C.text, weight = 500}) => (
  <div style={{fontFamily: MONO, fontSize: size, color, fontWeight: weight, lineHeight: 1.6, whiteSpace: 'pre'}}>
    {children}
  </div>
);
