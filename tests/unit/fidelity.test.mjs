// Akita's page calls the practice; the practice does not watch his page (docs/ACHADOS.md 14).
// The UX and code review of 13/12, docs/DECISOES.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/paths.mjs';

const read = file => readFileSync(join(root, file), 'utf8');

test('the practice stylesheet is linked by index.html, next to Akita’s', () => {
  assert.match(read('index.html'), /<link rel="stylesheet" href="\.\/expansion\/expansion\.css">/);
  assert.doesNotMatch(read('expansion/practice.js'), /insertAdjacentHTML\([^)]*<link/);
});

test('Akita’s guide and “Mark complete” call the practice instead of being watched', () => {
  const app = read('app.js');
  const practice = read('expansion/practice.js');
  assert.equal(app.match(/extendGuide\(guideContent, active\?\.id\)/g)?.length, 2, 'both ends of renderGuide');
  assert.match(app, /practiceWaits\(item\.id\)\) return;/);
  assert.doesNotMatch(practice, /MutationObserver/);
  assert.doesNotMatch(practice, /stopPropagation/);
});

test('a phase step of the CPU lives on Akita’s Board, beside his clock pulse', () => {
  assert.match(read('board.js'), /stepCPUPhase\(\)/);
  assert.doesNotMatch(read('expansion/rounds.js'), /export function stepCPUPhase/);
});
