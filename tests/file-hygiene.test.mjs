import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const ignoredDirectories = new Set(['.git', 'node_modules', '.wrangler', 'coverage', 'dist']);
const ignoredSecretFiles = new Set(['.dev.vars', '.env', '.env.local', '.env.production']);

async function listProjectFiles(directory = root) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        files.push(...await listProjectFiles(absolute));
      }
      continue;
    }
    if (!entry.isFile() || ignoredSecretFiles.has(entry.name)) continue;
    files.push({
      absolute,
      path: relative(root, absolute).split(sep).join('/')
    });
  }
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

const projectFiles = await listProjectFiles();
const fileRecords = await Promise.all(projectFiles.map(async file => {
  const data = await readFile(file.absolute);
  return {
    ...file,
    size: data.byteLength,
    sha256: createHash('sha256').update(data).digest('hex')
  };
}));

test('project has no zero-byte files', () => {
  const empty = fileRecords.filter(file => file.size === 0).map(file => file.path);
  assert.deepEqual(empty, [], 'zero-byte files must be removed or given meaningful content');
});

test('project has no byte-identical files under different paths', () => {
  const pathsByHash = new Map();
  for (const file of fileRecords) {
    const paths = pathsByHash.get(file.sha256) || [];
    paths.push(file.path);
    pathsByHash.set(file.sha256, paths);
  }
  const duplicates = [...pathsByHash.values()].filter(paths => paths.length > 1);
  assert.deepEqual(duplicates, [], 'identical file contents must have one canonical copy');
});

test('SQL migration numbers are unique and strictly increasing', () => {
  const migrations = fileRecords
    .map(file => file.path.match(/^migrations\/(\d{4})_[^/]+\.sql$/))
    .filter(Boolean)
    .map(match => Number(match[1]));
  assert.ok(migrations.length > 0, 'migration history must exist');
  assert.deepEqual(migrations, [...migrations].sort((a, b) => a - b),
    'migration files must be applied in numeric order');
  assert.equal(new Set(migrations).size, migrations.length,
    'each migration number must identify exactly one SQL file');
  assert.equal(migrations[0], 1, 'migration history must begin with 0001');
});

test('every public image asset has exactly one Worker static-map entry', async () => {
  const publicAssets = fileRecords
    .filter(file => file.path.startsWith('public/'))
    .filter(file => /\.(?:webp|svg|png|jpe?g)$/i.test(extname(file.path)))
    .map(file => '/' + file.path.slice('public/'.length));

  const mapFiles = [
    'src/static-assets-brand.js',
    'src/static-assets-core.js',
    'src/static-assets-extra.js'
  ];
  const mapSources = await Promise.all(mapFiles.map(path => readFile(join(root, path), 'utf8')));
  const mapKeys = mapSources.flatMap(source =>
    [...source.matchAll(/["'](\/(?:brand|coins|hero|run-block\/assets)\/[^"']+\.(?:webp|svg|png|jpe?g))["']\s*:/g)]
      .map(match => match[1])
  );
  const duplicateKeys = mapKeys.filter((key, index) => mapKeys.indexOf(key) !== index);
  const publicSet = new Set(publicAssets);
  const mapSet = new Set(mapKeys);
  const publicWithoutMap = publicAssets.filter(path => !mapSet.has(path));
  const mapWithoutPublic = mapKeys.filter(path => !publicSet.has(path));

  assert.deepEqual(duplicateKeys, [], 'Worker static map keys must be unique');
  assert.deepEqual(publicWithoutMap, [], 'public assets must be represented in the Worker map');
  assert.deepEqual(mapWithoutPublic, [], 'Worker map must not reference missing public assets');
});
