// The new content of chapter 5: data that fits Akita's text desk and inspector and the lore
// rules, the scenes, the challenges, the opening review on Tico's little grid, the mission with
// the Glowbox's drawing screen and the free project, played to the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../helpers/paths.mjs';

const { lessons } = await import(site('lessons.js'));
const { Board, starterProgram } = await import(site('board.js'));
const { compileTurtle, Machine } = await import(site('machine.js'));
const { chapter5, spelled: programOf } = await import(site('expansion/chapter5.js'));
const { Scene, Challenge, Mission, boardView } = await import(site('expansion/rounds.js'));

const chapter = lessons.find(item => item.id === 'turtle').chapter;
const ids = lessons.filter(item => item.chapter === chapter).map(item => item.id);
const words = text => text.trim().split(/\s+/).length;
const { turtle, repeat, capstone } = chapter5.lessons;

function pairs(value, path = '', found = []) {
  if (Array.isArray(value) && value.length === 2 && value.every(item => typeof item === 'string')) found.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => pairs(item, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => pairs(item, `${path}.${key}`, found));
  return found;
}

// Akita's text desk (labs.js, `turtle`) as a plain state machine: type, load, reset, step a
// command, an instruction or a phase, run. Each press returns what the lab reports.
const starters = {
  turtle: 'FORWARD 2\nRIGHT 90\nFORWARD 1',
  repeat: 'REPEAT 4 [\n  FORWARD 4\n  RIGHT 90\n]',
  capstone: 'FORWARD 1\nRIGHT 90\nFORWARD 2'
};
function textDesk(mode) {
  let loaded = starters[mode];
  let machine = new Machine(compileTurtle(loaded), true);
  const state = () => ({
    mode, source: loaded, x: machine.ram[0], y: machine.ram[1], heading: machine.ram[2], acc: machine.acc,
    pc: machine.pc, phase: machine.phase, halted: machine.halted, last: machine.last?.op ?? null,
    lit: machine.pixels.reduce((count, bit) => count + bit, 0)
  });
  return {
    state,
    type(text) { loaded = text; machine = new Machine(compileTurtle(text), true); return state(); },
    press(id) {
      if (id === 'reset') machine = new Machine(compileTurtle(loaded), true);
      if (id === 'command') machine.stepCommand();
      if (id === 'step') machine.stepInstruction();
      if (id === 'phase') machine.stepPhase();
      if (id === 'run') while (!machine.halted) machine.stepCommand();
      return state();
    }
  };
}

// What a child does in the lab for each moment, in Portuguese words where they type.
const plays = {
  turtle: [lab => [lab.press('reset'), lab.press('command')], lab => [lab.press('command')], lab => [lab.press('reset'), lab.press('run')],
    lab => [lab.type('avance 2\nesquerda 90\navance 1'), lab.press('run')]],
  repeat: [lab => [lab.press('reset'), lab.press('run')], lab => [lab.type('REPITA 4 [ AVANCE 2 DIREITA 90 ]'), lab.press('run')],
    lab => [lab.type('REPITA 3 [\n AVANCE 4\n DIREITA 90\n]'), lab.press('run')],
    lab => [lab.type('REPITA 4 [ AVANCE 4 DIREITA 90 AVANCE 2 ]'), lab.press('run')]],
  capstone: [lab => [lab.press('reset'), lab.press('step')], lab => [lab.press('step'), lab.press('step')],
    lab => [1, 2, 3, 4].map(() => lab.press('step')), lab => [lab.press('command')]]
};
const expected = {
  turtle: ['6', 'no', '6,5', '6,3', 'program'],
  repeat: ['16', 'all', 'no', 'forward-2', 'again'],
  capstone: ['none', 'ram', 'screen', 'no']
};

function playScene(id, guess = index => expected[id][index]) {
  const lesson = chapter5.lessons[id];
  const scene = new Scene(lesson);
  const lab = textDesk(id);
  const seen = [];
  let labMoment = 0;
  while (!scene.finished) {
    while (scene.forking) scene.take(scene.inviting ? 'moments' : 'know');
    const index = scene.index;
    scene.choose(guess(index), lab.state());
    if (scene.round.when) {
      for (const state of plays[id][labMoment++](lab).flat()) scene.see(state);
      assert.equal(scene.phase, 'seen', `${id} moment ${index} settles on the lab`);
    }
    seen.push(scene.result.actual);
    scene.next();
  }
  return { seen, lab };
}

