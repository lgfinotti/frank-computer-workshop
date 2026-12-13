// The new content of chapter 4: data that fits Akita's clock, route, codebook and CPU labs and
// the lore rules, the scenes, the bridge lesson “Orders in words”, the challenges, the opening
// review on four lights and the mission with the Glowbox's CPU, played to the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../helpers/paths.mjs';

const { lessons } = await import(site('lessons.js'));
const { Board } = await import(site('board.js'));
const { words: commands } = await import(site('i18n.js'));
const { compileTurtle, countdownProgram, arithmeticProgram, instruction, Machine, X, Y, HEADING } = await import(site('machine.js'));
const { chapter4 } = await import(site('expansion/chapter4.js'));
const { Scene, Challenge, Mission, boardView } = await import(site('expansion/rounds.js'));

const chapter = lessons.find(item => item.id === 'clock').chapter;
const ids = lessons.filter(item => item.chapter === chapter).map(item => item.id);
const words = text => text.trim().split(/\s+/).length;
const extra = chapter4.lessons.route.extra;
const behind = chapter4.lessons.branch.detour;

function pairs(value, path = '', found = []) {
  if (Array.isArray(value) && value.length === 2 && value.every(item => typeof item === 'string')) found.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => pairs(item, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => pairs(item, `${path}.${key}`, found));
  return found;
}

// Akita's labs as plain state machines, button by button, as story-labs.js and labs.js run
// them, with his own Machine class. Each press returns what the lab reports.
function clockLab() {
  let ticks = 0;
  let value = 0;
  let hold = false;
  return {
    state: () => ({ ticks, value, hold }),
    press(id) {
      if (id === 'tick') { ticks++; if (!hold) value = (value + 1) % 8; }
      else if (id === 'reset') { ticks = value = 0; hold = false; }
      else hold = !hold;
      return this.state();
    }
  };
}

function routeLab() {
  const plan = [];
  let next = 0;
  let machine = new Machine([], true);
  const text = { forward: () => commands().forward + ' 1', right: () => commands().right + ' 90', left: () => commands().left + ' 90' };
  return {
    state: () => ({ plan: [...plan], next, x: machine.ram[X], y: machine.ram[Y], heading: machine.ram[HEADING] }),
    press(id) {
      if (id === 'step') {
        if (next >= plan.length) return null;
        if (!next) machine = new Machine(compileTurtle(plan.map(key => text[key]()).join('\n')), true);
        machine.stepCommand();
        next++;
      } else if (id === 'reset' || id === 'clear') {
        if (id === 'clear') plan.length = 0;
        next = 0;
        machine = new Machine([], true);
      } else {
        if (next > 0) return null;
        plan.push(id);
      }
      return this.state();
    }
  };
}

function codebookLab() {
  const ops = ['SET', 'ADD', 'OUT', 'HALT'];
  const bits = [0, 0, 0, 0];
  let machine = new Machine([]);
  const lab = {
    state: () => ({ bits: bits.join(''), acc: machine.acc, out: machine.out, last: machine.last && [machine.last.op, machine.last.value ?? null] }),
    press(id) {
      if (id === 'send') {
        if (machine.halted) return null;
        const choice = bits[0] * 2 + bits[1];
        const next = new Machine([instruction(ops[choice], choice < 2 ? bits[2] * 2 + bits[3] : undefined)]);
        next.acc = machine.acc;
        next.out = machine.out;
        machine = next;
        machine.stepInstruction();
      } else if (id === 'reset') { bits.fill(0); machine = new Machine([]); }
      else bits[Number(id.slice(3))] ^= 1;
      return this.state();
    },
    // Turns the bits one by one to a word, then sends it, reporting every press.
    send(word, see = () => {}) {
      [...word].forEach((bit, index) => { if (String(bits[index]) !== bit) see(lab.press('bit' + index)); });
      return lab.press('send');
    }
  };
  return lab;
}

