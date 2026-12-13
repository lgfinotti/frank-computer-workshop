// The new content of chapter 1: data that fits the lessons and the lore rules, and
// scenes, challenges and the mission that can be played to the end. No browser needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../helpers/paths.mjs';

const { lessons } = await import(site('lessons.js'));
const { Board } = await import(site('board.js'));
const { chapter1 } = await import(site('moments.js'));
const { Scene, Challenge, Mission, boardView, createStore } = await import(site('rounds.js'));
const { reactions } = await import(site('moments.js'));
const { setLanguage, t } = await import(site('i18n.js'));
const { readFileSync } = await import('node:fs');

const ids = lessons.filter(item => item.chapter === lessons[0].chapter).map(item => item.id);
const words = text => text.trim().split(/\s+/).length;

// Every text pair anywhere in the data: [English, Portuguese].
function pairs(value, path = '', found = []) {
  if (Array.isArray(value) && value.length === 2 && value.every(item => typeof item === 'string')) found.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => pairs(item, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => pairs(item, `${path}.${key}`, found));
  return found;
}

// What Akita's labs do, written out as tables, to check the answers in the data.
const truth = {
  power: state => state.closed && state.connected ? 'lit' : 'dark',
  relay: state => !state.signal ? 'none' : state.power ? 'both' : 'arm',
  gates: state => state.a && state.b ? 'open' : 'shut',
  either: state => state.a || state.b ? 'rings' : 'quiet',
  invert: state => !state.a ? 'shines' : 'dark',
  rules: state => !state.a && state.b ? 'shines' : 'dark'
};

// Every state each lab can show, as the lab reports it.
function labStates(id) {
  const both = [false, true];
  if (id === 'power') return both.flatMap(closed => both.map(connected => ({ closed, connected, lit: closed && connected })));
  if (id === 'relay') return both.flatMap(signal => both.map(power => ({ signal, power })));
  const single = id === 'invert';
  const states = [];
  for (const a of both) for (const b of single ? [false] : both) {
    const key = single ? String(Number(a)) : `${Number(a)}${Number(b)}`;
    const result = truth[id]({ a, b }) !== (id === 'gates' ? 'shut' : id === 'either' ? 'quiet' : 'dark');
    states.push({ a, b, outcome: null, tested: [] }, { a, b, outcome: result, tested: [key] });
  }
  return states;
}

test('chapter 1 covers its six lessons, in order, with the plan’s number of moments', () => {
  assert.deepEqual(Object.keys(chapter1.lessons), ids);
  assert.equal(chapter1.first, ids[0]);
  assert.equal(chapter1.mission.after, ids.at(-1));
  assert.deepEqual(ids.map(id => chapter1.lessons[id].rounds.length), [4, 4, 5, 5, 4, 5]);
  assert.equal(chapter1.mission.steps.length, 6);
  for (const id of ids) {
    const lesson = lessons.find(item => item.id === id);
    assert.equal(chapter1.lessons[id].speaker, lesson.localize('en').character, `${id} is voiced by its own character`);
  }
});

