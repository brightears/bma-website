// Records the spoken tour of the Beat Breeze presentation, one clip per slide, and checks each
// clip by loudness and by a transcript. Costs money: needs --confirm-spend.
//   BEAT_BREEZE_TTS_ENV_FILE=<env file> node scripts/presentations/beat-breeze-tour/record.mjs --locale=en --confirm-spend [--slides=1,5] [--redo]
// Input:  <locale>.voice.json (texts in slide order). Output: public/presentations/beat-breeze/voice/<locale>/.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';

const sh = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const arg = (name) => process.argv.find((x) => x.startsWith(`--${name}=`))?.slice(name.length + 3);
if (!process.argv.includes('--confirm-spend')) throw Error('Recording costs money. Add --confirm-spend once it is approved.');
const codes = {en: 'en-US', th: 'th-TH', zh: 'zh-CN', vi: 'vi-VN', id: 'id-ID', ms: 'ms-MY', ko: 'ko-KR', ja: 'ja-JP', ar: 'ar-SA'};
const names = {en: 'English', th: 'Thai', zh: 'Mandarin Chinese', vi: 'Vietnamese', id: 'Indonesian', ms: 'Malay', ko: 'Korean', ja: 'Japanese', ar: 'Modern Standard Arabic'};
const locale = arg('locale');
if (!codes[locale]) throw Error('Unknown locale');
const texts = JSON.parse(fs.readFileSync(path.join(here, `${locale}.voice.json`), 'utf8'));
const wanted = arg('slides')?.split(',').map(Number) ?? texts.map((_, i) => i + 1);
const model = 'gemini-3.1-flash-tts-preview', voice = 'Sulafat', checker = 'gemini-3.5-transcribe';
const work = path.join(repo, 'tmp/presentation-narration/tour', locale), out = path.join(repo, 'public/presentations/beat-breeze/voice', locale);
fs.mkdirSync(work, {recursive: true}); fs.mkdirSync(out, {recursive: true});

