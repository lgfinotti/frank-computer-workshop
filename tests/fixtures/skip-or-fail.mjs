// Used by unit/gate.test.mjs: a test that always fails, skipped the way the browser tests are.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skipFor } from '../helpers/browser.mjs';

test('fails on purpose', { skip: skipFor(process.env.FIXTURE_REASON) }, () => assert.fail('on purpose'));
