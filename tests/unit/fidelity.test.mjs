// Akita's page calls the practice; the practice does not watch his page (docs/ACHADOS.md 14).
// The UX and code review of 13/12, and Leandro's call the same day to keep the practice inside
// Akita's own files and logic (docs/DECISOES.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/paths.mjs';

const read = file => readFileSync(join(root, file), 'utf8');

test('the practice lives in Akita’s structure: no separate folder, his index.html, his styles.css', () => {
  assert.equal(existsSync(join(root, 'expansion')), false, 'no expansion/ folder');
  assert.doesNotMatch(read('index.html'), /expansion/);
  assert.match(read('styles.css'), /\.practice-panel \{/);
  assert.doesNotMatch(read('practice.js'), /insertAdjacentHTML\([^)]*<link/);
  assert.match(read('app.js'), /from '\.\/practice\.js'/);
});

test('the words of the practice page are in Akita’s i18n.js table, used with t()', () => {
  assert.match(read('i18n.js'), /^Challenge complete\|Desafio cumprido$/m);
  assert.doesNotMatch(read('practice.js'), /(?<![-\w])ui\./);
});

test('Akita’s guide and “Mark complete” call the practice instead of being watched', () => {
  const app = read('app.js');
  const practice = ['practice.js', 'practice-ui.js', 'practice-boards.js'].map(read).join('\n');
  assert.equal(app.match(/extendGuide\(guideContent, active\?\.id\)/g)?.length, 2, 'both ends of renderGuide');
  assert.match(app, /practiceWaits\(item\.id\)\) return;/);
  assert.doesNotMatch(practice, /MutationObserver/);
  assert.doesNotMatch(practice, /stopPropagation/);
});

test('a phase step of the CPU lives on Akita’s Board, beside his clock pulse', () => {
  assert.match(read('board.js'), /stepCPUPhase\(\)/);
  assert.doesNotMatch(read('rounds.js'), /export function stepCPUPhase/);
});

// Achado 15: a button name built from a template (`data-x-${kind}`) kept the old prefix after
// the move into Akita's structure, and the page's clicks found no button.
test('the practice page uses only the practice-* names, also in names built from a template', () => {
  for (const file of ['practice.js', 'practice-ui.js', 'practice-boards.js', 'styles.css']) {
    assert.doesNotMatch(read(file), /(?<![-\w])(data-)?x-(\$\{|[a-z])/, file);
  }
});
