# 0x5F3759DF — a Remotion explainer

An animated explanation of the **fast inverse square root**: the bit-hack from
Quake III's `q_math.c` that computes `1/√x` with no square root and no division.

## Run it

```bash
npm run dev      # Remotion Studio — scrub the timeline
npm run tts      # generate narration (needs a Gemini key, see below)
npm run build    # render out/magic-number.mp4
npm run verify   # re-check every number shown on screen
```

`npm run build` works with or without narration. Without audio the video runs at
its hand-tuned pace (~61s); with narration each scene stretches to fit the
voiceover (~110s).

## Adding narration

Put your key in a file next to `package.json` — it is already gitignored:

```bash
echo YOUR_KEY > .gemini-key
```

Then `npm run tts`. It reads [narration/script.json](narration/script.json),
synthesizes one WAV per scene into `public/audio/`, and writes
`src/audio-manifest.json` with the measured duration of each clip. The timeline
picks that up automatically — `dur = max(designLength, narrationLength + 26f)` —
so a cut never lands before the narrator finishes.

Re-running is cached per scene; edit one line of the script and only that scene
re-synthesizes. `npm run tts:force` regenerates everything.

Overrides, all optional:

| Variable | Default |
| --- | --- |
| `GEMINI_TTS_MODEL` | `gemini-2.5-flash-preview-tts` |
| `GEMINI_TTS_VOICE` | `Charon` |
| `GEMINI_TTS_STYLE` | a documentary-narrator direction |

### Using your own TTS instead

[narration/narration.txt](narration/narration.txt) is the same script in plain
text with per-scene word counts. Run it through any engine, drop the clips in
`public/audio/<sceneId>.wav`, and hand-write `src/audio-manifest.json`:

```json
{ "hook": { "file": "audio/hook.wav", "durationInFrames": 288, "seconds": 9.6 } }
```

Scene ids: `hook`, `why`, `cost`, `code`, `bits`, `magic`, `newton`, `outro`.

## Structure

| File | What it does |
| --- | --- |
| `src/Video.tsx` | Scene list, durations, audio wiring, progress chrome |
| `src/theme.ts` | Palette, fonts, spring presets |
| `src/ui.tsx` | Backdrop, scene fade wrapper, shared typography |
| `src/scenes/` | One file per beat, each takes its own `dur` |
| `scripts/tts.mjs` | Gemini TTS → WAVs → `src/audio-manifest.json` |
| `scripts/verify.mjs` | Recomputes every figure shown on screen |

## The numbers on screen

All error figures are measured over a 400k-value sweep, not estimated:

- raw bit-hack guess: **3.4376%** worst-case relative error
- after one Newton–Raphson step: **0.1752%**
- after two: **0.00046%**
- `0x5F3759DF` = 1,597,463,007 ≈ `1.5 × 2²³ × (127 − σ)`, σ ≈ 0.0450466

The worked example is `0.15625f` = `0x3E200000` = 1,042,284,544 as an integer.

## Caveats

The "four times faster" figure is the commonly cited speedup against
`1.0f / sqrtf(x)` on late-1990s x87 hardware. Any CPU made this century has
`rsqrtss` in hardware, so this is history, not advice.

The original source comment on the magic-constant line is profane; it is
rendered here as `// what the [expletive]?`.