function cpuLab(mode) {
  const countdown = mode === 'branch';
  const pixels = mode === 'pixels';
  let second = 3;
  const program = () => countdown ? countdownProgram(second) : arithmeticProgram(2, second, !pixels);
  let machine = new Machine(program());
  return {
    state: () => ({ mode, second, pc: machine.pc, acc: machine.acc, out: machine.out, phase: machine.phase,
      halted: machine.halted, last: machine.last ? machine.program.indexOf(machine.last) : null }),
    press(id) {
      if ((id === 'step' || id === 'phase') && machine.halted) return null;
      if (id === 'step') machine.stepInstruction();
      if (id === 'phase') machine.stepPhase();
      if (id === 'operand') second = countdown ? (second + 1) % 5 : second === 3 ? 4 : 3;
      if (id === 'reset' || id === 'operand') machine = new Machine(program());
      return this.state();
    }
  };
}

// The copy's own small machine for “Orders in words” (practice.js): each moment loads its
// orders and runs them one at a time.
function ordersBoard(lines) {
  const machine = new Machine([...lines.map(([op, value]) => instruction(op, value ?? undefined)), instruction('HALT')]);
  return {
    state: (program = 'moment') => ({ program, line: Math.min(machine.pc, lines.length), acc: machine.acc, out: machine.out }),
    press(id) {
      if (id === 'run' && machine.pc < lines.length) machine.stepInstruction();
      return this.state();
    }
  };
}

// The copy's planks for “Behind zero” (practice.js): each moment starts Tico on its plank.
function planks(start) {
  let position = start;
  let back = 0;
  let forward = 0;
  return {
    state: (program = 'moment') => ({ program, start, position, back, forward }),
    press(id, program) {
      if (id === 'back' && position > behind.planks[0]) { position--; back++; }
      if (id === 'forward' && position < behind.planks[1]) { position++; forward++; }
      return this.state(program);
    }
  };
}

const labOf = { clock: clockLab, route: routeLab, instructions: codebookLab, cpu: () => cpuLab('cpu'), branch: () => cpuLab('branch'), pixels: () => cpuLab('pixels') };
const steps = n => Array(n).fill('step');

// How a child sets up each lab moment, button by button.
const setups = {
  clock: [['reset', 'tick', 'tick'], ['reset', 'tick', 'hold', 'tick', 'hold', 'tick'], ['reset', 'hold', 'tick', 'tick', 'tick']],
  route: [['clear', 'right', 'step'], ['clear', 'left', 'left', 'step', 'step'], ['clear', 'forward', 'forward', 'step', 'step']],
  instructions: [(lab, see) => lab.send('0010', see), (lab, see) => lab.send('0101', see), (lab, see) => lab.send('0110', see), (lab, see) => lab.send('1000', see)],
  cpu: [['reset', 'phase'], ['phase'], ['phase'], ['step']],
  branch: [['reset', 'step', 'step'], steps(3), ['reset', ...steps(4)], steps(10)],
  pixels: [['reset', ...steps(3)], ['reset', ...steps(2)]]
};

// What each lab moment's answer must be, worked out from the labs, not from the data.
const expected = {
  clock: ['2', '2', '0'],
  route: ['down', 'left', '2'],
  instructions: ['0010', '0101', '5', '10'],
  cpu: ['no', 'no', '2', '5'],
  branch: ['2', '1', '2', '5'],
  pixels: ['101', 'no']
};

// Plays every moment of a lesson on its lab, guessing what the lab will show.
function playScene(id) {
  const lesson = chapter4.lessons[id];
  const lab = labOf[id]();
  const scene = new Scene(lesson);
  const seen = [];
  const labRounds = lesson.rounds.filter(item => item.when);
  while (!scene.finished) {
    // At the fork of “Skip or go back” the child knows −1 and goes straight to the count.
    while (scene.forking) scene.take(scene.inviting ? 'count' : 'know');
    const round = scene.round;
    if (!round.when) scene.choose(round.answer);
    else {
      const index = labRounds.indexOf(round);
      scene.choose(expected[id][index], lab.state());
      const see = state => { if (state) scene.see(state); };
      const setup = setups[id][index];
      if (typeof setup === 'function') see(setup(lab, see));
      else for (const button of setup) see(lab.press(button));
      assert.equal(scene.phase, 'seen', `${id} moment ${index} settles on the lab`);
      seen.push(scene.result.actual);
    }
    scene.next();
  }
  return { seen, lab };
}

