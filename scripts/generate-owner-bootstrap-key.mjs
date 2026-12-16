import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Generate a 256-bit Owner bootstrap key using Node's cryptographic RNG.
 * The caller is responsible for keeping the returned value out of logs,
 * source control, CI output, chat transcripts and screenshots.
 */
export function generateOwnerBootstrapKey() {
  return randomBytes(32).toString('hex');
}

const invoked = process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (invoked) {
  process.stdout.write(generateOwnerBootstrapKey() + '\n');
}
