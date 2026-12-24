import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('shared Recovery Desk contract validates without network access', () => {
  const result = spawnSync(process.execPath, ['tools/verify.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /4 service entries and shared core tokens/);
});

test('candidate contract cannot pass the release gate', () => {
  const result = spawnSync(process.execPath, ['tools/verify.mjs', '--release'], { cwd: root, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /requires contract status released/);
  assert.match(result.stderr, /requires the exact Git tag v1\.0\.0/);
});