let key = process.env.TUTORIAL_TTS_API_KEY || process.env.GOOGLE_AI_API_KEY;
if (!key && process.env.BEAT_BREEZE_TTS_ENV_FILE) {
  const env = fs.readFileSync(process.env.BEAT_BREEZE_TTS_ENV_FILE, 'utf8');
  for (const name of ['TUTORIAL_TTS_API_KEY', 'GOOGLE_AI_API_KEY'])
    key ||= env.match(new RegExp(`^(?:export )?${name}=(.*)$`, 'm'))?.[1]?.trim().replace(/^['"]|['"]$/g, '');
}
if (!key) throw Error('No Google voice key available.');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function post(url, body, tries = 4) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': key}, body: JSON.stringify(body), signal: AbortSignal.timeout(300000)});
      if (r.ok) return r.json();
      const p = await r.json().catch(() => ({}));
      const e = Error(`Google HTTP ${r.status}: ${p?.error?.message || 'request failed'}`);
      e.final = r.status < 500 && r.status !== 429;
      throw e;
    } catch (e) {
      if (e.final || n >= tries) throw e;
      await wait(5000 * 2 ** n);
    }
  }
}
const ff = (args) => sh('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const loud = 'loudnorm=I=-18:TP=-3:LRA=7';
async function measure(file, pre = '') {
  const {stderr} = await sh('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', `${pre}${loud}:print_format=json`, '-f', 'null', '-']);
  return JSON.parse(stderr.match(/\{[\s\S]*?"target_offset"[\s\S]*?\}/)[0]);
}
const plain = (s) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function distance(a, b) {
  let row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

async function clip(n) {
  const text = texts[n - 1], id = String(n).padStart(2, '0');
  const hash = createHash('sha256').update(JSON.stringify([text, model, voice])).digest('hex').slice(0, 10);
  const base = path.join(work, `${id}-${hash}`), wav = `${base}.wav`, mp3 = `${base}.mp3`, heard = `${base}.txt`;
  if (process.argv.includes('--redo')) for (const f of [wav, mp3, heard]) fs.rmSync(f, {force: true});
  if (!fs.existsSync(wav)) {
    const input = `# AUDIO PROFILE: a warm, capable Beat Breeze product specialist, speaking native ${names[locale]}.
# SCENE
A relaxed one-to-one presentation with a venue manager, talking naturally through the slide on the screen. This is a normal conversation, not a commercial voice-over.
# DIRECTOR'S NOTES
Style: friendly, grounded and conversational, as if helping one real person, not reading slide copy.
Pacing: easy and unforced, with brief natural pauses between the main ideas. Keep the same voice, distance and energy from start to finish.
# TRANSCRIPT
${text}`;
    const p = await post('https://generativelanguage.googleapis.com/v1beta/interactions', {model, input, response_format: {type: 'audio'}, generation_config: {speech_config: [{voice}]}});
    const a = p.output_audio?.data ? p.output_audio : p.outputs?.find((x) => x.type === 'audio') || p.output?.find?.((x) => x.type === 'audio') || p.steps?.flatMap((x) => x.content || []).find((x) => x.type === 'audio');
    if (!a?.data) throw Error(`slide ${n}: no audio returned`);
    const raw = `${base}.raw`; fs.writeFileSync(raw, Buffer.from(a.data, 'base64'));
    const from = /wav|mpeg|mp3|ogg/i.test(a.mime_type || a.mimeType || '') ? ['-i', raw] : ['-f', 's16le', '-ar', String(a.sample_rate || a.sampleRate || 24000), '-ac', String(a.channels || 1), '-i', raw];
    await ff([...from, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s24le', wav]);
  }
  if (!fs.existsSync(mp3)) {
    const m = await measure(wav, 'highpass=f=65,');
    await ff(['-i', wav, '-af', `highpass=f=65,${loud}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`, '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', mp3]);
  }
  if (!fs.existsSync(heard)) {
    const p = await post(`https://generativelanguage.googleapis.com/v1beta/models/${checker}:generateContent`, {contents: [{role: 'user', parts: [{inlineData: {mimeType: 'audio/mpeg', data: fs.readFileSync(mp3).toString('base64')}}]}], generationConfig: {audioTranscriptionConfig: {languageCodes: [codes[locale]], customVocabulary: ['Beat Breeze', 'BMAsia', 'Mia', 'Compose', 'In-Room TV', 'Epidemic Sound', 'Yodeck', 'Songkran']}}});
    const t = p?.candidates?.[0]?.content?.parts?.map((x) => x.audioTranscription?.text || x.text || '').join('').trim();
    if (!t) throw Error(`slide ${n}: empty transcript`);
    fs.writeFileSync(heard, t + '\n');
  }
  const m = await measure(mp3), e = plain(text), h = plain(fs.readFileSync(heard, 'utf8'));
  const {stdout} = await sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]);
  const error = distance(e, h) / e.length, seconds = Math.round(Number(stdout) * 10) / 10;
  const ok = error <= 0.12 && Math.abs(Number(m.input_i) + 18) <= 1.5 && Number(m.input_tp) <= -1.5;
  fs.copyFileSync(mp3, path.join(out, `${id}.mp3`));
  console.log(`${locale} ${id}: ${seconds}s, ${m.input_i} LUFS, text difference ${(error * 100).toFixed(1)}% ${ok ? 'ok' : 'CHECK'}`);
  return {slide: n, hash, seconds, lufs: Number(m.input_i), textDifference: Math.round(error * 1000) / 1000, ok};
}

const results = [], queue = [...wanted];
let failed = false;
await Promise.all(Array.from({length: 4}, async () => {
  while (queue.length) {
    const n = queue.shift();
    try { results.push(await clip(n)); } catch (e) { failed = true; console.error(`slide ${n}: ${e.message}`); }
  }
}));
const log = path.join(here, `${locale}.check.json`);
const all = new Map((fs.existsSync(log) ? JSON.parse(fs.readFileSync(log, 'utf8')) : []).map((x) => [x.slide, x]));
for (const r of results) all.set(r.slide, r);
const rows = [...all.values()].sort((a, b) => a.slide - b.slide);
fs.writeFileSync(log, '[\n' + rows.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(`${locale}: ${rows.length} clips, ${Math.round(rows.reduce((s, x) => s + x.seconds, 0))} seconds`);
if (failed) process.exitCode = 1;
