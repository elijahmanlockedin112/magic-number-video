#!/usr/bin/env node
/**
 * Generates one narration WAV per scene with the Gemini TTS API, then writes
 * src/audio-manifest.json so the video can retime itself around the voiceover.
 *
 *   node scripts/tts.mjs [--force]
 *
 * Key lookup order: $GEMINI_API_KEY, then .gemini-key, then gemini-key.txt.
 * Override the model/voice/style with $GEMINI_TTS_MODEL / _VOICE / _STYLE.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'audio');
const MANIFEST = path.join(ROOT, 'src', 'audio-manifest.json');
const FPS = 30;
const FORCE = process.argv.includes('--force');

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').trim() : '');

const KEY =
  process.env.GEMINI_API_KEY?.trim() ||
  read(path.join(ROOT, '.gemini-key')) ||
  read(path.join(ROOT, 'gemini-key.txt'));

if (!KEY) {
  console.error(
    'No API key found.\n' +
      '  Put it in a file next to package.json:   echo YOUR_KEY > .gemini-key\n' +
      '  ...or export it:                         export GEMINI_API_KEY=YOUR_KEY\n' +
      'Get one at https://aistudio.google.com/apikey'
  );
  process.exit(1);
}

const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const VOICE = process.env.GEMINI_TTS_VOICE || 'Charon';
const STYLE =
  process.env.GEMINI_TTS_STYLE ||
  'Read this like a documentary narrator: measured, precise, quietly amused. ' +
    'Do not rush. Let the technical terms land.';

/** Wrap raw signed 16-bit mono PCM in a RIFF/WAVE container. */
const toWav = (pcm, sampleRate) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); // PCM chunk size
  h.writeUInt16LE(1, 20); // format = PCM
  h.writeUInt16LE(1, 22); // channels
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28); // byte rate
  h.writeUInt16LE(2, 32); // block align
  h.writeUInt16LE(16, 34); // bits per sample
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

const synth = async (text) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {'content-type': 'application/json', 'x-goog-api-key': KEY},
    body: JSON.stringify({
      contents: [{parts: [{text: `${STYLE}\n\n${text}`}]}],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: VOICE}}},
      },
    }),
  });

  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status} from Gemini:\n${body.slice(0, 900)}`);

  let json;
  try {
    json = JSON.parse(body);
  } catch {
    throw new Error(`Could not parse response:\n${body.slice(0, 400)}`);
  }

  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part) {
    const reason = json.candidates?.[0]?.finishReason ?? json.error?.message ?? 'unknown';
    throw new Error(`No audio in response (${reason}):\n${body.slice(0, 700)}`);
  }

  // mimeType looks like: audio/L16;codec=pcm;rate=24000
  const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType ?? '')?.[1] ?? 24000);
  return {pcm: Buffer.from(part.inlineData.data, 'base64'), rate};
};

const scenes = JSON.parse(fs.readFileSync(path.join(ROOT, 'narration', 'script.json'), 'utf8'));
fs.mkdirSync(OUT_DIR, {recursive: true});

const manifest = {};
console.log(`model=${MODEL}  voice=${VOICE}\n`);

for (const {id, text} of scenes) {
  const wavPath = path.join(OUT_DIR, `${id}.wav`);
  const stampPath = path.join(OUT_DIR, `${id}.stamp`);
  const stamp = JSON.stringify({text, VOICE, MODEL, STYLE});

  let pcmBytes;
  let rate;

  if (!FORCE && fs.existsSync(wavPath) && read(stampPath) === stamp) {
    const buf = fs.readFileSync(wavPath);
    rate = buf.readUInt32LE(24);
    pcmBytes = buf.readUInt32LE(40);
    console.log(`· ${id.padEnd(7)} cached`);
  } else {
    process.stdout.write(`· ${id.padEnd(7)} synthesizing... `);
    const out = await synth(text);
    fs.writeFileSync(wavPath, toWav(out.pcm, out.rate));
    fs.writeFileSync(stampPath, stamp);
    pcmBytes = out.pcm.length;
    rate = out.rate;
    console.log('ok');
  }

  const seconds = pcmBytes / 2 / rate;
  manifest[id] = {
    file: `audio/${id}.wav`,
    durationInFrames: Math.ceil(seconds * FPS),
    seconds: Number(seconds.toFixed(2)),
  };
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');

const total = Object.values(manifest).reduce((a, m) => a + m.seconds, 0);
console.log('\nper scene:');
for (const [id, m] of Object.entries(manifest)) console.log(`  ${id.padEnd(7)} ${m.seconds}s`);
console.log(`\nnarration total: ${total.toFixed(1)}s  →  wrote src/audio-manifest.json`);
console.log('Now run: npm run build');
