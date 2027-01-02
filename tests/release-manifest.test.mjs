import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);

test('release manifest generator writes an exact-SHA hash manifest without claiming GO', () => {
  const directory = mkdtempSync(join(tmpdir(), 'biner-release-manifest-'));
  const output = join(directory, 'manifest.json');
  try {
    const stdout = execFileSync(process.execPath, [join(root, 'scripts/generate-release-manifest.mjs'), output], {
      cwd: root, encoding: 'utf8'
    });
    assert.match(stdout, /GATE0: NO-GO/);
    const manifest = JSON.parse(readFileSync(output, 'utf8'));
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
    assert.equal(manifest.schema, 'biner-release-manifest/v1');
    assert.equal(manifest.commit, head);
    assert.equal(manifest.gate, 'GATE0_NO_GO');
    assert.equal(manifest.fileCount, Object.keys(manifest.files).length);
    assert.ok(manifest.fileCount > 100);
    assert.match(manifest.files['src/index.js'], /^[0-9a-f]{64}$/);
    assert.match(manifest.files['package.json'], /^[0-9a-f]{64}$/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
