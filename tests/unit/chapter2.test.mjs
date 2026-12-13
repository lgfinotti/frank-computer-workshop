// The new content of chapter 2: data that fits Akita's bits, codes and adder labs and the
// lore rules, and scenes, challenges, the opening review and the mission played to the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../helpers/paths.mjs';

const { lessons } = await import(site('lessons.js'));
const { Board } = await import(site('board.js'));
const { chapter2 } = await import(site('expansion/chapter2.js'));
const { Scene, Challenge, Mission, boardView } = await import(site('expansion/rounds.js'));

const chapter = lessons.find(item => item.id === 'bits').chapter;
const ids = lessons.filter(item => item.chapter === chapter).map(item => item.id);
const words = text => text.trim().split(/\s+/).length;

function pairs(value, path = '', found = []) {
  if (Array.isArray(value) && value.length === 2 && value.every(item => typeof item === 'string')) found.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => pairs(item, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => pairs(item, `${path}.${key}`, found));
  return found;
}

// What Akita's labs report (labs.js), every state they can show.
const codebook = { '000': 'wait', '011': 'lantern', '101': 'dock', '111': 'clear' };
const binaryStates = [];
for (let number = 0; number < 8; number++) for (const asMessage of [false, true]) {
  binaryStates.push({ pattern: number.toString(2).padStart(3, '0'), number, asMessage });
}
const adderStates = [0, 1].flatMap(a => [0, 1].map(b => ({ a, b, carry: a & b, sum: a ^ b })));
// Nori's board with four lights (the fourth light inside “Bits”): 8, 4, 2 and 1.
const fourStates = [...Array(16).keys()].map(number => ({ pattern: number.toString(2).padStart(4, '0'), number }));
const statesOf = id => id === 'adder' ? adderStates : binaryStates.filter(state => id === 'codes' || !state.asMessage);

// What each lab moment's answer must be, worked out from the labs, not from the data.
const expected = {
  bits: ['6', '011', '1', '3'],
  codes: ['5', 'dock', 'lantern'],
  adder: ['loose', 'loose', 'crate', 'none']
};

test('chapter 2 covers bits, codes and adder, with the plan’s number of moments', () => {
  assert.deepEqual(ids, ['bits', 'codes', 'adder']);
  assert.deepEqual(Object.keys(chapter2.lessons), ids);
  assert.equal(chapter2.first, 'bits');
  assert.equal(chapter2.mission.after, 'adder');
  assert.deepEqual(ids.map(id => chapter2.lessons[id].rounds.length), [5, 4, 5]);
  assert.equal(chapter2.review.steps.length, 3);
  assert.equal(chapter2.mission.steps.length, 6);
  for (const id of ids) {
    assert.equal(chapter2.lessons[id].speaker, lessons.find(item => item.id === id).localize('en').character);
  }
});

// Texts made by functions (what a moment says after the lab, the challenge prompts) count too.
function madeTexts() {
  const found = [];
  for (const id of ids) {
    for (const [index, round] of chapter2.lessons[id].rounds.entries()) {
      if (!round.results) continue;
      for (const state of statesOf(id).filter(round.when)) found.push([`${id}.rounds[${index}].results`, round.results(state)]);
    }
  }
  const fourth = chapter2.lessons.bits.extra;
  for (const [index, round] of fourth.rounds.entries()) {
    if (!round.results) continue;
    for (const state of fourStates.filter(round.when)) found.push([`bits.extra.rounds[${index}].results`, round.results(state)]);
  }
  found.push(['bits.extra.challenge.prompt', new Challenge(fourth.challenge).prompt[0]]);
  const challenge = new Challenge(chapter2.lessons.bits.challenge, false, () => 0);
  found.push(['bits.challenge.prompt[0]', challenge.prompt[0]]);
  challenge.memory.step = 1;
  found.push(['bits.challenge.prompt[1]', challenge.prompt[0]]);
  return found;
}

