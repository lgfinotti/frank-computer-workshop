// Saved "photos" of how the code behaves. A test compares today's result with the
// saved one. Run with UPDATE_SNAPSHOTS=1 only to record a new photo on purpose.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'snapshots');
const updating = process.env.UPDATE_SNAPSHOTS === '1';

export function snapshots(file) {
  const path = join(folder, file + '.json');
  const saved = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
  return function match(name, value) {
    const plain = JSON.parse(JSON.stringify(value));
    if (updating) {
      saved[name] = plain;
      mkdirSync(folder, { recursive: true });
      writeFileSync(path, JSON.stringify(saved, null, 1) + '\n');
      return;
    }
    assert.ok(name in saved, `No saved photo "${name}" in snapshots/${file}.json. Record it with UPDATE_SNAPSHOTS=1.`);
    assert.deepEqual(plain, saved[name], `"${name}" no longer matches the saved photo.`);
  };
}
