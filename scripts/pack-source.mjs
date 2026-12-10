import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

for (const name of ['index.js', 'ui.js', 'member-koin-ui.js']) {
  const source = await readFile(resolve(root, 'src', name));
  const packed = gzipSync(source, { level: 9 });
  await writeFile(resolve(root, 'src', `${name}.gz.b64`), packed.toString('base64') + '\n');
  process.stdout.write(`Packed src/${name} -> src/${name}.gz.b64 (${source.byteLength} bytes)\n`);
}
