// Unpacks the site exactly as Akita left it (the commit this copy started from) into a
// temporary folder, so tests can compare it with today's site side by side.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { root } from './paths.mjs';

export const originalCommit = JSON.parse(readFileSync(join(root, 'tests', 'original-files.json'), 'utf8')).commit;

export function unpackOriginal() {
  const folder = mkdtempSync(join(tmpdir(), 'akita-original-'));
  const archive = execFileSync('git', ['-C', root, 'archive', originalCommit], { maxBuffer: 64 * 1024 * 1024 });
  execFileSync('tar', ['-x', '-C', folder], { input: archive });
  return { folder, remove: () => rmSync(folder, { recursive: true, force: true }) };
}
