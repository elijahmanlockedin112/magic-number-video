import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

const inter = loadInter('normal', {
  weights: ['400', '600', '700', '800'],
  subsets: ['latin'],
  ignoreTooManyRequestsWarning: true,
});
const mono = loadMono('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
  ignoreTooManyRequestsWarning: true,
});

export const FONT = inter.fontFamily;
export const MONO = mono.fontFamily;

export const C = {
  bg: '#05070d',
  bg2: '#0a0f1c',
  grid: 'rgba(90, 140, 200, 0.10)',
  text: '#e8eefc',
  dim: '#7d8ba8',
  cyan: '#22d3ee',
  amber: '#fbbf24',
  pink: '#f472b6',
  green: '#4ade80',
  red: '#fb7185',
  violet: '#a78bfa',
} as const;

export const glow = (color: string, strength = 1) =>
  `0 0 ${12 * strength}px ${color}88, 0 0 ${44 * strength}px ${color}44`;

/** Standard entrance spring. */
export const POP = {damping: 200, stiffness: 120, mass: 0.7};
export const BOUNCE = {damping: 12, stiffness: 130, mass: 0.8};
