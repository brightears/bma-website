// node --experimental-strip-types scripts/check-music-lab.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { changeover, isCountdown, occasions, redirectToFirstSong, selectOccasion } from '../lib/music-lab.ts';

for (const query of ['', '?event=wedding&utm_source=ig%20stories&x=1&x=2']) {
  const response = redirectToFirstSong(new URL('https://localhost:10000/th/first-song/' + query));
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('Location'), '/en/first-song/' + query);
}

const boundary = Date.parse('2026-12-31T17:00:00Z');
assert.equal(changeover, boundary);
assert.equal(isCountdown(boundary - 1), true);
assert.equal(isCountdown(boundary), false);
assert.equal(isCountdown(Date.parse('2027-12-31T10:00:00Z')), false);
for (const input of [null, '', 'missing', 'countdown']) {
  assert.equal(selectOccasion(boundary - 1, input), null);
  assert.equal(selectOccasion(boundary, input).key, 'toast');
}
assert.equal(new Set(occasions.map(o => o.key)).size, occasions.length);
for (const o of occasions) {
  for (const date of [boundary - 1, boundary]) assert.equal(selectOccasion(date, o.key), o);
  for (const value of Object.values(o)) assert(!/[<>"]/.test(value));
  assert.notEqual(o.signal, o.wait);
}

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = path => createHash('sha256').update(read(path)).digest('hex');
const sources = JSON.parse(read('components/music-lab/sources.json'));
assert.deepEqual(Object.keys(sources).sort(), ['A','B','C','cue']);
for (const [key, item] of Object.entries(sources)) {
  assert.equal(sha('public/music-lab/' + key + '.mp3'), item.sha256);
  if (key === 'cue') continue;
  assert(['daytime.mp3', 'late-night.mp3', 'evening.mp3'].includes(item.source));
  assert.equal(sha('public/audio/beat-breeze-demo/' + item.source), item.original_sha256);
  assert.equal(item.duration, 12);
}
console.log('Bangkok boundary, event selection and Beat Breeze sources verified.');
