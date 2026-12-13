// The gate must turn red when a browser test fails, and skip only when there is no browser.
// docs/ACHADOS.md 3: an empty skip reason made Node count every failure as “skipped”.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { root } from '../helpers/paths.mjs';

const folder = join(root, 'tests');
// NODE_TEST_CONTEXT is dropped so the inner run reports and exits on its own.
const { NODE_TEST_CONTEXT, ...outside } = process.env;
const run = reason => spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(folder, 'fixtures', 'skip-or-fail.mjs')],
  { cwd: folder, env: { ...outside, FIXTURE_REASON: reason }, encoding: 'utf8' });

test('with the browser present, a failing browser test turns the gate red', () => {
  const result = run('');
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stdout, /# fail 1/);
});

test('with no browser, the same test is skipped and says why', () => {
  const result = run('no Chromium here');
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /# skipped 1/);
  assert.match(result.stdout, /# SKIP no Chromium here/);
});