test('every text has English and Portuguese, about 20 words at most', () => {
  const found = [...pairs(chapter2, 'chapter2'), ...madeTexts()];
  assert.ok(found.length > 130, `found ${found.length} texts`);
  const long = [];
  for (const [path, [en, pt]] of found) {
    assert.ok(en.trim() && pt.trim(), `${path} has both languages`);
    // Numbers and light patterns read the same in both languages.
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
  collect(chapter2);
  assert.deepEqual([...speakers].sort(), ['Lumi', 'Nori', 'Tico']);
});

test('each lab moment can be set up, and its answer is what Akita’s lab shows', () => {
  for (const id of ids) {
    const lesson = chapter2.lessons[id];
    const labRounds = lesson.rounds.filter(round => round.when);
    assert.equal(labRounds.length, expected[id].length, `${id} lab moments`);
    for (const [index, round] of labRounds.entries()) {
      const ready = statesOf(id).filter(round.when);
      assert.ok(ready.length, `${id} lab moment ${index} can be set up`);
      const choices = (round.choices ?? lesson.choices).map(option => option.id);
      for (const state of ready) {
        const read = (round.read ?? lesson.answer)(state);
        assert.equal(read, expected[id][index], `${id} lab moment ${index}`);
        assert.ok(choices.includes(read), `${id} lab moment ${index} offers the answer`);
        assert.ok(round.results ? round.results(state) : lesson.results[read], `${id} has words for ${read}`);
      }
    }
    for (const round of lesson.rounds.filter(item => !item.when)) {
      assert.ok(round.choices.some(option => option.id === round.answer), `${id} talk moment has its answer`);
    }
  }
  // The adder's answer follows the carry and the sum, as Akita's lab counts them.
  for (const state of adderStates) {
    assert.equal(chapter2.lessons.adder.answer(state), state.carry ? 'crate' : state.sum ? 'loose' : 'none');
  }
  // The messages in the codes moments are Akita's codebook.
  for (const state of binaryStates.filter(item => item.asMessage && codebook[item.pattern])) {
    const round = chapter2.lessons.codes.rounds.find(item => item.when?.(state));
    if (round) assert.equal(round.read(state), codebook[state.pattern]);
  }
});

test('a chapter 2 scene plays to the end, and reads the number the lab shows', () => {
  const lesson = chapter2.lessons.bits;
  const scene = new Scene(lesson);
  scene.choose('3', { pattern: '000', number: 0, asMessage: false });
  scene.see({ pattern: '100', number: 4, asMessage: false });
  assert.equal(scene.phase, 'test', 'only 110 settles the first moment');
  const shown = { pattern: '110', number: 6, asMessage: false };
  scene.see(shown);
  assert.deepEqual(scene.result, { actual: '6', match: false, again: true });
  assert.equal(scene.seen, shown, 'the scene keeps what the lab showed, for the words after it');
  scene.next();
  let played = 1;
  while (!scene.finished) {
    const round = scene.round;
    if (round.when) {
      const state = statesOf('bits').find(round.when);
      scene.choose(round.read(state), null);
      scene.see(state);
    } else scene.choose(round.answer);
    assert.equal(scene.result.match, true);
    scene.next();
    played++;
  }
  assert.equal(played, lesson.rounds.length + 1);
});

test('bits challenge: 5, then 7 with one more light, then the three numbers asked', () => {
  const spec = chapter2.lessons.bits.challenge;
  const at = number => ({ pattern: number.toString(2).padStart(3, '0'), number, asMessage: false });
  const challenge = new Challenge(spec, false, () => 0.99);
  assert.equal(challenge.target, null, 'first it asks for 5 and 7');
  challenge.see(at(7));
  assert.equal(challenge.memory.step, 0, '7 without 5 first does not count');
  challenge.see(at(5));
  challenge.see(at(7));
  assert.equal(challenge.memory.step, 1);
  const asked = [...challenge.memory.asked];
  assert.equal(new Set(asked).size, 3);
  assert.ok(asked.every(number => number >= 0 && number <= 7 && number !== 5 && number !== 7));
  for (const number of asked) {
    assert.equal(challenge.target, number);
    assert.equal(challenge.done, false);
    challenge.see(at(number));
  }
  assert.equal(challenge.done, true);
  assert.equal(challenge.target, null);
  // Another draw asks for other numbers.
  assert.notDeepEqual(new Challenge(spec, false, () => 0).memory.asked, asked);
});

test('codes challenge: 101 read both ways with no light changed, then why', () => {
  const challenge = new Challenge(chapter2.lessons.codes.challenge);
  challenge.see({ pattern: '101', number: 5, asMessage: false });
  challenge.see({ pattern: '100', number: 4, asMessage: true });
  challenge.see({ pattern: '101', number: 5, asMessage: true });
  assert.equal(challenge.reached, false, 'a light changed in between');
  challenge.see({ pattern: '101', number: 5, asMessage: false });
  assert.equal(challenge.reached, true);
  challenge.answer('lights');
  assert.equal(challenge.missed, true);
  challenge.answer('reading');
  assert.equal(challenge.done, true);
});

test('adder challenge: all four cases on the lab, then why 1 + 1 is 10', () => {
  const challenge = new Challenge(chapter2.lessons.adder.challenge);
  for (const state of adderStates.slice(0, 3)) challenge.see(state);
  assert.equal(challenge.reached, false);
  challenge.see(adderStates[3]);
  assert.equal(challenge.reached, true);
  challenge.answer('crate');
  assert.equal(challenge.done, true);
});

// Tries every setting of power, A, B, C and the rule on Akita's Board, as a child pressing buttons would.
function playOnBoard(spec) {
  let saved = JSON.stringify({ installed: 2, tested: 2, power: false, rule: 'both', switches: [0, 0, 0], ...spec.start });
  const board = new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
  const mission = new Mission(spec);
  assert.equal(mission.show(boardView(board)), false, 'nothing is ready before the child acts');
  const usesC = spec.controls.includes('c');
  const usesRules = spec.controls.includes('rules');
  const settings = [];
  for (const power of [false, true]) for (const a of [0, 1]) for (const b of [0, 1]) for (const c of usesC ? [0, 1] : [0]) {
    for (const rule of usesRules ? ['both', 'either', 'dark'] : ['both']) settings.push({ power, switches: [a, b, c], rule });
  }
  while (!mission.finished) {
    const step = mission.step;
    const fits = settings.find(setting => {
      if (board.state.power !== setting.power) board.flipPower();
      setting.switches.forEach((bit, index) => { if (board.state.switches[index] !== bit) board.flipBit(index); });
      board.setRule(setting.rule);
      return step.ok(boardView(board));
    });
    assert.ok(fits, `step ${mission.position + 1} can be done`);
    assert.equal(mission.show(boardView(board)), true);
  }
  return board;
}

test('the opening review can be done on the Glowbox, with chapter 1’s three rules', () => {
  assert.ok(!chapter2.review.controls.includes('c'));
  playOnBoard(chapter2.review);
});

test('mission 2 can be done on the Glowbox, and its signals are Akita’s three-bit signal', () => {
  const steps = chapter2.mission.steps;
  const board = playOnBoard(chapter2.mission);
  assert.equal(board.signal, 2, 'the last step sends 010');
  // The numbers each step asks for: 5, 6, “dock is clear” (111), 2 + 1, then 1 + 1 written 10.
  const signals = steps.slice(1).map(step => [...Array(8).keys()].filter(signal => step.ok({ power: true, signal })));
  assert.deepEqual(signals, [[5], [6], [7], [3], [2]]);
  assert.equal(codebook['111'], 'clear');
});

test('the fourth light, inside “Bits”: five moments on numbers 8 to 15, then 9, 12 and 15', () => {
  const fourth = chapter2.lessons.bits.extra;
  assert.equal(fourth.speaker, 'Nori');
  assert.deepEqual(fourth.lights, [8, 4, 2, 1]);
  assert.equal(fourth.rounds.length, 5);
  const labRounds = fourth.rounds.filter(round => round.when);
  const answers = ['8', '1001', '8', '11'];
  for (const [index, round] of labRounds.entries()) {
    const ready = fourStates.filter(round.when);
    assert.ok(ready.length, `moment ${index} can be set up`);
    for (const state of ready) {
      assert.ok(state.number >= 8 && state.number <= 15, `moment ${index} uses the light worth 8`);
      assert.equal(round.read(state), answers[index], `moment ${index}`);
      assert.ok(round.choices.some(option => option.id === answers[index]));
    }
  }
  const talk = fourth.rounds.find(round => !round.when);
  assert.equal(talk.answer, '15');
  // The story goes on from “Bits” to the fourth light, and from there to “Codes”.
  assert.match(chapter2.lessons.bits.bridge.map(item => item.text[1]).join(' '), /quarta luz, que vale 8/);
  assert.match(fourth.bridge.map(item => item.text[1]).join(' '), /venha ao cais/);

  const scene = new Scene(fourth);
  while (!scene.finished) {
    const round = scene.round;
    if (round.when) {
      const state = fourStates.find(round.when);
      scene.choose(round.read(state), null);
      scene.see(state);
    } else scene.choose(round.answer);
    assert.equal(scene.result.match, true);
    scene.next();
  }

  const challenge = new Challenge(fourth.challenge);
  assert.equal(challenge.target, 9);
  challenge.see(fourStates[12]);
  assert.equal(challenge.target, 9, '12 before 9 does not count');
  for (const number of [9, 12]) challenge.see(fourStates[number]);
  assert.equal(challenge.done, false);
  challenge.see(fourStates[15]);
  assert.equal(challenge.done, true);
});
