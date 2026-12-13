// Characterization tests: they record how Akita's original code behaves today
// (commit d5f5f20), so any change that breaks it shows up at once.
// Rule: a photo here only changes with Leandro's decision, written in docs/DECISOES.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { snapshots } from '../helpers/snapshot.mjs';

const { lessons } = await import(site('lessons.js'));
const { labs } = await import(site('labs.js'));
const { setLanguage, t, words } = await import(site('i18n.js'));
const machine = await import(site('machine.js'));
const { Board, starterProgram, stageCount } = await import(site('board.js'));
const { parts } = await import(site('workbench.js'));
const match = snapshots('original');
const languages = ['en', 'pt-BR'];

test('the course keeps its 21 lessons in five chapters', () => {
  assert.equal(lessons.length, 21);
  const ids = lessons.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length, 'lesson ids are unique');
  const sizes = [];
  for (const item of lessons) {
    if (sizes.at(-1)?.[0] === item.chapter) sizes.at(-1)[1]++;
    else sizes.push([item.chapter, 1]);
  }
  assert.deepEqual(sizes.map(([, size]) => size), [6, 3, 3, 6, 3]);
  match('lesson order', lessons.map(item => [item.id, item.chapter, item.character]));
});

test('every lesson has a lab and all its texts in both languages', () => {
  const fields = ['name', 'title', 'intro', 'challenge', 'hint', 'prep', 'teach', 'check', 'quote', 'chapterName'];
  for (const item of lessons) {
    assert.ok(labs[item.id], `lab for ${item.id}`);
    assert.equal(typeof labs[item.id].mount, 'function');
    for (const language of languages) {
      const text = item.localize(language);
      for (const field of fields) assert.ok(text[field]?.trim(), `${item.id} ${language} ${field}`);
      assert.match(text.source[1], /^https:\/\//);
    }
  }
  match('lesson texts', lessons.map(item => languages.map(language => {
    const { name, title, intro, challenge, hint, prep, teach, check, quote, chapterName, source } = item.localize(language);
    return { name, title, intro, challenge, hint, prep, teach, check, quote, chapterName, source };
  })));
});

test('every lab and workbench part is linked as before', () => {
  match('lab titles', Object.fromEntries(Object.entries(labs).map(([id, lab]) => [id, [lab.title, lab.controlsFirst]])));
  match('workbench parts', parts);
  const linked = parts.flatMap(part => part.labs).sort();
  assert.deepEqual(linked, lessons.map(item => item.id).sort(), 'each lesson belongs to one workbench part');
});

// Every t('…') written in the original files. A key with no Portuguese text shows in English.
function literalKeys() {
  const keys = new Set();
  const files = readdirSync(root).filter(name => name.endsWith('.js') && name !== 'i18n.js');
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const [, quote, key] of source.matchAll(/\bt\((['"])((?:\\.|(?!\1).)*)\1/g)) keys.add(key.replace(/\\'/g, "'"));
  }
  const data = [
    ...Object.values(labs).map(lab => lab.title),
    ...parts.flatMap(part => [part.name, part.mission, part.task, part.gain, part.quote]),
    'Lumi the firefly', 'Tico the turtle', 'Nori the otter'
  ];
  for (const key of data) keys.add(key);
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  for (const [, key] of html.matchAll(/data-text[^>]*>([^<]+)</g)) keys.add(key.replace(/&amp;/g, '&'));
  for (const [, key] of html.matchAll(/data-label="([^"]+)"/g)) keys.add(key);
  return [...keys].sort();
}

test('the texts used on screen have a Portuguese version', () => {
  setLanguage('pt-BR');
  const keys = literalKeys();
  const untranslated = keys.filter(key => t(key) === key);
  setLanguage('en');
  assert.ok(keys.length > 200, 'found the screen texts');
  match('texts without a separate Portuguese version', untranslated);
  match('screen text count', keys.length);
});

const turtlePrograms = {
  en: [
    'FORWARD 2\nRIGHT 90\nFORWARD 1', 'REPEAT 4 [\n  FORWARD 4\n  RIGHT 90\n]', 'forward 3 ; comment\nleft 90\nfd 2',
    'FD SIGNAL', 'REPEAT 2 [ REPEAT 2 [ FORWARD 1 RIGHT 90 ] ]', 'RT 270\nFORWARD 30'
  ],
  'pt-BR': ['AVANCE 2\nDIREITA 90\nAVANCE 1', 'REPITA 4 [\n  AVANCE 4\n  DIREITA 90\n]', 'avance 1\nesquerda 180\navance 1', 'AVANCE SINAL']
};
const brokenPrograms = [
  '', 'FORWARD', 'FORWARD 31', 'RIGHT 45', 'JUMP 2', 'REPEAT 4 FORWARD 1', 'REPEAT 4 [ FORWARD 1',
  'REPEAT 1 [ REPEAT 1 [ REPEAT 1 [ REPEAT 1 [ REPEAT 1 [ REPEAT 1 [ REPEAT 1 [ FORWARD 1 ] ] ] ] ] ] ]',
  'REPEAT 20 [ REPEAT 20 [ REPEAT 20 [ FORWARD 1 ] ] ]', 'FORWARD 1\n'.repeat(400) + 'X'
];

function run(program, signal = 0) {
  const cpu = new machine.Machine(program, true);
  cpu.ram[machine.SIGNAL] = signal;
  let steps = 0;
  while (!cpu.halted && steps++ < 100000) cpu.stepInstruction();
  return { instructions: program.length, ram: [...cpu.ram], lit: [...cpu.pixels].flatMap((bit, i) => bit ? [i] : []) };
}

test('Tico’s compiler draws the same pictures', () => {
  for (const language of languages) {
    setLanguage(language);
    for (const source of turtlePrograms[language]) match(`turtle ${language}: ${source}`, run(machine.compileTurtle(source), 3));
    match(`starter program ${language}`, [starterProgram(), words()]);
  }
  setLanguage('en');
});

test('Tico’s compiler gives the same error messages, with line numbers', () => {
  for (const language of languages) {
    setLanguage(language);
    const messages = brokenPrograms.map(source => {
      try { machine.compileTurtle(source); return 'compiled'; } catch (error) { return error.message; }
    });
    match(`turtle errors ${language}`, messages);
    assert.throws(() => machine.compileTurtle('F'.repeat(4001)), /4[.,]000/);
  }
  setLanguage('en');
});

function trace(program) {
  const cpu = new machine.Machine(program);
  const steps = [];
  while (!cpu.halted && steps.length < 200) {
    cpu.stepPhase();
    steps.push([cpu.phase, cpu.pc, cpu.acc, cpu.out, cpu.message]);
  }
  return steps;
}

test('the machine runs the sum and countdown programs as before', () => {
  for (const language of languages) {
    setLanguage(language);
    match(`sum 2+3 ${language}`, trace(machine.arithmeticProgram(2, 3)));
    match(`sum 2+4 stored ${language}`, trace(machine.arithmeticProgram(2, 4, true)));
    for (const start of [0, 3, 4]) match(`countdown ${start} ${language}`, trace(machine.countdownProgram(start)));
    match(`instruction names ${language}`, ['SET', 'ADD', 'LOAD', 'STORE', 'OUT', 'PLOT', 'MOD', 'HALT', 'JMP', 'JZ', 'DX']
      .map(op => machine.formatInstruction(machine.instruction(op, op === 'LOAD' || op === 'STORE' ? 2 : 5))));
  }
  setLanguage('en');
});

class MemoryStorage {
  constructor(value) { this.value = value; }
  getItem() { return this.value ?? null; }
  setItem(key, value) { this.value = value; }
}

const snapshot = board => ({ ...board.state, lamp: board.lamp, signal: board.signal, stage: board.stage, connected: board.connected });

test('the Glowbox is built part by part as before', () => {
  const storage = new MemoryStorage();
  const board = new Board(storage);
  const steps = [];
  const act = (name, fn) => { fn(); steps.push([name, snapshot(board)]); };
  act('fit lamp', () => board.attach());
  act('fit switches too early', () => board.attach());
  act('power on', () => board.flipPower());
  act('close lamp switch', () => board.flipLampSwitch());
  act('fit switches', () => board.attach());
  act('switch A', () => board.flipBit(0));
  act('switch B', () => board.flipBit(1));
  act('switch A off', () => board.flipBit(0));
  act('rule OR', () => board.setRule('either'));
  act('rule dark', () => board.setRule('dark'));
  act('fit memory', () => board.attach());
  act('switch C', () => board.flipBit(2));
  act('capture', () => board.capture());
  act('flash', () => board.saveToFlash());
  act('switch C off', () => board.flipBit(2));
  act('fit CPU', () => board.attach());
  act('load CPU', () => board.startCPU());
  for (let i = 1; i <= 4; i++) act('clock ' + i, () => board.stepCPU());
  act('fit screen', () => board.attach());
  act('load drawing', () => board.loadDrawing(starterProgram()));
  act('step command', () => board.stepDrawing(true));
  act('step command', () => board.stepDrawing(true));
  act('unplug', () => board.compare());
  act('reconnect', () => board.compare());
  act('power off', () => board.flipPower());
  assert.equal(board.state.installed, stageCount);
  assert.equal(board.state.tested, stageCount);
  match('board build', steps);
  match('board reload', snapshot(new Board(storage)));
});

test('the Glowbox ignores broken saved data', () => {
  const broken = [
    '{"installed":99,"tested":-1,"power":"yes","switches":[7,1],"rule":"x","ram":3,"draft":5}',
    'not json', '{"installed":3,"tested":3,"power":true,"ram":9,"flash":2,"cpuInput":1,"cpuSteps":2}'
  ];
  match('board sanitizing', broken.map(value => snapshot(new Board(new MemoryStorage(value)))));
  assert.doesNotThrow(() => new Board(undefined));
});