test('chapter 5 covers Akita’s three lessons in his order, with the plan’s number of moments', () => {
  assert.deepEqual(ids, ['turtle', 'repeat', 'capstone']);
  assert.deepEqual(Object.keys(chapter5.lessons), ids);
  assert.equal(chapter5.first, 'turtle');
  assert.equal(chapter5.mission.after, 'capstone');
  assert.deepEqual(ids.map(id => chapter5.lessons[id].rounds.length), [5, 5, 4], 'the plan’s 14 moments');
  assert.equal(chapter5.review.rounds.length, 3);
  assert.equal(chapter5.mission.steps.length, 6);
  assert.ok(chapter5.mission.steps.every(step => step.predict), 'every mission step asks for a guess first');
  assert.deepEqual(chapter5.mission.start, { installed: 5, tested: 4 }, 'the drawing screen is the Glowbox’s fifth part');
  for (const id of ids) {
    assert.equal(chapter5.lessons[id].speaker, lessons.find(item => item.id === id).localize('en').character);
  }
});

const samples = { mode: 'turtle', source: starters.turtle, x: 6, y: 5, heading: 1, acc: 5, pc: 26, phase: 'Fetch', halted: true, last: 'HALT', lit: 4 };
function madeTexts() {
  const found = [];
  for (const id of ids) {
    for (const [index, round] of chapter5.lessons[id].rounds.entries()) {
      if (round.results) found.push([`${id}.rounds[${index}].results`, round.results(samples)]);
    }
  }
  for (const [index, round] of chapter5.review.rounds.entries()) {
    if (round.results) found.push([`review.rounds[${index}].results`, round.results({ x: 3, y: 3, heading: 1, moves: 'forward,right,forward' })]);
  }
  const view = { power: true, output: 3, cpu: { input: 2 }, drawing: { input: 3, x: 7, y: 4, signal: 3, halted: false, done: 1, lit: 4 } };
  for (const [index, step] of chapter5.mission.steps.entries()) found.push([`mission.steps[${index}].results`, step.predict.results(view)]);
  return found;
}

