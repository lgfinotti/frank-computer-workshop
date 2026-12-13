// Sound (Leandro, 13/12/2026: "Acho que cabe pôr. Pesquise ... e adote conforme indicado").
// Only the story's own things make a sound, and only after the child presses something:
// the relay arm clicks, the dock bell rings, the clock ticks. No sound says right or wrong,
// and none rewards a finished challenge (docs/DECISOES.md, 2026-12-13).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';

const read = file => readFileSync(join(root, file), 'utf8');
let copy = 0;
// A fresh copy of sound.js, so each test starts with its own saved preference.
const fresh = () => import(site('sound.js') + '?copy=' + ++copy);

// Counts the notes the browser would play, without a speaker.
function fakeAudio() {
  const played = [];
  globalThis.AudioContext = class {
    state = 'running';
    currentTime = 0;
    destination = {};
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: to => to }; }
    createOscillator() {
      const note = { frequency: {}, connect: to => to, start() { played.push(note.frequency.value); }, stop() {} };
      return note;
    }
  };
  return played;
}

function fakeStorage(start = {}) {
  const items = { ...start };
  globalThis.localStorage = { getItem: key => items[key] ?? null, setItem: (key, value) => { items[key] = value; } };
  return items;
}

test('without a speaker the workshop stays quiet and nothing breaks', async () => {
  delete globalThis.AudioContext;
  fakeStorage();
  const { play } = await fresh();
  for (const name of ['click', 'bell', 'tick']) assert.equal(play(name), false);
});

test('the three sounds are the relay click, the dock bell and the clock tick, and they are short', async () => {
  const { notes } = await fresh();
  assert.deepEqual(Object.keys(notes), ['click', 'bell', 'tick']);
  for (const [name, list] of Object.entries(notes)) {
    for (const [, start, length, volume] of list) {
      assert.ok(start + length <= 1, `${name} ends within a second`);
      assert.ok(volume <= 0.15, `${name} is soft`);
    }
  }
});

test('sound starts on, turns off, and the choice is kept for the next visit', async () => {
  const played = fakeAudio();
  const items = fakeStorage();
  const first = await fresh();
  assert.equal(first.soundOn(), true);
  assert.equal(first.play('bell'), true);
  assert.equal(played.length, 3, 'the bell rings twice, with one overtone');
  first.setSound(false);
  assert.equal(items['computer-workshop:sound'], 'off');
  assert.equal(first.play('tick'), false);
  assert.equal(played.length, 3);
  const later = await fresh();
  assert.equal(later.soundOn(), false, 'the next visit stays quiet');
  later.setSound(true);
  assert.equal(later.play('click'), true);
  assert.equal(played.length, 4);
  delete globalThis.AudioContext;
});

test('only the bell, the relay and the clock call a sound; the practice never does', () => {
  const calls = file => [...read(file).matchAll(/play\('(\w+)'\)/g)].map(([, name]) => name);
  assert.deepEqual(calls('story-labs.js'), ['click', 'bell', 'bell', 'tick']);
  assert.deepEqual(calls('workbench.js'), ['tick']);
  assert.deepEqual(calls('practice-boards.js'), ['tick']);
  for (const file of ['practice.js', 'practice-ui.js', 'rounds.js', 'moments.js', 'labs.js', 'app.js']) {
    assert.deepEqual(calls(file), [], `${file} plays nothing: no sound for right, wrong or done`);
  }
});

test('the sound switch is in Akita’s header, says what it is, and is translated', () => {
  assert.match(read('index.html'), /<button id="sound" class="sound-button" type="button" role="switch" aria-checked="true" data-label="Workshop sounds">/);
  assert.match(read('i18n.js'), /^Workshop sounds\|Sons da oficina$/m);
});
