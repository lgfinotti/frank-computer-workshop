// The new content of chapter 3: data that fits Akita's flag, lockers and power-cycle labs and
// the lore rules, and scenes, challenges, the opening review and the mission played to the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../helpers/paths.mjs';

const { lessons } = await import(site('lessons.js'));
const { Board } = await import(site('board.js'));
const { chapter3 } = await import(site('expansion/chapter3.js'));
const { Scene, Challenge, Mission, boardView } = await import(site('expansion/rounds.js'));

const chapter = lessons.find(item => item.id === 'latch').chapter;
const ids = lessons.filter(item => item.chapter === chapter).map(item => item.id);
const words = text => text.trim().split(/\s+/).length;

function pairs(value, path = '', found = []) {
  if (Array.isArray(value) && value.length === 2 && value.every(item => typeof item === 'string')) found.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => pairs(item, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => pairs(item, `${path}.${key}`, found));
  return found;
}

// Akita's three labs as plain state machines, button by button, as story-labs.js and labs.js
// run them. Each press returns what the lab reports.
function flagLab() {
  let up = false;
  let pressed = false;
  return {
    state: () => ({ up, pressed }),
    press(id) {
      if (id === 'release') { if (pressed) pressed = false; } else { up = id === 'raise'; pressed = true; }
      return this.state();
    }
  };
}

function lockerLab() {
  const ram = [0, 0, 0, 0];
  let address = 0;
  let input = 0;
  return {
    state: () => ({ ram: [...ram], address, input }),
    press(id) {
      if (id === 'input') input = 1 - input;
      else if (id === 'write') ram[address] = input;
      else address = Number(id.slice('address-'.length));
      return this.state();
    },
    // Picks a door, sets the input and writes, as a child would.
    write(door, bit) {
      this.press('address-' + door);
      if (input !== bit) this.press('input');
      return this.press('write');
    }
  };
}

function benchLab() {
  const drawings = ['●', '▲', '✦', '◆'];
  let powered = true;
  let working = null;
  let saved = null;
  let next = 0;
  return {
    state: () => ({ powered, working, saved }),
    press(id) {
      const enabled = id === 'power' || (powered && (id === 'edit' || (id === 'save' && working !== null) || (id === 'load' && saved !== null)));
      if (!enabled) return null;
      if (id === 'edit') working = drawings[next++ % drawings.length];
      else if (id === 'save') saved = working;
      else if (id === 'load') working = saved;
      else { powered = !powered; if (!powered) working = null; }
      return this.state();
    }
  };
}

const labOf = { latch: flagLab, memory: lockerLab, storage: benchLab };

// How a child sets up each lab moment, button by button.
const setups = {
  latch: [['raise'], ['raise', 'release'], ['lower', 'release']],
  memory: [lab => lab.write(2, 1), lab => lab.write(3, 0), lab => { lab.press('address-2'); return lab.state().input ? lab.press('input') : lab.state(); },
    lab => lab.write(0, 1)],
  storage: [['edit', 'power', 'power'], ['edit', 'save', 'power', 'power'], ['power', 'power']]
};

// What each lab moment's answer must be, worked out from the labs, not from the data.
const expected = {
  latch: ['up', 'up', 'down'],
  memory: ['1', '1', 'same', '2'],
  storage: ['no', 'yes', 'yes']
};

// Plays every moment of a lesson on its lab, guessing what the lab will show.
function playScene(id, guess = round => null) {
  const lesson = chapter3.lessons[id];
  const lab = labOf[id]();
  const scene = new Scene(lesson);
  const seen = [];
  let index = 0;
  while (!scene.finished) {
    const round = scene.round;
    if (!round.when) {
      scene.choose(guess(round) ?? round.answer);
    } else {
      const answer = guess(round) ?? expected[id][lesson.rounds.filter(item => item.when).indexOf(round)];
      scene.choose(answer, lab.state());
      const setup = setups[id][lesson.rounds.filter(item => item.when).indexOf(round)];
      if (typeof setup === 'function') scene.see(setup(lab));
      else for (const button of setup) { const state = lab.press(button); if (state) scene.see(state); }
      assert.equal(scene.phase, 'seen', `${id} moment ${index} settles on the lab`);
      seen.push(scene.result.actual);
    }
    scene.next();
    index++;
  }
  return { seen, lab };
}