test('chapter 4 covers Akita’s six lessons in his order, with the plan’s number of moments', () => {
  assert.deepEqual(ids, ['clock', 'route', 'instructions', 'cpu', 'branch', 'pixels']);
  assert.deepEqual(Object.keys(chapter4.lessons), ids);
  assert.equal(chapter4.first, 'clock');
  assert.equal(chapter4.mission.after, 'pixels');
  assert.deepEqual(ids.map(id => chapter4.lessons[id].rounds.length), [4, 4, 5, 4, 5, 5]);
  assert.equal(extra.rounds.length, 5, 'the bridge lesson “Orders in words” has five moments');
  const total = ids.reduce((sum, id) => sum + chapter4.lessons[id].rounds.length, 0) + extra.rounds.length;
  assert.equal(total, 32);
  assert.equal(behind.rounds.length, 5, 'Leandro’s step “Behind zero” has five more moments');
  assert.equal(chapter4.review.rounds.length, 3);
  assert.equal(chapter4.mission.steps.length, 6);
  assert.ok(chapter4.mission.steps.every(step => step.predict), 'every mission step asks for a guess first');
  for (const id of ids) {
    assert.equal(chapter4.lessons[id].speaker, lessons.find(item => item.id === id).localize('en').character);
  }
});

const samples = {
  clock: { ticks: 3, value: 2, hold: false },
  route: { plan: ['forward', 'forward'], next: 2, x: 6, y: 4, heading: 0 },
  instructions: { bits: '0110', acc: 5, out: 0, last: ['ADD', 2] },
  cpu: { pc: 1, acc: 2, out: 0, phase: 'Fetch', last: 0, second: 3 },
  branch: { pc: 2, acc: 3, out: 0, phase: 'Fetch', last: 1, second: 3 },
  pixels: { pc: 3, acc: 5, out: 5, phase: 'Fetch', last: 2, second: 3 }
};

// Texts made by functions (what a moment says after the lab) count too.
function madeTexts() {
  const found = [];
  for (const id of ids) {
    for (const [index, round] of chapter4.lessons[id].rounds.entries()) {
      if (round.results) found.push([`${id}.rounds[${index}].results`, round.results(samples[id])]);
    }
  }
  for (const [index, round] of extra.rounds.entries()) {
    if (round.results) found.push([`extra.rounds[${index}].results`, round.results({ program: 'moment', line: 3, acc: 3, out: 3 })]);
  }
  for (const [index, round] of behind.rounds.entries()) {
    if (round.results) found.push([`behind.rounds[${index}].results`, round.results({ program: 'moment', start: 2, position: -1, back: 3, forward: 0 })]);
  }
  for (const [index, round] of chapter4.review.rounds.entries()) {
    if (round.results) found.push([`review.rounds[${index}].results`, round.results({ pattern: '1101', number: 13 })]);
  }
  const view = { power: true, output: 5, cpu: { input: 4, pc: 3, acc: 5, phase: 'Fetch', next: 'HALT' } };
  for (const [index, step] of chapter4.mission.steps.entries()) found.push([`mission.steps[${index}].results`, step.predict.results(view)]);
  return found;
}

