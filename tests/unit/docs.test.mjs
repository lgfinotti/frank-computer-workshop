// The documentation gate: the notes travel with the code, and Akita's files only change
// with a written reason. See docs/TESTES.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/paths.mjs';

const read = file => readFileSync(join(root, file), 'utf8');
const original = JSON.parse(read('tests/original-files.json'));
const notes = ['docs/ESTADO.md', 'docs/DECISOES.md', 'docs/HISTORIA.md', 'docs/MUDANCAS_NO_ORIGINAL.md',
  'docs/TESTES.md', 'docs/ACHADOS.md', 'CLAUDE.md', 'AGENTS.md'];

test('the seven notes exist and ESTADO.md says when it was last updated', () => {
  for (const file of notes) assert.ok(existsSync(join(root, file)), `${file} is missing`);
  assert.match(read('docs/ESTADO.md'), /Atualizado em \d{4}-\d{2}-\d{2}/);
});

test('no original file is deleted, and every changed one is explained', () => {
  const explained = read('docs/MUDANCAS_NO_ORIGINAL.md');
  const unexplained = [];
  for (const [file, hash] of Object.entries(original.files)) {
    assert.ok(existsSync(join(root, file)), `${file} came from the original and must stay`);
    const now = createHash('sha256').update(readFileSync(join(root, file))).digest('hex');
    if (now !== hash && !explained.includes('`' + file + '`')) unexplained.push(file);
  }
  assert.deepEqual(unexplained, [], 'changed original files missing from docs/MUDANCAS_NO_ORIGINAL.md');
});

test('Akita’s README stays exactly as he wrote it', () => {
  const now = createHash('sha256').update(readFileSync(join(root, 'README.md'))).digest('hex');
  assert.equal(now, original.files['README.md']);
});

test('the site still needs no packages and no build', () => {
  assert.ok(!existsSync(join(root, 'package.json')), 'a package.json at the root would mean a build step');
  const page = read('index.html');
  assert.doesNotMatch(page, /<script[^>]+src="https?:/, 'scripts load from this folder only');
});
