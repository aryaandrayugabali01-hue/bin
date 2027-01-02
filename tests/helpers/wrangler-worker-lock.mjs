import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LOCK_DIR = join(tmpdir(), 'biner-wrangler-direct-socket.lock');
const OWNER_FILE = join(LOCK_DIR, 'owner');

export async function acquireLocalWorkerSocketLock({ waitMs = 300000, staleMs = 600000 } = {}) {
  const deadline = Date.now() + waitMs;
  while (Date.now() < deadline) {
    try {
      await mkdir(LOCK_DIR);
      const token = process.pid + ':' + randomUUID();
      try {
        await writeFile(OWNER_FILE, token, { flag: 'wx' });
      } catch (error) {
        await rm(LOCK_DIR, { recursive: true, force: true });
        throw error;
      }
      let released = false;
      return async () => {
        if (released) return;
        released = true;
        const current = await readFile(OWNER_FILE, 'utf8').catch(() => null);
        if (current === token) await rm(LOCK_DIR, { recursive: true, force: true });
      };
    } catch (error) {
      if (error?.code !== 'EEXIST') throw error;
      let lockStat;
      try {
        lockStat = await stat(OWNER_FILE);
      } catch (statError) {
        if (statError?.code !== 'ENOENT') throw statError;
        lockStat = await stat(LOCK_DIR).catch(() => null);
      }
      if (lockStat && Date.now() - lockStat.mtimeMs > staleMs) {
        await rm(LOCK_DIR, { recursive: true, force: true });
        continue;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  throw new Error('Timed out waiting for the shared Wrangler local Worker socket lock.');
}

export async function startLockedLocalWorker(spawnWorker) {
  const release = await acquireLocalWorkerSocketLock();
  try {
    const child = spawnWorker();
    if (!child || typeof child.once !== 'function') {
      throw new Error('Wrangler local Worker process was not created.');
    }
    Object.defineProperty(child, '__binerReleaseSocketLock', {
      value: release,
      configurable: true
    });
    return child;
  } catch (error) {
    await release();
    throw error;
  }
}

export async function releaseLocalWorkerSocketLock(child) {
  const release = child?.__binerReleaseSocketLock;
  if (typeof release !== 'function') return;
  delete child.__binerReleaseSocketLock;
  await release();
}