test('every text has English and Portuguese, about 20 words at most', () => {
  const found = [...pairs(chapter4, 'chapter4'), ...madeTexts()];
  assert.ok(found.length > 200, `found ${found.length} texts`);
  const long = [];
  for (const [path, [en, pt]] of found) {
    assert.ok(en.trim() && pt.trim(), `${path} has both languages`);
    if (!/^[\d\s+=●○−]+$/.test(en)) assert.notEqual(en, pt, `${path} is translated`);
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
  collect(chapter4);
  assert.deepEqual([...speakers].sort(), ['Lumi', 'Nori', 'Tico']);
});

test('each lesson plays to the end on Akita’s lab, and each answer is what the lab shows', () => {
  for (const id of ids) {
    const lesson = chapter4.lessons[id];
    const { seen } = playScene(id);
    assert.deepEqual(seen, expected[id], `${id} answers`);
    for (const [index, round] of lesson.rounds.filter(item => item.when).entries()) {
      const choices = (round.choices ?? lesson.choices).map(option => option.id);
      assert.ok(choices.includes(expected[id][index]), `${id} lab moment ${index} offers the answer`);
      assert.ok(round.results, `${id} lab moment ${index} says what the lab showed`);
    }
    for (const round of lesson.rounds.filter(item => !item.when)) {
      assert.ok(round.choices.some(option => option.id === round.answer), `${id} talk moment has its answer`);
    }
  }
});

test('the technical name comes after the moment that shows it, never before', () => {
  // Each term the chapter names, and the lesson where the child first meets it.
  const terms = { clock: /pulse|pulso/i, route: /instruction|instrução/i, instructions: /operand|operando/i,
    cpu: /fetch|busca/i, branch: /jump|salto/i, pixels: /pixel/i };
  // Words in capitals are the orders as Akita's lab prints them (IF ZERO, JUMP 5), read off the screen.
  const said = round => [...round.say.flat(), ...round.ask.flat()].join(' ').replace(/\b[A-ZÀ-Ú]{2,}\b/g, '');
  for (const [id, term] of Object.entries(terms)) {
    const rounds = chapter4.lessons[id].rounds;
    const named = rounds.findIndex(round => [...(round.explain ?? []), ...(round.results ? round.results(samples[id]) : [])]
      .flat().some(text => term.test(text)));
    assert.ok(named >= 0, `${id} names its term`);
    rounds.slice(0, named + 1).forEach((round, index) =>
      assert.ok(!term.test(said(round)), `${id} moment ${index} does not say the term before it is shown`));
  }
  const programNamed = extra.rounds.findIndex(round => round.explain?.flat().some(text => /program/i.test(text)));
  assert.equal(programNamed, extra.rounds.length - 1, '“program” is named in the last moment of “Orders in words”');
  assert.ok(!extra.rounds.slice(0, programNamed + 1).some(round => /program/i.test(said(round))));
  const negative = /negativ/i;
  const negativeNamed = behind.rounds.findIndex(round => round.explain?.flat().some(text => negative.test(text)));
  assert.equal(negativeNamed, behind.rounds.length - 1, '“negative” is named in the last moment of “Behind zero”');
  for (const round of behind.rounds) assert.ok(!negative.test(said(round)), 'no moment says “negative” before showing it');
  for (const id of ids) {
    for (const round of chapter4.lessons[id].rounds) assert.ok(!negative.test(said(round) + JSON.stringify(round.explain ?? '')), `${id} does not say “negative”`);
  }
});

test('route moments wait for Tico to walk; turning changes the nose, not the square', () => {
  const scene = new Scene(chapter4.lessons.route);
  const lab = routeLab();
  scene.choose('down', lab.state());
  scene.see(lab.press('right'));
  assert.equal(scene.phase, 'test', 'planning is not walking');
  const state = lab.press('step');
  scene.see(state);
  assert.deepEqual(scene.result, { actual: 'down', match: true, again: false });
  assert.deepEqual([state.x, state.y], [4, 4]);
});

test('codebook moments settle on what was sent, not on bits turned after', () => {
  const lesson = chapter4.lessons.instructions;
  assert.equal(lesson.needsTest, true);
  const scene = new Scene(lesson);
  const lab = codebookLab();
  lab.send('0010');
  scene.choose('0010', lab.state());
  assert.equal(scene.phase, 'test', 'a word sent before the guess does not count');
  scene.see(lab.press('bit1'));
  assert.equal(scene.phase, 'test', 'turning a bit is not sending');
  scene.see(lab.press('bit1'));
  scene.see(lab.press('send'));
  assert.equal(scene.result.actual, '0010');
});

test('“Orders in words”: moments on the copy’s small machine, then a prediction before running', () => {
  const scene = new Scene(extra);
  const runs = [1, 2, 3, 3];
  const answers = [];
  for (const round of extra.rounds) {
    if (!round.when) { scene.choose(round.answer); scene.next(); continue; }
    const board = ordersBoard(round.program);
    scene.choose((round.choices ?? extra.choices)[0].id, board.state());
    for (let i = 0; i < runs[answers.length]; i++) scene.see(board.press('run'));
    assert.equal(scene.phase, 'seen');
    answers.push(scene.result.actual);
    scene.next();
  }
  assert.deepEqual(answers, ['2', '3', '3', '5']);
  // The challenge: the program shows at its first line, and the guess comes before running it.
  const challenge = new Challenge(extra.challenge);
  const board = ordersBoard(extra.challenge.program);
  challenge.see(board.state('moment'));
  assert.equal(challenge.reached, false, 'a moment’s program is not the challenge');
  challenge.see(board.state('challenge'));
  assert.equal(challenge.reached, true);
  challenge.answer('5');
  assert.equal(challenge.missed, true);
  for (let i = 0; i < 3; i++) board.press('run');
  assert.equal(String(board.state().acc), extra.challenge.answer, 'the answer is what the program gives');
  challenge.answer('7');
  assert.equal(challenge.done, true);
});

test('clock challenge: two rings, Hold on, one more ring, then the counter', () => {
  const challenge = new Challenge(chapter4.lessons.clock.challenge);
  const lab = clockLab();
  for (const button of ['hold', 'tick', 'tick', 'tick']) challenge.see(lab.press(button));
  assert.equal(challenge.reached, false, 'holding from the start is another case');
  for (const button of ['reset', 'tick', 'tick', 'hold', 'tick']) challenge.see(lab.press(button));
  assert.equal(challenge.reached, true);
  challenge.answer('3');
  assert.equal(challenge.missed, true);
  challenge.answer('2');
  assert.equal(challenge.done, true);
});

test('route challenge: three forward moves and one turn to the marker', () => {
  const play = moves => {
    const challenge = new Challenge(chapter4.lessons.route.challenge);
    const lab = routeLab();
    for (const move of moves) challenge.see(lab.press(move));
    for (let i = 0; i < moves.length; i++) challenge.see(lab.press('step'));
    return { challenge, state: lab.state() };
  };
  const done = play(['forward', 'forward', 'right', 'forward']);
  assert.equal(done.challenge.done, true);
  assert.deepEqual([done.state.x, done.state.y], [6, 5], 'Akita’s marker is at column 6, row 5');
  assert.equal(play(['forward', 'right', 'forward', 'left', 'forward', 'right', 'forward']).challenge.done, false, 'more turns is another route');
});

test('codebook challenge: LOAD 2, then ADD 1', () => {
  const challenge = new Challenge(chapter4.lessons.instructions.challenge);
  const lab = codebookLab();
  challenge.see(lab.send('0101'));
  assert.equal(challenge.done, false, 'adding first is not loading');
  challenge.see(lab.press('reset'));
  challenge.see(lab.send('0010'));
  challenge.see(lab.send('0101'));
  assert.equal(challenge.done, true);
});

test('CPU challenge: the first instruction one phase at a time, then the phase that changed it', () => {
  const lab = cpuLab('cpu');
  const skipped = new Challenge(chapter4.lessons.cpu.challenge);
  skipped.see(lab.state());
  skipped.see(lab.press('step'));
  assert.equal(skipped.reached, false, 'a whole instruction at once does not show the phases');
  const challenge = new Challenge(chapter4.lessons.cpu.challenge);
  for (const button of ['reset', 'phase', 'phase', 'phase']) challenge.see(lab.press(button));
  assert.equal(challenge.reached, true);
  challenge.answer('decode');
  assert.equal(challenge.missed, true);
  challenge.answer('execute');
  assert.equal(challenge.done, true);
});

test('branch challenge: one jump back and one jump ahead, seen in the addresses', () => {
  const challenge = new Challenge(chapter4.lessons.branch.challenge);
  const lab = cpuLab('branch');
  for (let i = 0; i < 5; i++) challenge.see(lab.press('step'));
  assert.equal(challenge.done, false, 'only the jump back so far');
  for (let i = 0; i < 20 && !challenge.done; i++) challenge.see(lab.press('step'));
  assert.equal(challenge.done, true);
  assert.equal(lab.state().pc, 5);
});

test('pixels challenge: 2 + 3 and then 2 + 4, each pattern chosen before OUT', () => {
  const spec = chapter4.lessons.pixels.challenge;
  const challenge = new Challenge(spec);
  const lab = cpuLab('pixels');
  assert.equal(challenge.target, 3);
  for (const button of ['step', 'step']) challenge.see(lab.press(button));
  assert.equal(challenge.reached, true);
  assert.equal(lab.state().out, 0, 'the window has not changed yet');
  challenge.answer('110');
  assert.equal(challenge.missed, true);
  challenge.answer('101');
  assert.equal(challenge.done, false, 'one more case');
  assert.equal(challenge.reached, false);
  assert.equal(challenge.target, 4);
  challenge.see(lab.state());
  assert.equal(challenge.reached, false, 'still 2 + 3 on the lab');
  for (const button of ['operand', 'step', 'step']) challenge.see(lab.press(button));
  challenge.answer('110');
  assert.equal(challenge.done, true);
  lab.press('step');
  assert.equal((lab.state().out % 8).toString(2), '110', 'OUT then shows the chosen pattern');
});

test('the opening review on four lights: 13, 0110 and a locker’s address', () => {
  const scene = new Scene(chapter4.review);
  const bits = [0, 0, 0, 0];
  const state = () => ({ pattern: bits.join(''), number: bits.reduce((sum, bit, index) => sum + bit * [8, 4, 2, 1][index], 0) });
  const make = pattern => [...pattern].forEach((bit, index) => { if (String(bits[index]) !== bit) { bits[index] ^= 1; scene.see(state()); } });
  scene.choose('1101', state());
  make('1101');
  assert.deepEqual(scene.result, { actual: '1101', match: true, again: false });
  scene.next();
  scene.choose('6', state());
  make('0110');
  assert.equal(scene.result.actual, '6');
  scene.next();
  scene.choose('3');
  assert.equal(scene.result.match, true);
  scene.next();
  assert.equal(scene.finished, true);
});

test('mission 4: Akita’s CPU on the Glowbox, each step guessed before the window shows it', () => {
  let saved = JSON.stringify({ installed: 2, tested: 2, power: false, rule: 'both', switches: [0, 0, 0], ...chapter4.mission.start });
  const board = new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
  const mission = new Mission(chapter4.mission);
  const plays = [
    ['LOAD', () => { board.flipPower(); board.flipBit(0); board.capture(); board.startCPU(); }],
    ['Decode', () => board.stepCPUPhase()],
    ['4', () => { board.stepCPUPhase(); board.stepCPUPhase(); }],
    ['no', () => board.stepCPU()],
    ['no', () => { board.stepCPUPhase(); board.stepCPUPhase(); }],
    ['5', () => board.stepCPUPhase()]
  ];
  for (const [guess, act] of plays) {
    assert.equal(mission.show(boardView(board)), false, 'the step waits for a guess');
    assert.equal(mission.waiting, true);
    mission.choose(guess);
    act();
    mission.show(boardView(board));
    assert.equal(mission.missed, false, `step ${mission.position} is done on the Glowbox`);
    assert.deepEqual(mission.result, { actual: guess, match: true }, `step ${mission.position} shows ${guess}`);
    mission.next();
  }
  assert.equal(mission.finished, true);
  assert.equal(board.state.output, 5, 'the window shows the 4 plus 1');
});

test('a phase step on Akita’s Board counts the instruction and checks the part, as his clock pulse does (docs/ACHADOS.md 12)', () => {
  let saved = JSON.stringify({ installed: 4, tested: 3, power: false, rule: 'both', switches: [0, 0, 0] });
  const board = new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
  board.flipPower(); board.flipBit(0); board.capture(); board.startCPU();
  board.stepCPUPhase();
  assert.equal(board.state.cpuSteps, 0, 'Decode is only part of an instruction');
  board.stepCPUPhase(); board.stepCPUPhase();
  assert.equal(board.state.cpuSteps, 1, 'back on Fetch: one whole instruction');
});

test('mission 4 steps need their own phase: a whole pulse where a phase step is asked does not count', () => {
  let saved = JSON.stringify({ installed: 4, tested: 4, power: true, rule: 'both', switches: [1, 0, 0] });
  const board = new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
  board.capture();
  board.startCPU();
  board.stepCPU();
  assert.equal(chapter4.mission.steps[1].ok(boardView(board)), false, 'a whole instruction skips decode');
  assert.equal(chapter4.mission.steps[2].ok(boardView(board)), true);
});

test('“Behind zero”: Tico walks past zero on the planks, and each answer is where he stops', () => {
  assert.deepEqual(behind.planks, [-5, 5], 'zero in the middle, five planks each side');
  const scene = new Scene(behind);
  const walks = [['back', 'back', 'back'], ['back', 'back'], ['forward', 'forward']];
  const answers = [];
  for (const round of behind.rounds) {
    if (!round.when) {
      assert.ok(round.choices.some(option => option.id === round.answer));
      scene.choose(round.answer);
      scene.next();
      continue;
    }
    const board = planks(round.start);
    const guess = { 0: '-1', 1: '-3', 2: 'forward' }[answers.length];
    scene.choose(guess, board.state());
    for (const step of walks[answers.length]) scene.see(board.press(step));
    assert.equal(scene.phase, 'seen');
    assert.equal(scene.result.match, true, `moment ${answers.length}: ${scene.result.actual}`);
    answers.push(scene.result.actual);
    scene.next();
  }
  assert.deepEqual(answers, ['-1', '-3', 'forward']);
  assert.equal(scene.finished, true);
  assert.equal(behind.rounds[3].answer, '-5', '−5 is smaller than −1');
  // A wrong walk is not an answer: going back 2 then forward 1 is not “3 steps back”.
  const zig = new Scene(behind);
  const board = planks(2);
  zig.choose('-1', board.state());
  for (const step of ['back', 'back', 'forward', 'back']) zig.see(board.press(step));
  assert.equal(zig.phase, 'test');
});

test('“Skip or go back” asks about −1 just before the count needs it, in the child’s words', () => {
  const branch = chapter4.lessons.branch;
  const at = branch.rounds.findIndex(round => round.fork);
  assert.equal(at, 2, 'the fork is on the moment where the count meets ADD −1');
  assert.equal(branch.rounds.filter(round => round.fork).length, 1);
  const round = branch.rounds[at];
  assert.match(round.say[1], /SOMAR −1/);
  assert.ok(!/tira 1/.test(round.say[1]), 'the moment does not tell what ADD −1 does before the child sees it');
  assert.deepEqual(round.fork.lines.map(item => item.speaker), ['Lumi', 'Tico']);
  assert.match(round.fork.lines[0].text[1], /Somar não deixa o número maior/, 'Lumi finds adding with a minus sign strange');
  assert.match(round.fork.ask[1], /o que é um número com tracinho na frente, e o que acontece quando soma/,
    'the question is what the number is and what adding it does, not whether the sign is known');
  assert.deepEqual(round.fork.choices.map(option => option.id), ['know', 'new']);
  assert.equal(round.fork.invite.on, 'know');
  assert.deepEqual(round.fork.invite.lines.map(item => item.speaker), ['Tico']);
  assert.match(round.fork.invite.lines[0].text[1], /mesmo assim/, 'a child who knows is invited to the planks anyway');
  assert.deepEqual(round.fork.invite.choices.map(option => option.id), ['planks', 'count']);
  assert.deepEqual(round.fork.opens, ['new', 'planks']);
  assert.equal(branch.extra, undefined, 'the planks are no longer a part after the lesson');
  assert.equal(behind.challenge, undefined, 'the planks are a short detour, with no challenge of their own');
  assert.deepEqual(behind.back.map(item => item.speaker), ['Tico', 'Lumi']);
  assert.match(behind.back[1].text[1], /contagem/, 'the planks end on the way back to the count');
  assert.match(branch.bridge[0].text[1], /Como a estação mostra um número/, 'the bridge to the pixels is the one before the planks');
});

test('the fork asks which way first, and nothing is right or wrong there', () => {
  const branch = chapter4.lessons.branch;
  const lab = cpuLab('branch');
  const scene = new Scene(branch);
  for (let index = 0; index < 2; index++) {
    scene.choose(expected.branch[index], lab.state());
    for (const button of setups.branch[index]) { const now = lab.press(button); if (now) scene.see(now); }
    scene.next();
  }
  assert.equal(scene.forking, true, 'the third moment opens with the question about the minus sign');
  scene.choose('2', lab.state());
  assert.equal(scene.phase, 'ask', 'no guess before the child says which way');
  scene.take('maybe');
  assert.equal(scene.forking, true, 'only the two ways count');
  scene.take('planks');
  assert.equal(scene.forking, true, 'the invitation comes only after “Yes, I know”');
  scene.take('new');
  assert.equal(scene.way, 'new');
  assert.equal(scene.forking, false);
  assert.equal(scene.returned.size, 0, 'saying “Not yet” brings no moment back');
  // “Yes, I know”: Tico invites; walking the planks is a way, so is going straight on.
  const invited = new Scene(branch);
  invited.position = 2;
  invited.take('know');
  assert.equal(invited.inviting, true);
  invited.choose('2', lab.state());
  assert.equal(invited.phase, 'ask', 'no guess while the invitation waits');
  invited.take('new');
  assert.equal(invited.way, 'know', 'only the invitation’s answers count now');
  invited.take('planks');
  assert.equal(invited.way, 'planks');
  assert.equal(invited.forking, false);
  // Going straight to the count and then missing it: the moment comes back without the question.
  const again = new Scene(branch);
  again.position = 2;
  again.take('know');
  again.take('count');
  again.choose('4', lab.state());
  for (const button of setups.branch[2]) { const now = lab.press(button); if (now) again.see(now); }
  assert.equal(again.result.match, false);
  again.next();
  while (again.index !== 2) { again.phase = 'seen'; again.next(); }
  assert.equal(again.forking, false, 'the way stays for that moment');
  again.restart();
  assert.equal(again.ways.size, 0, 'starting again asks again');
});

test('the page writes numbers below zero with the minus sign, and Akita’s machine is not said to keep them', () => {
  for (const round of behind.rounds) {
    for (const option of round.choices ?? []) {
      if (/^-\d$/.test(option.id)) assert.deepEqual(option.text, ['−' + option.id.slice(1), '−' + option.id.slice(1)]);
    }
  }
  assert.match(behind.guide[1], /não guarda negativos/);
  const machine = new Machine([instruction('ADD', -1)]);
  machine.stepInstruction();
  assert.equal(machine.acc, 255, 'Akita’s accumulator goes from 0 to 255, so the walk is Tico’s');
});

test('revision of 13/12: button names, the counter read from the lab, 2 + 4 kept new, words in mission 4', () => {
  const clock = chapter4.lessons.clock;
  // Akita's clock lab says “Tap the bell | Dar um pulso” and “Hold counter | Segurar contador” (i18n.js).
  for (const round of clock.rounds.slice(0, 3)) assert.match(round.set[1], /pulso/, 'the task uses the button’s word');
  assert.match(clock.rounds[0].set[1], /«Dar um pulso»/);
  assert.match(clock.rounds[2].set[1], /«Segurar contador»/);
  // Hold on the whole time: the counter (state.value) stays at 0 while the bell rings three times.
  assert.equal(clock.rounds[2].read, undefined, 'the answer is the counter, as for the other moments');
  assert.equal(clock.answer({ ticks: 3, value: 0, hold: true }), '0');
  assert.match(clock.rounds[2].say[1], /me adiantar/, 'Lumi’s own joke from Akita’s quote');
  // “Draw with bits”: no moment runs 2 + 4, so the challenge's second case is new.
  const pixels = chapter4.lessons.pixels;
  assert.ok(!pixels.rounds.some(round => round.when && round.when({ pc: 3, acc: 6, out: 6, phase: 'Fetch', last: 2, second: 4 })),
    'no lab moment settles on 2 + 4');
  assert.equal(pixels.rounds[1].when, undefined);
  assert.equal(pixels.rounds[1].answer, '8', 'the fourth square is worth 8, like Nori’s fourth light');
  // Mission 4: the first guess is in words; “[0]” is named after, as locker 0.
  const [first, second] = chapter4.mission.steps;
  assert.deepEqual(first.predict.choices.map(option => option.id), ['LOAD', 'ADD', 'OUT']);
  assert.ok(!first.predict.choices.some(option => /\[0\]/.test(option.text.join())), 'no READ [0] before it is shown');
  assert.match(first.predict.results()[1], /armário 0/);
  assert.match(chapter4.mission.intro[0].text[1], /armário 0 da RAM/);
  assert.equal(second.predict.ask[1], 'Depois da busca, qual fase vem?');
  assert.match(chapter4.mission.steps[3].hint[1], /Nesta Caixa-Luz/, 'one pulse = one whole order, on this Glowbox');
});
