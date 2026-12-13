// The team review of 13/12 (docs/DECISOES.md, “2026-12-13: revisão da equipe”): what a child
// could learn without thinking, and the threads of the story that tie the chapters together.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arranged } from '../../expansion/rounds.js';
import { chapter1 } from '../../expansion/chapter1.js';
import { chapter2 } from '../../expansion/chapter2.js';
import { chapter3 } from '../../expansion/chapter3.js';
import { chapter4 } from '../../expansion/chapter4.js';
import { chapter5 } from '../../expansion/chapter5.js';

const chapters = [chapter1, chapter2, chapter3, chapter4, chapter5];

// Every moment, challenge and mission step with choices and a fixed answer.
function questions() {
  const found = [];
  const walk = (value, path) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value.choices) && typeof value.answer === 'string') found.push({ path, ...value });
    for (const [key, item] of Object.entries(value)) walk(item, `${path}.${key}`);
  };
  chapters.forEach((chapter, index) => walk(chapter, `chapter${index + 1}`));
  return found;
}

test('the answer is not always on the first button (docs/ACHADOS.md 6)', () => {
  const all = questions();
  assert.ok(all.length > 30, 'the walk finds the questions');
  const first = all.filter(item => arranged(item.choices)[0].id === item.answer);
  assert.ok(first.length <= all.length / 2, `${first.length} of ${all.length} answers still come first`);
  for (const item of all) {
    const shown = arranged(item.choices);
    assert.deepEqual(shown.map(option => option.id).sort(), item.choices.map(option => option.id).sort(), `${item.path} keeps every choice`);
    assert.deepEqual(arranged(item.choices), shown, `${item.path} keeps the same order on every visit`);
  }
});

test('no moment asks for a name before giving it: the name comes in the explanation (docs/ACHADOS.md 7)', () => {
  for (const item of questions()) {
    if (!item.ask) continue;
    assert.doesNotMatch(item.ask[1], /\bcham(a|am)\b/i, `${item.path}: ${item.ask[1]}`);
    assert.doesNotMatch(item.ask[0], /\b(called|do we call|call a)\b/i, `${item.path}: ${item.ask[0]}`);
  }
  const names = {
    'chapter3.lessons.latch': 'trava', 'chapter3.lessons.memory': 'endereço', 'chapter4.lessons.clock': 'relógio',
    'chapter4.lessons.route': 'instrução', 'chapter4.lessons.route.extra': 'programa', 'chapter4.lessons.instructions': 'operando',
    'chapter4.lessons.branch': 'salto', 'chapter4.lessons.branch.detour': 'negativos', 'chapter5.lessons.turtle': 'programa',
    'chapter5.lessons.repeat': 'laço'
  };
  for (const [path, name] of Object.entries(names)) {
    const [chapter, , ...rest] = path.split('.');
    let lesson = chapters[Number(chapter.at(-1)) - 1].lessons;
    for (const key of rest) lesson = lesson[key];
    assert.match(lesson.rounds.at(-1).explain[1], new RegExp(name), `${path} gives the name ${name} at the end`);
  }
});

test('chapters 1 to 3 end looking towards Tico’s way back, which chapter 5 draws', () => {
  for (const chapter of [chapter1, chapter2, chapter3]) {
    assert.ok(chapter.closing.some(line => /caminho de volta/.test(line.text[1]) && /way back/.test(line.text[0])));
  }
  assert.ok(chapter5.closing.some(line => /caminho de volta/.test(line.text[1])));
});

test('chapter 4, the long one, marks two places to stop for the day in the Guide', () => {
  assert.match(chapter4.lessons.route.extra.guide[1], /parar hoje/);
  assert.match(chapter4.lessons.branch.guide[1], /parar hoje/);
});
