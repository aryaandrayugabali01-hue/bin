// Generates an exact-SHA release manifest (Gate 0 G0-14 evidence).
// Local-only: reads the checked-out tree, runs no network access.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const output = process.argv[2] || resolve(root, 'docs/gate0/evidence/release-manifest.json');
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

const commit = git(['rev-parse', 'HEAD']);
const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const tracked = git(['ls-files']).split('\n').filter(Boolean).sort();

const sha256 = buffer => createHash('sha256').update(buffer).digest('hex');
const files = {};
for (const path of tracked) {
  files[path] = sha256(readFileSync(resolve(root, path)));
}
const manifest = {
  schema: 'biner-release-manifest/v1',
  commit,
  branch,
  generatedAt: new Date().toISOString(),
  gate: 'GATE0_NO_GO',
  note: 'Exact-SHA artifact manifest for Gate 0 evidence. Does not authorise deployment.',
  fileCount: tracked.length,
  files
};
writeFileSync(output, JSON.stringify(manifest, null, 2) + '\n');
console.log(`RELEASE_MANIFEST: ${output}`);
console.log(`COMMIT: ${commit}`);
console.log(`FILES: ${tracked.length}`);
console.log('GATE0: NO-GO');