test('chapter 3 covers latch, memory and storage, with the plan’s number of moments', () => {
  assert.deepEqual(ids, ['latch', 'memory', 'storage']);
  assert.deepEqual(Object.keys(chapter3.lessons), ids);
  assert.equal(chapter3.first, 'latch');
  assert.equal(chapter3.mission.after, 'storage');
  assert.deepEqual(ids.map(id => chapter3.lessons[id].rounds.length), [4, 5, 4]);
  assert.equal(chapter3.review.steps.length, 3);
  assert.equal(chapter3.mission.steps.length, 6);
  for (const id of ids) {
    assert.equal(chapter3.lessons[id].speaker, lessons.find(item => item.id === id).localize('en').character);
  }
});

// Texts made by functions (what a moment says after the lab) count too.
function madeTexts() {
  const found = [];
  for (const id of ids) {
    const { lab } = { lab: labOf[id]() };
    for (const [index, round] of chapter3.lessons[id].rounds.entries()) {
      if (!round.results) continue;
      const states = id === 'memory' ? [{ ram: [1, 0, 1, 0], address: 2, input: 0 }]
        : id === 'storage' ? [{ powered: true, working: null, saved: '●' }] : [lab.state()];
      for (const state of states) found.push([`${id}.rounds[${index}].results`, round.results(state)]);
    }
  }
  return found;
}

test('every text has English and Portuguese, about 20 words at most', () => {
  const found = [...pairs(chapter3, 'chapter3'), ...madeTexts()];
  assert.ok(found.length > 120, `found ${found.length} texts`);
  const long = [];
  for (const [path, [en, pt]] of found) {
    assert.ok(en.trim() && pt.trim(), `${path} has both languages`);
    if (!/^[\d\s+=]+$/.test(en)) assert.notEqual(en, pt, `${path} is translated`);
    if (!/\.(guide|checks)$/.test(path) && (words(en) > 20 || words(pt) > 20)) long.push(path);
  }
  assert.deepEqual(long, []);
});

test('only Lumi, Tico and Nori speak', () => {
  const speakers = new Set();
  const collect = value => {
    if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') {
      if (typeof value.speaker === 'string') speakers.add(value.speaker);
      Object.values(value).forEach(collect);
    }
  };
  collect(chapter3);
  assert.deepEqual([...speakers].sort(), ['Lumi', 'Nori', 'Tico']);
});

test('each lesson plays to the end on Akita’s lab, and each answer is what the lab shows', () => {
  for (const id of ids) {
    const lesson = chapter3.lessons[id];
    const { seen } = playScene(id);
    assert.deepEqual(seen, expected[id], `${id} answers`);
    for (const [index, round] of lesson.rounds.filter(item => item.when).entries()) {
      const choices = (round.choices ?? lesson.choices).map(option => option.id);
      assert.ok(choices.includes(expected[id][index]), `${id} lab moment ${index} offers the answer`);
      if (!round.results) assert.ok(lesson.results[expected[id][index]], `${id} has words for ${expected[id][index]}`);
    }
    for (const round of lesson.rounds.filter(item => !item.when)) {
      assert.ok(round.choices.some(option => option.id === round.answer), `${id} talk moment has its answer`);
    }
  }
});

test('a missed guess comes back once at the end, and the lab decides', () => {
  const lesson = chapter3.lessons.latch;
  const scene = new Scene(lesson);
  const lab = flagLab();
  scene.choose('down', lab.state());
  scene.see(lab.press('raise'));
  assert.deepEqual(scene.result, { actual: 'up', match: false, again: true });
});

test('storage moments wait for the power to come back, not the state they start in', () => {
  const lesson = chapter3.lessons.storage;
  assert.equal(lesson.needsTest, true);
  const scene = new Scene(lesson);
  const lab = benchLab();
  scene.choose('no', lab.state());
  assert.equal(scene.phase, 'test', 'an empty bench at the start is not the storm yet');
  scene.see(lab.press('edit'));
  scene.see(lab.press('power'));
  assert.equal(scene.phase, 'test', 'power off is not enough');
  scene.see(lab.press('power'));
  assert.deepEqual(scene.result, { actual: 'no', match: true, again: false });
});

test('latch challenge: raise, release with the flag still up, then lower', () => {
  const challenge = new Challenge(chapter3.lessons.latch.challenge);
  const lab = flagLab();
  challenge.see(lab.press('raise'));
  challenge.see(lab.press('lower'));
  assert.equal(challenge.done, false, 'lowering without letting go first does not count');
  for (const button of ['raise', 'release']) challenge.see(lab.press(button));
  assert.equal(challenge.done, false);
  challenge.see(lab.press('lower'));
  assert.equal(challenge.done, true);
});