test('every text has English and Portuguese, about 20 words at most', () => {
  const found = [...pairs(chapter5, 'chapter5'), ...madeTexts()];
  assert.ok(found.length > 150, `found ${found.length} texts`);
  const long = [];
  for (const [path, [en, pt]] of found) {
    assert.ok(en.trim() && pt.trim(), `${path} has both languages`);
    if (!/^[\d\s,]+$/.test(en)) assert.notEqual(en, pt, `${path} is translated`);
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
  collect(chapter5);
  assert.deepEqual([...speakers].sort(), ['Lumi', 'Nori', 'Tico']);
});

test('a program typed in either language is the same program', () => {
  assert.equal(programOf('avance 2\ndireita 90 ; a turn\nAVANCE 1'), 'FORWARD 2 RIGHT 90 FORWARD 1');
  assert.equal(programOf('REPITA 4 [\n  AVANCE 4\n  DIREITA 90\n]'), 'REPEAT 4 [ FORWARD 4 RIGHT 90 ]');
  assert.equal(programOf(starters.capstone), 'FORWARD 1 RIGHT 90 FORWARD 2');
});

test('each lesson plays to the end on Akita’s lab, and each answer is what the lab shows', () => {
  for (const id of ids) {
    const lesson = chapter5.lessons[id];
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

test('a wrong guess still settles on what the lab shows, and comes back once', () => {
  const scene = new Scene(turtle);
  const lab = textDesk('turtle');
  scene.choose('5', lab.state());
  for (const state of plays.turtle[0](lab).flat()) scene.see(state);
  assert.equal(scene.phase, 'seen');
  assert.deepEqual(scene.result, { actual: '6', match: false, again: true }, 'the lab still says column 6');
});

test('the technical name comes after the moment that shows it, never before', () => {
  const terms = { turtle: /program/i, repeat: /\bloop\b|\blaço\b/i };
  const said = round => [...round.say.flat(), ...round.ask.flat(), ...(round.set?.flat() ?? [])].join(' ');
  for (const [id, term] of Object.entries(terms)) {
    const rounds = chapter5.lessons[id].rounds;
    const named = rounds.findIndex(round => round.explain?.flat().some(text => term.test(text)));
    assert.equal(named, rounds.length - 1, `${id} names its term in the last moment`);
    rounds.slice(0, named).forEach((round, index) =>
      assert.ok(!term.test(said(round).replace(/starting program|programa inicial/gi, '')),
        `${id} moment ${index} does not say the term before it is shown`));
  }
});

test('turtle challenge: the first distance becomes 3, then where Tico stopped', () => {
  const challenge = new Challenge(turtle.challenge);
  const lab = textDesk('turtle');
  assert.equal(challenge.see(lab.press('run')), false, 'the starting program is not the challenge');
  assert.equal(challenge.reached, false);
  challenge.see(lab.type('avance 3\ndireita 90\navance 1'));
  assert.equal(challenge.reached, false, 'loaded is not enough: it has to run');
  challenge.see(lab.press('run'));
  assert.equal(challenge.reached, true);
  assert.equal(challenge.answer('6,5'), false);
  assert.equal(challenge.answer('7,5'), true);
});

test('repeat challenge: a square with REPEAT, then a bigger one with only the side changed', () => {
  const challenge = new Challenge(repeat.challenge);
  const lab = textDesk('repeat');
  challenge.see(lab.press('run'));
  assert.equal(challenge.reached, false, 'one square is not enough');
  challenge.see(lab.type('REPITA 4 [ AVANCE 4 DIREITA 90 AVANCE 2 ]'));
  challenge.see(lab.press('run'));
  challenge.see(lab.type('REPITA 4 [ AVANCE 3 DIREITA 90 ]'));
  challenge.see(lab.press('run'));
  assert.equal(challenge.reached, false, 'a smaller square is not bigger');
  challenge.see(lab.type('REPITA 3 [ AVANCE 6 DIREITA 90 ]'));
  challenge.see(lab.press('run'));
  assert.equal(challenge.reached, false, 'three sides do not close');
  challenge.see(lab.type('REPITA 4 [ AVANCE 6 DIREITA 90 ]'));
  challenge.see(lab.press('run'));
  assert.equal(challenge.reached, true);
  assert.equal(challenge.answer('1'), false);
  assert.equal(challenge.answer('4'), true);
});

test('capstone challenge: FORWARD 1 one instruction at a time, up to PLOT', () => {
  const quick = new Challenge(capstone.challenge);
  const lab = textDesk('capstone');
  quick.see(lab.press('reset'));
  quick.see(lab.press('command'));
  assert.equal(quick.reached, false, 'a whole command at once skips the instructions');
  const challenge = new Challenge(capstone.challenge);
  challenge.see(lab.press('reset'));
  for (let step = 0; step < 6; step++) challenge.see(lab.press('step'));
  assert.equal(challenge.reached, false);
  challenge.see(lab.press('step'));
  assert.equal(challenge.reached, true, 'the seventh instruction is PLOT');
  assert.equal(challenge.answer('3'), false);
  assert.equal(challenge.answer('7'), true);
  const phases = new Challenge(capstone.challenge);
  phases.see(lab.press('reset'));
  for (let step = 0; step < 21; step++) phases.see(lab.press('phase'));
  assert.equal(phases.reached, true, 'phase steps go through every instruction too');
});

test('“Repeat a pattern” asks first whether the child already knows how to repeat orders', () => {
  const fork = repeat.rounds[0].fork;
  assert.ok(fork, 'the first moment has the question');
  assert.match(fork.ask[1], /já sabe fazer o computador repetir ordens/);
  assert.deepEqual(fork.choices.map(option => option.id), ['know', 'new']);
  assert.equal(fork.invite.on, 'know');
  assert.deepEqual(fork.invite.choices.map(option => option.id), ['moments', 'challenge']);
  assert.deepEqual(fork.skip, ['challenge']);
  for (const text of [...fork.lines.map(item => item.text), fork.ask].flat()) assert.ok(!/loop|laço/i.test(text), 'the name comes later');

  const straight = new Scene(repeat);
  straight.take('know');
  assert.equal(straight.inviting, true);
  straight.take('challenge');
  assert.equal(straight.finished, true, 'a child who knows can go straight to the challenge');
  straight.restart();
  assert.equal(straight.forking, true, 'starting over asks again');

  const fresh = new Scene(repeat);
  fresh.take('new');
  assert.equal(fresh.forking, false);
  assert.equal(fresh.finished, false, '“Not yet” plays the moments');
  const anyway = new Scene(repeat);
  anyway.take('know');
  anyway.take('moments');
  assert.equal(anyway.forking, false);
  assert.equal(anyway.position, 0, '“Try it with you” plays the moments too');
});

test('the opening review on Tico’s grid: two routes and the order of the phases', () => {
  const scene = new Scene(chapter5.review);
  let tico = { x: 2, y: 2, heading: 0, moves: [] };
  const state = () => ({ x: tico.x, y: tico.y, heading: tico.heading, moves: tico.moves.join() });
  const tap = list => list.forEach(move => {
    tico.moves.push(move);
    if (move === 'right') tico.heading = (tico.heading + 1) % 4;
    else if (move === 'forward') { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][tico.heading]; tico.x += dx; tico.y += dy; }
    scene.see(state());
  });
  scene.choose('down', state());
  tap(['forward', 'right', 'forward']);
  assert.deepEqual(scene.result, { actual: 'down', match: true, again: false });
  scene.next();
  tico = { x: 2, y: 2, heading: 0, moves: [] };
  scene.choose('left', state());
  tap(['right', 'right', 'forward']);
  assert.equal(scene.result.actual, 'left');
  assert.deepEqual([tico.x, tico.y], [1, 2]);
  scene.next();
  scene.choose('fde');
  assert.equal(scene.result.match, true);
  scene.next();
  assert.equal(scene.finished, true);
});

function glowbox() {
  let saved = JSON.stringify({ installed: 2, tested: 2, power: false, rule: 'both', switches: [0, 0, 0], ...chapter5.mission.start });
  return new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
}
const runCPU = board => { while (!board.cpu.halted) board.stepCPU(); };

test('mission 5: Akita’s drawing screen on the Glowbox, each step guessed before it runs, and the Glowbox is complete', () => {
  const board = glowbox();
  const mission = new Mission(chapter5.mission);
  const plays = [
    ['3', () => { board.flipPower(); board.flipBit(1); board.capture(); board.startCPU(); runCPU(board); }],
    ['3', () => board.loadDrawing(starterProgram())],
    ['7', () => board.stepDrawing(true)],
    ['no', () => board.stepDrawing(true)],
    ['6', () => board.stepDrawing(true)],
    ['5', () => { board.flipBit(1); board.flipBit(0); board.capture(); board.startCPU(); runCPU(board); board.loadDrawing(starterProgram()); board.stepDrawing(true); }]
  ];
  for (const [guess, act] of plays) {
    assert.equal(mission.show(boardView(board)), false, 'the step waits for a guess');
    mission.choose(guess);
    act();
    mission.show(boardView(board));
    assert.equal(mission.missed, false, `step ${mission.position} is done on the Glowbox`);
    assert.deepEqual(mission.result, { actual: guess, match: true }, `step ${mission.position} shows ${guess}`);
    if (mission.position === 4) assert.equal(boardView(board).tested, 5, 'drawing completes the Glowbox');
    mission.next();
  }
  assert.equal(mission.finished, true);
  assert.equal(boardView(board).drawing.x, 9, 'the 4 plus 1 walks Tico 5 squares');
});

test('mission 5 steps count whole drawing commands, not single instructions', () => {
  const board = glowbox();
  board.flipPower();
  board.flipBit(1);
  board.capture();
  board.startCPU();
  runCPU(board);
  board.loadDrawing(starterProgram());
  board.stepDrawing();
  assert.equal(chapter5.mission.steps[2].ok(boardView(board)), false, 'one instruction is not the whole FORWARD SIGNAL');
});

test('the free project waits for a grown-up, who confirms it in the guide', () => {
  const { free } = chapter5;
  assert.equal(free.name, 'free-5');
  assert.equal(free.lines.length, 3);
  assert.match(free.lines.map(item => item.text[1]).join(' '), /primeira letra do seu nome/);
  assert.match(free.lines.map(item => item.text[1]).join(' '), /adulto/);
  assert.ok(free.release && free.guide && free.waiting && free.confirmed);
});
