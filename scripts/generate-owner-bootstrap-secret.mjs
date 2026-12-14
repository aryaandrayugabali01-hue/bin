import { randomBytes } from 'node:crypto';

// Generate a one-time 256-bit Owner bootstrap secret. Keep stdout private.
process.stdout.write(randomBytes(32).toString('hex') + '\n');