test('memory challenge: 1 in locker 2, a look at locker 1, back to 2, then what stayed', () => {
  const challenge = new Challenge(chapter3.lessons.memory.challenge);
  const lab = lockerLab();
  challenge.see(lab.write(2, 1));
  challenge.see(lab.press('address-3'));
  challenge.see(lab.press('address-2'));
  assert.equal(challenge.reached, false, 'locker 3 is not locker 1');
  challenge.see(lab.press('address-1'));
  challenge.see(lab.press('address-2'));
  assert.equal(challenge.reached, true);
  challenge.answer('2');
  assert.equal(challenge.missed, true, 'the door number is not what is inside');
  challenge.answer('1');
  assert.equal(challenge.done, true);
  // Overwriting locker 2 starts again.
  const again = new Challenge(chapter3.lessons.memory.challenge);
  const other = lockerLab();
  again.see(other.write(2, 1));
  again.see(other.press('address-1'));
  again.see(other.write(2, 0));
  again.see(other.press('address-2'));
  assert.equal(again.reached, false);
});

test('storage challenge: edit, save, edit again, power off and on, load, then which drawing', () => {
  const challenge = new Challenge(chapter3.lessons.storage.challenge);
  const lab = benchLab();
  for (const button of ['edit', 'save', 'power', 'power', 'load']) challenge.see(lab.press(button));
  assert.equal(challenge.reached, false, 'the second edit is part of the challenge');
  const fresh = new Challenge(chapter3.lessons.storage.challenge);
  const bench = benchLab();
  for (const button of ['edit', 'save', 'edit', 'power', 'power']) fresh.see(bench.press(button));
  assert.equal(fresh.reached, false);
  fresh.see(bench.press('load'));
  assert.equal(fresh.reached, true);
  assert.equal(bench.state().working, '●', 'the saved drawing came back, not the second one');
  fresh.answer('last');
  assert.equal(fresh.missed, true);
  fresh.answer('saved');
  assert.equal(fresh.done, true);
});

// Akita's Board with the memory drawer fitted (stage 3), as a child pressing buttons would use it.
function playOnBoard(spec) {
  let saved = JSON.stringify({ installed: 2, tested: 2, power: false, rule: 'both', switches: [0, 0, 0], ...spec.start });
  const board = new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
  const mission = new Mission(spec);
  assert.equal(mission.show(boardView(board)), false, 'nothing is ready before the child acts');
  const set = number => [4, 2, 1].forEach((weight, index) => {
    if (Boolean(board.state.switches[index]) !== Boolean(number & weight)) board.flipBit(index);
  });
  // The child's presses for each step: [power wanted, number on the switches, drawer button].
  const plays = spec.controls.includes('memory')
    ? [[true, 5], [true, 5, 'capture'], [true, 2], [true, 2, 'flash'], [false, 2], [true, 2, 'restore']]
    : [[true, 6], [true, 5], [true, 2]];
  for (const [power, number, drawer] of plays) {
    if (board.state.power !== power) board.flipPower();
    set(number);
    if (drawer === 'capture') board.capture();
    if (drawer === 'flash') board.saveToFlash();
    if (drawer === 'restore') board.restoreFlash();
    assert.equal(mission.show(boardView(board)), true, `step ${mission.position} with ${number}`);
  }
  assert.equal(mission.finished, true);
  return board;
}

test('the opening review sends numbers and a sum on the Glowbox', () => {
  assert.ok(!chapter3.review.controls.includes('memory'));
  playOnBoard(chapter3.review);
});

test('mission 3 uses Akita’s memory drawer: RAM keeps the 5, flash brings it back after the storm', () => {
  const board = playOnBoard(chapter3.mission);
  assert.equal(board.state.ram, 5);
  assert.equal(board.signal, 2, 'the switches never sent 5 again');
  // The last step needs the flash: capturing the switches again gives 2, not 5.
  const steps = chapter3.mission.steps;
  assert.equal(steps[5].ok({ power: true, signal: 5, ram: 5 }), false, 'sending 5 again is not bringing it back');
  assert.equal(steps[4].ok({ power: false, flash: null }), false, 'the storm before saving does not count');
});