// The words of the practice page go through Akita's t(): each one used in the practice files.
function pageWords() {
  const source = ['practice.js', 'practice-ui.js', 'practice-boards.js'].map(file => readFileSync(new URL(site(file)), 'utf8')).join('\n');
  const found = [...source.matchAll(/(?:\bt|tell)\('((?:[^'\\]|\\.)*)'/g)].map(match => match[1]);
  for (const ternary of source.matchAll(/tell\(\w+(?:\.\w+)* \? '([^']*)' : '([^']*)'/g)) found.push(ternary[1], ternary[2]);
  for (const said of source.matchAll(/const said = \{([^}]*)\}/g)) found.push(...[...said[1].matchAll(/'([^']*)'/g)].map(match => match[1]));
  return [...new Set(found)].map(en => {
    setLanguage('pt-BR');
    const pt = t(en);
    setLanguage('en');
    return [`page.${en}`, [en, pt]];
  });
}

// The 20-word limit is for what the children read; the adult guide may say more.
test('every text has English and Portuguese, about 20 words at most', () => {
  const page = pageWords();
  assert.ok(page.length > 40, 'the page words were found');
  const found = [...pairs(chapter1, 'chapter1'), ...page, ...pairs(reactions, 'reactions')];
  assert.ok(found.length > 200);
  const long = [];
  for (const [path, [en, pt]] of found) {
    assert.ok(en.trim() && pt.trim(), `${path} has both languages`);
    assert.notEqual(en, pt, `${path} is translated`);
    const forAdults = /\.(guide|checks)$/.test(path) || /^page\.(Lock mode|Open each lesson|Off by default|Moments at|What “Challenge)/.test(path);
    if (!forAdults && (words(en) > 20 || words(pt) > 20)) long.push(path);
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
  collect(chapter1);
  assert.deepEqual([...speakers].sort(), ['Lumi', 'Nori', 'Tico']);
});

test('each lab moment can be set up on the lab, and its answer matches what the lab does', () => {
  for (const id of ids) {
    const lesson = chapter1.lessons[id];
    const choices = lesson.choices.map(option => option.id);
    for (const [index, round] of lesson.rounds.entries()) {
      if (!round.when) {
        assert.ok(round.choices.some(option => option.id === round.answer), `${id} talk moment ${index} has its answer`);
        continue;
      }
      const ready = labStates(id).filter(round.when);
      assert.ok(ready.length, `${id} moment ${index} can be set up`);
      for (const state of ready) {
        assert.equal(lesson.answer(state), truth[id](state), `${id} moment ${index}`);
        assert.ok(choices.includes(lesson.answer(state)));
        assert.ok(lesson.results[lesson.answer(state)], `${id} has words for ${lesson.answer(state)}`);
      }
    }
    if (lesson.challenge.ask) {
      assert.ok(lesson.challenge.choices.some(option => option.id === lesson.challenge.answer), `${id} challenge has its answer`);
    }
  }
});

test('a scene plays to the end, and a moment the guess missed comes back once', () => {
  const lesson = chapter1.lessons.gates;
  const scene = new Scene(lesson);
  // First moment: guess “opens”, then test Lumi's key alone. The gate stays shut.
  scene.choose('open', null);
  assert.equal(scene.phase, 'test');
  scene.see({ a: true, b: false, outcome: null, tested: [] });
  assert.equal(scene.phase, 'test', 'nothing happens before the case is tested');
  scene.see({ a: true, b: false, outcome: false, tested: ['10'] });
  assert.deepEqual(scene.result, { actual: 'shut', match: false, again: true });
  scene.next();
  let played = 1;
  while (!scene.finished) {
    const round = scene.round;
    if (round.when) {
      const state = labStates('gates').find(item => item.outcome !== null && round.when(item));
      scene.choose(lesson.answer(state), null);
      scene.see(state);
    } else scene.choose(round.answer);
    assert.equal(scene.result.match, true);
    scene.next();
    played++;
  }
  assert.equal(played, lesson.rounds.length + 1, 'the missed moment came back once');
});

test('a moment the child cannot set up offers a way past it, and goes to the end of the line once', () => {
  const lesson = chapter1.lessons.gates;
  const scene = new Scene(lesson);
  const first = scene.index;
  scene.choose('open', null);
  // The same case pressed again does not count; five different changes do.
  const nothing = n => ({ a: n % 2 === 1, b: n % 4 > 1, outcome: null, tested: [] });
  scene.see(nothing(0));
  scene.see(nothing(0));
  assert.equal(scene.tries, 1);
  for (let n = 1; n < 5; n++) scene.see(nothing(n));
  assert.equal(scene.stuck, true);
  scene.pass();
  assert.equal(scene.phase, 'ask');
  assert.equal(scene.stuck, false);
  assert.equal(scene.queue.at(-1), first, 'the skipped moment comes back at the end');
  // Skipped a second time, it is left behind.
  while (scene.index !== first || scene.position < scene.queue.length - 1) {
    const round = scene.round;
    if (round.when) {
      const state = labStates('gates').find(item => item.outcome !== null && round.when(item));
      scene.choose(lesson.answer(state), null);
      scene.see(state);
    } else scene.choose(round.answer);
    scene.next();
  }
  scene.choose('open', null);
  scene.pass();
  assert.equal(scene.finished, true);
});

test('the child who already knows goes straight to the challenge', () => {
  const scene = new Scene(chapter1.lessons.gates);
  scene.skipToChallenge();
  assert.equal(scene.finished, true);
});

test('each character reacts three ways to a guess that matches and three to one that differs', () => {
  for (const [speaker, cases] of Object.entries(reactions)) {
    for (const kind of ['match', 'differ']) {
      assert.equal(cases[kind].length, 3, `${speaker} ${kind}`);
      assert.equal(new Set(cases[kind].map(([en]) => en)).size, 3, `${speaker} ${kind} are different`);
    }
  }
});

test('in labs with no test button, a case already on the lab answers at once', () => {
  const scene = new Scene(chapter1.lessons.power);
  scene.choose('dark', { closed: false, connected: true, lit: false });
  assert.deepEqual(scene.result, { actual: 'dark', match: true, again: false });
});

test('challenges need the lab state, and then the right answer when there is a question', () => {
  const power = new Challenge(chapter1.lessons.power.challenge);
  power.see({ closed: false, connected: true, lit: false });
  assert.equal(power.done, false, 'dark from the start does not count');
  power.see({ closed: true, connected: true, lit: true });
  assert.equal(power.done, false);
  power.see({ closed: true, connected: false, lit: false });
  assert.equal(power.done, true, 'lit, then the circuit opened');

  const relay = new Challenge(chapter1.lessons.relay.challenge);
  assert.equal(relay.answer('arm'), false, 'no answer before the lab');
  relay.see({ signal: true, power: false });
  assert.equal(relay.done, false);
  relay.answer('both');
  assert.equal(relay.missed, true);
  relay.answer('arm');
  assert.equal(relay.done, true);

  const rules = new Challenge(chapter1.lessons.rules.challenge);
  rules.see({ a: false, b: true, outcome: true, tested: ['01'] });
  assert.equal(rules.reached, false, 'the dark dock without a visitor comes first');
  rules.see({ a: false, b: true, outcome: true, tested: ['01', '00'] });
  assert.equal(rules.reached, true);
});

test('every mission step can be done on Akita’s Glowbox, in order', () => {
  let saved = JSON.stringify({ installed: 2, tested: 2, power: false, rule: 'both', switches: [0, 0, 0] });
  const board = new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
  const mission = new Mission(chapter1.mission);
  assert.equal(mission.show(boardView(board)), false, 'nothing is ready before the child acts');
  // Tries every setting of power, A, B and the rule, as a child pressing buttons would.
  const settings = [];
  for (const power of [false, true]) for (const a of [0, 1]) for (const b of [0, 1]) for (const rule of ['both', 'either', 'dark']) {
    settings.push({ power, a, b, rule });
  }
  while (!mission.finished) {
    const step = mission.step;
    const fits = settings.find(setting => {
      if (board.state.power !== setting.power) board.flipPower();
      if (board.state.switches[0] !== setting.a) board.flipBit(0);
      if (board.state.switches[1] !== setting.b) board.flipBit(1);
      board.setRule(setting.rule);
      return step.ok(boardView(board));
    });
    assert.ok(fits, `mission step ${mission.position + 1} can be done`);
    assert.equal(mission.show(boardView(board)), true);
  }
});

test('the store keeps challenges and the lock apart from Akita’s keys', () => {
  const data = new Map([['computer-workshop:challenges', '["power", 3]']]);
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const store = createStore(storage);
  assert.equal(store.isDone('power'), true);
  assert.equal(store.locked, true, 'the lock starts on (Leandro, 13/12/2026)');
  store.complete('relay');
  store.locked = true;
  assert.deepEqual(JSON.parse(data.get('computer-workshop:challenges')), ['power', 'relay']);
  assert.equal(createStore(storage).locked, true);
  assert.equal(createStore({ getItem() { throw new Error('blocked'); } }).isDone('power'), false);
});
