import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const NON_RUNTIME_PREFIXES = ['tests/', 'docs/', '.github/'];
const DEPLOYMENT_WORKFLOW = '.github/workflows/deploy.yml';

export function hasRuntimeChanges(files) {
  return files.some(value => {
    const file = String(value).replaceAll('\\', '/').replace(/^\.\//, '');
    if (!file) return false;
    if (file === DEPLOYMENT_WORKFLOW) return true;
    if (NON_RUNTIME_PREFIXES.some(prefix => file.startsWith(prefix))) return false;
    if (file.toLowerCase().endsWith('.md')) return false;
    return true;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [base, head] = process.argv.slice(2);
  assert.ok(base && head, 'usage: node tests/helpers/deploy-path-filter.mjs <base-sha> <head-sha>');
  if (/^0+$/.test(base)) {
    process.stdout.write('true\n');
  } else {
    const files = execFileSync('git', ['diff', '--name-only', base, head], { encoding: 'utf8' })
      .split(/\r?\n/)
      .filter(Boolean);
    process.stdout.write(String(hasRuntimeChanges(files)) + '\n');
  }
}
